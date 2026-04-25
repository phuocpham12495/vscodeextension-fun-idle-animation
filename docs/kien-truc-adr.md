# 🏗️ Bản Ghi Quyết Định Kiến Trúc (ADR) - Fun Idle Animation

> Vai trò: **Kiểm Toán Kiến Trúc**
> Ghi nhận các quyết định kiến trúc cho mỗi module

---

## ADR-001: Mẫu Thiết Kế Tổng Thể

**Trạng thái:** Chấp nhận
**Ngày:** 2026-04-23

### Bối cảnh
Extension cần hiển thị animations phức tạp trong VSCode, phản ứng với trạng thái AI agent, và cho phép user tùy chỉnh.

### Quyết định
Sử dụng **Event-Driven Architecture** kết hợp **Observer Pattern**:
- `AIStateMonitor` → EventEmitter (Publisher)
- `AnimationManager` → Subscriber
- `MetricsCollector` → Subscriber
- `ProgressManager` → Subscriber

### Lý do
- Loose coupling giữa các module
- Dễ thêm subscriber mới
- Phù hợp với VSCode Extension API (event-based)

### Đánh đổi
- ✅ Extensible, maintainable
- ❌ Debug khó hơn (event flow không tuyến tính)
- ❌ Có thể có race condition nếu không cẩn thận

---

## ADR-002: UI Layer - Webview API

**Trạng thái:** Chấp nhận

### Quyết định
Sử dụng `WebviewViewProvider` (sidebar panel) thay vì `WebviewPanel` (tab).

### Lý do
- Luôn hiển thị bên cạnh code (không cần tab riêng)
- Tích hợp vào Activity Bar
- Không chiếm diện tích editor

### Đánh đổi
- ✅ Không chiếm workspace
- ❌ Kích thước giới hạn (sidebar width)
- ❌ Webview bị destroy khi hidden

---

## ADR-003: Animation Technology - CSS + SVG

**Trạng thái:** Chấp nhận

### Các phương án xem xét

| Phương án | Ưu điểm | Nhược điểm |
|-----------|---------|------------|
| **CSS + SVG** ✅ | Nhẹ, GPU accelerated, themeable | Giới hạn phức tạp |
| Lottie | Smooth, designer-friendly | 50KB+ library, file JSON lớn |
| Canvas 2D | Flexible | CPU intensive, code phức tạp |
| GIF | Đơn giản | File lớn, không themeable |

### Quyết định
CSS animations + inline SVG cho character/pet, Canvas 2D cho AI visualizations.

### Lý do
- Zero dependency cho character animations
- SVG inline → thay đổi color qua CSS variables → hỗ trợ theme switching
- Canvas 2D cho neural/token/tree → dynamic rendering linh hoạt hơn SVG
- CSS animations → GPU accelerated → hiệu năng tốt

---

## ADR-004: State Detection - Heuristic Approach

**Trạng thái:** Chấp nhận (cập nhật 2026-04-25)

### Quyết định
Sử dụng heuristic detection đa tầng thay vì direct API integration.

### Chiến lược phát hiện (5 phương pháp)

| Signal | State suy luận | Phương pháp |
|--------|---------------|-------------|
| >50 ký tự thay đổi/giây | GENERATING | `onDidChangeTextDocument` accumulator |
| Terminal mở | DEBUGGING | `onDidOpenTerminal` listener |
| Diagnostics thay đổi | DEBUGGING | `onDidChangeDiagnostics` listener |
| AI commands (generate/refactor/debug/explain) | Matching state | Command execution interception |
| `vscode.window.withProgress` calls | THINKING | withProgress API wrapper |
| 5s không hoạt động | IDLE | Idle timer |
| >10s response | SLOW_RESPONSE | Duration threshold |
| <2s response | FAST_RESPONSE | Duration threshold |

### Đánh đổi
- ✅ Hoạt động với mọi AI agent (Claude, Cursor, Copilot, Antigravity)
- ✅ 5 phương pháp phát hiện song song
- ❌ Không 100% chính xác (heuristic)
- ✅ Có manual override qua Command Palette
- ✅ Demo mode để test tất cả states

---

## ADR-005: Build Tool - esbuild

**Trạng thái:** Chấp nhận

