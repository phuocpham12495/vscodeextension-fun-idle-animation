# 📖 Hướng Dẫn Cài Đặt - Fun Idle Animation

> Vai trò: **Kỹ Sư DevOps**
> Hướng dẫn cài đặt đầy đủ

---

## Yêu Cầu Tiên Quyết

| Phần mềm | Phiên bản tối thiểu | Kiểm tra |
|-----------|---------------------|----------|
| Node.js | 18.x | `node --version` |
| npm | 9.x | `npm --version` |
| VS Code | 1.85+ | `code --version` |
| TypeScript | 5.3+ | `npx tsc --version` |

---

## Cài Đặt Từ Source

```bash
# 1. Clone repository
git clone <repo-url>
cd fun-idle-animation

# 2. Cài đặt dependencies
npm install

# 3. Compile
npm run compile

# 4. Chạy Extension Development Host
# Nhấn F5 trong VSCode
```

## Cài Đặt Từ VSIX

```bash
# 1. Build VSIX package
npx -y @vscode/vsce package --allow-missing-repository --baseContentUrl https://github.com/user/repo --baseImagesUrl https://github.com/user/repo

# 2. Cài vào VSCode
code --install-extension fun-idle-animation-0.1.0.vsix

# Hoặc: VSCode → Ctrl+Shift+P → "Extensions: Install from VSIX..."
```

---

## Khởi Động Development

```bash
# Watch mode (auto-compile khi thay đổi)
npm run watch

# Lint code
npm run lint

# Build production
npm run vscode:prepublish
```

---

## Commands Reference

| Command | Mô tả | Shortcut |
|---------|-------|----------|
| `Fun Idle Animation: Show Animation Panel` | Mở panel animation | — |
| `Fun Idle Animation: Hide Animation Panel` | Ẩn panel | — |
| `Fun Idle Animation: Set AI State (Debug)` | Chọn state thủ công để test | — |
| `Fun Idle Animation: Switch Theme` | Đổi theme pack | — |
| `Fun Idle Animation: Toggle Sound` | Bật/tắt âm thanh | — |
| `Fun Idle Animation: Toggle Demo Mode` | Bật/tắt demo (random states mỗi 5s) | — |

---

## Settings Reference

| Setting | Type | Default | Mô tả |
|---------|------|---------|-------|
| `funIdleAnimation.enabled` | boolean | true | Bật/tắt extension |
| `funIdleAnimation.theme` | enum | cyberpunk | Theme: cyberpunk, medieval, anime, meme |
| `funIdleAnimation.sound.enabled` | boolean | false | Bật/tắt âm thanh (Web Audio API) |
| `funIdleAnimation.sound.volume` | number | 0.5 | Volume (0-1) |
| `funIdleAnimation.pet.enabled` | boolean | true | Hiện pet companion |
| `funIdleAnimation.miniScenes.enabled` | boolean | true | Hiện mini-scenes |
| `funIdleAnimation.progressBar.enabled` | boolean | true | Hiện progress bar |
| `funIdleAnimation.aiVisualization.enabled` | boolean | true | Hiện AI visualization |
| `funIdleAnimation.aiVisualization.type` | enum | auto | Loại viz: auto, neural, tokenFlow, codeTree |
| `funIdleAnimation.metrics.enabled` | boolean | true | Hiện productivity metrics |
| `funIdleAnimation.ai.agentIntegrationType` | enum | heuristic | Phương pháp phát hiện: heuristic, manual |

---

## Troubleshooting

| Vấn đề | Giải pháp |
|--------|-----------|
| Extension không hiện | Ctrl+Shift+P → "Show Animation Panel" |
| Animation không chạy | Kiểm tra `funIdleAnimation.enabled` = true |
| Không có âm thanh | Bật `funIdleAnimation.sound.enabled` + click vào webview |
| Build lỗi | Xóa `node_modules` → `npm install` → `npm run compile` |
| VSIX build lỗi link | Thêm `--baseContentUrl` flag |
| States không tự detect | Thử Demo Mode hoặc dùng "Set AI State" command |

---

## Cấu Trúc Dự Án

```
fun-idle-animation/
├── src/
│   ├── extension.ts              # Entry point
│   ├── ai-state/
│   │   ├── aiStateTypes.ts       # Types & enums
│   │   └── aiStateMonitor.ts     # Heuristic detection (5 methods)
│   ├── animation/
│   │   └── animationManager.ts   # State machine + queue
│   ├── webview/
│   │   ├── webviewProvider.ts    # Sidebar panel
│   │   └── webviewContent.ts     # HTML template (SVG robot + cat)
│   ├── theme/
│   │   └── themeEngine.ts        # Theme loading
│   ├── sound/
│   │   └── soundManager.ts       # Sound config
│   ├── metrics/
│   │   └── metricsCollector.ts   # Performance tracking
│   └── progress/
│       └── progressManager.ts    # Humorous progress bar
├── media/
│   ├── icons/extension-icon.svg
│   └── webview/
│       ├── main.js               # Client JS (28KB)
│       └── styles.css            # Animations + themes (14KB)
├── themes/
│   ├── cyberpunk/theme.json
│   └── medieval/theme.json
├── docs/                         # 9 Vietnamese docs
├── package.json
├── tsconfig.json
├── esbuild.js
└── .vscodeignore
```
