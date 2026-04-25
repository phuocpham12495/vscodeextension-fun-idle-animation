import * as vscode from 'vscode';
import { AIState, AIStateEvent } from '../ai-state/aiStateTypes';

/**
 * AnimationManager - Điều phối hiển thị animation dựa trên AI state
 * 
 * Quản lý state machine, transition queue, và giao tiếp với webview
 */
export class AnimationManager implements vscode.Disposable {
  private _currentState: AIState = AIState.IDLE;
  private _transitionQueue: AIState[] = [];
  private _isTransitioning = false;
  private _webview: vscode.Webview | undefined;
  private _disposables: vscode.Disposable[] = [];

  /** Thời gian transition animation (ms) */
  private static readonly TRANSITION_DURATION = 500;

  constructor() {}

  /**
   * Gắn webview để giao tiếp
   */
  public setWebview(webview: vscode.Webview): void {
    this._webview = webview;
  }

  /**
   * Xử lý AI state event
   */
  public handleStateEvent(event: AIStateEvent): void {
    const newState = this._eventToState(event);
    if (newState && newState !== this._currentState) {
      this._queueTransition(newState);
    }

    // Forward event trực tiếp đến webview cho chi tiết phụ
    this._sendToWebview('stateEvent', event);
  }

  /**
   * Chuyển đổi event type sang AI state
   */
  private _eventToState(event: AIStateEvent): AIState | null {
    switch (event.type) {
      case 'IDLE':
        return AIState.IDLE;
      case 'GENERATING_START':
        return AIState.GENERATING;
      case 'THINKING_START':
        return AIState.THINKING;
      case 'REFACTORING_START':
        return AIState.REFACTORING;
      case 'DEBUGGING_START':
        return AIState.DEBUGGING;
      case 'COMPLETED':
        return AIState.COMPLETED;
      case 'GENERATING_END':
      case 'THINKING_END':
      case 'REFACTORING_END':
      case 'DEBUGGING_END':
        return AIState.COMPLETED;
      default:
        return null;
    }
  }

  /**
   * Thêm transition vào queue để tránh flickering
   */
  private _queueTransition(state: AIState): void {
    this._transitionQueue.push(state);
    if (!this._isTransitioning) {
      this._processQueue();
    }
  }

  /**
   * Xử lý transition queue
   */
  private async _processQueue(): Promise<void> {
    this._isTransitioning = true;

    while (this._transitionQueue.length > 0) {
      // Lấy state cuối cùng trong queue (skip intermediate states)
      const targetState = this._transitionQueue.pop()!;
      this._transitionQueue = [];

      if (targetState !== this._currentState) {
        await this._performTransition(targetState);
      }
    }

    this._isTransitioning = false;
  }

  /**
   * Thực hiện transition animation
   */
  private async _performTransition(newState: AIState): Promise<void> {
    // Gửi lệnh transition đến webview
    this._sendToWebview('setState', {
      from: this._currentState,
      to: newState,
      transitionDuration: AnimationManager.TRANSITION_DURATION,
    });

    this._currentState = newState;

    // Chờ transition hoàn thành
    await new Promise(resolve => 
      setTimeout(resolve, AnimationManager.TRANSITION_DURATION)
    );
  }

  /**
   * Gửi message đến webview
   */
  private _sendToWebview(command: string, data?: unknown): void {
    if (this._webview) {
      this._webview.postMessage({ command, data });
    }
  }

  /**
   * Cập nhật settings cho webview
   */
  public updateSettings(settings: Record<string, unknown>): void {
    this._sendToWebview('setSettings', settings);
  }

  /**
   * Đổi theme
   */
  public setTheme(themeId: string, themeData: unknown): void {
    this._sendToWebview('setTheme', { themeId, themeData });
  }

  /**
   * Hiển thị metrics
   */
  public showMetrics(metrics: unknown): void {
    this._sendToWebview('showMetrics', metrics);
  }

  /**
   * Hiển thị progress bar
   */
  public showProgress(message: string, progress: number): void {
    this._sendToWebview('showProgress', { message, progress });
  }

  dispose(): void {
    this._disposables.forEach(d => d.dispose());
  }
}
