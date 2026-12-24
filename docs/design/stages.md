# Màn chơi & Bản đồ (Stages & Maps)

Ánh xạ code: `js/data/stages.js`, `js/core/path.js` (`loadMap`), `js/ui/stageSelect.js`.

## 1. Quy chuẩn lưới bản đồ
- Kích thước lưới: `20 cột × 12 hàng` (`TILE = 48px`, `ROAD_WIDTH = 72px`, thế giới `960 × 576px`, render scale `2x`).
- Đường đi (`waypoints`): danh sách tọa độ theo ô `[cột, hàng]`, bề rộng đường `72px` (`1.5×` ô) cho phép quái dàn hàng đa làn như quân đoàn. Điểm đầu nằm ngoài mép (`-1`) để quái chạy vào; điểm cuối là vị trí **Lâu đài / Căn cứ**.
- Chướng ngại vật (`obstacles`): cây/đá sinh theo `seed`, tránh các ô nằm trên đường đi nhưng **có thể đặt sát hai bên đường** để hạn chế xây quá nhiều tháp chồng sát thương (Màn 1: `68` cây/đá, Màn 2: `92` cây/đá).

## 2. Cấu trúc dữ liệu mỗi màn (`STAGES` trong `js/data/stages.js`)
Dự kiến mở rộng **1 → 100 màn** (`TOTAL_PLANNED_STAGES = 100`).

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id`, `num`, `name` | `string / number` | Mã màn, số thứ tự (`1..100`), tên hiển thị |
| `difficulty`, `diffLabel` | `string` | Mức độ (`normal` / `hard` → `Thường` / `Khó`) |
| `baseHp`, `startGold`, `maxWave` | `number` | Máu thành, vàng khởi đầu, tổng số đợt của màn |
| `waypoints` | `[c, r][]` | Đường đi của quái |
| `obstacles` | `{ seed, count, treeChance }` | Cây/đá chắn trên bản đồ |
| `waveMod` | `object` | Hệ số độ khó: `hpScale`, `speedScale`, `countScale`, `spawnScale`, `rewardScale`, `fastFrom`, `tankFrom`, `healerFrom`, `bossEvery`, `doubleBossFrom` |

## 3. Danh sách màn chơi (Bản BETA)

| Màn | Tên | Độ khó | Máu thành | Vàng đầu | Số đợt | Hệ số quái (`HP / Tốc / SL / Nhịp / Vàng`) | Boss đôi | Trạng thái |
|---:|---|---|---:|---:|---:|---|---|---|
| `01` | Thảo nguyên xanh | Thường | 20 | 220 | 20 | `×1.0 / ×1.0 / ×1.0 / ×1.0 / ×1.0` | Đợt 20 | `[Đã có]` |
| `02` | Hẻm núi tử thần | Khó | 15 | 200 | 30 | `×1.28 / ×1.1 / ×1.25 / ×0.85 / ×0.9` | Đợt 15+ | `[Đã có]` |
| `03–100` | Các màn mở rộng | Đa dạng | — | — | — | Bổ sung dần sau bản BETA | — | `[Dự kiến]` |
