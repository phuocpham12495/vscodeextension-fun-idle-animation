import * as vscode from 'vscode';
import { AIStateMonitor } from './ai-state/aiStateMonitor';
import { AIState } from './ai-state/aiStateTypes';
import { AnimationManager } from './animation/animationManager';
import { AnimationWebviewProvider } from './webview/webviewProvider';
import { ThemeEngine } from './theme/themeEngine';
import { SoundManager } from './sound/soundManager';
import { MetricsCollector } from './metrics/metricsCollector';
import { ProgressManager } from './progress/progressManager';

/**
 * Extension Entry Point
 * Khởi tạo tất cả modules và kết nối chúng lại với nhau
 */
export function activate(context: vscode.ExtensionContext): void {
  console.log('Fun Idle Animation: Activating extension...');

  // === Khởi tạo Core Modules ===
  const aiStateMonitor = new AIStateMonitor();
  const animationManager = new AnimationManager();
  const themeEngine = new ThemeEngine(context.extensionPath);
  const soundManager = new SoundManager();
  const metricsCollector = new MetricsCollector(context);
  const progressManager = new ProgressManager(animationManager);

  // === Khởi tạo Webview Provider ===
  const webviewProvider = new AnimationWebviewProvider(
    context.extensionUri,
    animationManager
  );

  // Đăng ký Webview Provider
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      AnimationWebviewProvider.viewType,
      webviewProvider
    )
  );

  // === Status Bar Item (phải tạo trước onStateChange callback) ===
  const statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  statusBarItem.text = '$(smiley) Fun Idle';
  statusBarItem.tooltip = 'Fun Idle Animation - Click to show panel';
  statusBarItem.command = 'funIdleAnimation.show';
  statusBarItem.show();
  context.subscriptions.push(statusBarItem);

  // === Kết nối AI State Monitor → Animation Manager ===
  let stateStartTime = Date.now();

  context.subscriptions.push(
    aiStateMonitor.onStateChange((event) => {
      // Forward event đến animation manager
      animationManager.handleStateEvent(event);

      // Update status bar icon theo state hiện tại
      const stateIcons: Record<string, string> = {
        'IDLE': '$(smiley) Idle',
        'GENERATING_START': '$(zap) Generating',
        'THINKING_START': '$(brain) Thinking',
        'REFACTORING_START': '$(wrench) Refactoring',
        'DEBUGGING_START': '$(bug) Debugging',
        'COMPLETED': '$(check) Done',
      };
      if (stateIcons[event.type]) {
        statusBarItem.text = stateIcons[event.type];
      }

      // Xử lý metrics khi hoàn thành
      if (event.type === 'COMPLETED') {
        const duration = Date.now() - stateStartTime;
        metricsCollector.record(duration, AIState.COMPLETED);
        const summary = metricsCollector.getLatestSummary();
        if (summary) {
          animationManager.showMetrics(summary);
        }
        progressManager.complete();
      }

      // Bắt đầu progress khi AI bắt đầu hoạt động
      if (event.type === 'GENERATING_START' || event.type === 'THINKING_START' ||
          event.type === 'REFACTORING_START' || event.type === 'DEBUGGING_START') {
        stateStartTime = Date.now();
        const theme = themeEngine.currentTheme;
        progressManager.start(theme?.progressMessages);
      }

      // Dừng progress khi quay về idle
      if (event.type === 'IDLE') {
        progressManager.stop();
        statusBarItem.text = '$(smiley) Fun Idle';
      }
    })
  );

  // === Đăng ký Commands ===

  // Show animation panel
  context.subscriptions.push(
    vscode.commands.registerCommand('funIdleAnimation.show', () => {
      vscode.commands.executeCommand('funIdleAnimation.animationView.focus');
    })
  );

  // Hide animation panel
  context.subscriptions.push(
    vscode.commands.registerCommand('funIdleAnimation.hide', () => {
      // Minimize the view
      vscode.commands.executeCommand('workbench.action.closeSidebar');
    })
  );

  // Demo Mode - cycle random states every 5 seconds
  let demoInterval: NodeJS.Timeout | undefined;
  context.subscriptions.push(
    vscode.commands.registerCommand('funIdleAnimation.demoMode', () => {
      if (demoInterval) {
        // Stop demo mode
        clearInterval(demoInterval);
        demoInterval = undefined;
        aiStateMonitor.setState(AIState.IDLE);
        vscode.window.showInformationMessage('🎮 Demo Mode: OFF');
        statusBarItem.text = '$(smiley) Fun Idle';
      } else {
        // Start demo mode
        const demoStates = [
          AIState.IDLE,
          AIState.GENERATING,
          AIState.THINKING,
          AIState.REFACTORING,
          AIState.DEBUGGING,
          AIState.COMPLETED,
        ];
        vscode.window.showInformationMessage('🎮 Demo Mode: ON — Cycling states every 5s');

        // Set first random state immediately
        const first = demoStates[Math.floor(Math.random() * demoStates.length)];
        aiStateMonitor.setState(first);

        demoInterval = setInterval(() => {
          const randomState = demoStates[Math.floor(Math.random() * demoStates.length)];
          aiStateMonitor.setState(randomState);
        }, 5000);
      }
    })
  );

  // Set AI State (Debug command)
  context.subscriptions.push(
    vscode.commands.registerCommand('funIdleAnimation.setState', async () => {
      const states = Object.values(AIState);
      const selected = await vscode.window.showQuickPick(states, {
        placeHolder: 'Select AI State (Debug)',
        title: 'Fun Idle Animation: Set State',
      });
      if (selected) {
        aiStateMonitor.setState(selected as AIState);
      }
    })
  );

  // Switch Theme
  context.subscriptions.push(
    vscode.commands.registerCommand('funIdleAnimation.nextTheme', async () => {
      const themes = themeEngine.getAllThemes();
      const items = themes.map(t => ({
        label: t.name,
        description: `by ${t.author}`,
        id: t.id,
      }));
      const selected = await vscode.window.showQuickPick(items, {
        placeHolder: 'Select Theme',
        title: 'Fun Idle Animation: Change Theme',
      });
      if (selected) {
        const theme = themeEngine.setTheme(selected.id);
        if (theme) {
          animationManager.setTheme(selected.id, theme);
          // Lưu vào settings
          vscode.workspace.getConfiguration('funIdleAnimation')
            .update('theme', selected.id, vscode.ConfigurationTarget.Global);
          vscode.window.showInformationMessage(
            `🎨 Theme changed to ${theme.name}!`
          );
        }
      }
    })
  );

  // Toggle Sound
  context.subscriptions.push(
    vscode.commands.registerCommand('funIdleAnimation.toggleSound', () => {
      const config = vscode.workspace.getConfiguration('funIdleAnimation');
      const current = config.get<boolean>('sound.enabled', false);
      config.update('sound.enabled', !current, vscode.ConfigurationTarget.Global);
      soundManager.setEnabled(!current);
      vscode.window.showInformationMessage(
        `🔊 Sound ${!current ? 'enabled' : 'disabled'}`
      );
    })
  );

  // Handle user click from webview (no-op, just prevents console error)
  context.subscriptions.push(
    vscode.commands.registerCommand('funIdleAnimation.handleUserClick', (_data) => {
      // Click effects are handled in the webview itself
    })
  );

  // Handle user drag from webview (no-op, just prevents console error)
  context.subscriptions.push(
    vscode.commands.registerCommand('funIdleAnimation.handleUserDrag', (_data) => {
      // Drag effects are handled in the webview itself
    })
  );

  // === Lắng nghe thay đổi settings ===
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('funIdleAnimation')) {
        const config = vscode.workspace.getConfiguration('funIdleAnimation');

        // Update sound
        soundManager.setEnabled(config.get('sound.enabled', false));
        soundManager.setVolume(config.get('sound.volume', 0.5));

        // Update theme
        const themeId = config.get<string>('theme', 'cyberpunk');
        const theme = themeEngine.setTheme(themeId);
        if (theme) {
          animationManager.setTheme(themeId, theme);
        }

        // Update settings cho webview
        animationManager.updateSettings({
          enabled: config.get('enabled', true),
          theme: themeId,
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
    })
  );

  // === Áp dụng settings ban đầu ===
  const config = vscode.workspace.getConfiguration('funIdleAnimation');
  soundManager.setEnabled(config.get('sound.enabled', false));
  soundManager.setVolume(config.get('sound.volume', 0.5));
  const initialTheme = config.get<string>('theme', 'cyberpunk');
  themeEngine.setTheme(initialTheme);

  // === Đăng ký cleanup ===
  context.subscriptions.push(
    aiStateMonitor,
    animationManager,
    themeEngine,
    metricsCollector
  );

  // === Send initial settings to webview ===
  animationManager.updateSettings({
    enabled: config.get('enabled', true),
    theme: initialTheme,
    soundEnabled: config.get('sound.enabled', false),
    soundVolume: config.get('sound.volume', 0.5),
    petEnabled: config.get('pet.enabled', true),
    miniScenesEnabled: config.get('miniScenes.enabled', true),
    progressBarEnabled: config.get('progressBar.enabled', true),
    aiVisualizationEnabled: config.get('aiVisualization.enabled', true),
    aiVisualizationType: config.get('aiVisualization.type', 'auto'),
    metricsEnabled: config.get('metrics.enabled', true),
  });

  console.log('Fun Idle Animation: Extension activated successfully! 🎉');
}

export function deactivate(): void {
  console.log('Fun Idle Animation: Extension deactivated.');
}

