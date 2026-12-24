# Kiến trúc Code (Architecture)

## 1. Nguyên tắc phân tầng (1 chiều)
```text
data/ & config.js  ──▶  core/  ──▶  logic/  ──▶  asset/  ──▶  render/  ──▶  ui/  ──▶  main.js
```
- `data/` & `config.js`: Chỉ chứa **dữ liệu thuần** và công thức cân bằng. Không chứa trạng thái ván chơi hay DOM.
- `core/`: Trạng thái dùng chung (`state.js`), toán học đường cong (`pathMath.js`), hình học bản đồ (`path.js`), và event bus (`events.js`).
- `logic/`: Toàn bộ luật chơi (sinh quái, bắn, va chạm, hiệu ứng). **Không import `asset/`, `render/` hay `ui/`**; báo cho UI qua `emit()`.
- `asset/`: Toàn bộ tài nguyên đồ họa tách biệt (bảng màu vùng đất, sprite môi trường, sprite tháp, sprite quái). Chỉ đọc hằng số/dữ liệu thuần khi cần, không chứa logic gameplay hay state.
- `render/`: Chỉ **đọc** state `S` và gọi sprite từ `asset/` để vẽ lên Canvas, không sửa state.
- `ui/`: Quản lý DOM, HUD, cửa hàng, khung chi tiết, chọn màn và input; chỉ gọi hàm hành động từ `logic/`.

## 2. Cấu trúc thư mục hiện tại

```text
asset/                     # Bộ tài nguyên đồ họa tập trung (dễ mở rộng sang PNG/SVG/âm thanh)
├── index.js               # Barrel export chung cho toàn bộ asset
├── themes.js              # Bảng màu 5 vùng đất (meadow, autumn, canyon, frost, volcano)
├── README.md              # Hướng dẫn thêm vùng đất & sprite mới
└── sprites/
    ├── environment.js     # Cây tán tròn/cây thông, đá tảng, bụi cây, đường cong, cổng vào, lâu đài
    ├── towers.js          # Bộ sprite 5 loại tháp (tiến hóa hình dáng Lv1 đến Lv4)
    └── enemies.js         # Bộ sprite 5 loại quái vật kèm hoạt ảnh bước đi & trạng thái

js/
├── main.js                # Điểm vào, vòng lặp requestAnimationFrame
├── config.js              # Hằng số kỹ thuật (TILE, ROAD_WIDTH, COLS, ROWS, STEP, SELL_RATIO...)
├── data/                  # Ánh xạ 1-1 với docs/design/
│   ├── balance/           # Bản vá cân bằng theo mùa (s1.js, s2.js, index.js)
│   ├── stages.js          # Danh sách 10 màn chơi (lộ trình cong, vùng đất, baseHp, startGold, waveMod)
│   ├── map.js             # Dữ liệu bản đồ mặc định đồng bộ với Màn 1
│   ├── waves.js           # Công thức số lượng quái, nhịp sinh và thưởng đợt
│   ├── towers.js          # Định nghĩa tháp, cấp độ, hiệu ứng
│   └── enemies.js         # Định nghĩa quái, chỉ số, kỹ năng
├── core/
│   ├── state.js           # State `S` (lưu `stageId`, `stage`, tài nguyên, thực thể)
│   ├── pathMath.js        # Toán học đường cong mượt Catmull-Rom dùng chung cho game và /balance
│   ├── path.js            # Hình học bản đồ, chướng ngại & bù tốc độ làn (`laneMetric`)
│   ├── events.js          # Event bus nhẹ
│   └── storage.js         # [Dự kiến] Lưu tiến trình / điểm cao vào localStorage
├── logic/
│   ├── game.js            # Vòng lặp fixed-step, pause, speed, selectStage(id)
│   ├── waves.js           # Quản lý hàng đợi sinh quái & dọn đợt
│   ├── towers.js          # Xây, nâng cấp, bán, ngắm đón đầu trên đường cong
│   ├── combat.js          # Di chuyển quái theo tốc độ thực, bay đạn, va chạm, sát thương
│   ├── statusEffects.js   # [Dự kiến] Tách riêng khi có thêm dot/stun/armor
│   └── effects.js         # Hiệu ứng hình ảnh thuần (particles, floating text)
├── render/
│   ├── background.js      # Dựng nền tĩnh 1 lần theo vùng đất của màn
│   ├── renderer.js        # Vẽ khung hình (nền, tháp/quái theo chiều sâu Y, đạn, hiệu ứng)
│   └── icons.js           # Tạo icon canvas cho cửa hàng, inspector và cẩm nang
├── ui/                    # Intro, Home (Cẩm nang 2 tab Tháp/Quái, Cài đặt), StageSelect (10 màn + mini-map), HUD, Shop, Inspector, Input
└── util/
    └── random.js          # PRNG có seed (mulberry32)

balance/                   # Web công cụ cân bằng (/balance), chỉ đọc từ js/data/, js/config.js & js/core/pathMath.js
├── index.html             # Giao diện 5 tab (Tổng quan, Tháp, Đợt & Kinh tế, Quái vật, Thử nghiệm)
├── style.css              # Giao diện tối thuần CSS (Be Vietnam Pro + Chakra Petch)
├── analyzer.js            # Bộ tính toán DPS/Gold, Wave HPS, kinh tế & Audit Engine
├── charts.js              # Vẽ biểu đồ HTML5 Canvas HiDPI (không phụ thuộc thư viện ngoài)
└── app.js                 # Điều khiển tab, bộ lọc bảng, đối đầu TTK và giả lập What-If
```

## 3. Ghi chú kỹ thuật
1. **Đổi màn động:** `selectStage(stageId)` trong `logic/game.js` gọi `loadMap(stage)` (`core/path.js`), `resetState()`, rồi phát `emit('stagechange')` để `render/renderer.js` dựng lại nền `buildBackground()` theo chủ đề vùng đất của màn.
2. **Đường cong mượt & di chuyển tự nhiên:** `core/pathMath.js` dựng đường cong Centripetal Catmull-Rom từ `waypoints`, còn `laneMetric()` trong `core/path.js` bù độ dài cung cho từng làn ngang để quái di chuyển đúng tốc độ thực ở mọi khúc cua (không xoay vòng hay dồn tốc).
3. **Cân bằng theo mùa:** `js/data/balance/` áp dụng bản vá của `ACTIVE_SEASON` (`js/config.js`) lên dữ liệu gốc (`BASE_TOWERS`, `BASE_ENEMIES`) ngay khi nạp module, giữ nguyên luồng phụ thuộc 1 chiều.
4. **Công cụ `/balance`:** Import trực tiếp `BASE_TOWERS`, `BASE_ENEMIES`, `STAGES`, `waves.js`, `SEASONS` và `buildSmoothPath` nên luôn đồng bộ 1 nguồn dữ liệu duy nhất với game mà không cần build step.
