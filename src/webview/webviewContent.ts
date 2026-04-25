import * as vscode from 'vscode';

/**
 * Tạo HTML content cho Webview panel
 */
export function getWebviewContent(
  webview: vscode.Webview,
  extensionUri: vscode.Uri
): string {
  const stylesUri = webview.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, 'media', 'webview', 'styles.css')
  );
  const scriptUri = webview.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, 'media', 'webview', 'main.js')
  );
  const nonce = getNonce();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}'; img-src ${webview.cspSource} data:;">
  <link href="${stylesUri}" rel="stylesheet">
  <title>Fun Idle Animation</title>
</head>
<body>
  <div id="animation-container" class="theme-cyberpunk">
    <div id="bg-effects" class="bg-effects">
      <div class="particle" style="--delay:0s;--x:20%"></div>
      <div class="particle" style="--delay:1s;--x:40%"></div>
      <div class="particle" style="--delay:2s;--x:60%"></div>
      <div class="particle" style="--delay:3s;--x:80%"></div>
      <div class="particle" style="--delay:0.5s;--x:10%"></div>
      <div class="particle" style="--delay:1.5s;--x:50%"></div>
      <div class="particle" style="--delay:2.5s;--x:70%"></div>
      <div class="particle" style="--delay:3.5s;--x:90%"></div>
    </div>
    <div id="ai-visualization" class="ai-visualization hidden">
      <canvas id="neural-canvas" width="300" height="150"></canvas>
    </div>
    <div id="main-character" class="character-container" draggable="false">
      <div class="character-glow"></div>
      <svg id="character-svg" class="character" viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" class="grad-start"/><stop offset="100%" class="grad-end"/></linearGradient>
          <filter id="glow"><feGaussianBlur stdDeviation="3" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <filter id="shadow"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-opacity="0.3"/></filter>
        </defs>
        <g class="antenna"><line x1="60" y1="18" x2="60" y2="5" stroke="var(--char-accent)" stroke-width="2"/><circle cx="60" cy="4" r="4" fill="var(--char-accent)" filter="url(#glow)" class="antenna-ball"/></g>
        <rect x="30" y="18" width="60" height="45" rx="12" ry="12" fill="url(#bodyGrad)" filter="url(#shadow)" class="head"/>
        <g class="eyes"><circle cx="45" cy="38" r="7" fill="var(--char-bg)"/><circle cx="75" cy="38" r="7" fill="var(--char-bg)"/><circle cx="45" cy="38" r="4" fill="var(--char-eye)" class="left-eye"/><circle cx="75" cy="38" r="4" fill="var(--char-eye)" class="right-eye"/><circle cx="47" cy="36" r="1.5" fill="white" opacity="0.8"/><circle cx="77" cy="36" r="1.5" fill="white" opacity="0.8"/></g>
        <g class="mouth"><path d="M 48 50 Q 60 58 72 50" fill="none" stroke="var(--char-accent)" stroke-width="2" stroke-linecap="round" class="mouth-path"/></g>
        <rect x="35" y="67" width="50" height="40" rx="8" fill="url(#bodyGrad)" filter="url(#shadow)" class="body"/>
        <circle cx="60" cy="82" r="6" fill="var(--char-accent)" opacity="0.8" class="chest-light" filter="url(#glow)"/>
        <g class="arms"><rect x="20" y="70" width="12" height="30" rx="6" fill="url(#bodyGrad)" class="left-arm"/><rect x="88" y="70" width="12" height="30" rx="6" fill="url(#bodyGrad)" class="right-arm"/></g>
        <g class="legs"><rect x="40" y="109" width="14" height="22" rx="5" fill="url(#bodyGrad)" class="left-leg"/><rect x="66" y="109" width="14" height="22" rx="5" fill="url(#bodyGrad)" class="right-leg"/></g>
        <g class="state-overlay thinking-overlay" style="display:none"><text x="90" y="15" font-size="16" fill="var(--char-accent)">?</text><text x="100" y="28" font-size="12" fill="var(--char-accent)">?</text></g>
        <g class="state-overlay generating-overlay" style="display:none"><polygon points="95,75 100,65 105,75 98,70 102,70" fill="var(--char-accent)" class="spark spark-1"/><polygon points="15,80 20,70 25,80 18,75 22,75" fill="var(--char-accent)" class="spark spark-2"/></g>
        <g class="state-overlay debugging-overlay" style="display:none"><g class="magnifier"><circle cx="100" cy="45" r="10" fill="none" stroke="var(--char-accent)" stroke-width="2"/><line x1="107" y1="52" x2="115" y2="60" stroke="var(--char-accent)" stroke-width="2.5" stroke-linecap="round"/></g></g>
        <g class="state-overlay refactoring-overlay" style="display:none"><rect x="95" y="60" width="6" height="20" rx="1" fill="#8B6914" class="hammer-handle"/><rect x="90" y="55" width="16" height="8" rx="2" fill="#888" class="hammer-head"/></g>
      </svg>
      <div class="click-effect hidden"></div>
    </div>
    <div id="pet-companion" class="pet-container">
      <svg class="pet" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
        <g class="pet-body"><polygon points="12,20 18,5 24,20" fill="var(--pet-color)"/><polygon points="36,20 42,5 48,20" fill="var(--pet-color)"/><circle cx="30" cy="28" r="16" fill="var(--pet-color)"/><ellipse cx="24" cy="26" rx="3" ry="3.5" fill="var(--char-bg)"/><ellipse cx="36" cy="26" rx="3" ry="3.5" fill="var(--char-bg)"/><circle cx="24" cy="26" r="2" fill="var(--pet-eye)" class="pet-pupil-left"/><circle cx="36" cy="26" r="2" fill="var(--pet-eye)" class="pet-pupil-right"/><polygon points="28,31 32,31 30,33" fill="var(--pet-nose)"/><line x1="10" y1="30" x2="22" y2="30" stroke="var(--pet-whisker)" stroke-width="0.8"/><line x1="10" y1="34" x2="22" y2="32" stroke="var(--pet-whisker)" stroke-width="0.8"/><line x1="38" y1="30" x2="50" y2="30" stroke="var(--pet-whisker)" stroke-width="0.8"/><line x1="38" y1="32" x2="50" y2="34" stroke="var(--pet-whisker)" stroke-width="0.8"/><ellipse cx="30" cy="48" rx="12" ry="10" fill="var(--pet-color)"/><path d="M 42 48 Q 55 35 50 25" fill="none" stroke="var(--pet-color)" stroke-width="4" stroke-linecap="round" class="pet-tail"/></g>
        <g class="pet-mood" style="display:none"><text x="30" y="8" font-size="10" text-anchor="middle" class="mood-emoji"></text></g>
      </svg>
      <div class="pet-speech-bubble hidden"><span class="pet-speech-text"></span></div>
    </div>
    <div id="mini-scene" class="mini-scene hidden"><div class="scene-content"></div><div class="scene-label"></div></div>
    <div id="progress-bar" class="progress-container hidden">
      <div class="progress-track"><div class="progress-fill"></div><div class="progress-glow"></div></div>
      <div class="progress-message">Initializing awesomeness...</div>
    </div>
    <div id="metrics-display" class="metrics-container hidden">
      <div class="metrics-header">📊 Performance</div>
      <div class="metric-item"><span class="metric-label">Response Time</span><span class="metric-value" id="metric-time">--</span></div>
      <div class="metric-item"><span class="metric-label">Tokens</span><span class="metric-value" id="metric-tokens">--</span></div>
      <div class="metric-item"><span class="metric-label">vs Average</span><span class="metric-value" id="metric-comparison">--</span></div>
    </div>
    <div id="state-label" class="state-label"><span class="state-icon">💤</span><span class="state-text">Idle</span></div>
  </div>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
}

function getNonce(): string {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}
