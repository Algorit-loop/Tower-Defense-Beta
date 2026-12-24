# Thư mục Asset (`asset/`)

Nơi tập trung toàn bộ tài nguyên đồ họa (và âm thanh nếu mở rộng sau này) của game, tách biệt khỏi logic và vòng lặp vẽ trong `js/render/`.

## Cấu trúc

```text
asset/
├── index.js                 # Export tập trung cho toàn bộ asset
├── themes.js                # Bảng màu 5 vùng đất (meadow, autumn, canyon, frost, volcano)
└── sprites/
    ├── environment.js       # Cây, đá tảng, bụi cây, đường cong, cổng xuất phát, lâu đài
    ├── towers.js            # Bộ sprite 5 loại tháp (Lv1 đến Lv4)
    └── enemies.js           # Bộ sprite 5 loại quái vật kèm hoạt ảnh bước đi
```

## Hướng dẫn mở rộng
1. **Thêm vùng đất mới:** Thêm một mục vào `THEMES` trong `asset/themes.js` rồi gán vào trường `theme` của màn trong `js/data/stages.js`.
2. **Thêm sprite tháp mới:** Bổ sung nhánh vẽ trong `asset/sprites/towers.js` (dùng chung tự động cho bản đồ, xem trước đặt tháp, cửa hàng và cẩm nang).
3. **Thêm sprite quái mới:** Bổ sung nhánh vẽ trong `asset/sprites/enemies.js`.
4. **Mở rộng sang ảnh PNG / SVG / âm thanh:** Có thể tạo thêm `asset/images/` và `asset/audio/` cùng một loader nhẹ trong `asset/index.js` mà không cần sửa kiến trúc `js/logic/` hay `js/render/`.
