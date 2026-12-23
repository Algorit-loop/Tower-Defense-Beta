// Công thức cân bằng theo đợt (hỗ trợ hệ số độ khó riêng cho từng màn trong stages.js).
import { ENEMIES } from './enemies.js';
import { STAGES } from './stages.js';

const modOf = stage => (stage || STAGES[0]).waveMod;

// Số lượng từng loại quái của đợt n theo màn chơi (tăng mạnh theo đợt để bù việc không scale máu theo đợt).
export function composition(n, stage) {
  const m = modOf(stage);
  const total = Math.round((8 + Math.floor(n * 2.8 + n * n * 0.08)) * m.countScale);
  const fast = n >= m.fastFrom ? Math.round(total * 0.25) : 0;
  const tank = n >= m.tankFrom ? Math.round(total * 0.22) : 0;
  const healer = n >= (m.healerFrom ?? 999) ? Math.max(1, Math.round(total * 0.12)) : 0;
  const boss = n % m.bossEvery === 0
    ? (n >= m.doubleBossFrom ? 2 + Math.floor((n - m.doubleBossFrom) / 10) : 1)
    : 0;
  return { normal: Math.max(1, total - fast - tank - healer), fast, tank, healer, boss };
}

// Máu của quái loại `type` theo hệ số màn chơi (giữ nguyên giữa các đợt trong cùng 1 màn).
export const enemyHp = (type, _n, stage) =>
  ENEMIES[type].hp * modOf(stage).hpScale;

// Khoảng cách giữa 2 quái xuất hiện (giây). Nhanh dần để quân đoàn tràn vào dày đặc trên đường rộng.
export const spawnInterval = (n, stage) =>
  Math.max(0.10, (0.72 - n * 0.025) * modOf(stage).spawnScale);

// Thưởng vàng khi hoàn thành đợt n.
export const waveBonus = (n, stage) =>
  Math.round((15 + n * 2) * modOf(stage).rewardScale);
