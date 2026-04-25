import * as vscode from 'vscode';
import { AIState, AIStateEvent, AIStateEventType } from './aiStateTypes';

/**
 * AIStateMonitor - Theo dõi và suy luận trạng thái hoạt động của AI Agent
 * 
 * Sử dụng heuristic detection:
 * - Theo dõi thay đổi text editor (insertions/deletions lớn = AI generating)
 * - Theo dõi progress notifications
 * - Theo dõi output panel activity
 * - Hỗ trợ manual state trigger qua commands
 */
export class AIStateMonitor implements vscode.Disposable {
  private _currentState: AIState = AIState.IDLE;
  private _disposables: vscode.Disposable[] = [];
  private _stateStartTime: number = Date.now();
  private _onStateChange = new vscode.EventEmitter<AIStateEvent>();
  private _changeAccumulator = 0;
  private _changeTimer: NodeJS.Timeout | undefined;
  private _idleTimer: NodeJS.Timeout | undefined;

  /** Thời gian chờ trước khi quay về IDLE (ms) */
  private static readonly IDLE_TIMEOUT = 5000;
  /** Ngưỡng thay đổi text để phát hiện AI generating */
  private static readonly CHANGE_THRESHOLD = 50;
  /** Ngưỡng thời gian tích lũy changes (ms) */
  private static readonly CHANGE_WINDOW = 1000;
  /** Ngưỡng slow response (ms) */
  private static readonly SLOW_THRESHOLD = 10000;
  /** Ngưỡng fast response (ms) */
  private static readonly FAST_THRESHOLD = 2000;

  /** Event được emit khi trạng thái AI thay đổi */
  public readonly onStateChange = this._onStateChange.event;

  constructor() {
    this._setupListeners();
  }

  /** Trạng thái hiện tại */
  get currentState(): AIState {
    return this._currentState;
  }

  /** Thời gian đã ở trạng thái hiện tại (ms) */
  get currentStateDuration(): number {
    return Date.now() - this._stateStartTime;
  }

  /**
   * Đặt trạng thái thủ công (dùng cho debug hoặc manual trigger)
   */
  public setState(state: AIState): void {
    this._transitionTo(state);
  }

  /**
   * Thiết lập các event listeners để heuristic detect AI state
   */
  private _setupListeners(): void {
    // Theo dõi thay đổi text document
    this._disposables.push(
      vscode.workspace.onDidChangeTextDocument((e) => {
        this._handleTextChange(e);
      })
    );

    // Theo dõi active editor thay đổi
    this._disposables.push(
      vscode.window.onDidChangeActiveTextEditor(() => {
        this._resetIdleTimer();
      })
    );

    // Theo dõi terminal activity (có thể liên quan đến debugging)
    this._disposables.push(
      vscode.window.onDidOpenTerminal(() => {
        if (this._currentState === AIState.IDLE) {
          this._transitionTo(AIState.DEBUGGING);
        }
      })
    );

    // Tech Spec 3.1: Listening for known AI-related commands
    const aiCommandPatterns: { pattern: RegExp; state: AIState }[] = [
      { pattern: /generate|completion|inline\.accept|copilot\.generate/i, state: AIState.GENERATING },
      { pattern: /refactor|rename|extract|inline/i, state: AIState.REFACTORING },
      { pattern: /debug|breakpoint|step|diagnose/i, state: AIState.DEBUGGING },
      { pattern: /explain|analyze|think|reason/i, state: AIState.THINKING },
    ];

    // Intercept command execution to detect AI actions
    const originalExecuteCommand = vscode.commands.executeCommand;
    const monitor = this;
    (vscode.commands as any).executeCommand = function(command: string, ...args: any[]) {
      for (const { pattern, state } of aiCommandPatterns) {
        if (pattern.test(command)) {
          if (monitor._currentState === AIState.IDLE) {
            monitor._transitionTo(state);
          }
          monitor._resetIdleTimer();
          break;
        }
      }
      return originalExecuteCommand.call(vscode.commands, command, ...args);
    };

    // Theo dõi diagnostics changes (liên quan đến debugging)
    this._disposables.push(
      vscode.languages.onDidChangeDiagnostics(() => {
        if (this._currentState === AIState.GENERATING ||
            this._currentState === AIState.REFACTORING) {
          // Nếu đang generate/refactor và có diagnostics mới → có thể debug
          this._resetIdleTimer();
        }
      })
    );

    // TC003.1: Theo dõi vscode.window.withProgress để detect standard spinners
    // Wrap the original withProgress to intercept progress notifications
    const originalWithProgress = vscode.window.withProgress.bind(vscode.window);
    vscode.window.withProgress = function<R>(
      options: vscode.ProgressOptions,
      task: (
        progress: vscode.Progress<{ message?: string; increment?: number }>,
        token: vscode.CancellationToken
      ) => Thenable<R>
    ): Thenable<R> {
      // Detect spinner → transition to THINKING if idle
      if (monitor._currentState === AIState.IDLE) {
        monitor._transitionTo(AIState.THINKING);
      }
      monitor._resetIdleTimer();

      return originalWithProgress(options, (progress, token) => {
        const result = task(progress, token);
        // When task completes, return to previous flow
        if (result && typeof (result as Promise<R>).then === 'function') {
          (result as Promise<R>).then(() => {
            monitor._resetIdleTimer();
          }).catch(() => {
            monitor._resetIdleTimer();
          });
        }
        return result;
      });
    };
  }

