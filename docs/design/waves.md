# Hệ thống Đợt quái (Waves)

Ánh xạ code: `js/data/waves.js` và `js/logic/waves.js`.

## 1. Nguyên tắc vận hành đợt
- Người chơi bấm nút **Bắt đầu / Gọi đợt** bên cột phải; không thể gọi chồng khi đợt trước chưa xong.
- Quái thường/nhanh/giáp trong hàng đợi được **xáo trộn ngẫu nhiên**, riêng **Boss luôn đi sau cùng**.
- Khi hàng đợi trống và không còn quái trên bản đồ → kết thúc đợt, cộng vàng thưởng (`waveBonus`).

## 2. Công thức cân bằng theo hệ số màn (`waveMod` trong `stages.js`)
| Thông số | Công thức theo đợt `n` & màn `stage` | Màn 1 (`×1.0`) Đợt 15 | Màn 2 (`Khó`) Đợt 15 |
|---|---|---:|---:|
| Tổng quái (trừ Boss) | `round((6 + floor(n * 1.8)) * countScale)` | 33 | 41 |
| Tỉ lệ `fast` | `0` (`n < fastFrom`), `round(total * 0.25)` | 8 | 10 |
| Tỉ lệ `tank` | `0` (`n < tankFrom`), `round(total * 0.22)` | 7 | 9 |
| Số lượng `boss` | `n % bossEvery === 0` → `1` hoặc `2` (`n >= doubleBossFrom`) | 1 | 2 |
| Hệ số máu quái | `(1 + 0.14 * n) * 1.035^n * hpScale` | ×5.19 | ×6.65 |
| Nhịp sinh quái | `max(0.24, (0.9 - n * 0.02) * spawnScale)` giây | 0.60s | 0.51s |
| Thưởng dọn đợt | `round((20 + n * 3) * rewardScale)` vàng | +65 | +59 |

## 3. Hướng mở rộng cho nhiều màn `[Dự kiến]`
- Cho phép mỗi màn trong `stages.js` chọn 1 trong 2 kiểu cấu hình wave:
  1. **Công thức (Procedural):** Truyền hệ số `hpScale`, `countScale`, danh sách loại quái được phép xuất hiện.
  2. **Kịch bản cố định (Scripted):** Mảng các đợt định nghĩa tay (vd: `[{ groups: [{ type: 'fast', count: 10, interval: 0.4 }] }]`) cho các màn đặc biệt hoặc màn hướng dẫn (tutorial).
