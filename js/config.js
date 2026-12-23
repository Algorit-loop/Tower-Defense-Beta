// Hằng số chung của game. Chỉnh độ khó "tổng thể" ở đây.

export const TILE = 48;            // kích thước 1 ô (px)
export const ROAD_WIDTH = 72;      // bề rộng đường đi của quân đoàn quái (px, 1.5x ô)
export const COLS = 20;
export const ROWS = 12;
export const W = COLS * TILE;      // kích thước thế giới game (px)
export const H = ROWS * TILE;
export const RENDER_SCALE = 2;     // canvas vẽ gấp đôi để nét trên màn hình retina

export const MAX_WAVE = 30;        // thắng khi vượt qua đợt này
export const START_GOLD = 220;
export const START_LIVES = 20;
export const SELL_RATIO = 0.7;     // bán tháp nhận lại bao nhiêu % vốn đã đầu tư
export const BURN_HEAL_REDUCTION = 0.25; // bị đốt (vết thương sâu) giảm 25% máu được hồi

export const STEP = 1 / 60;        // bước thời gian cố định của logic (giây)
export const MAX_SPEED = 3;        // x1, x2, x3

// Mùa cân bằng đang kích hoạt ('s1' = chỉ số gốc, 's2' = bản vá mùa 2).
// Đổi về 's1' để quay lại toàn bộ chỉ số gốc mà không ảnh hưởng tháp/tính năng mới.
export const ACTIVE_SEASON = 's2';
