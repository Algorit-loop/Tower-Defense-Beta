// Vẽ một khung hình: nền, tháp, quái, đạn, hiệu ứng, chữ bay.
// Chỉ ĐỌC trạng thái (S), không thay đổi gì của game.

import { TILE, COLS, ROWS, W, H, RENDER_SCALE } from '../config.js';
import { S } from '../core/state.js';
import { on } from '../core/events.js';
import { TOWERS } from '../data/towers.js';
import { lvOf, cellError } from '../logic/towers.js';
import { buildBackground } from './background.js';
import { drawTower } from './towerSprites.js';
import { drawEnemy } from './enemySprites.js';

let ctx, BG;

export function initRenderer(canvas) {
  canvas.width = W * RENDER_SCALE; canvas.height = H * RENDER_SCALE;
  ctx = canvas.getContext('2d');
  BG = buildBackground();
  on('stagechange', () => { BG = buildBackground(); });
}

function dashedRing(x, y, r, color, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.stroke(); ctx.setLineDash([]);
}

function pillLabel(x, y, text, color, bg = 'rgba(10, 14, 28, .86)') {
  ctx.save();
  ctx.font = '700 12px "Chakra Petch", "Be Vietnam Pro", system-ui';
  const tw = ctx.measureText(text).width;
  const pw = tw + 14, ph = 20;
  const px = Math.max(4, Math.min(W - pw - 4, x - pw / 2));
  const py = Math.max(4, Math.min(H - ph - 4, y - ph));
  ctx.fillStyle = bg;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, px + pw / 2, py + ph / 2 + .5);
  ctx.restore();
}

