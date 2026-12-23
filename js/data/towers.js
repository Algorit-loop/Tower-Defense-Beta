// Dữ liệu tháp gốc (Base). Bản vá cân bằng theo mùa được áp dụng tự động qua applyBalance().
// Thêm tháp mới: thêm một mục ở BASE_TOWERS + vẽ sprite trong js/render/towerSprites.js.
//
//   cost       giá xây
//   speed      tốc độ đạn (px/giây)
//   muzzle     đạn/luồng xuất hiện cách tâm tháp bao xa (px)
//   artillery  true = đạn rơi xuống điểm ngắm rồi nổ (không va chạm giữa đường)
//   levels[i]  chỉ số cấp i+1:
//       dmg, range (px), rate (giây giữa 2 phát), bolts (số tia/mũi tên mỗi phát),
//       splash (bán kính nổ), slow (hệ số tốc độ còn lại), slowT (giây),
//       burnDps (sát thương đốt/giây), burnT (thời gian đốt, giây)
//   upgrades[i]  nâng từ cấp i+1 lên i+2: cost, name, desc

import { applyBalance } from './balance/index.js';

export const BASE_TOWERS = {
  arrow: {
    name: 'Cung thủ', cost: 50, speed: 560, muzzle: 22,
    desc: 'Bắn nhanh, giá rẻ. Tốt cho mọi giai đoạn.',
    levels: [
      { dmg: 12, range: 146, rate: .45 },
      { dmg: 18, range: 148, rate: .40 },
      { dmg: 25, range: 168, rate: .34 },
      { dmg: 36, range: 188, rate: .27 },
    ],
    upgrades: [
      { cost: 40,  name: 'Mũi tên sắc',      desc: 'Mũi tên được mài sắc, bắn nhanh hơn một chút.' },
      { cost: 70,  name: 'Cung dài',          desc: 'Cung dài hơn: tăng tầm bắn và sát thương.' },
      { cost: 115, name: 'Xạ thủ tinh nhuệ',  desc: 'Bắn liên thanh, tầm bắn rất xa.' },
    ],
  },
  cannon: {
    name: 'Đại bác', cost: 100, speed: 300, muzzle: 22, artillery: true,
    desc: 'Đạn nổ gây sát thương lan. Đạn bay chậm, quái chạy nhanh có thể né.',
    levels: [
      { dmg: 34, range: 122, rate: 1.3,  splash: 55 },
      { dmg: 48, range: 125, rate: 1.3,  splash: 62 },
      { dmg: 64, range: 138, rate: 1.15, splash: 72 },
      { dmg: 90, range: 152, rate: 1.0,  splash: 88 },
    ],
    upgrades: [
      { cost: 80,  name: 'Thuốc súng nén',  desc: 'Tăng sát thương và vùng nổ.' },
      { cost: 135, name: 'Nòng dài',         desc: 'Tăng tầm bắn, sát thương và tốc độ nạp.' },
      { cost: 210, name: 'Đạn xuyên giáp',   desc: 'Nổ cực mạnh trên vùng rộng.' },
    ],
  },
  frost: {
    name: 'Tháp Băng', cost: 75, speed: 420, muzzle: 0,
    desc: 'Làm chậm kẻ địch trúng đạn. Sát thương thấp nhưng cực hữu ích.',
    levels: [
      { dmg: 5,  range: 126, rate: .8,  slow: .55, slowT: 1.6 },
      { dmg: 6,  range: 128, rate: .75, slow: .45, slowT: 2.0 },
      { dmg: 9,  range: 144, rate: .7,  slow: .38, slowT: 2.3 },
      { dmg: 14, range: 160, rate: .6,  slow: .28, slowT: 2.8 },
    ],
    upgrades: [
      { cost: 60,  name: 'Băng giá sâu',  desc: 'Làm chậm mạnh hơn và lâu hơn.' },
      { cost: 100, name: 'Tinh thể lớn',   desc: 'Tăng tầm bắn, sát thương và hiệu ứng chậm.' },
      { cost: 160, name: 'Bão tuyết',      desc: 'Gần như đóng băng kẻ địch trong thời gian dài.' },
    ],
  },
  sniper: {
    name: 'Bắn tỉa', cost: 150, speed: 1000, muzzle: 38,
    desc: 'Tầm cực xa, một phát rất đau. Bắn chậm.',
    levels: [
      { dmg: 100, range: 285, rate: 2.2 },
      { dmg: 160, range: 290, rate: 2.0 },
      { dmg: 240, range: 330, rate: 1.8 },
      { dmg: 360, range: 380, rate: 1.5 },
    ],
    upgrades: [
      { cost: 120, name: 'Đạn nặng',            desc: 'Tăng mạnh sát thương, nạp đạn nhanh hơn.' },
      { cost: 180, name: 'Ống ngắm tốt',         desc: 'Tăng tầm bắn, sát thương và tốc độ bắn.' },
      { cost: 260, name: 'Xạ thủ huyền thoại',   desc: 'Tầm bắn gần như cả bản đồ, sát thương khủng.' },
    ],
  },
  flamethrower: {
    name: 'Phun lửa', cost: 160, speed: 540, muzzle: 20,
    desc: 'Bắn nhiều tia lửa cùng lúc (cấp 1 bắn 2 tia, mỗi cấp +1 tia). Gây sát thương trực tiếp kèm cháy và giảm 25% hồi máu.',
    levels: [
      { dmg: 9,  range: 145, rate: .70, bolts: 2, burnDps: 5,  burnT: 2.5 },
      { dmg: 13, range: 155, rate: .65, bolts: 3, burnDps: 8,  burnT: 2.9 },
      { dmg: 18, range: 168, rate: .60, bolts: 4, burnDps: 12, burnT: 3.4 },
      { dmg: 25, range: 182, rate: .55, bolts: 5, burnDps: 17, burnT: 4.0 },
    ],
    upgrades: [
      { cost: 120, name: 'Đầu tên tẩm dầu',  desc: 'Bắn 3 tia lửa, tăng sát thương và đốt rát hơn.' },
      { cost: 175, name: 'Nỏ hỏa tiễn',      desc: 'Bắn 4 tia lửa, tầm xa hơn và cháy lâu hơn.' },
      { cost: 250, name: 'Mưa tên lửa',      desc: 'Bắn 5 tia lửa liên tiếp, thiêu rụi đội hình địch.' },
    ],
  },
};

export const TOWERS = applyBalance('towers', BASE_TOWERS);

// Các chế độ chọn mục tiêu: [id, nhãn hiển thị]
export const TARGET_MODES = [['first', 'Đầu'], ['strong', 'Mạnh'], ['weak', 'Yếu'], ['close', 'Gần']];
