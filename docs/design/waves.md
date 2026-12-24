# Hệ thống Đợt quái (Waves)

Ánh xạ code: `js/data/waves.js` và `js/logic/waves.js`.

## 1. Nguyên tắc vận hành đợt
- Người chơi bấm nút **Bắt đầu / Gọi đợt** bên cột phải; không thể gọi chồng khi đợt trước chưa xong.
- Quái thường/nhanh/giáp trong hàng đợi được **xáo trộn ngẫu nhiên**, riêng **Boss luôn đi sau cùng**.
- Khi hàng đợi trống và không còn quái trên bản đồ → kết thúc đợt, cộng vàng thưởng (`waveBonus`).

## 2. Công thức cân bằng theo hệ số màn (`waveMod` trong `stages.js`)
| Thông số | Công thức theo đợt `n` & màn `stage` | Màn 1 (`×1.0`) Đợt 15 | Màn 2 (`Khó`) Đợt 15 |
|---|---|---:|---:|
| Tổng quái (trừ Boss) | `round((8 + floor(n * 2.8 + n^2 * 0.08)) * countScale)` | 68 | 85 |
| Tỉ lệ `fast` | `0` (`n < fastFrom`), `round(total * 0.25)` | 17 | 21 |
| Tỉ lệ `tank` | `0` (`n < tankFrom`), `round(total * 0.22)` | 15 | 19 |
| Tỉ lệ `healer` | `0` (`n < healerFrom`), `max(1, round(total * 0.12))` | 8 | 10 |
| Số lượng `boss` | `n % bossEvery === 0` → `1`, từ `doubleBossFrom` tăng thêm mỗi 10 đợt (`2`, `3`...) | 1 | 2 |
| Hệ số máu quái | `ENEMIES[type].hp * hpScale` (không đổi giữa các đợt trong cùng màn) | ×1.00 | ×1.28 |
| Nhịp sinh quái | `max(0.10, (0.72 - n * 0.025) * spawnScale)` giây | 0.345s | 0.29s |
| Thưởng dọn đợt | `round((15 + n * 2) * rewardScale)` vàng | +45 | +41 |

## 3. Hướng mở rộng cho nhiều màn `[Dự kiến]`
- Cho phép mỗi màn trong `stages.js` chọn 1 trong 2 kiểu cấu hình wave:
  1. **Công thức (Procedural):** Truyền hệ số `hpScale`, `countScale`, danh sách loại quái được phép xuất hiện.
  2. **Kịch bản cố định (Scripted):** Mảng các đợt định nghĩa tay (vd: `[{ groups: [{ type: 'fast', count: 10, interval: 0.4 }] }]`) cho các màn đặc biệt hoặc màn hướng dẫn (tutorial).
