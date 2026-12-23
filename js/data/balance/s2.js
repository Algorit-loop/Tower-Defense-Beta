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
        { dmg: 13, rate: .46 },
        { dmg: 16, rate: .43 },
        { dmg: 20, rate: .40 },
      ],
    },
    cannon: {
      cost: 110,
      levels: [
        { dmg: 30, splash: 50 },
        { dmg: 37, splash: 54 },
        { dmg: 45, splash: 60 },
        { dmg: 56, splash: 68 },
      ],
    },
    sniper: {
      cost: 165,
      levels: [
        { dmg: 85,  rate: 2.35 },
        { dmg: 112, rate: 2.22 },
        { dmg: 145, rate: 2.10 },
        { dmg: 185, rate: 1.95 },
      ],
    },
  },
};
