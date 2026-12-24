// Chiến đấu: di chuyển quái, bay đạn, va chạm và sát thương.
// Quy tắc cốt lõi: quái CHỈ mất máu khi một viên đạn thực sự chạm vào nó.

import { BURN_HEAL_REDUCTION } from '../config.js';
import { S } from '../core/state.js';
import { emit } from '../core/events.js';
import { posAt, laneMetric, totalLen } from '../core/path.js';
import { ENEMIES } from '../data/enemies.js';
import { floatText, puff, ring } from './effects.js';

export function applyBurn(e, burnDps, burnT, sourceId = null) {
  if (!burnDps || !burnT || e.dead) return;
  if (!e.burns) e.burns = [];
  // Mỗi tháp/nguồn tạo 1 hiệu ứng bỏng riêng (cùng nguồn thì làm mới, khác nguồn thì chạy song song)
  const existing = sourceId != null ? e.burns.find(b => b.sourceId === sourceId) : null;
  if (existing) {
    existing.dps = burnDps;
    existing.t = Math.max(existing.t, burnT);
  } else {
    e.burns.push({ sourceId, dps: burnDps, t: burnT, tick: 0 });
  }
  e.burnT = Math.max(e.burnT || 0, burnT);
}

export function dealDamage(e, dmg, slow, slowT, burnDps, burnT, textColor = '#fff', sourceId = null) {
  if (e.dead) return;
  e.hp -= dmg; e.flash = .12;
  floatText(e.x + (Math.random() - .5) * 10, e.y - e.r - 6, Math.round(dmg), textColor);
  if (slow) {
    // hiệu ứng chậm không cộng dồn: lấy mức mạnh nhất, thời gian dài nhất
    e.slowF = Math.min(e.slowT > 0 ? e.slowF : 1, slow);
    e.slowT = Math.max(e.slowT, slowT);
  }
  applyBurn(e, burnDps, burnT, sourceId);
  if (e.hp <= 0) {
    e.dead = true; S.gold += e.reward; S.kills++;
    floatText(e.x, e.y - e.r - 16, '+' + e.reward, '#ffc857');
    puff(e.x, e.y, ENEMIES[e.type].mid, e.type === 'boss' ? 26 : 9);
  }
}

// Hồi máu định kỳ cho quái trong bán kính của quái Hồi máu.
function pulseHeal(healer) {
  const { range, interval, selfFactor = 0.5 } = healer.heal;
  let healedAny = false;
  for (const ally of S.enemies) {
    if (ally.dead || ally.hp >= ally.max) continue;
    const dist = Math.hypot(ally.x - healer.x, ally.y - healer.y);
    if (dist > range + ally.r * 0.5) continue;
    const healMult = ally.burnT > 0 ? (1 - BURN_HEAL_REDUCTION) : 1;
    const amt = (ally === healer ? healer.healAmt * selfFactor : healer.healAmt) * healMult;
    const actual = Math.min(ally.max - ally.hp, amt);
    if (actual < 1) continue;
    ally.hp += actual;
    floatText(ally.x + (Math.random() - .5) * 8, ally.y - ally.r - 10, '+' + Math.round(actual), '#4ade80');
    healedAny = true;
  }
  if (healedAny) {
    ring(healer.x, healer.y, range, '74,222,128');
    puff(healer.x, healer.y, '#6ee7b7', 6);
    healer.healCd = interval;
  } else {
    healer.healCd = 0.25; // thử lại sớm khi có đồng đội bị thương
  }
}

