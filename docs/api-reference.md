# 📚 Tài Liệu API Reference - Fun Idle Animation

> Vai trò: **Người Viết Kỹ Thuật**
> Tài liệu tất cả API interfaces

---

## 1. Extension Commands

| Command ID | Tên hiển thị | Mô tả |
|------------|-------------|-------|
| `funIdleAnimation.show` | Show Animation Panel | Focus vào sidebar panel |
| `funIdleAnimation.hide` | Hide Animation Panel | Đóng sidebar |
| `funIdleAnimation.setState` | Set AI State (Debug) | QuickPick chọn state thủ công |
| `funIdleAnimation.nextTheme` | Switch Theme | QuickPick chọn theme |
| `funIdleAnimation.toggleSound` | Toggle Sound | Bật/tắt âm thanh |
| `funIdleAnimation.demoMode` | Toggle Demo Mode | Random states mỗi 5s (toggle) |
| `funIdleAnimation.handleUserClick` | (internal) | Xử lý click từ webview |
| `funIdleAnimation.handleUserDrag` | (internal) | Xử lý drag từ webview |

---

## 2. TypeScript Interfaces

### AIState Enum
```typescript
enum AIState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  THINKING = 'THINKING',
  REFACTORING = 'REFACTORING',
  DEBUGGING = 'DEBUGGING',
  COMPLETED = 'COMPLETED',
}
```

### AIStateEvent
```typescript
interface AIStateEvent {
  type: AIStateEventType;
  timestamp: number;
  payload?: Record<string, unknown>;
}

type AIStateEventType =
  | 'IDLE'
  | 'GENERATING_START' | 'GENERATING_END'
  | 'THINKING_START' | 'THINKING_END'
  | 'REFACTORING_START' | 'REFACTORING_END'
  | 'DEBUGGING_START' | 'DEBUGGING_END'
  | 'COMPLETED'
  | 'SLOW_RESPONSE' | 'FAST_RESPONSE';
```

### AIDataPoint
```typescript
interface AIDataPoint {
  timestamp: number;
  responseTime: number;
  state: AIState;
}
```

---

## 3. Module APIs

### AIStateMonitor
```typescript
class AIStateMonitor implements vscode.Disposable {
  readonly onStateChange: vscode.Event<AIStateEvent>;
  get currentState(): AIState;
  get currentStateDuration(): number;
  setState(state: AIState): void; // Manual override
  dispose(): void;
}
```

**5 Detection Methods:**
1. `onDidChangeTextDocument` — Text accumulator (>50 chars → GENERATING)
2. `onDidOpenTerminal` — Terminal → DEBUGGING
3. AI command interception — regex pattern matching
4. `withProgress` wrapper — Spinner → THINKING
5. `onDidChangeDiagnostics` — Diagnostics activity

### AnimationManager
```typescript
class AnimationManager implements vscode.Disposable {
  setWebview(webview: vscode.Webview): void;
  handleStateEvent(event: AIStateEvent): void;
  updateSettings(settings: Record<string, unknown>): void;
  setTheme(themeId: string, themeData: unknown): void;
  showMetrics(metrics: unknown): void;
  showProgress(message: string, progress: number): void;
  dispose(): void;
}
```

### ThemeEngine
```typescript
class ThemeEngine implements vscode.Disposable {
  setTheme(themeId: string): ThemeConfig | null;
  get currentTheme(): ThemeConfig | null;
  getAllThemes(): ThemeConfig[];
  dispose(): void;
}
```

### MetricsCollector
```typescript
class MetricsCollector implements vscode.Disposable {
  record(responseTime: number, state: AIState): void;
  getLatestSummary(): MetricsSummary | null;
  dispose(): void;
}
```

---

## 4. Webview Message Protocol

### Extension → Webview

| Command | Data | Mô tả |
|---------|------|-------|
| `setState` | `{ from: AIState, to: AIState, transitionDuration: number }` | Chuyển animation state |
| `stateEvent` | `AIStateEvent` | Forward event chi tiết (SLOW/FAST response) |
| `setTheme` | `{ themeId: string, themeData: object }` | Đổi theme |
| `setSettings` | `Record<string, unknown>` | Cập nhật toàn bộ settings |
| `showMetrics` | `MetricsSummary` | Hiện metrics overlay |
| `showProgress` | `{ message: string, progress: number }` | Cập nhật progress bar |

### Webview → Extension

| Command | Data | Mô tả |
|---------|------|-------|
| `ready` | — | Webview đã load xong, yêu cầu settings |
| `userClick` | `{ x, y }` | User click vào character |
| `userDrag` | `{ x, y }` | User kéo thả character |

---

## 5. Configuration Schema (12 settings)

| Key | Type | Default | Enum Values |
|-----|------|---------|-------------|
| `funIdleAnimation.enabled` | boolean | true | — |
| `funIdleAnimation.theme` | string | cyberpunk | cyberpunk, medieval, anime, meme |
| `funIdleAnimation.sound.enabled` | boolean | false | — |
| `funIdleAnimation.sound.volume` | number | 0.5 | 0-1 |
| `funIdleAnimation.pet.enabled` | boolean | true | — |
| `funIdleAnimation.miniScenes.enabled` | boolean | true | — |
| `funIdleAnimation.progressBar.enabled` | boolean | true | — |
| `funIdleAnimation.aiVisualization.enabled` | boolean | true | — |
| `funIdleAnimation.aiVisualization.type` | string | auto | auto, neural, tokenFlow, codeTree |
| `funIdleAnimation.metrics.enabled` | boolean | true | — |
| `funIdleAnimation.ai.agentIntegrationType` | string | heuristic | heuristic, manual |

---

## 6. Web Audio API Sound Effects

| Function | Trigger | Technique |
|----------|---------|-----------|
| `playKeyboardSound()` | GENERATING (80-200ms intervals) | Square wave 800-1200Hz, 50ms burst |
| `playMagicChime()` | COMPLETED | Sine arpeggio C5→E5→G5→C6, 500ms |
| `startLofi()` | IDLE / THINKING | 110Hz sine + 0.2Hz LFO, continuous |
| `stopLofi()` | State change | 500ms fadeout |

---

## 7. Context Menus

| Location | Command | Group |
|----------|---------|-------|
| view/title (panel header) | Switch Theme | navigation |
| view/title (panel header) | Toggle Sound | navigation |
| view/title (panel header) | Set AI State | 1_state |
