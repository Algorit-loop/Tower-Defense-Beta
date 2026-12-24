# Tài liệu dự án — Tower Defense

Thư mục này là **nguồn tài liệu chuẩn (Modular GDD & Tech Docs)** của dự án. Mỗi file viết ngắn gọn, dùng bảng làm chính và **ánh xạ trực tiếp với code** trong `js/`.

## Cấu trúc tài liệu

| File | Nội dung | Ánh xạ code |
|---|---|---|
| [01-overview.md](./01-overview.md) | Tầm nhìn, mục tiêu, phạm vi nền tảng & yêu cầu | — |
| [02-mechanics.md](./02-mechanics.md) | Vòng lặp gameplay, chiến đấu, kinh tế, hiệu ứng trạng thái | `js/logic/`, `js/config.js` |
| [design/stages.md](./design/stages.md) | Màn chơi & bản đồ (đường đi, máu thành, vàng đầu, chướng ngại) | `js/data/stages.js` |
| [design/waves.md](./design/waves.md) | Cấu trúc đợt quái, công thức tăng độ khó, thưởng đợt | `js/data/waves.js` |
| [design/towers.md](./design/towers.md) | Danh mục tháp, chỉ số theo cấp, nâng cấp, hiệu ứng riêng | `js/data/towers.js` |
| [design/enemies.md](./design/enemies.md) | Danh mục quái, chỉ số, thưởng, kỹ năng/hiệu ứng riêng | `js/data/enemies.js` |
| [balance.md](./balance.md) | Phân tích cân bằng game, công thức chuẩn, các phát hiện & hướng dẫn `/balance` | `js/data/balance/`, `balance/` |
| [architecture.md](./architecture.md) | Kiến trúc thư mục code, luồng phụ thuộc & hướng mở rộng nhiều màn | `js/` |
| [rules.md](./rules.md) | Quy tắc code, quy tắc tài liệu & chuẩn Commit Message | — |
| [glossary.md](./glossary.md) | Bảng thuật ngữ chuẩn (HUD, Stage, Shop, Inspector...) để prompt & viết docs | — |
| [roadmap.md](./roadmap.md) | Các giai đoạn phát triển & checklist release nội bộ | — |

## Nguyên tắc cập nhật
1. **Thiết kế trước, code sau:** Khi thêm tháp, quái, hiệu ứng hay màn mới, cập nhật bảng trong `docs/design/` trước rồi mới chỉnh `js/data/`.
2. **Giữ ngắn gọn:** Ưu tiên bảng số liệu và gạch đầu dòng; không viết văn dài.
3. **Đánh dấu trạng thái:** Ghi rõ `[Đã có]` hoặc `[Dự kiến]` để phân biệt tính năng hiện tại với kế hoạch.
