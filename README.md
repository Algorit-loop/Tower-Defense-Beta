# 🏰 Tower Defense

Game thủ thành 2D chạy trực tiếp trên trình duyệt bằng JavaScript thuần (ES Modules) và HTML5 Canvas. Không cần cài thư viện hay build.

Đặt tháp dọc đường đi, chặn quái trước khi chúng chạm vào lâu đài. Sống sót qua **30 đợt** là thắng; hết **20 mạng** là thua.

## Chạy game

Game dùng ES Modules nên **phải chạy qua web server** (mở thẳng `index.html` sẽ không chạy).

```bash
cd ~/tower-defense
python3 -m http.server 8080 --bind 127.0.0.1     # tắt bằng Ctrl+C
```

Sau đó mở <http://localhost:8080>.

Chạy nền / tắt:

```bash
nohup python3 -m http.server 8080 --bind 127.0.0.1 > /tmp/td-server.log 2>&1 &
pkill -f "http.server 8080"
```

Muốn chơi trên máy khác cùng mạng LAN thì đổi sang `--bind 0.0.0.0` (hoặc bỏ `--bind 127.0.0.1`) và mở `http://<IP-máy>:8080`.

> Font (Paytone One, Chakra Petch, Be Vietnam Pro) tải từ Google Fonts; nếu không có mạng game vẫn chạy với font hệ thống.

## Cách chơi (thuần chuột)

| Thao tác | Cách làm |
|---|---|
| Bắt đầu ván mới | Sau màn hình Intro, ở **Home** bấm **▶ Bắt đầu chơi** để chọn màn |
| Chọn & xây tháp | Trong khung **Xây tháp** bên phải, bấm thẻ tháp rồi bấm ô cỏ trống (ô đường, cây/đá không xây được) |
| Nâng cấp / bán / ưu tiên mục tiêu | Bấm vào tháp đã xây để mở bảng quản lý (rê chuột vào khung nâng cấp để xem trước tầm bắn mới) |
| Xem chỉ số tháp (4 cấp) & quái | Ở **Home**, bấm **📖 Cẩm nang** (2 tab: **Tháp** / **Quái**) |
| Gọi đợt quái | Bấm nút **▶ Bắt đầu / Gọi đợt** bên cột phải |
| Tạm dừng / tốc độ | Dùng nút **⏸ Tạm dừng** và **⏩ x1/x2/x3** ở góc trên phải bản đồ |
| Bỏ chọn | Chuột phải hoặc bấm nút **Hủy** / **← Quay lại chọn tháp để mua** |

## Tài liệu dự án

Chi tiết về yêu cầu, cơ chế game, bảng chỉ số tháp/quái/đợt/màn chơi, kiến trúc code, quy tắc commit và lộ trình phát triển nằm trong thư mục [docs/](docs/README.md):

- [docs/01-overview.md](docs/01-overview.md) — Tổng quan & yêu cầu
- [docs/02-mechanics.md](docs/02-mechanics.md) — Cơ chế game & hiệu ứng trạng thái
- [docs/design/](docs/README.md#cấu-trúc-tài-liệu) — Bảng số liệu Màn chơi, Đợt quái, Tháp, Quái vật
- [docs/architecture.md](docs/architecture.md) — Kiến trúc thư mục & luồng phụ thuộc 1 chiều
- [docs/rules.md](docs/rules.md) — Quy tắc code, tài liệu & chuẩn Commit Message
- [docs/roadmap.md](docs/roadmap.md) — Lộ trình phát triển
