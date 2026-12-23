// Công thức cân bằng theo đợt (hỗ trợ hệ số độ khó riêng cho từng màn trong stages.js).
import { ENEMIES } from './enemies.js';
import { STAGES } from './stages.js';

const modOf = stage => (stage || STAGES[0]).waveMod;

// Số lượng từng loại quái của đợt n theo màn chơi.
export function composition(n, stage) {
  const m = modOf(stage);
  const total = Math.round((6 + Math.floor(n * 1.8)) * m.countScale);
  const fast = n >= m.fastFrom ? Math.round(total * 0.25) : 0;
  const tank = n >= m.tankFrom ? Math.round(total * 0.22) : 0;
  const healer = n >= (m.healerFrom ?? 999) ? Math.max(1, Math.round(total * 0.12)) : 0;
  const boss = n % m.bossEvery === 0 ? (n >= m.doubleBossFrom ? 2 : 1) : 0;
  return { normal: Math.max(1, total - fast - tank - healer), fast, tank, healer, boss };
}

// Máu của quái loại `type` ở đợt n (tăng dần theo đợt & hệ số màn).
export const enemyHp = (type, n, stage) =>
  ENEMIES[type].hp * (1 + 0.14 * n) * Math.pow(1.035, n) * modOf(stage).hpScale;

// Khoảng cách giữa 2 quái xuất hiện (giây).
export const spawnInterval = (n, stage) =>
  Math.max(0.24, (0.9 - n * 0.02) * modOf(stage).spawnScale);

// Thưởng vàng khi hoàn thành đợt n.
export const waveBonus = (n, stage) =>
  Math.round((20 + n * 3) * modOf(stage).rewardScale);
