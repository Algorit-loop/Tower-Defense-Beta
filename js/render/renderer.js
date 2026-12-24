// Vẽ một khung hình: nền, tháp, quái, đạn, hiệu ứng, chữ bay.
// Chỉ ĐỌC trạng thái (S), không thay đổi gì của game.

import { TILE, COLS, ROWS, W, H, RENDER_SCALE } from '../config.js';
import { S } from '../core/state.js';
import { on } from '../core/events.js';
import { TOWERS } from '../data/towers.js';
import { lvOf, cellError } from '../logic/towers.js';
import { buildBackground } from './background.js';
import { drawTower, drawEnemy } from '../../asset/index.js';

let ctx, BG;

export function initRenderer(canvas) {
  canvas.width = W * RENDER_SCALE;
  canvas.height = H * RENDER_SCALE;
  ctx = canvas.getContext('2d');
  BG = buildBackground();
  on('stagechange', () => { BG = buildBackground(); });
}

function dashedRing(x, y, r, color, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function pillLabel(x, y, text, color, bg = 'rgba(10, 14, 28, .88)') {
  ctx.save();
  ctx.font = '700 12px "Chakra Petch", "Be Vietnam Pro", system-ui';
  const tw = ctx.measureText(text).width;
  const pw = tw + 14, ph = 20;
  const px = Math.max(4, Math.min(W - pw - 4, x - pw / 2));
  const py = Math.max(4, Math.min(H - ph - 4, y - ph));
  ctx.fillStyle = bg;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, px + pw / 2, py + ph / 2 + 0.5);
  ctx.restore();
}

