# Màn chơi & Bản đồ (Stages & Maps)

Ánh xạ code: hiện tại là `js/data/map.js` + `js/config.js`; khi mở rộng nhiều màn sẽ gom thành `js/data/stages.js`.

## 1. Quy chuẩn lưới bản đồ
- Kích thước lưới: `20 cột × 12 hàng` (`TILE = 48px`, kích thước thế giới `960 × 576px`, render scale `2x`).
- Đường đi (`waypoints`): danh sách tọa độ theo ô `[cột, hàng]`. Điểm đầu nằm ngoài mép (`-1`) để quái chạy vào; điểm cuối là vị trí **Lâu đài / Căn cứ**.
- Chướng ngại vật (`obstacles`): cây/đá sinh theo `seed`, tự động tránh các ô nằm trên hoặc sát đường đi (`3×3` quanh đường).

## 2. Cấu trúc dữ liệu mỗi màn (Stage Schema)
Mỗi màn chơi được định nghĩa độc lập bởi các thông số sau:

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Mã màn (vd: `stage-1`) |
| `name` | `string` | Tên màn hiển thị |
| `baseHp` | `number` | Máu thành / số mạng ban đầu của màn |
| `startGold` | `number` | Vàng khởi đầu của màn |
| `maxWave` | `number` | Tổng số đợt quái cần vượt qua để thắng |
| `waypoints` | `[c, r][]` | Danh sách điểm ngoặt của đường đi |
| `obstacles` | `{ seed, count, treeChance }` | Cấu hình sinh cây/đá |
| `waveSet` | `string / fn` | Bộ công thức hoặc kịch bản đợt quái áp dụng cho màn `[Dự kiến]` |

## 3. Danh sách màn chơi

| ID | Tên màn | Máu thành | Vàng đầu | Số đợt | Đặc điểm đường đi | Trạng thái |
|---|---|---:|---:|---:|---|---|
| `stage-1` | Thảo nguyên xanh | 20 | 220 | 30 | 1 đường chữ Z dài (`[-1,2] → [15,2] → [15,5] → [3,5] → [3,9] → [19.5,9]`), 15 cây/đá | `[Đã có]` |
| `stage-2` | Hẻm núi đá *(gợi ý)* | 15 | 250 | 25 | Đường ngắn hơn, ít ô đất trống hơn | `[Dự kiến]` |
| `stage-3` | Ngã ba chiến tuyến *(gợi ý)* | 15 | 300 | 30 | 2 nhánh đường gộp về 1 thành | `[Dự kiến]` |
