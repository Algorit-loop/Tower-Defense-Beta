# Màn chơi & Bản đồ (Stages & Maps)

Ánh xạ code: `js/data/stages.js`, `js/core/pathMath.js`, `js/core/path.js` (`loadMap`), `asset/themes.js`, `js/ui/stageSelect.js`.

## 1. Quy chuẩn lưới bản đồ & đường cong
- Kích thước lưới: `20 cột × 12 hàng` (`TILE = 48px`, `ROAD_WIDTH = 72px`, thế giới `960 × 576px`, render scale `2x`).
- Đường đi (`waypoints`): danh sách điểm điều khiển theo tọa độ ô `[cột, hàng]`, được nội suy thành **đường cong mượt (Centripetal Catmull-Rom)** trong `js/core/pathMath.js` với bề rộng `72px` (`1.5×` ô) cho quái di chuyển đa làn tự nhiên qua các khúc cua.
- Chướng ngại vật (`obstacles`): cây và đá sinh theo `seed`, tự động tránh toàn bộ ô nằm trong vùng lòng đường và vùng thoáng quanh lâu đài.
- Chủ đề vùng đất (`theme`): lấy bảng màu từ `asset/themes.js`, gồm 5 vùng đất: `meadow` (Thảo nguyên), `autumn` (Rừng thu), `canyon` (Hẻm núi), `frost` (Băng giá), `volcano` (Núi lửa).

## 2. Cấu trúc dữ liệu mỗi màn (`STAGES` trong `js/data/stages.js`)
Dự kiến mở rộng **1 đến 100 màn** (`TOTAL_PLANNED_STAGES = 100`).

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id`, `num`, `name` | `string / number` | Mã màn, số thứ tự (`1..100`), tên hiển thị |
| `theme` | `string` | Khóa vùng đất trong `asset/themes.js` (`meadow`, `autumn`, `canyon`, `frost`, `volcano`) |
| `difficulty`, `diffLabel` | `string` | Mức độ (`easy` / `normal` / `hard` / `extreme` → `Dễ` / `Thường` / `Khó` / `Rất khó`) |
| `baseHp`, `startGold`, `maxWave` | `number` | Máu thành, vàng khởi đầu, tổng số đợt của màn |
| `waypoints` | `[c, r][]` | Các điểm điều khiển đường cong uốn lượn của quái |
| `obstacles` | `{ seed, count, treeChance }` | Cây/đá chắn trên bản đồ |
| `waveMod` | `object` | Hệ số độ khó: `hpScale`, `speedScale`, `countScale`, `spawnScale`, `rewardScale`, `fastFrom`, `tankFrom`, `healerFrom`, `bossEvery`, `doubleBossFrom` |

## 3. Danh sách 10 màn chơi (Bản BETA)

| Màn | Tên | Vùng đất | Độ khó | Dài đường | Máu | Vàng | Đợt | Hệ số (`HP / Tốc / SL / Nhịp / Vàng`) | Boss đôi | Trạng thái |
|---:|---|---|---|---:|---:|---:|---:|---|---|---|
| `01` | Thảo nguyên xanh | Thảo nguyên | Dễ | 2684 px | 20 | 240 | 20 | `×0.95 / ×0.96 / ×0.95 / ×1.05 / ×1.05` | Đợt 20 | `[Đã có]` |
| `02` | Thung lũng gió | Thảo nguyên | Thường | 1771 px | 20 | 225 | 20 | `×1.02 / ×1.00 / ×1.02 / ×1.00 / ×1.00` | Đợt 20 | `[Đã có]` |
| `03` | Rừng lá đỏ | Rừng thu | Thường | 2347 px | 20 | 220 | 22 | `×1.08 / ×1.02 / ×1.08 / ×0.96 / ×0.98` | Đợt 20 | `[Đã có]` |
| `04` | Đồi phong vàng | Rừng thu | Thường | 1819 px | 18 | 220 | 24 | `×1.15 / ×1.05 / ×1.12 / ×0.92 / ×0.95` | Đợt 20 | `[Đã có]` |
| `05` | Hẻm núi tử thần | Hẻm núi | Khó | 1390 px | 16 | 215 | 25 | `×1.24 / ×1.08 / ×1.18 / ×0.88 / ×0.92` | Đợt 15+ | `[Đã có]` |
| `06` | Vực đá đỏ | Hẻm núi | Khó | 1499 px | 16 | 215 | 26 | `×1.30 / ×1.10 / ×1.22 / ×0.85 / ×0.90` | Đợt 15+ | `[Đã có]` |
| `07` | Đèo tuyết trắng | Băng giá | Khó | 2460 px | 15 | 225 | 28 | `×1.38 / ×1.12 / ×1.26 / ×0.84 / ×0.88` | Đợt 15+ | `[Đã có]` |
| `08` | Đỉnh băng giá | Băng giá | Khó | 1493 px | 15 | 225 | 28 | `×1.44 / ×1.14 / ×1.28 / ×0.82 / ×0.88` | Đợt 15+ | `[Đã có]` |
| `09` | Vành đai dung nham | Núi lửa | Rất khó | 1499 px | 14 | 235 | 30 | `×1.54 / ×1.16 / ×1.32 / ×0.80 / ×0.86` | Đợt 15+ | `[Đã có]` |
| `10` | Lõi Hắc Hoả | Núi lửa | Rất khó | 1424 px | 12 | 250 | 30 | `×1.65 / ×1.20 / ×1.36 / ×0.78 / ×0.85` | Đợt 10+ | `[Đã có]` |
| `11..100` | Các màn mở rộng | Đa dạng | Đa dạng | Đang mở | Đang mở | Đang mở | Đang mở | Bổ sung dần sau bản BETA | Đang mở | `[Dự kiến]` |
