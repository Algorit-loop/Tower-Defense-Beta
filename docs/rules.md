# Quy tắc dự án & Commit Message (Project Rules)

Tài liệu quy định các nguyên tắc làm việc để code luôn sạch, dễ bảo trì và mở rộng lâu dài.

---

## 1. Quy tắc kiến trúc & Code

1. **Phụ thuộc 1 chiều (nghiêm ngặt):**
   `data/ & config.js → core/ → logic/ → asset/ → render/ → ui/ → main.js`
   - `logic/` **không** import `asset/`, `render/` hoặc `ui/` (giao tiếp ngược qua `core/events.js`).
   - `asset/` chỉ chứa bảng màu, sprite vẽ thuần và tài nguyên tĩnh; không chứa logic gameplay hay sửa state.
   - `render/` chỉ **đọc** trạng thái `S`, không thay đổi dữ liệu gameplay.
   - `ui/` chỉ gọi hàm hành động của `logic/`, không tự trừ vàng/mạng hay sửa trực tiếp `S.towers`, `S.enemies`.
2. **Dữ liệu tách khỏi logic:** Mọi thông số tháp, quái, đợt, bản đồ đặt trong `js/data/` và `js/config.js`; không hardcode số cân bằng trong `logic/` hay `ui/`.
3. **Logic chuẩn bước cố định (`STEP = 1/60s`):** Mọi tính toán di chuyển, hồi chiêu, hiệu ứng phải dùng `dt` của fixed-step, không dùng `Date.now()` / `performance.now()`.
4. **Thuần HTML5, không build step:** Giữ Vanilla JS (ES Modules), ưu tiên nhẹ và chạy được offline (có fallback font hệ thống).
5. **UX thuần chuột (sẵn sàng cho cảm ứng):** Mọi thao tác chính đều làm được bằng chuột, không phụ thuộc phím tắt.
6. **Kiểm tra trước khi hoàn tất:** Chạy `node --check` với các file JS đã sửa và kiểm tra không lệch ID giữa `index.html` và `js/ui/`.

---

## 2. Quy tắc tài liệu (`docs/`)
- **Tách bạch trách nhiệm (cái gì ra cái đó):** Mỗi tài liệu chỉ mô tả đúng phạm vi của nó; không lặp lại hoặc nhét chi tiết của thực thể/hệ thống khác vào tài liệu không liên quan (chỉ tham chiếu bằng link hoặc `id` khi cần).
- Khi thêm/sửa tháp, quái, màn chơi hoặc thông số cân bằng → cập nhật đúng file tương ứng trong `docs/design/`.
- Viết ngắn gọn, ưu tiên bảng số liệu, đánh dấu rõ `[Đã có]` / `[Dự kiến]`.
- **Định kỳ rà soát đồng bộ docs / code:** Sau các thay đổi tính năng hoặc giao diện, kiểm tra lại `docs/` (đặc biệt `glossary.md`, `architecture.md`, `01-overview.md`, `02-mechanics.md`) và các comment cũ trong `js/`, `css/`, `index.html` để tránh lệch thông tin giữa tài liệu và code thực tế.

---

## 3. Quy tắc Commit Message

Áp dụng **Conventional Commits** tinh gọn cho dự án game:

```text
<type>(<scope>): <mô tả ngắn gọn>
```

### Danh sách `type`
| Type | Khi nào dùng |
|---|---|
| `feat` | Thêm tính năng hoặc nội dung mới (tháp mới, quái mới, màn mới, âm thanh...) |
| `fix` | Sửa lỗi (logic, va chạm, UI, CSS...) |
| `ui` | Cải thiện giao diện, bố cục, đồ họa Canvas (không đổi luật chơi) |
| `balance` | Chỉnh thông số cân bằng game (máu, giá, tầm bắn, công thức wave...) |
| `refactor` | Tái cấu trúc code, không đổi hành vi bên ngoài |
| `docs` | Cập nhật tài liệu (`docs/`, `README.md`) |
| `chore` | Dọn file thừa, thêm test, cấu hình deploy |

### Danh sách `scope` (khớp theo cấu trúc dự án)
`asset` · `core` · `logic` · `render` · `ui` · `data` · `balance` · `stage` · `tower` · `enemy` · `wave` · `docs` *(có thể bỏ scope nếu thay đổi toàn dự án)*

### Nguyên tắc viết commit
- Tiêu đề ≤ 72 ký tự, không viết hoa đầu câu sau dấu `:`, không dấu chấm cuối dòng.
- **1 commit = 1 mục đích rõ ràng** (tránh gộp sửa lỗi + đổi giao diện + chỉnh cân bằng vào chung 1 commit).
- Dùng tiếng anh để viết commit message

### Ví dụ chuẩn
```text
feat(stage): add stone canyon stage with 15 base hp
fix(ui): fix stacked tab panes caused by css specificity
ui(render): upgrade castle sprite and boss health bar
balance(wave): reduce boss hp by 15% from wave 25 onward
refactor(core): convert path.js to loadMap(stage) function
docs(design): update 4-level tower stat tables
chore: remove empty src directory and index_ex.html
```