### Quyết định
Sử dụng esbuild thay vì webpack.

| Tiêu chí | esbuild | webpack |
|----------|---------|---------| 
| Build time | ~100ms | ~3-5s |
| Config | 30 dòng | 50+ dòng |
| Bundle size | Tương đương | Tương đương |
| Plugin ecosystem | Ít hơn | Rất phong phú |

### Lý do
- Build nhanh gấp 10-100x
- Config đơn giản
- Đủ cho VSCode extension (không cần plugin phức tạp)

---

## ADR-006: Theme System - CSS Variables + JSON Config

**Trạng thái:** Chấp nhận

### Quyết định
- Themes được định nghĩa qua CSS variables trong styles.css
- Theme metadata lưu trong `themes/{id}/theme.json`
- Switching theme = thay đổi CSS class trên container

### Cấu trúc theme
```
themes/
├── cyberpunk/
│   └── theme.json    # metadata + progress messages
├── medieval/
│   └── theme.json
├── anime/            # (CSS-only, built-in)
└── meme/             # (CSS-only, built-in)
```

### Lý do
- CSS variables → instant theme switch, zero flicker
- JSON config → dễ mở rộng cho community themes
- 4 themes built-in, tất cả qua CSS

---

## ADR-007: Data Persistence - VSCode GlobalState

**Trạng thái:** Chấp nhận

### Quyết định
Sử dụng `context.globalState` cho metrics history.

### Lý do
- Built-in VSCode API, không cần file I/O
- Persist across sessions
- Giới hạn 100 data points để tránh memory leak
- Tự động sync nếu dùng Settings Sync

---

## ADR-008: Sound System - Web Audio API Synthesis

**Trạng thái:** Chấp nhận
**Ngày:** 2026-04-25

### Bối cảnh
Cần âm thanh phản hồi cho các trạng thái AI mà không cần tải file âm thanh.

### Quyết định
Sử dụng Web Audio API synthesis trực tiếp trong webview thay vì tải file MP3/OGG.

### Các loại âm thanh

| State | Âm thanh | Kỹ thuật |
|-------|---------|----------|
| GENERATING | Mechanical keyboard clicks | Square wave, 800-1200Hz, 50ms burst |
| COMPLETED | Magic chime | Sine wave arpeggio C5-E5-G5-C6 |
| IDLE/THINKING | Lo-fi ambient hum | 110Hz sine + LFO modulation |

### Đánh đổi
- ✅ Zero file dependencies (không cần assets âm thanh)
- ✅ Kích thước package nhỏ
- ✅ Tùy chỉnh volume qua settings
- ❌ Âm thanh synthesized đơn giản hơn recorded audio
- ❌ Cần user gesture để khởi tạo AudioContext (browser policy)

---

## ADR-009: AI Command Interception

**Trạng thái:** Chấp nhận
**Ngày:** 2026-04-25

### Bối cảnh
Heuristic detection chỉ dựa vào text changes là chưa đủ. Cần bắt thêm AI commands.

### Quyết định
Wrap `vscode.commands.executeCommand` và `vscode.window.withProgress` để intercept.

### Pattern matching

| Regex Pattern | State |
|---------------|-------|
| `/generate\|completion\|inline\.accept\|copilot\.generate/i` | GENERATING |
| `/refactor\|rename\|extract\|inline/i` | REFACTORING |
| `/debug\|breakpoint\|step\|diagnose/i` | DEBUGGING |
| `/explain\|analyze\|think\|reason/i` | THINKING |

### Đánh đổi
- ✅ Bắt được nhiều AI actions hơn
- ❌ Monkey-patching global API (fragile)
- ✅ Không ảnh hưởng chức năng gốc (pass-through)

---

## Dependency Matrix

| Package | Version | Mục đích | Dev/Prod |
|---------|---------|----------|----------|
| typescript | ^5.3.0 | Language | Dev |
| esbuild | ^0.20.0 | Bundler | Dev |
| @types/vscode | ^1.85.0 | Type definitions | Dev |
| @types/node | ^20.0.0 | Node types | Dev |
| eslint | ^8.56.0 | Linting | Dev |

**Lưu ý:** Zero runtime dependencies! Tất cả animation dùng CSS + SVG + vanilla JS + Web Audio API.