export function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(BG, 0, 0);
  ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
  const h = S.hover, t0 = S.t;

  // Lưới gợi ý nhẹ khi đang chọn tháp để đặt
  if (S.selType && h) {
    ctx.strokeStyle = 'rgba(255, 255, 255, .12)';
    ctx.lineWidth = 1;
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath(); ctx.moveTo(c * TILE, 0); ctx.lineTo(c * TILE, H); ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath(); ctx.moveTo(0, r * TILE); ctx.lineTo(W, r * TILE); ctx.stroke();
    }
  }

  // Vòng tầm bắn của tháp đang chọn + xem trước khi nâng cấp
  const sel = S.selTower;
  if (sel) {
    const lv = lvOf(sel), nx = TOWERS[sel.type].levels[sel.level];
    dashedRing(sel.x, sel.y, lv.range, '#fbbf24', 'rgba(251, 191, 36, .11)');
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(sel.c * TILE + 2, sel.r * TILE + 2, TILE - 4, TILE - 4, 8);
    ctx.stroke();
    if (S.previewUpgrade && nx && nx.range !== lv.range) {
      dashedRing(sel.x, sel.y, nx.range, '#4ade80', 'rgba(74, 222, 128, .12)');
      pillLabel(sel.x, sel.y - nx.range - 6, `Tầm ${lv.range} → ${nx.range}`, '#4ade80');
    }
  }

  // Bản xem trước khi đặt tháp mới
  if (S.selType && h) {
    const err = cellError(h.c, h.r);
    ctx.fillStyle = err ? 'rgba(239, 68, 68, .40)' : 'rgba(74, 222, 128, .22)';
    ctx.beginPath();
    ctx.roundRect(h.c * TILE + 2, h.r * TILE + 2, TILE - 4, TILE - 4, 8);
    ctx.fill();
    if (!err) {
      const x = (h.c + 0.5) * TILE, y = (h.r + 0.5) * TILE;
      dashedRing(x, y, TOWERS[S.selType].levels[0].range, 'rgba(255, 255, 255, .82)', 'rgba(255, 255, 255, .09)');
      drawTower(ctx, S.selType, x, y, 1, -Math.PI / 2, 0, t0, 0.80);
    } else {
      ctx.strokeStyle = 'rgba(254, 202, 202, .9)';
      ctx.lineWidth = 2.2;
      const x0 = h.c * TILE + 12, y0 = h.r * TILE + 12, x1 = (h.c + 1) * TILE - 12, y1 = (h.r + 1) * TILE - 12;
      ctx.beginPath();
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
      ctx.moveTo(x1, y0); ctx.lineTo(x0, y1);
      ctx.stroke();
    }
  } else if (h && !S.selType) {
    const hov = S.towers.find(t => t.c === h.c && t.r === h.r);
    if (hov && hov !== sel) {
      ctx.fillStyle = 'rgba(255, 255, 255, .14)';
      ctx.beginPath();
      ctx.roundRect(h.c * TILE + 2, h.r * TILE + 2, TILE - 4, TILE - 4, 8);
      ctx.fill();
    }
  }

  // Vẽ tháp & quái sắp xếp theo trục Y để có chiều sâu tự nhiên
  const drawables = [];
  for (const t of S.towers) drawables.push({ y: t.y, kind: 'tower', obj: t });
  for (const e of S.enemies) drawables.push({ y: e.y, kind: 'enemy', obj: e });
  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) {
    if (item.kind === 'tower') {
      const t = item.obj;
      drawTower(ctx, t.type, t.x, t.y, t.level, t.angle, t.recoil, t0);
    } else {
      drawEnemy(ctx, item.obj, t0);
    }
  }

  // Đạn bay sắc nét kèm vệt sáng
  for (const s of S.shots) {
    if (s.type === 'cannon') {
      const p = Math.min(1, s.travelled / s.aimDist);
      const lift = Math.sin(p * Math.PI) * 20;
      // Bóng dưới đất
      ctx.fillStyle = 'rgba(0, 0, 0, .35)';
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 3, 5.8 - p * 1.4, 2.7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Vệt khói cam phía sau
      ctx.fillStyle = 'rgba(255, 190, 110, .42)';
      ctx.beginPath();
      ctx.arc(s.x - Math.cos(s.ang) * 7, s.y - lift - Math.sin(s.ang) * 7, 3.6, 0, Math.PI * 2);
      ctx.fill();
      // Viên đạn đại bác
      const cb = ctx.createRadialGradient(s.x - 2, s.y - lift - 2, 1, s.x, s.y - lift, 6.2);
      cb.addColorStop(0, '#9ca3af');
      cb.addColorStop(0.5, '#272c38');
      cb.addColorStop(1, '#090b10');
      ctx.fillStyle = cb;
      ctx.beginPath();
      ctx.arc(s.x, s.y - lift, 6.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.type === 'arrow') {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.ang);
      ctx.strokeStyle = 'rgba(255, 255, 255, .34)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-9, 0); ctx.stroke();
      ctx.strokeStyle = '#8b5a2b';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(5, 0); ctx.stroke();
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-13.5, -3.2); ctx.moveTo(-10, 0); ctx.lineTo(-13.5, 3.2); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.moveTo(10.5, 0); ctx.lineTo(4, -3.4); ctx.lineTo(4, 3.4); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (s.type === 'flamethrower') {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.ang);
      const trail = ctx.createLinearGradient(-24, 0, 7, 0);
      trail.addColorStop(0, 'rgba(239, 68, 68, 0)');
      trail.addColorStop(0.5, 'rgba(249, 115, 22, .85)');
      trail.addColorStop(1, '#fef08a');
      ctx.strokeStyle = trail;
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(7, 0); ctx.stroke();
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath(); ctx.moveTo(11.5, 0); ctx.lineTo(4, -3.8); ctx.lineTo(4, 3.8); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (s.type === 'sniper') {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.ang);
      const g = ctx.createLinearGradient(-40, 0, 7, 0);
      g.addColorStop(0, 'rgba(192, 132, 252, 0)');
      g.addColorStop(0.55, 'rgba(192, 132, 252, .85)');
      g.addColorStop(1, '#ffffff');
      ctx.strokeStyle = g;
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(7, 0); ctx.stroke();
      ctx.fillStyle = '#38f9ff';
      ctx.beginPath(); ctx.arc(6, 0, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 10.5);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.4, '#7dd3fc');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 10.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Hiệu ứng nổ & hạt
  for (const f of S.fx) {
    const a = f.life / f.max;
    if (f.ring) {
      const rad = f.r * (1 - 0.30 * a);
      ctx.fillStyle = `rgba(${f.color}, ${0.42 * a})`;
      ctx.strokeStyle = `rgba(255, 232, 165, ${a})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(f.x, f.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.55 * a})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(f.x, f.y, rad * 0.65, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.globalAlpha = a;
      ctx.fillStyle = f.color;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.size * a + 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // Chữ bay (sát thương, vàng, lên cấp)
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  for (const x of S.texts) {
    ctx.globalAlpha = Math.min(1, (x.life / x.max) * 1.7);
    ctx.font = '700 13.5px "Chakra Petch", "Be Vietnam Pro", system-ui';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(8, 12, 22, .88)';
    ctx.strokeText(x.txt, x.x, x.y);
    ctx.fillStyle = x.color;
    ctx.fillText(x.txt, x.x, x.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'start';

  // Màn phủ tạm dừng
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
