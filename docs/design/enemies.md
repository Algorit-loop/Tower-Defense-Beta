# Danh mục Quái vật (Enemies)

Ánh xạ code: `js/data/enemies.js` (chỉ số), `js/logic/combat.js` (di chuyển & nhận sát thương), `js/render/enemySprites.js` (hình ảnh).

## 1. Cấu trúc dữ liệu mỗi quái
- **Chỉ số cơ bản:** `name`, `hp` (máu gốc, chỉ nhân theo hệ số `hpScale` của màn chơi), `speed` (px/s), `reward` (vàng khi hạ), `cost` (máu thành bị trừ khi lọt qua), `r` (bán kính va chạm px).
- **Hiển thị:** `hi`, `mid`, `lo` (bảng màu gradient).
- **Thuộc tính mở rộng `[Dự kiến]`:** `armor` (giảm sát thương), `immune` (miễn nhiễm hiệu ứng như `slow`), `ability` (kỹ năng đặc biệt).

## 2. Bảng tổng hợp quái hiện tại `[Đã có]`

| Quái (`id`) | Máu gốc | Tốc độ | Thưởng | Trừ máu thành | Bán kính | Vai trò trong đợt |
|---|---:|---:|---:|---:|---:|---|
| **Thường** (`normal`) | 40 | 62 | 6 | 1 | 11 | Quái cơ bản, số lượng đông |
| **Nhanh** (`fast`) | 26 | 118 | 7 | 1 | 9 | Chạy rất nhanh, dễ né đạn pháo |
| **Giáp dày** (`tank`) | 180 | 38 | 15 | 2 | 15 | Máu cao, cản đạn cho quái sau |
| **Hồi máu** (`healer`) | 90 | 46 | 14 | 2 | 12 | Hồi máu định kỳ (`16` gốc, nhân theo `hpScale` của màn) mỗi `3.5s` cho quái trong bán kính `95px` |
| **Boss** (`boss`) | 1500 | 30 | 130 | 5 | 21 | Trùm mỗi 5 đợt, áp lực DPS đơn mục tiêu |

## 3. Ý tưởng quái mở rộng `[Dự kiến]`
| Quái | Chỉ số nổi bật | Hiệu ứng / Kỹ năng riêng |
|---|---|---|
| Quái Giáp (`armored`) | Máu trung bình | Giảm sát thương đạn thường, yếu trước Pháo / Độc |
| Quái Tách đôi (`splitter`) | Máu trung bình | Khi chết tách thành 2–3 quái nhỏ chạy nhanh |
| Quái Miễn chậm (`frostproof`) | Tốc độ khá | Không bị ảnh hưởng bởi `slow` của Tháp Băng |