  /**
   * Xử lý thay đổi text document để detect AI generating
   */
  private _handleTextChange(e: vscode.TextDocumentChangeEvent): void {
    if (e.document.uri.scheme !== 'file') {
      return;
    }

    // Tích lũy số ký tự thay đổi
    let totalChanges = 0;
    for (const change of e.contentChanges) {
      totalChanges += change.text.length + change.rangeLength;
    }

    this._changeAccumulator += totalChanges;

    // Reset timer tích lũy
    if (this._changeTimer) {
      clearTimeout(this._changeTimer);
    }

    this._changeTimer = setTimeout(() => {
      this._evaluateChanges();
    }, AIStateMonitor.CHANGE_WINDOW);

    this._resetIdleTimer();
  }

  /**
   * Đánh giá tích lũy changes để xác định trạng thái
   */
  private _evaluateChanges(): void {
    if (this._changeAccumulator >= AIStateMonitor.CHANGE_THRESHOLD) {
      // Nhiều thay đổi cùng lúc → AI đang generating
      if (this._currentState === AIState.IDLE || 
          this._currentState === AIState.THINKING) {
        this._transitionTo(AIState.GENERATING);
      }
    }
    this._changeAccumulator = 0;
  }

  /**
   * Reset idle timer - sau timeout sẽ quay về IDLE
   */
  private _resetIdleTimer(): void {
    if (this._idleTimer) {
      clearTimeout(this._idleTimer);
    }

    this._idleTimer = setTimeout(() => {
      if (this._currentState !== AIState.IDLE) {
        // Kiểm tra response time trước khi chuyển về IDLE
        const duration = this.currentStateDuration;
        
        if (duration >= AIStateMonitor.SLOW_THRESHOLD) {
          this._emitEvent('SLOW_RESPONSE', { duration });
        } else if (duration <= AIStateMonitor.FAST_THRESHOLD) {
          this._emitEvent('FAST_RESPONSE', { duration });
        }

        this._transitionTo(AIState.COMPLETED);

        // Sau completed ngắn, quay về idle
        setTimeout(() => {
          if (this._currentState === AIState.COMPLETED) {
            this._transitionTo(AIState.IDLE);
          }
        }, 3000);
      }
    }, AIStateMonitor.IDLE_TIMEOUT);
  }

  /**
   * Chuyển đổi trạng thái
   */
  private _transitionTo(newState: AIState): void {
    if (this._currentState === newState) {
      return;
    }

    const oldState = this._currentState;
    
    // Emit END event cho trạng thái cũ
    this._emitEndEvent(oldState);
    
    // Cập nhật trạng thái
    this._currentState = newState;
    this._stateStartTime = Date.now();

    // Emit START event cho trạng thái mới
    this._emitStartEvent(newState);
  }

  /**
   * Emit END event cho trạng thái
   */
  private _emitEndEvent(state: AIState): void {
    const eventMap: Partial<Record<AIState, AIStateEventType>> = {
      [AIState.GENERATING]: 'GENERATING_END',
      [AIState.THINKING]: 'THINKING_END',
      [AIState.REFACTORING]: 'REFACTORING_END',
      [AIState.DEBUGGING]: 'DEBUGGING_END',
    };

    const eventType = eventMap[state];
    if (eventType) {
      this._emitEvent(eventType);
    }
  }

  /**
   * Emit START event cho trạng thái
   */
  private _emitStartEvent(state: AIState): void {
    const eventMap: Record<AIState, AIStateEventType> = {
      [AIState.IDLE]: 'IDLE',
      [AIState.GENERATING]: 'GENERATING_START',
      [AIState.THINKING]: 'THINKING_START',
      [AIState.REFACTORING]: 'REFACTORING_START',
      [AIState.DEBUGGING]: 'DEBUGGING_START',
      [AIState.COMPLETED]: 'COMPLETED',
    };

    this._emitEvent(eventMap[state]);
  }

  /**
   * Emit event
   */
  private _emitEvent(type: AIStateEventType, payload?: Record<string, unknown>): void {
    const event: AIStateEvent = {
      type,
      timestamp: Date.now(),
      payload,
    };
    this._onStateChange.fire(event);
  }

  dispose(): void {
    if (this._changeTimer) {
      clearTimeout(this._changeTimer);
    }
    if (this._idleTimer) {
      clearTimeout(this._idleTimer);
    }
    this._onStateChange.dispose();
    this._disposables.forEach(d => d.dispose());
  }
}
