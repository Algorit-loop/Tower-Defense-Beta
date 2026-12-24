# 01. Tổng quan & Yêu cầu (Overview & Requirements)

## 1. Tầm nhìn sản phẩm
- **Thể loại:** Tower Defense 2D (chiến thuật thời gian thực).
- **Nền tảng chính:** Web HTML5 (Canvas 2D + Vanilla JS ES Modules), không cần cài đặt hay build.
- **Định hướng dài hạn:** Game có **nhiều màn chơi (Stages)**, mỗi màn có bản đồ, máu thành và nhịp đợt quái riêng; hệ thống **tháp** và **quái** đa dạng với các **hiệu ứng trạng thái** tương tác lẫn nhau.
- **Khả năng mở rộng nền tảng:** Thiết kế web-first, sau này có thể đóng gói sang Desktop (Tauri/Electron) hoặc Mobile (Capacitor) nếu cần.

## 2. Yêu cầu chức năng (Functional Requirements)
| Nhóm | Tính năng | Trạng thái |
|---|---|---|
| Cốt lõi | Xây, nâng cấp (4 cấp), bán tháp, chọn ưu tiên mục tiêu | `[Đã có]` |
| Chiến đấu | Đạn ngắm đón đầu, va chạm thật, nổ lan, làm chậm, luồng xuyên & đốt cháy | `[Đã có]` |
| Điều khiển | Thuần chuột: Intro → Home (`Bắt đầu chơi`, `Cẩm nang` 2 tab Tháp/Quái, `Cài đặt`), tạm dừng, tua `x1/x2/x3`, xem trước đợt | `[Đã có]` |
| Màn chơi | Nhiều màn (Stage Select gồm 10 màn thuộc 5 vùng đất, có bản đồ thu nhỏ và bộ lọc độ khó), mỗi màn có đường cong / máu thành / số đợt riêng | `[Đã có]` |
| Đồ họa | Bộ tài nguyên tách riêng trong `asset/` (5 chủ đề vùng đất, sprite 5 tháp tiến hóa Lv1 đến Lv4, sprite 5 quái có hoạt ảnh bước đi) | `[Đã có]` |
| Cân bằng | Bản vá cân bằng theo mùa (`Base Data + Season Patch`) dễ chuyển đổi / rollback | `[Đã có]` |
| Hiệu ứng | Mở rộng thêm hiệu ứng (độc, choáng, giáp, miễn nhiễm...) | `[Dự kiến]` |
| Âm thanh | Hiệu ứng âm thanh (Web Audio API) + nút Mute | `[Dự kiến]` |
| Tiến trình | Lưu màn đã mở khóa & kỷ lục (`localStorage`) | `[Dự kiến]` |

## 3. Yêu cầu kỹ thuật (Non-Functional Requirements)
- **Độc lập logic:** Tầng `logic/` không phụ thuộc DOM/Canvas để dễ test và bảo trì.
- **Ổn định tốc độ:** Fixed timestep `1/60s` đảm bảo `x1/x2/x3` cho kết quả giống nhau.
- **Hiệu năng:** Ổn định 60 FPS; vẽ nền tĩnh 1 lần; chỉ ghi DOM khi dữ liệu thay đổi.
- **Offline-ready:** Không bắt buộc có internet để chạy game.
