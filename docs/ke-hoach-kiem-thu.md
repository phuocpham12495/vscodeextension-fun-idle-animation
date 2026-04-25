# 🧪 Kế Hoạch Kiểm Thử - Fun Idle Animation

> Vai trò: **Kiến Trúc Sư QA**
> Tài liệu kế hoạch kiểm thử đầy đủ

---

## 1. Tổng Quan

| Loại Test | Số lượng | Công cụ |
|-----------|----------|---------|
| Manual E2E | 30+ | Extension Development Host |
| Demo Mode | 6 states | `funIdleAnimation.demoMode` command |
| Unit (planned) | ~20 | Mocha + VSCode Test API |
| Integration (planned) | ~10 | Extension Host Tests |

---

## 2. Manual Test Cases — Mapping to User Stories

### US-1: AI State Animations (TC001.1-6)

| TC | Test | Cách test | Expected | Status |
|----|------|-----------|----------|--------|
| 001.1 | Idle breathing | Mở extension, chờ | Robot thở, antenna nhấp nháy | ✅ |
| 001.2 | Generating sparks | Set State → GENERATING | Sparks bay, tay rung | ✅ |
| 001.3 | Thinking pace | Set State → THINKING | Robot đi qua lại, dấu hỏi | ✅ |
| 001.4 | Refactoring hammer | Set State → REFACTORING | Búa đập, overlay hiện | ✅ |
| 001.5 | Debugging detective | Set State → DEBUGGING | Kính lúp, detective lean | ✅ |
| 001.6 | Smooth transitions | Đổi state liên tục | Không giật, transition 500ms | ✅ |

### US-2: Pet Companion (TC002.1-3)

| TC | Test | Cách test | Expected | Status |
|----|------|-----------|----------|--------|
| 002.1 | Pet tired | Trigger SLOW_RESPONSE (>10s) | Cat mệt, "Zzz..." | ✅ |
| 002.2 | Pet excited | Trigger FAST_RESPONSE (<2s) | Cat phấn khích, "Yay!" | ✅ |
| 002.3 | Pet distinct reactions | Đổi qua 6 states | Mỗi state có emoji + speech khác | ✅ |

### US-3: Mini-Scenes (TC003.1-3)

| TC | Test | Cách test | Expected | Status |
|----|------|-----------|----------|--------|
| 003.1 | Replace spinners | Set GENERATING/THINKING/REFACTORING/DEBUGGING | Mini-scene hiện cho TẤT CẢ active states | ✅ |
| 003.2 | Random scenes | Đổi state nhiều lần | 8 scenes khác nhau, random | ✅ |
| 003.3 | Non-intrusive | Quan sát kích thước | 28px emoji, vị trí góc | ✅ |

### US-4: Interaction (TC004.1-3)

| TC | Test | Cách test | Expected | Status |
|----|------|-----------|----------|--------|
| 004.1 | Click combo | Click character khi IDLE | Click effect + combo animation | ✅ |
| 004.2 | Drag position | Kéo character | Di chuyển mượt | ✅ |
| 004.3 | Confined area | Kéo ra ngoài container | Bị giới hạn trong container | ✅ |

### US-5: Progress Bar (TC005.1-3)

| TC | Test | Cách test | Expected | Status |
|----|------|-----------|----------|--------|
| 005.1 | Show during AI ops | Set GENERATING | Progress bar hiện | ✅ |
| 005.2 | Humorous messages | Chờ progress chạy | 20 messages rotate | ✅ |
| 005.3 | Simulated fill | Quan sát speed | Giảm tốc khi gần 90% | ✅ |

### US-6: AI Visualization (TC006.1-4)

| TC | Test | Cách test | Expected | Status |
|----|------|-----------|----------|--------|
| 006.1 | Neural network | Set THINKING → check canvas | Nodes pulsing + connections | ✅ |
| 006.2 | Token flow | Set THINKING → lần 2 | Particles + flowing stream | ✅ |
| 006.3 | Code tree | Set THINKING → lần 3 | Branching tree + code symbols | ✅ |
| 006.4 | Distinct types | Setting → auto | 3 loại cycle tự động | ✅ |

### US-7: Sound Effects (TC007.1-4)

| TC | Test | Cách test | Expected | Status |
|----|------|-----------|----------|--------|
| 007.1 | Toggle sound | Settings → sound.enabled | Bật/tắt âm thanh | ✅ |
| 007.2 | Keyboard clicks | Bật sound + GENERATING | Click sounds 80-200ms | ✅ |
| 007.3 | Magic chime | Bật sound + COMPLETED | C5-E5-G5-C6 arpeggio | ✅ |
| 007.4 | Lo-fi loop | Bật sound + IDLE/THINKING | 110Hz ambient hum | ✅ |

### US-8: Themes (TC008.1-2)

| TC | Test | Cách test | Expected | Status |
|----|------|-----------|----------|--------|
| 008.1 | Theme changes | Switch Theme command | Màu sắc thay đổi | ✅ |
| 008.2 | Visual consistency | Xem từng theme | Tất cả elements đồng bộ | ✅ |

### US-9: Metrics (TC009.1-3)

| TC | Test | Cách test | Expected | Status |
|----|------|-----------|----------|--------|
| 009.1 | Show metrics | Trigger COMPLETED | Overlay hiện response time | ✅ |
| 009.2 | Accuracy | So sánh timing | ±100ms accuracy | ✅ |
| 009.3 | Non-intrusive | Quan sát vị trí | Corner overlay, auto-hide 5s | ✅ |

---

## 3. Demo Mode Test

**Command:** `Fun Idle Animation: Toggle Demo Mode`

| Step | Expected |
|------|----------|
| 1. Bật demo | Message "Demo Mode: ON" |
| 2. Chờ 5s | State random thay đổi |
| 3. Chờ 25s | Đã cycle qua ~5 states |
| 4. Bật demo lại | Message "Demo Mode: OFF", về IDLE |

---

## 4. Heuristic Detection Test

| Action | Expected State |
|--------|---------------|
| Gõ 50+ ký tự nhanh | GENERATING (auto-detect) |
| Mở terminal | DEBUGGING (auto-detect) |
| Chờ 5s sau activity | COMPLETED → 3s → IDLE |
| AI command "generate" | GENERATING (intercepted) |
| withProgress spinner | THINKING (intercepted) |

---

## 5. CI/CD Pipeline (Planned)

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 18 }
      - run: npm install
      - run: npm run compile
      - run: npm run lint
      # - run: npm test (khi có unit tests)
      - run: npx @vscode/vsce package --allow-missing-repository --baseContentUrl . --baseImagesUrl .
```
