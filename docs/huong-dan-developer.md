# 👨‍💻 Hướng Dẫn Developer - Fun Idle Animation

> Vai trò: **Mentor Lập Trình Viên Cao Cấp**

---

## 1. Điểm Vào → Duyệt Cây Component

### Entry Point: `src/extension.ts`

```typescript
// activate() khởi tạo 7 modules theo thứ tự:
1. AIStateMonitor      // Phát hiện AI state (5 phương pháp)
2. AnimationManager    // State machine + transition queue
3. ThemeEngine         // Load themes từ themes/ directory
4. SoundManager        // Cấu hình âm thanh
5. MetricsCollector    // Thu thập response time
6. ProgressManager     // Simulated progress bar
7. WebviewProvider     // Sidebar panel (Activity Bar)
```

### Component Tree
```
Extension (activate)
├── StatusBarItem ─── "$(smiley) Fun Idle" (cập nhật theo state)
├── AIStateMonitor
│   ├── onDidChangeTextDocument (>50 chars → GENERATING)
│   ├── onDidOpenTerminal (→ DEBUGGING)
│   ├── Command Interception (generate/refactor/debug/explain)
│   ├── withProgress Wrapper (→ THINKING)
│   └── onDidChangeDiagnostics
├── AnimationManager
│   ├── State Machine (6 states)
│   ├── Transition Queue (anti-flicker)
│   └── Webview Communication (postMessage)
├── WebviewProvider (sidebar)
│   ├── webviewContent.ts (HTML template)
│   │   ├── SVG Robot Character (inline, themeable)
│   │   ├── SVG Cat Pet (inline, with mood/speech)
│   │   ├── Canvas (neural/token/tree visualizations)
│   │   ├── Mini-Scene Container
│   │   ├── Progress Bar
│   │   └── Metrics Display
│   └── main.js (client-side logic)
│       ├── applyState() → CSS class + overlays
│       ├── handleSound() → Web Audio API
│       ├── handleAIVisualization() → 3 canvas renderers
│       ├── handlePetReaction() → mood + speech
│       ├── handleMiniScene() → random scenes
│       └── handleProgressBar() → simulated fill
├── ThemeEngine
│   └── themes/{id}/theme.json
├── MetricsCollector
│   └── globalState persistence (max 100 points)
└── ProgressManager
    └── 20 humorous messages
```

---

## 2. Luồng Quản Lý State

```
┌─────────────────┐
│ AI Agent Action  │ (typing, commands, progress spinners)
└────────┬────────┘
         ▼
┌─────────────────┐
│ AIStateMonitor   │ Heuristic detection (5 methods)
│ _transitionTo()  │
└────────┬────────┘
         ▼ emits AIStateEvent
┌─────────────────┐
│ extension.ts     │ onStateChange callback
│ - statusBarItem  │ Update icon + text
│ - metrics        │ Record if COMPLETED
│ - progress       │ Start/stop progress
└────────┬────────┘
         ▼ handleStateEvent()
┌─────────────────┐
│ AnimationManager │ Queue + deduplicate
│ _processQueue()  │
└────────┬────────┘
         ▼ postMessage('setState')
┌─────────────────┐
│ Webview (main.js)│ applyState(newState)
│ - CSS classes    │ Animation triggers
│ - SVG overlays   │ State-specific visuals
│ - Canvas viz     │ Neural/Token/Tree
│ - Pet reaction   │ Mood + speech bubble
│ - Sound          │ Web Audio API
│ - Progress       │ Humorous messages
│ - Mini-scene     │ Random scenes
└─────────────────┘
```

---

## 3. Chiến Lược Dữ Liệu

### Settings Flow
```
VSCode Settings (package.json contributes.configuration)
  → onDidChangeConfiguration listener
    → animationManager.updateSettings()
      → postMessage('setSettings') → webview
```

### Metrics Persistence
```
COMPLETED event → metricsCollector.record(duration, state)
  → context.globalState.update('metrics', [...history, newPoint])
  → animationManager.showMetrics(summary)
    → postMessage('showMetrics') → webview overlay
```

### Theme Loading
```
ThemeEngine.setTheme(id)
  → fs.readFileSync(`themes/${id}/theme.json`)
  → animationManager.setTheme(id, data)
    → postMessage('setTheme') → CSS class swap
```

---

## 4. Các Mẫu Thiết Kế

| Pattern | Áp dụng | Lý do |
|---------|---------|-------|
| Observer | AIStateMonitor → EventEmitter | Loose coupling |
| State Machine | AnimationManager + main.js | Quản lý transitions |
| Queue | AnimationManager._transitionQueue | Anti-flicker |
| Monkey Patch | Command + withProgress interception | Detect AI activity |
| Singleton | AudioContext trong webview | Reuse audio resources |
| Strategy | 3 visualization types + auto-cycle | Configurable rendering |

---

## 5. Mở Rộng

### Thêm State Mới
1. Thêm vào `AIState` enum trong `aiStateTypes.ts`
2. Thêm CSS animation trong `styles.css`
3. Thêm SVG overlay trong `webviewContent.ts`
4. Thêm config entry trong `stateConfig` trong `main.js`
5. Thêm pet reaction trong `handlePetReaction()`

### Thêm Theme Mới
1. Tạo `themes/{id}/theme.json`
2. Thêm CSS variables block `.theme-{id}` trong `styles.css`
3. Thêm vào enum trong `package.json`

### Thêm Visualization Mới
1. Thêm `startNewVizAnimation()` trong `main.js`
2. Thêm vào `VIZ_TYPES` array
3. Thêm case trong `startVisualization()`
4. Thêm enum value trong `package.json` setting

### Thêm Sound Mới
1. Tạo function synthesizer trong `main.js` (Web Audio API)
2. Thêm case trong `handleSound()`