// Di chuyển quái dọc đường; quái đến cuối đường thì trừ mạng.
export function updateEnemies(dt) {
  for (const e of S.enemies) {
    if (e.dead) continue;
    if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) e.slowF = 1; }
    if (e.burns && e.burns.length) {
      let maxT = 0;
      for (let i = e.burns.length - 1; i >= 0; i--) {
        const b = e.burns[i];
        b.t -= dt;
        b.tick += dt;
        if (b.tick >= 0.5) {
          b.tick -= 0.5;
          dealDamage(e, b.dps * 0.5, 0, 0, 0, 0, '#fb923c');
          if (e.dead) break;
        }
        if (b.t <= 0) e.burns.splice(i, 1);
        else if (b.t > maxT) maxT = b.t;
      }
      if (e.dead) continue;
      e.burnT = maxT;
    } else if (e.burnT > 0) {
      e.burnT = 0;
    }
    e.flash = Math.max(0, e.flash - dt);
    const stepPx = e.speed * e.slowF * dt;
    const scale = laneMetric(e.d, e.lane);
    e.d += stepPx / scale;
    e.walkDist = (e.walkDist || 0) + stepPx;

    const prevX = e.x, prevY = e.y;
    const p = posAt(e.d, e.lane);
    e.x = p.x; e.y = p.y;

    const mdx = e.x - prevX, mdy = e.y - prevY;
    const ml = Math.hypot(mdx, mdy);
    if (ml > 0.001) {
      const tx = mdx / ml, ty = mdy / ml;
      const turn = Math.min(1, dt * 14);
      const nx = e.dx + (tx - e.dx) * turn;
      const ny = e.dy + (ty - e.dy) * turn;
      const nl = Math.hypot(nx, ny) || 1;
      e.dx = nx / nl;
      e.dy = ny / nl;
    }
    if (e.d >= totalLen && !e.dead) {
      e.dead = true;
      S.lives = Math.max(0, S.lives - e.cost);
      emit('toast', 'Quái lọt vào căn cứ! -' + e.cost + ' mạng');
      if (S.lives <= 0) return;   // hết mạng: dừng ngay, không xử lý các quái còn lại
    }
    if (e.heal && !e.dead) {
      e.healCd -= dt;
      if (e.healCd <= 0) pulseHeal(e);
    }
  }
}

// Đoạn thẳng (x1,y1)->(x2,y2) có cắt hình tròn (cx,cy,r) không?
// Trả về vị trí cắt trong đoạn (0..1), hoặc -1 nếu không cắt.
function segCircle(x1, y1, x2, y2, cx, cy, r) {
  const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
  const u = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / l2));
  return Math.hypot(x1 + dx * u - cx, y1 + dy * u - cy) <= r ? u : -1;
}

export function updateProjectiles(dt) {
  for (const s of S.shots) {
    const nx = s.x + s.vx * dt, ny = s.y + s.vy * dt;
    s.travelled += s.speed * dt;

    if (s.artillery) {
      // Đạn pháo nổ tại điểm đã ngắm. Quái né được nếu đã chạy khỏi vùng nổ.
      if (s.travelled >= s.aimDist) {
        const cx = s.ox + s.vx / s.speed * s.aimDist, cy = s.oy + s.vy / s.speed * s.aimDist;
        for (const e of S.enemies) {
          if (e.dead) continue;
          const d = Math.hypot(e.x - cx, e.y - cy);
          if (d <= s.splash + e.r * .5) dealDamage(e, s.dmg * (1 - .4 * Math.min(1, d / s.splash)));
        }
        ring(cx, cy, s.splash, '255,170,70');
        puff(cx, cy, '#ffb05a', 8);
        s.done = true;
      } else { s.x = nx; s.y = ny; }
      continue;
    }

    // Đạn thường: trúng con quái đầu tiên mà đường bay cắt qua.
    let hit = null, hu = 2;
    for (const e of S.enemies) {
      if (e.dead) continue;
      const u = segCircle(s.x, s.y, nx, ny, e.x, e.y, e.r + 2);
      if (u >= 0 && u < hu) { hu = u; hit = e; }
    }
    if (hit) {
      dealDamage(hit, s.dmg, s.slow, s.slowT, s.burnDps, s.burnT, '#fff', s.sourceId);
      if (s.type === 'frost') puff(hit.x, hit.y, '#aeeaff', 5);
      if (s.type === 'flamethrower') puff(hit.x, hit.y, '#fb923c', 5);
      s.done = true;
    } else if (s.travelled >= s.maxDist) s.done = true;   // bay quá xa -> biến mất
    else { s.x = nx; s.y = ny; }
  }
}
