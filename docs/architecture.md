# Kiến trúc Code (Architecture)

## 1. Nguyên tắc phân tầng (1 chiều)
```
data/  &  config.js  ──▶  core/  ──▶  logic/  ──▶  render/  ──▶  ui/  ──▶  main.js
```
- `data/` & `config.js`: Chỉ chứa **dữ liệu thuần** và công thức cân bằng. Không chứa trạng thái ván chơi hay DOM.
- `core/`: Trạng thái dùng chung (`state.js`), hình học đường đi (`path.js`), và event bus (`events.js`).
- `logic/`: Toàn bộ luật chơi (sinh quái, bắn, va chạm, hiệu ứng). **Không import `render/` hay `ui/`**; báo cho UI qua `emit()`.
- `render/`: Chỉ **đọc** state `S` để vẽ lên Canvas, không sửa state.
- `ui/`: Quản lý DOM, HUD, cửa hàng, khung chi tiết và input; chỉ gọi hàm hành động từ `logic/`.

## 2. Cấu trúc thư mục hiện tại & hướng mở rộng nhiều màn

```
js/
├── main.js                # Điểm vào, vòng lặp requestAnimationFrame
├── config.js              # Hằng số kỹ thuật (TILE, COLS, ROWS, STEP, SELL_RATIO...)
├── data/                  # <-- Ánh xạ 1-1 với docs/design/
│   ├── balance/           # Bản vá cân bằng theo mùa (s1.js, s2.js, index.js)
│   ├── stages.js          # [Mở rộng từ map.js] Danh sách màn (map, baseHp, startGold, waves)
│   ├── waves.js           # Công thức / bộ đợt quái
│   ├── towers.js          # Định nghĩa tháp, cấp độ, hiệu ứng
│   └── enemies.js         # Định nghĩa quái, chỉ số, kỹ năng
├── core/
│   ├── state.js           # State `S` (lưu `stageId`, `stage`, tài nguyên, thực thể)
│   ├── path.js            # Hình học đường đi & chướng ngại (`loadMap(stage)`)
│   ├── events.js          # Event bus nhẹ
│   └── storage.js         # [Dự kiến] Lưu tiến trình / điểm cao vào localStorage
├── logic/
│   ├── game.js            # Vòng lặp fixed-step, pause, speed, loadStage(id)
│   ├── waves.js           # Quản lý hàng đợi sinh quái & dọn đợt
│   ├── towers.js          # Xây, nâng cấp, bán, ngắm bắn
│   ├── combat.js          # Di chuyển quái, bay đạn, va chạm, sát thương
│   ├── statusEffects.js   # [Dự kiến] Tách riêng khi có thêm dot/stun/armor
│   └── effects.js         # Hiệu ứng hình ảnh thuần (particles, floating text)
├── render/                # Vẽ nền, tháp, quái, đạn, icon
├── ui/                    # Intro, Home (Cẩm nang 2 tab Tháp/Quái, Cài đặt), StageSelect, HUD nổi, Shop, Inspector, Input (thuần chuột)
└── util/
    └── random.js          # PRNG có seed (mulberry32)
```

## 3. Ghi chú kỹ thuật
1. **Đổi màn động:** `selectStage(stageId)` trong `logic/game.js` gọi `loadMap(stage)` (`core/path.js`), `resetState()`, rồi phát `emit('stagechange')` để `render/renderer.js` dựng lại nền `buildBackground()`.
2. **Cân bằng theo mùa:** `js/data/balance/` áp dụng bản vá của `ACTIVE_SEASON` (`js/config.js`) lên dữ liệu gốc (`BASE_TOWERS`, `BASE_ENEMIES`) ngay khi nạp module, giữ nguyên luồng phụ thuộc 1 chiều.
