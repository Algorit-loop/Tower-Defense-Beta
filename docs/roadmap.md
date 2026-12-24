# Lộ trình phát triển (Roadmap)

## Mốc 1 — Ổn định nền tảng (Chuẩn bị cho v1.0 nội bộ)
- [ ] Khởi tạo Git để quản lý phiên bản & tag release.
- [ ] Dọn repo: xóa thư mục rỗng (`src/`, `tools/`) và file bản cũ (`index_ex.html`).
- [x] Bỏ phím tắt, chuyển điều khiển thuần chuột & chặn thao tác khi `S.over === true` ở `js/ui/input.js`.
- [x] Vẽ lâu đài theo điểm cuối `WP[WP.length - 1]` ở `js/render/background.js`.
- [x] Cập nhật `README.md` gốc cho khớp giao diện mới (thuần chuột, 2 tab, font mới).
- [ ] Thêm unit test cơ bản cho `core/path.js` và `logic/` bằng `node --test`.

## Mốc 2 — Release nội bộ v1.0 (Bản chơi hoàn chỉnh 1 màn)
- [ ] Playtest & tinh chỉnh cân bằng toàn bộ 30 đợt.
- [ ] Thêm âm thanh tối giản (Web Audio API) + nút bật/tắt tiếng.
- [ ] Lưu kỷ lục cá nhân (`localStorage`) và nút tự động gọi đợt (`Auto-wave`).
- [ ] Deploy lên web nội bộ (Nginx / GitHub Pages) kèm hiển thị số phiên bản.

## Mốc 3 — Hệ thống nhiều màn & Hiệu ứng (v1.1+)
- [x] Refactor `map.js` → `stages.js` và `path.js` hỗ trợ `loadMap(stage)`.
- [x] Thêm màn hình chọn màn (Stage Select) với 2 màn BETA (Thường & Khó), máu thành, vàng đầu và độ khó riêng.
- [ ] Tách `logic/statusEffects.js` để hỗ trợ thêm hiệu ứng (`dot`, `stun`, `armor`, `magicRes`, `immune`) và hệ thống khắc chế Giáp / Kháng phép (tham khảo Kingdom Rush — xem chi tiết ở `docs/balance.md`).
- [ ] Thêm 1–2 loại tháp mới và 1–2 loại quái có kỹ năng riêng.

## Mốc 4 — Đa thiết bị & Cộng đồng nội bộ (v1.2+)
- [ ] Responsive UI + hỗ trợ cảm ứng cho điện thoại/tablet.
- [ ] Hỗ trợ đa ngôn ngữ (i18n): **Tiếng Việt / Tiếng Anh** (2 ngôn ngữ cho giao diện, tên tháp/quái và tài liệu trong game).
- [ ] Bảng xếp hạng nội bộ (nếu triển khai backend nhẹ).
