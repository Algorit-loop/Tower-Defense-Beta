// Danh sách các màn chơi (Stages).
// Dự kiến mở rộng 1..100 màn; bản BETA gồm 2 màn mẫu: Màn 1 (Thường) và Màn 2 (Khó).

export const TOTAL_PLANNED_STAGES = 100;

export const STAGES = [
  {
    id: 'stage-1',
    num: 1,
    name: 'Thảo nguyên xanh',
    difficulty: 'normal',
    diffLabel: 'Thường',
    desc: 'Đường đi dài nhiều khúc cua, không gian xây tháp rộng rãi — phù hợp làm quen chiến thuật.',
    baseHp: 20,
    startGold: 220,
    maxWave: 20,
    waypoints: [[-1, 2], [15, 2], [15, 5], [3, 5], [3, 9], [19.5, 9]],
    obstacles: { seed: 11, count: 68, treeChance: 0.78 },
    waveMod: {
      hpScale: 1.0,
      speedScale: 1.0,
      countScale: 1.0,
      spawnScale: 1.0,
      rewardScale: 1.0,
      fastFrom: 3,
      tankFrom: 5,
      healerFrom: 6,
      bossEvery: 5,
      doubleBossFrom: 20,
    },
  },
  {
    id: 'stage-2',
    num: 2,
    name: 'Hẻm núi tử thần',
    difficulty: 'hard',
    diffLabel: 'Khó',
    desc: 'Đường ngắn hơn, nhiều đá chắn, quái đông và trâu hơn — Boss đôi xuất hiện sớm từ đợt 15.',
    baseHp: 15,
    startGold: 200,
    maxWave: 30,
    waypoints: [[-1, 2], [7, 2], [7, 9], [13, 9], [13, 6], [19.5, 6]],
    obstacles: { seed: 29, count: 92, treeChance: 0.45 },
    waveMod: {
      hpScale: 1.28,
      speedScale: 1.1,
      countScale: 1.25,
      spawnScale: 0.85,
      rewardScale: 0.9,
      fastFrom: 2,
      tankFrom: 4,
      healerFrom: 4,
      bossEvery: 5,
      doubleBossFrom: 15,
    },
  },
];

export function getStage(id) {
  return STAGES.find(s => s.id === id) || STAGES[0];
}
