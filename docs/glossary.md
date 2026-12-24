# Bảng thuật ngữ chuẩn (Glossary)

Dùng đúng các tên gọi này khi **viết tài liệu** hoặc **prompt** để AI và dev hiểu chính xác vị trí cần sửa.

---

## 1. Màn hình & Giao diện (UI)

| Thuật ngữ | Ý nghĩa | File liên quan |
|---|---|---|
| **Intro Screen** | Màn hình Intro Animation tự động khi mới vào web (không nút bấm, tự chuyển sang Home) | `js/ui/intro.js` (`#start-screen`) |
| **Home Screen** | Màn hình chính sau Intro, có 3 nút bên phải (`Bắt đầu chơi`, `Cẩm nang`, `Cài đặt`) | `js/ui/home.js` (`#home-screen`) |
| **Guide Modal** | Popup **Cẩm nang** mở từ Home, gồm 2 tab: `Tháp` (đủ 4 cấp) & `Quái` | `js/ui/infoTab.js` (`#guide-modal`, `#guide-towers`, `#guide-enemies`) |
| **Settings Modal** | Popup **Cài đặt** mở từ Home (hiện đang là khung chờ) | `js/ui/home.js` (`#settings-modal`) |
| **Stage Select** | Màn hình chọn màn chơi (`Màn 01` đến `Màn 10`) kèm bản đồ thu nhỏ & bộ lọc độ khó | `js/ui/stageSelect.js` (`#stage-screen`) |
| **Canvas / Stage** | Vùng bản đồ chơi game (cỏ, đường, cây/đá, tháp, quái, đạn) | `js/render/` (`#c`, `#stage`) |
| **HUD** | Thanh thông tin nổi đè góc trên bản đồ (Màn, Vàng, Mạng, Đợt, Quái còn lại) | `js/ui/hud.js` (`.map-hud`) |
| **Map Controls** | Cụm nút góc trên phải bản đồ (`Đổi màn`, `Tốc độ x1/x2/x3`, `Tạm dừng`) | `js/ui/hud.js` (`.map-ctrl`) |
| **Wave Box** | Khung bên phải trên cùng: xem trước đợt kế tiếp + nút `Bắt đầu / Gọi đợt` | `js/ui/hud.js` (`#preview`, `#next`) |
| **Build Panel** | Khung bên phải trong màn chơi, chứa Shop & Inspector | `index.html` (`#pane-build`) |
| **Shop** | Danh sách thẻ tháp để chọn mua trong Build Panel | `js/ui/shop.js` (`#shop`) |
| **Inspector** | Bảng quản lý tháp đã xây (chỉ số, ưu tiên mục tiêu, nâng cấp, bán) | `js/ui/inspector.js` (`#inspector`) |
| **Toast** | Thông báo ngắn hiện giữa phía trên bản đồ (vd: `Không đủ vàng!`) | `js/ui/hud.js` (`#toast`) |
| **Game Over Overlay** | Màn hình thắng/thua kèm nút `Sang Màn tiếp theo`, `Chơi lại`, `Chọn màn khác` | `js/ui/hud.js` (`#overlay`) |
| **Balance Studio** | Trang web công cụ cân bằng (`/balance`) chia 5 tab: Tổng quan, Tháp, Đợt & Kinh tế, Quái vật, Thử nghiệm | `balance/` |

---

## 2. Gameplay & Dữ liệu (Game Design)

| Thuật ngữ | Ý nghĩa | File liên quan |
|---|---|---|
| **Stage** | Một màn chơi trọn vẹn (`theme`, `baseHp`, `startGold`, `maxWave`, `waypoints`, `waveMod`) | `js/data/stages.js` |
| **Biome / Theme** | Chủ đề vùng đất (`meadow`, `autumn`, `canyon`, `frost`, `volcano`) quyết định màu địa hình, đường, cây, đá, lâu đài | `asset/themes.js` |
| **Base HP** | Máu thành / số mạng của màn chơi | `stage.baseHp` / `S.lives` |
| **Path / Waypoints** | Đường cong uốn lượn Catmull-Rom từ mảng điểm `[cột, hàng]` và bù tốc độ làn `laneMetric` | `js/core/pathMath.js`, `js/core/path.js` |
| **Obstacles** | Cây / đá chắn (không xây tháp được), sinh theo `seed` | `stage.obstacles` |
| **Wave** | Một đợt quái (số lượng, loại quái, nhịp sinh, thưởng dọn đợt) | `js/data/waves.js`, `js/logic/waves.js` |
| **WaveMod** | Bộ hệ số độ khó của từng màn (`hpScale`, `speedScale`, `countScale`, ...) | `stage.waveMod` |
| **Season / Balance Patch** | Bản vá cân bằng theo mùa (ghi đè lên dữ liệu gốc, dễ rollback qua `ACTIVE_SEASON`) | `js/data/balance/`, `js/config.js` |
| **Tower / Tier** | Loại tháp & cấp bậc nâng cấp (`Lv1 → Lv4`) | `js/data/towers.js`, `js/logic/towers.js` |
| **Enemy / Boss** | Loại quái (`normal`, `fast`, `tank`, `healer`, `boss`) | `js/data/enemies.js` |
| **Target Mode** | Chế độ ưu tiên mục tiêu (`first`, `strong`, `weak`, `close`) | `TARGET_MODES` trong `towers.js` |
| **Lead Targeting** | Cơ chế ngắm đón đầu (đạn không tự đuổi theo quái) | `fire()` trong `js/logic/towers.js` |
| **Splash (AoE)** | Sát thương nổ lan quanh điểm ngắm | `js/logic/combat.js` |
| **Status Effect** | Hiệu ứng trạng thái (`slow`, `burn`; sau này: `stun`, `armor`, `magicRes`) | `js/logic/combat.js` |
| **Asset / Sprite / FX** | Bộ tài nguyên đồ họa (vùng đất, tháp, quái, môi trường) & hiệu ứng hạt/chữ bay | `asset/`, `js/render/`, `js/logic/effects.js` |

---

## 3. Ví dụ cách prompt ngắn gọn, chính xác
- *"Ở **HUD**, đổi icon mạng và thu nhỏ padding."*
- *"Trong **Inspector**, thêm dòng hiển thị tổng tiền đã đầu tư."*
- *"Thêm **Stage** số 3 độ khó **Khó**, **WaveMod** tăng `speedScale` lên `1.2`."*
- *"Trong **Guide Modal**, thêm cột DPS cho bảng **Tower**."*
- *"Đổi **FX** nổ của Đại bác cho đậm hơn."*
