# Ghi chú & Phân tích Cân bằng Game (Game Balance)

Ánh xạ code: `js/data/balance/`, `js/data/towers.js`, `js/data/enemies.js`, `js/data/waves.js`, `js/data/stages.js`, và công cụ trực quan hóa `balance/` (truy cập tại `/balance`).

---

## 1. Công cụ trực quan hóa & kiểm tra nhanh `[Đã có]`
- **Đường dẫn web:** `http://<host>:<port>/balance` (chạy trực tiếp bằng `python server.py start [port]`, không cần build step).
- **Bố cục 5 tab rõ ràng:**
  - **Tổng quan:** Thẻ KPI tóm tắt, thanh điểm cân bằng tổng thể (`/100`), kết quả **Kiểm tra nhanh (Balance Audit)** và bảng giải thích thuật ngữ.
  - **Tháp:** Biểu đồ `DPS / Vàng`, biểu đồ tổng DPS theo cấp, cùng bảng chỉ số có bộ lọc (`Tất cả`, `Chỉ Lv 1`, `Chỉ Lv 4`, `Ngược chuẩn`).
  - **Đợt & Kinh tế:** Biểu đồ áp lực đợt vs sức mạnh ước tính, tỉ lệ sức mạnh & `%` đường Boss sống sót, vàng tích lũy vs tổng HP, cùng bảng đợt có bộ lọc (`Tất cả`, `Chỉ đợt Boss`, `Có cảnh báo`).
  - **Quái vật:** Thẻ tóm tắt trực quan và bảng chỉ số quái đã nhân theo độ khó màn đang chọn (tính theo chiều dài đường cong thực tế từ `js/core/pathMath.js`).
  - **Thử nghiệm:** Máy tính đối đầu 1 vs 1 (TTK) và trình chỉnh sửa thử nghiệm What-If xuất nhanh đoạn mã Patch JS.
- **Điều khiển chung:** Chọn **Mùa cân bằng** (`s1`, `s2`, ...) và **Màn chơi** (`Màn 1` đến `Màn 10`), kèm chế độ **So sánh S1**.

---

## 2. Nguyên lý & công thức chuẩn áp dụng

| Chỉ số | Công thức | Nguyên tắc cân bằng |
|---|---|---|
| **Total DPS** | `(dmg / rate) × bolts + burnDps × bolts` | Trừ hao ~20% thực tế cho thời gian đạn bay, xoay nòng, overkill. |
| **DPS / Gold** | `Total DPS / Tổng vốn đã đầu tư` | **Quy tắc vàng:** nâng cấp lên cấp cao hơn thì `DPS/Gold` phải **giảm dần** (trả giá đắt hơn để tiết kiệm ô đất). |
| **Wave HPS** | `Tổng HP đợt / Thời gian spawn` | Đo áp lực máu/giây tràn vào bản đồ. |
| **Required DPS** | `Tổng HP đợt / (Thời gian spawn + 0.65 × T.gian đi hết đường)` | Ngưỡng DPS duy trì tối thiểu để không lọt quái. |
| **Power Ratio** | `Est. Player DPS / Required DPS` | Theo dõi độ căng: quá thấp (< 0.8×) → dễ thua sớm; quá cao (> 2.6×) → dư thừa sát thương. |

---

## 3. Các phát hiện cân bằng & Trạng thái xử lý

### Phát hiện #1 — Đường cong `flamethrower` bị đảo ngược `[Đã xử lý ở s2.js]`
- **Vấn đề trước khi sửa:** Ở bản gốc (`s1`), Cung tên lửa tăng đồng thời `bolts` (`2 → 5`), `dmg`, `burnDps` và giảm `rate`, trong khi giá nâng cấp rẻ (`160 → 280 → 455 → 705`). Hệ quả là `DPS/Gold` **tăng ngược** từ `0.223 → 0.248 → 0.255 → 0.261`, đạt `184 DPS` ở Lv4 (gấp ~2× Bắn tỉa Lv4 nhưng rẻ hơn).
- **Điều chỉnh đã áp dụng trong `js/data/balance/s2.js`:**
  - Tăng giá xây & nâng cấp: `175` → `+150` → `+220` → `+320` (tổng vốn `865g`).
  - Giảm chỉ số mỗi tia: `dmg` (`8 → 11`), `rate` (`0.72 → 0.68s`), `burnDps` (`4 → 7`), `burnT` (`2.4 → 3.0s`).
  - **Kết quả mới:** Tổng DPS `30.2 → 52.5 → 81.1 → 115.9`, đường cong `DPS/Gold` giảm đều **`0.173 → 0.162 → 0.149 → 0.134`**. Giữ đúng vai trò đốt đa mục tiêu & giảm 25% hồi máu, không lấn át Bắn tỉa ở sát thương đơn mục tiêu (Boss).

