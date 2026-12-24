# 🏰 Tower Defense

Game thủ thành 2D chạy trực tiếp trên trình duyệt bằng JavaScript thuần (ES Modules) và HTML5 Canvas. Không cần cài thư viện hay build.

Đặt tháp dọc con đường uốn lượn, chặn quái trước khi chúng chạm vào lâu đài. Chiến dịch hiện có **10 màn chơi** thuộc **5 vùng đất** (Thảo nguyên, Rừng thu, Hẻm núi, Băng giá, Núi lửa) với độ khó tăng dần từ **Dễ** tới **Rất khó**. Hoàn thành toàn bộ số đợt của màn là thắng; hết máu thành (mạng) là thua.

## Chạy game

Game dùng ES Modules nên **phải chạy qua web server** (mở thẳng `index.html` sẽ không chạy). Dự án có sẵn script `server.py` (chạy nền, tự lưu PID, lắng nghe trên `0.0.0.0` để chơi qua mạng LAN):

```bash
python server.py start 8080   # mặc định port 8080 nếu bỏ trống
python server.py stop         # dừng server đang chạy
```

Sau đó mở <http://localhost:8080> để chơi game, hoặc <http://localhost:8080/balance> để mở **Balance Studio** (giao diện 5 tab trực quan hóa chỉ số, biểu đồ và kiểm tra cân bằng nhanh).

> Muốn chơi trên máy khác cùng mạng LAN: mở `http://<IP-máy>:8080` (hoặc `/balance`).

> Font (Paytone One, Chakra Petch, Be Vietnam Pro) tải từ Google Fonts; nếu không có mạng game vẫn chạy với font hệ thống.

## Cách chơi (thuần chuột)

| Thao tác | Cách làm |
|---|---|
| Bắt đầu ván mới | Sau màn hình Intro, ở **Home** bấm **▶ Bắt đầu chơi**, lọc độ khó hoặc chọn trực tiếp 1 trong 10 màn |
| Chọn & xây tháp | Trong khung **Xây tháp** bên phải, bấm thẻ tháp rồi bấm ô cỏ trống (ô đường, cây/đá không xây được) |
| Nâng cấp / bán / ưu tiên mục tiêu | Bấm vào tháp đã xây để mở bảng quản lý (rê chuột vào khung nâng cấp để xem trước tầm bắn mới) |
| Xem chỉ số tháp (4 cấp) & quái | Ở **Home**, bấm **📖 Cẩm nang** (2 tab: **Tháp** / **Quái**) |
| Gọi đợt quái | Bấm nút **▶ Bắt đầu / Gọi đợt** bên cột phải |
| Tạm dừng / tốc độ | Dùng nút **⏸ Tạm dừng** và **⏩ x1/x2/x3** ở góc trên phải bản đồ |
| Sang màn kế tiếp | Sau khi thắng màn, bấm **▶ Sang Màn tiếp theo** ngay trên màn hình chiến thắng |
| Bỏ chọn | Chuột phải hoặc bấm nút **Hủy** / **← Quay lại chọn tháp để mua** |

## Tài liệu dự án

Chi tiết về yêu cầu, cơ chế game, bảng chỉ số tháp/quái/đợt/màn chơi, tài nguyên đồ họa (`asset/`), kiến trúc code, quy tắc commit và lộ trình phát triển nằm trong thư mục [docs/](docs/README.md):

- [docs/01-overview.md](docs/01-overview.md): Tổng quan & yêu cầu
- [docs/02-mechanics.md](docs/02-mechanics.md): Cơ chế game & hiệu ứng trạng thái
- [docs/design/](docs/README.md#cấu-trúc-tài-liệu): Bảng số liệu Màn chơi (10 màn), Đợt quái, Tháp, Quái vật
- [docs/balance.md](docs/balance.md): Phân tích cân bằng game, công thức chuẩn & hướng dẫn `/balance`
- [docs/architecture.md](docs/architecture.md): Kiến trúc thư mục (`asset/`, `js/`, `balance/`) & luồng phụ thuộc 1 chiều
- [docs/rules.md](docs/rules.md): Quy tắc code, tài liệu & chuẩn Commit Message
- [docs/roadmap.md](docs/roadmap.md): Lộ trình phát triển
- [asset/README.md](asset/README.md): Cấu trúc thư mục tài nguyên đồ họa & hướng dẫn mở rộng
