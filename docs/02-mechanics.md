# 02. Cơ chế game (Core Mechanics)

## 1. Vòng lặp cốt lõi (Core Loop)
1. **Chuẩn bị:** Quan sát bản đồ và thành phần đợt quái kế tiếp → dùng vàng xây/nâng cấp tháp.
2. **Chiến đấu:** Bấm nút gọi đợt → tháp tự chọn mục tiêu và bắn → hạ quái nhận vàng.
3. **Thích ứng:** Điều chỉnh ưu tiên mục tiêu, xây thêm hoặc bán tháp (hoàn `70%` vốn) giữa trận.
4. **Kết thúc màn:** Dọn sạch toàn bộ đợt của màn → **Thắng**; máu thành (mạng) về `0` → **Thua**.

## 2. Cơ chế chiến đấu & Di chuyển (Combat & Pathing)
- **Di chuyển đường cong tự nhiên:** Đường đi là đường cong mượt Catmull-Rom; mỗi làn ngang được bù tốc độ theo độ dài cung thực (`laneMetric`), giúp quái ôm cua mượt đúng tốc độ và không bị xoay vòng ở góc cua.
- **Ngắm đón đầu (Lead Targeting):** Đạn không tự đuổi. Tháp dự đoán vị trí quái sẽ đến dọc theo đường cong để bắn thẳng; quái đổi tốc độ hoặc chạy nhanh có thể né được.
- **Va chạm thật (Physical Hit):** Quái chỉ mất máu khi đường bay của đạn cắt vào bán kính quái (`segCircle`).
- **Đạn pháo (Artillery / Splash):** Nổ tại điểm đã ngắm; sát thương giảm dần từ tâm ra mép vùng nổ (tối đa giảm `40%` ở rìa).
- **Ưu tiên mục tiêu (Target Modes):**
  - `first` (Đầu): Quái đi xa nhất trên đường.
  - `strong` (Mạnh): Quái nhiều máu hiện tại nhất.
  - `weak` (Yếu): Quái ít máu hiện tại nhất.
  - `close` (Gần): Quái gần tháp nhất.

## 3. Hệ thống hiệu ứng trạng thái (Status Effects)
> Quy ước chung để mở rộng kỹ năng cho cả Tháp và Quái sau này.

| Hiệu ứng | ID | Cơ chế | Quy tắc chồng (Stacking) | Trạng thái |
|---|---|---|---|---|
| Làm chậm | `slow` | Giảm tốc độ di chuyển còn `speed * slowF` trong `slowT` giây | Không cộng dồn: lấy mức chậm mạnh nhất & thời gian dài nhất | `[Đã có]` |
| Đốt cháy (`burn`) | `dot` | Gây sát thương theo thời gian mỗi `0.5s` theo `burnDps` trong `burnT` giây; gây **vết thương sâu** (giảm `25%` lượng máu được hồi) | Riêng theo từng tháp: cùng 1 tháp thì làm mới thời gian, nhiều tháp khác nhau thì chạy song song độc lập | `[Đã có]` |
| Choáng | `stun` | Dừng di chuyển hoàn toàn trong thời gian ngắn | Không cộng dồn (có cooldown kháng choáng) | `[Dự kiến]` |
| Giáp / Kháng | `armor` | Giảm sát thương nhận vào theo số cố định hoặc % | Thuộc tính nội tại của quái | `[Dự kiến]` |

## 4. Kinh tế (Economy)
- **Nguồn thu:** Vàng khởi đầu của màn + thưởng hạ quái (`enemy.reward`) + thưởng hoàn thành đợt (`waveBonus`).
- **Chi tiêu:** Xây tháp mới (`cost`), nâng cấp (`upgrades[i].cost`).
- **Hoàn tiền:** Bán tháp nhận lại `round(spent * 0.7)`.

## 5. Điều khiển (Controls)
- **Desktop `[Đã có]` (thuần chuột):** Luồng `Intro → Home → Chọn màn (10 màn + lọc độ khó) → Chơi game`. Ở Home có nút **Cẩm nang** (xem 2 tab **Tháp** / **Quái**) và **Cài đặt**. Trong trận, chuột trái chọn/xây/nâng cấp/bán, chuột phải hoặc nút **Hủy** để bỏ chọn; sau khi thắng có nút **Sang Màn tiếp theo**.
- **Mobile `[Dự kiến]`:** Chạm 1 lần chọn/xem trước tầm bắn, chạm xác nhận để xây/nâng cấp.
