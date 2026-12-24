// Đợt quái: gọi đợt, sinh quái theo hàng đợi, thưởng khi dọn sạch.

import { ROAD_WIDTH } from '../config.js';
import { S, nextId } from '../core/state.js';
import { emit } from '../core/events.js';
import { posAt, frameAt } from '../core/path.js';
import { ENEMIES } from '../data/enemies.js';
import { composition, enemyHp, spawnInterval, waveBonus } from '../data/waves.js';

let laneIdx = 0;

export function startWave() {
  if (S.over || S.waveActive || S.wave >= S.maxWave) return;
  const n = ++S.wave, comp = composition(n, S.stage), q = [];
  for (const t of ['normal', 'fast', 'tank', 'healer']) for (let i = 0; i < comp[t]; i++) q.push(t);
  // xáo trộn quái thường, rồi boss luôn đi sau cùng
  for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
  for (let i = 0; i < comp.boss; i++) q.push('boss');
  S.queue = q; S.spawnT = 0; S.waveActive = true; S.interval = spawnInterval(n, S.stage);
}

function spawn(type) {
  const E = ENEMIES[type], m = S.stage.waveMod;
  const hp = enemyHp(type, S.wave, S.stage);
  const speed = E.speed * m.speedScale;
  const reward = Math.max(1, Math.round(E.reward * m.rewardScale));
  const healAmt = E.heal ? Math.round(E.heal.amount * (hp / E.hp)) : 0;
  const maxLane = Math.max(0, ROAD_WIDTH / 2 - E.r - 5);
  const slot = (laneIdx++ % 3) - 1;
  const lane = maxLane
    ? Math.max(-maxLane, Math.min(maxLane, slot * maxLane * 0.72 + (Math.random() - 0.5) * maxLane * 0.36))
    : 0;
  const start = posAt(0, lane);
  const f0 = frameAt(0);
  S.enemies.push({
    id: nextId(), type, hp, max: hp, speed, r: E.r, reward, cost: E.cost,
    d: 0, walkDist: 0, lane,       // quãng đường dọc đường, quãng bước chân & độ lệch làn ngang
    slowT: 0, slowF: 1,            // thời gian còn bị chậm / hệ số tốc độ
    burns: [], burnT: 0,               // danh sách hiệu ứng bỏng riêng theo từng nguồn + thời gian còn lại dài nhất
    heal: E.heal || null, healAmt, healCd: E.heal ? E.heal.interval * 0.6 : 0,
    x: start.x, y: start.y, dx: f0.tx, dy: f0.ty, // vị trí & hướng nhìn ban đầu khớp hướng đường
    flash: 0, phase: Math.random() * 6,     // chỉ để vẽ
  });
}

// Cho quái trong hàng đợi xuất hiện dần, mỗi con cách nhau S.interval giây.
export function updateSpawning(dt) {
  if (!S.queue.length) return;
  S.spawnT -= dt;
  if (S.spawnT <= 0) { spawn(S.queue.shift()); S.spawnT = S.interval; }
}

// Đợt đã xong khi hết hàng đợi và hết quái trên bản đồ -> thưởng vàng.
// Trả về true nếu vừa dọn xong đợt cuối (thắng).
export function checkWaveCleared() {
  if (S.waveActive && !S.queue.length && !S.enemies.length) {
    S.waveActive = false;
    const bonus = waveBonus(S.wave, S.stage);
    S.gold += bonus;
    emit('toast', `Hoàn thành đợt ${S.wave}! +${bonus} vàng`);
    return S.wave >= S.maxWave;
  }
  return false;
}
