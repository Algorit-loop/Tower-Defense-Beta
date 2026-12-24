// Dữ liệu bản đồ mặc định (được đồng bộ với Màn 1 trong stages.js).

export const WAYPOINTS = [
  [-1, 1.9],
  [3.5, 1.2],
  [8.6, 2.2],
  [13.6, 1.3],
  [16.8, 2.5],
  [16.7, 4.6],
  [13.6, 5.6],
  [8.8, 5.0],
  [4.2, 5.7],
  [1.8, 7.1],
  [2.1, 9.1],
  [5.4, 9.9],
  [10.6, 9.0],
  [15.4, 9.7],
  [19.2, 8.8],
];

// Cây/đá chắn (không xây được), sinh ngẫu nhiên theo seed, tránh lòng đường.
export const OBSTACLES = { seed: 11, count: 52, treeChance: 0.78 };
