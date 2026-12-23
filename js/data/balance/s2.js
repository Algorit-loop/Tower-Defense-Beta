// Bản vá cân bằng Mùa 2: chỉ ghi các chỉ số thay đổi so với dữ liệu gốc.
// Muốn quay lại chỉ số cũ: đổi ACTIVE_SEASON = 's1' trong js/config.js.

export const BALANCE_S2 = {
  id: 's2',
  name: 'Mùa 2',
  desc: 'Giảm nhẹ chỉ số Cung thủ, Đại bác và Bắn tỉa để cân bằng khi ra mắt Súng phun lửa.',
  towers: {
    arrow: {
      cost: 55,
      levels: [
        { dmg: 10, rate: .48 },
        { dmg: 15, rate: .43 },
        { dmg: 22, rate: .37 },
        { dmg: 31, rate: .30 },
      ],
    },
    cannon: {
      cost: 110,
      levels: [
        { dmg: 30, splash: 50 },
        { dmg: 42, splash: 56 },
        { dmg: 56, splash: 66 },
        { dmg: 80, splash: 80 },
      ],
    },
    sniper: {
      cost: 165,
      levels: [
        { dmg: 85, rate: 2.35 },
        { dmg: 140, rate: 2.15 },
        { dmg: 210, rate: 1.95 },
        { dmg: 315, rate: 1.65 },
      ],
    },
  },
};