function drawFlameAura(t, lv, time) {
  const pulse = 0.94 + Math.sin(time * 14 + t.id) * 0.06;
  const r = lv.range * pulse;

  ctx.save();
  ctx.translate(t.x, t.y);

  // nền biển lửa tròn 360°
  const g = ctx.createRadialGradient(0, 0, 14, 0, 0, r);
  g.addColorStop(0, 'rgba(254, 240, 138, .48)');
  g.addColorStop(.45, 'rgba(249, 115, 22, .34)');
  g.addColorStop(.82, 'rgba(220, 38, 38, .28)');
  g.addColorStop(1, 'rgba(220, 38, 38, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // vành lửa ngoài nhấp nháy
  ctx.strokeStyle = 'rgba(251, 146, 60, .72)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
  ctx.stroke();

  // các đợt lửa tỏa đều 360° ra mép vòng tròn
  const n = 14;
  for (let i = 0; i < n; i++) {
    const prog = (time * 1.9 + i / n + t.id * 0.17) % 1;
    const ang = (i / n) * Math.PI * 2 + time * 1.4 + Math.sin(time * 8 + i) * 0.12;
    const d = 18 + prog * (r - 22);
    const rad = (5 + prog * 10) * (1 - prog * 0.55);
    const a = (1 - prog) * 0.72;
    ctx.fillStyle = i % 2 === 0
      ? `rgba(254, 240, 138, ${a.toFixed(3)})`
      : `rgba(251, 146, 60, ${(a * 0.9).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * d, Math.sin(ang) * d, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(BG, 0, 0);
  ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
  const h = S.hover, t0 = S.t;

  // lưới gợi ý khi đang chọn tháp để đặt
  if (S.selType && h) {
    ctx.strokeStyle = 'rgba(255, 255, 255, .11)'; ctx.lineWidth = 1;
    for (let c = 0; c <= COLS; c++) { ctx.beginPath(); ctx.moveTo(c * TILE, 0); ctx.lineTo(c * TILE, H); ctx.stroke(); }
    for (let r = 0; r <= ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r * TILE); ctx.lineTo(W, r * TILE); ctx.stroke(); }
  }

  // vòng tầm bắn của tháp đang chọn + xem trước khi nâng cấp
  const sel = S.selTower;
  if (sel) {
    const lv = lvOf(sel), nx = TOWERS[sel.type].levels[sel.level];
    dashedRing(sel.x, sel.y, lv.range, '#fbbf24', 'rgba(251, 191, 36, .1)');
    // khung sáng quanh ô tháp đang chọn
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
    ctx.strokeRect(sel.c * TILE + 2, sel.r * TILE + 2, TILE - 4, TILE - 4);
    if (S.previewUpgrade && nx && nx.range !== lv.range) {
      dashedRing(sel.x, sel.y, nx.range, '#4ade80', 'rgba(74, 222, 128, .12)');
      pillLabel(sel.x, sel.y - nx.range - 6, `Tầm ${lv.range} → ${nx.range}`, '#4ade80');
    }
  }

  // bản xem trước khi đặt tháp mới
  if (S.selType && h) {
    const err = cellError(h.c, h.r);
    ctx.fillStyle = err ? 'rgba(239, 68, 68, .42)' : 'rgba(255, 255, 255, .22)';
    ctx.fillRect(h.c * TILE, h.r * TILE, TILE, TILE);
    if (!err) {
      const x = (h.c + .5) * TILE, y = (h.r + .5) * TILE;
      dashedRing(x, y, TOWERS[S.selType].levels[0].range, 'rgba(255, 255, 255, .8)', 'rgba(255, 255, 255, .09)');
      drawTower(ctx, S.selType, x, y, 1, -Math.PI / 2, 0, t0, .78);
    } else {
      ctx.strokeStyle = 'rgba(254, 202, 202, .85)'; ctx.lineWidth = 2;
      const x0 = h.c * TILE + 12, y0 = h.r * TILE + 12, x1 = (h.c + 1) * TILE - 12, y1 = (h.r + 1) * TILE - 12;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.moveTo(x1, y0); ctx.lineTo(x0, y1); ctx.stroke();
    }
  } else if (h && !S.selType) {
    const hov = S.towers.find(t => t.c === h.c && t.r === h.r);
    if (hov && hov !== sel) {
      ctx.fillStyle = 'rgba(255, 255, 255, .15)';
      ctx.fillRect(h.c * TILE, h.r * TILE, TILE, TILE);
    }
  }

  // tháp, vòng lửa 360° & quái (sắp xếp theo Y để chồng lớp tự nhiên)
  for (const t of S.towers) if (t.firing && t.type === 'flamethrower') drawFlameAura(t, lvOf(t), t0);
  for (const t of S.towers) drawTower(ctx, t.type, t.x, t.y, t.level, t.angle, t.recoil, t0);
  for (const e of [...S.enemies].sort((a, b) => a.y - b.y)) drawEnemy(ctx, e, t0);

  // đạn
  for (const s of S.shots) {
    if (s.type === 'cannon') {
      const p = Math.min(1, s.travelled / s.aimDist), lift = Math.sin(p * Math.PI) * 18;
      // bóng dưới đất
      ctx.fillStyle = 'rgba(0, 0, 0, .34)';
      ctx.beginPath(); ctx.ellipse(s.x, s.y + 3, 5.5 - p * 1.2, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      // vệt khói nhẹ
      ctx.fillStyle = 'rgba(255, 190, 110, .35)';
      ctx.beginPath(); ctx.arc(s.x - Math.cos(s.ang) * 7, s.y - lift - Math.sin(s.ang) * 7, 3.2, 0, Math.PI * 2); ctx.fill();
      // viên đạn pháo
      ctx.fillStyle = '#181c24';
      ctx.beginPath(); ctx.arc(s.x, s.y - lift, 5.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9ca3af';
      ctx.beginPath(); ctx.arc(s.x - 1.8, s.y - lift - 1.8, 1.9, 0, Math.PI * 2); ctx.fill();
    } else if (s.type === 'arrow') {
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.ang);
      ctx.strokeStyle = 'rgba(255, 255, 255, .3)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-9, 0); ctx.stroke();
      ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(5, 0); ctx.stroke();
      // lông đuôi tên
      ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-13, -3); ctx.moveTo(-10, 0); ctx.lineTo(-13, 3); ctx.stroke();
      // đầu mũi tên
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(4, -3.2); ctx.lineTo(4, 3.2); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (s.type === 'sniper') {
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.ang);
      const g = ctx.createLinearGradient(-36, 0, 6, 0);
      g.addColorStop(0, 'rgba(192, 132, 252, 0)');
      g.addColorStop(.6, 'rgba(233, 213, 255, .85)');
      g.addColorStop(1, '#ffffff');
      ctx.strokeStyle = g; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(6, 0); ctx.stroke();
      ctx.restore();
    } else {
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 9.5);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(.4, '#7dd3fc');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(s.x, s.y, 9.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // hiệu ứng nổ & hạt
  for (const f of S.fx) {
    const a = f.life / f.max;
    if (f.ring) {
      const rad = f.r * (1 - .32 * a);
      ctx.fillStyle = `rgba(${f.color}, ${.42 * a})`;
      ctx.strokeStyle = `rgba(255, 232, 165, ${a})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(f.x, f.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = `rgba(255, 255, 255, ${.55 * a})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(f.x, f.y, rad * .65, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.globalAlpha = a;
      ctx.fillStyle = f.color;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.size * a + .6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // chữ bay (sát thương, vàng, lên cấp)
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const x of S.texts) {
    ctx.globalAlpha = Math.min(1, x.life / x.max * 1.7);
    ctx.font = '700 13.5px "Chakra Petch", "Be Vietnam Pro", system-ui';
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8, 12, 22, .85)';
    ctx.strokeText(x.txt, x.x, x.y);
    ctx.fillStyle = x.color;
    ctx.fillText(x.txt, x.x, x.y);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'start';

  // màn phủ tạm dừng
  if (S.paused && !S.over) {
    ctx.fillStyle = 'rgba(8, 12, 24, .58)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 44px "Paytone One", "Chakra Petch", system-ui';
    ctx.fillText('TẠM DỪNG', W / 2, H / 2 - 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 15px "Be Vietnam Pro", system-ui';
    ctx.fillText('Bấm nút Tiếp tục ở góc trên phải để chơi tiếp', W / 2, H / 2 + 28);
    ctx.textAlign = 'start';
  }
}
