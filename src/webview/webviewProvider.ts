import * as vscode from 'vscode';
import { getWebviewContent } from './webviewContent';
import { AnimationManager } from '../animation/animationManager';

/**
 * AnimationWebviewProvider - Cung cấp Webview cho sidebar panel
 * 
 * Implements WebviewViewProvider để tích hợp vào Activity Bar
 */
export class AnimationWebviewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'funIdleAnimation.animationView';

  private _view?: vscode.WebviewView;
  private _animationManager: AnimationManager;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    animationManager: AnimationManager
  ) {
    this._animationManager = animationManager;
  }

  /**
   * Được gọi khi webview view được tạo
   */
  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): void {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri],
    };

    // Tạo HTML content
    webviewView.webview.html = getWebviewContent(
      webviewView.webview,
      this._extensionUri
    );

    // Gắn webview vào animation manager
    this._animationManager.setWebview(webviewView.webview);

    // Xử lý messages từ webview
    webviewView.webview.onDidReceiveMessage(
      (message) => this._handleWebviewMessage(message),
      undefined,
      []
    );

    // Khi view trở lại visible
    webviewView.onDidChangeVisibility(() => {
      if (webviewView.visible) {
        this._animationManager.setWebview(webviewView.webview);
      }
    });
  }

  /**
   * Xử lý messages từ webview
   */
  private _handleWebviewMessage(message: { command: string; data?: unknown }): void {
    switch (message.command) {
      case 'ready':
        // Webview đã sẵn sàng, gửi trạng thái hiện tại
        this._sendCurrentSettings();
        break;
      case 'userClick':
        // User click vào character
        vscode.commands.executeCommand('funIdleAnimation.handleUserClick', message.data);
        break;
      case 'userDrag':
        // User drag character
        vscode.commands.executeCommand('funIdleAnimation.handleUserDrag', message.data);
        break;
    }
  }

  /**
   * Gửi settings hiện tại đến webview
   */
  private _sendCurrentSettings(): void {
    const config = vscode.workspace.getConfiguration('funIdleAnimation');
    this._animationManager.updateSettings({
      enabled: config.get('enabled', true),
      theme: config.get('theme', 'cyberpunk'),
      soundEnabled: config.get('sound.enabled', false),
      soundVolume: config.get('sound.volume', 0.5),
      petEnabled: config.get('pet.enabled', true),
      miniScenesEnabled: config.get('miniScenes.enabled', true),
      progressBarEnabled: config.get('progressBar.enabled', true),
      aiVisualizationEnabled: config.get('aiVisualization.enabled', true),
      aiVisualizationType: config.get('aiVisualization.type', 'auto'),
      metricsEnabled: config.get('metrics.enabled', true),
    });
  }

  /**
   * Truy cập webview (nếu có)
   */
  public get webview(): vscode.Webview | undefined {
    return this._view?.webview;
  }
}
