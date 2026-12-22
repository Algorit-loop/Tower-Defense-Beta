# Hệ thống Đợt quái (Waves)

Ánh xạ code: `js/data/waves.js` và `js/logic/waves.js`.

## 1. Nguyên tắc vận hành đợt
- Người chơi bấm gọi đợt (`Space` hoặc nút ▶) để bắt đầu; không thể gọi chồng khi đợt trước chưa xong.
- Quái thường/nhanh/giáp trong hàng đợi được **xáo trộn ngẫu nhiên**, riêng **Boss luôn đi sau cùng**.
- Khi hàng đợi trống và không còn quái trên bản đồ → kết thúc đợt, cộng vàng thưởng (`waveBonus`).

## 2. Công thức cân bằng hiện tại (`stage-1`, 30 đợt)
| Thông số | Công thức theo đợt `n` | Ví dụ Đợt 1 | Ví dụ Đợt 15 | Ví dụ Đợt 30 |
|---|---|---:|---:|---:|
| Tổng quái (trừ Boss) | `6 + floor(n * 1.8)` | 7 | 33 | 60 |
| Tỉ lệ `fast` | `0` (n < 3), `round(total * 0.25)` (n ≥ 3) | 0 | 8 | 15 |
| Tỉ lệ `tank` | `0` (n < 5), `round(total * 0.20)` (n ≥ 5) | 0 | 7 | 12 |
| Số lượng `boss` | `n % 5 === 0` → `1` (n < 25) hoặc `2` (n ≥ 25) | 0 | 1 | 2 |
| Hệ số máu quái | `(1 + 0.14 * n) * 1.035^n` | ×1.18 | ×5.19 | ×14.60 |
| Nhịp sinh quái | `max(0.3, 0.9 - n * 0.02)` giây | 0.88s | 0.60s | 0.30s |
| Thưởng dọn đợt | `20 + n * 3` vàng | +23 | +65 | +110 |

## 3. Hướng mở rộng cho nhiều màn `[Dự kiến]`
- Cho phép mỗi màn trong `stages.js` chọn 1 trong 2 kiểu cấu hình wave:
  1. **Công thức (Procedural):** Truyền hệ số `hpScale`, `countScale`, danh sách loại quái được phép xuất hiện.
  2. **Kịch bản cố định (Scripted):** Mảng các đợt định nghĩa tay (vd: `[{ groups: [{ type: 'fast', count: 10, interval: 0.4 }] }]`) cho các màn đặc biệt hoặc màn hướng dẫn (tutorial).