### Phát hiện #2 — Lạm phát vàng giữa & cuối game (Wave 10–15+) `[Chưa chỉnh — Theo dõi trên /balance]`
- **Hiện tượng ghi nhận (khớp cả tính toán lẫn playtest thực tế):**
  - Từ Wave 1–10 nhịp độ khá tốt, nhưng vượt qua khoảng **Wave 10–15** thì lượng vàng tích lũy tăng theo hàm bậc 2 (vì số quái tăng mạnh trong khi `reward` giữ nguyên và máu quái không scale theo đợt).
  - Người chơi xây được rất nhiều tháp cấp cao → tổng DPS vượt xa áp lực đợt, **Boss đi chưa tới 1/2 đường đã bị hạ**.
- **Hướng xử lý dự kiến cho đợt cân bằng tiếp theo:**
  - Giảm nhẹ `reward` hoặc `waveBonus` ở các đợt cao; **hoặc**
  - Cho máu quái (`enemyHp`) tăng nhẹ theo đợt (vd `+3%` mỗi đợt hoặc theo từng mốc 5 đợt) để bám sát tốc độ tăng trưởng vàng.

### Phát hiện #3 — Chưa có hệ thống khắc chế Giáp / Kháng phép `[Phát triển sau]`
- **Hiện trạng:** `js/logic/combat.js` xử lý mọi đòn đánh theo cùng một hệ sát thương, chưa có `armor` (giáp vật lý) hay `magicRes` (kháng phép). Điều này khiến người chơi dễ tối ưu về 1–2 loại tháp có `DPS/Gold` cao nhất thay vì phải xoay bài.
- **Kế hoạch mở rộng (tham khảo Kingdom Rush):**
  - Thêm hệ sát thương cho tháp: **Vật lý** (`arrow`, `cannon`), **Xuyên giáp / Chuẩn** (`sniper`), **Phép / Nguyên tố** (`frost`, `flamethrower`).
  - Thêm thuộc tính `armor` (giảm sát thương vật lý) cho `tank` / quái giáp, và `magicRes` (giảm sát thương phép/đốt) cho nhóm quái kháng phép.
  - Phối hợp cùng mục tách `logic/statusEffects.js` trong [roadmap.md](./roadmap.md).

### Phát hiện #4 — Cú nhảy áp lực HPS đột ngột tại Wave 5 `[Chưa chỉnh — Theo dõi]`
- **Hiện trạng:** Tại Wave 5 (Boss đầu tiên + Tank xuất hiện cùng lúc), áp lực `HPS` nhảy vọt ~3.6× so với Wave 3–4 (ví dụ Màn 1: `56.9 → 206.8 HPS`).
- **Hướng xử lý dự kiến:** Khi tinh chỉnh toàn bộ đường cong wave, cân nhắc giảm nhẹ máu Boss đầu tiên hoặc giảm lượng `tank` đi kèm ở Wave 5.

---

## 4. Yếu tố ảnh hưởng trực tiếp đến cân bằng cần lưu ý khi chỉnh số
1. **Độ dài đường đi & số khúc cua (`waypoints`):** Các màn ngắn hơn như Màn 5 (`1390 px`) hay Màn 10 (`1424 px`) ngắn gần bằng một nửa Màn 1 (`2684 px`), làm thời gian bắn thực tế giảm mạnh và tăng độ nhạy với `speedScale` và `slow`.
2. **Sát thương lan (`splash`) & đa tia (`bolts`):** Khi mật độ quái dày (`spawnInterval` chạm sàn `0.10s` ở wave cao), hiệu quả thực tế của `cannon` và `flamethrower` tăng theo cấp số nhân so với chỉ số đơn mục tiêu.
3. **Sát thương dư (Overkill):** Tháp bắn chậm sát thương lớn (`sniper`) bị hao hụt DPS mạnh khi bắn quái máu thấp (`normal`, `fast`) — cần kiểm tra bằng mục **Máy tính đối đầu (TTK)** trên `/balance`.
4. **Cộng dồn hiệu ứng đốt (`burns`) & hồi máu (`healer`):** Mỗi tháp Cung tên lửa tạo 1 nguồn đốt riêng chạy song song và giảm 25% hồi máu (`BURN_HEAL_REDUCTION`), nên nhiều tháp Cung tên lửa đặt gần nhau có giá trị cao hơn tổng DPS đơn lẻ khi gặp đợt nhiều `healer`.
