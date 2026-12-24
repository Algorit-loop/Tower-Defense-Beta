# Danh mục Tháp (Towers)

Ánh xạ code: `js/data/towers.js` (chỉ số), `js/logic/towers.js` (hành vi), `js/render/towerSprites.js` (hình ảnh).

## 1. Cấu trúc dữ liệu mỗi tháp
- **Thông số chung:** `name`, `cost` (giá xây), `speed` (tốc độ đạn px/s), `muzzle` (khoảng cách nòng), `artillery` (đạn pháo nổ tại điểm ngắm).
- **4 cấp độ (`levels[0..3]`):** `dmg`, `range` (px), `rate` (giây/phát), `bolts` (số tia mỗi phát, mặc định `1`), kèm thuộc tính hiệu ứng (`splash`, `slow`, `slowT`, `burnDps`, `burnT`).
- **3 mốc nâng cấp (`upgrades[0..2]`):** `cost`, `name`, `desc`.

## 2. Bảng tổng hợp tháp hiện tại `[Đã có]`

| Tháp (`id`) | Giá xây | Tốc độ đạn | Cấp 1 (DMG / Tầm / Tốc) | Cấp 4 (DMG / Tầm / Tốc) | Hiệu ứng / Đặc trưng |
|---|---:|---:|---|---|---|
| **Cung thủ** (`arrow`) | 50 | 560 | 12 / 146 / 0.45s | 24 / 168 / 0.36s | Rẻ, bắn nhanh, DPS ổn định |
| **Đại bác** (`cannon`) | 100 | 300 | 34 / 122 / 1.30s | 64 / 140 / 1.15s | Đạn pháo nổ lan (`splash` 55 → 72), đạn chậm |
| **Tháp Băng** (`frost`) | 75 | 420 | 5 / 126 / 0.80s | 9 / 146 / 0.70s | Làm chậm `45%` (1.6s) → `62%` (2.3s) |
| **Bắn tỉa** (`sniper`) | 150 | 1000 | 100 / 285 / 2.20s | 210 / 338 / 1.85s | Tầm cực xa, sát thương đơn mục tiêu lớn |
| **Cung tên lửa** (`flamethrower`) | 160 | 540 | 9 / 145 / 0.70s | 16 / 168 / 0.62s | Bắn `2 → 5` tia lửa mỗi phát (+1 tia/cấp), kèm cháy `5/s` (2.5s) → `11/s` (3.3s), đốt riêng từng tháp & giảm 25% hồi máu |

*(Bảng trên là chỉ số gốc `BASE_TOWERS`; bản vá cân bằng theo mùa nằm trong `js/data/balance/` và chọn qua `ACTIVE_SEASON` ở `js/config.js`.)*

## 3. Chi phí nâng cấp (Lv1 → Lv2 → Lv3 → Lv4)
- **Cung thủ:** `50` → `+40` → `+70` → `+115` (tổng `275`)
- **Đại bác:** `100` → `+80` → `+135` → `+210` (tổng `525`)
- **Tháp Băng:** `75` → `+60` → `+100` → `+160` (tổng `395`)
- **Bắn tỉa:** `150` → `+120` → `+180` → `+260` (tổng `710`)
- **Cung tên lửa:** `160` → `+120` → `+175` → `+250` (tổng `705`)

## 4. Ý tưởng tháp mở rộng `[Dự kiến]`
| Tháp | Vai trò | Hiệu ứng riêng |
|---|---|---|
| Tháp Sét | Dọn nhóm quái nhanh | Bắn lan chuỗi (chain lightning) qua 2–4 mục tiêu |
| Tháp Hỗ trợ (Aura) | Buff chiến thuật | Tăng tốc bắn hoặc tầm bắn cho các tháp trong vùng |
