# Danh mục Tháp (Towers)

Ánh xạ code: `js/data/towers.js` (chỉ số), `js/logic/towers.js` (hành vi), `js/render/towerSprites.js` (hình ảnh).

## 1. Cấu trúc dữ liệu mỗi tháp
- **Thông số chung:** `name`, `cost` (giá xây), `speed` (tốc độ đạn px/s), `muzzle` (khoảng cách nòng), `artillery` (đạn pháo hay đạn thẳng). *(Trường `key` trong code cũ hiện không còn dùng do game đã chuyển sang thuần chuột.)*
- **4 cấp độ (`levels[0..3]`):** `dmg`, `range` (px), `rate` (giây/phát), kèm thuộc tính hiệu ứng (`splash`, `slow`, `slowT`, và sau này là `effects[]`).
- **3 mốc nâng cấp (`upgrades[0..2]`):** `cost`, `name`, `desc`.

## 2. Bảng tổng hợp tháp hiện tại `[Đã có]`

| Tháp (`id`) | Phím | Giá xây | Tốc độ đạn | Cấp 1 (DMG / Tầm / Tốc) | Cấp 4 (DMG / Tầm / Tốc) | Hiệu ứng / Đặc trưng |
|---|---:|---:|---:|---|---|---|
| **Cung thủ** (`arrow`) | `1` | 50 | 560 | 12 / 130 / 0.45s | 36 / 170 / 0.27s | Rẻ, bắn nhanh, DPS ổn định |
| **Đại bác** (`cannon`) | `2` | 100 | 300 | 34 / 105 / 1.30s | 90 / 130 / 1.00s | Đạn pháo nổ lan (`splash` 55 → 88), đạn chậm |
| **Tháp Băng** (`frost`) | `3` | 75 | 420 | 5 / 110 / 0.80s | 14 / 140 / 0.60s | Làm chậm `45%` (1.6s) → `72%` (2.8s) |
| **Bắn tỉa** (`sniper`) | `4` | 150 | 1000 | 100 / 270 / 2.20s | 360 / 360 / 1.50s | Tầm cực xa, sát thương đơn mục tiêu lớn |

## 3. Chi phí nâng cấp (Lv1 → Lv2 → Lv3 → Lv4)
- **Cung thủ:** `50` → `+40` → `+70` → `+115` (tổng `275`)
- **Đại bác:** `100` → `+80` → `+135` → `+210` (tổng `525`)
- **Tháp Băng:** `75` → `+60` → `+100` → `+160` (tổng `395`)
- **Bắn tỉa:** `150` → `+120` → `+180` → `+260` (tổng `710`)

## 4. Ý tưởng tháp mở rộng `[Dự kiến]`
| Tháp | Vai trò | Hiệu ứng riêng |
|---|---|---|
| Tháp Độc / Lửa | Rút máu Tank & Boss | Gây sát thương theo thời gian (`dot`), xuyên giáp |
| Tháp Sét | Dọn nhóm quái nhanh | Bắn lan chuỗi (chain lightning) qua 2–4 mục tiêu |
| Tháp Hỗ trợ (Aura) | Buff chiến thuật | Tăng tốc bắn hoặc tầm bắn cho các tháp trong vùng |
