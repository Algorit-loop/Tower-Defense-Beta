// Vẽ sprite quái + thanh máu rõ nét. Màu lấy từ data/enemies.js.

import { ENEMIES } from '../data/enemies.js';

export function drawEnemy(c, e, t) {
  const E = ENEMIES[e.type], r = e.r;
  const bob = Math.sin(e.phase + e.d * .14) * (e.type === 'boss' ? 1.4 : 2);
  const dx = e.dx, dy = e.dy, ang = Math.atan2(dy, dx);

  // bóng đổ
  c.fillStyle = 'rgba(0, 0, 0, .34)';
  c.beginPath(); c.ellipse(e.x, e.y + r * .8, r * 1.1, r * .5, 0, 0, Math.PI * 2); c.fill();

  c.save();
  c.translate(e.x, e.y + bob);

  // hiệu ứng vệt gió cho quái Nhanh
  if (e.type === 'fast') {
    c.strokeStyle = 'rgba(255, 245, 160, .55)';
    c.lineWidth = 2; c.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const len = i === 0 ? 15 : 11;
      c.beginPath();
      c.moveTo(-dx * (r + 2) - dy * i * 5, -dy * (r + 2) + dx * i * 5);
      c.lineTo(-dx * (r + len) - dy * i * 5, -dy * (r + len) + dx * i * 5);
      c.stroke();
    }
  }

  // hào quang hồi máu cho quái Hồi máu
  if (e.type === 'healer') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4 + e.phase);
    const aura = c.createRadialGradient(0, 0, r * .5, 0, 0, r + 9);
    aura.addColorStop(0, `rgba(74, 222, 128, ${(0.22 + pulse * 0.16).toFixed(3)})`);
    aura.addColorStop(1, 'rgba(74, 222, 128, 0)');
    c.fillStyle = aura;
    c.beginPath(); c.arc(0, 0, r + 9, 0, Math.PI * 2); c.fill();
  }

  // hào quang gai xoay cho Boss
  if (e.type === 'boss') {
    const aura = c.createRadialGradient(0, 0, r * .6, 0, 0, r + 13);
    aura.addColorStop(0, 'rgba(168, 85, 247, .35)');
    aura.addColorStop(1, 'rgba(168, 85, 247, 0)');
    c.fillStyle = aura;
    c.beginPath(); c.arc(0, 0, r + 13, 0, Math.PI * 2); c.fill();

    c.fillStyle = E.lo;
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 + t * .5;
      c.save(); c.rotate(a);
      c.beginPath(); c.moveTo(r - 2, -4.5); c.lineTo(r + 8.5, 0); c.lineTo(r - 2, 4.5); c.closePath(); c.fill();
      c.restore();
    }
  }

  // thân quái
  const g = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.15);
  g.addColorStop(0, E.hi); g.addColorStop(.55, E.mid); g.addColorStop(1, E.lo);
  c.fillStyle = g;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  c.lineWidth = 2; c.strokeStyle = 'rgba(15, 10, 20, .55)'; c.stroke();

  // giáp khiên sắt cho Giáp dày
  if (e.type === 'tank') {
    c.strokeStyle = '#cbd5e1'; c.lineWidth = 5.2; c.lineCap = 'round';
    c.beginPath(); c.arc(0, 0, r - .5, ang - 1.25, ang + 1.25); c.stroke();
    c.strokeStyle = '#475569'; c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, 0, r + 2, ang - 1.25, ang + 1.25); c.stroke();
  }

  // dấu chữ thập trắng cho quái Hồi máu
  if (e.type === 'healer') {
    c.fillStyle = '#ecfdf5';
    c.strokeStyle = '#065f46';
    c.lineWidth = 1.2;
    c.beginPath();
    c.roundRect(-2.4, -r + 1.5, 4.8, 10.5, 1.2);
    c.fill(); c.stroke();
    c.beginPath();
    c.roundRect(-5.2, -r + 4.3, 10.4, 4.8, 1.2);
    c.fill(); c.stroke();
  }

  // mắt hướng theo chiều di chuyển
  const px = -dy, py = dx, ec = r * .36, es = r * .32;
  for (const s of [-1, 1]) {
    const ex = dx * ec + px * es * s * 1.1, ey = dy * ec + py * es * s * 1.1 - 1;
    c.fillStyle = e.type === 'boss' ? '#ffe4e6' : '#ffffff';
    c.beginPath(); c.arc(ex, ey, r * .26, 0, Math.PI * 2); c.fill();
    c.fillStyle = e.type === 'boss' ? '#dc2626' : '#111827';
    c.beginPath(); c.arc(ex + dx * r * .1, ey + dy * r * .1, r * .13, 0, Math.PI * 2); c.fill();
  }

  // vương miện vàng đính ngọc cho Boss
  if (e.type === 'boss') {
    c.fillStyle = '#fbbf24'; c.strokeStyle = '#78350f'; c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(-10, -r + 1); c.lineTo(-10, -r - 9); c.lineTo(-5, -r - 4);
    c.lineTo(0, -r - 12); c.lineTo(5, -r - 4); c.lineTo(10, -r - 9); c.lineTo(10, -r + 1);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ef4444';
    c.beginPath(); c.arc(0, -r - 4, 2, 0, Math.PI * 2); c.fill();
  }

  // hiệu ứng bị làm chậm (băng giá)
  if (e.slowT > 0) {
    c.fillStyle = 'rgba(125, 211, 252, .42)';
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#e0f2fe'; c.lineWidth = 1.8; c.setLineDash([3.5, 3]);
    c.beginPath(); c.arc(0, 0, r + 3.5, t * 2, t * 2 + Math.PI * 2); c.stroke();
    c.setLineDash([]);
  }

  // hiệu ứng đang bị thiêu đốt (Cung tên lửa)
  if (e.burnT > 0) {
    const fl = 0.65 + 0.35 * Math.sin(t * 16 + e.phase);
    c.strokeStyle = `rgba(251, 146, 60, ${(0.75 * fl).toFixed(3)})`;
    c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, r + 2.5, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#fde047';
    c.beginPath(); c.arc(Math.sin(t * 9 + e.phase) * r * .5, -r - 2 - fl * 3, 2.4, 0, Math.PI * 2); c.fill();
  }

  // chớp trắng khi trúng đạn
  if (e.flash > 0) {
    c.fillStyle = `rgba(255, 255, 255, ${Math.min(.82, e.flash * 4.5)})`;
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  }
  c.restore();

  // thanh máu dễ đọc (có viền tối, màu theo %, Boss hiện thêm số máu)
  if (e.hp < e.max || e.type === 'boss') {
    const isBoss = e.type === 'boss';
    const w = isBoss ? r * 2 + 24 : r * 2 + 10;
    const h = isBoss ? 7 : 5.5;
    const bx = e.x - w / 2;
    const by = e.y - r - (isBoss ? 25 : 12);
    const p = Math.max(0, e.hp / e.max);

    c.fillStyle = 'rgba(8, 12, 22, .85)';
    c.beginPath(); c.roundRect(bx - 1.5, by - 1.5, w + 3, h + 3, 4); c.fill();
    c.fillStyle = p > .5 ? '#4ade80' : p > .25 ? '#fbbf24' : '#f87171';
    if (w * p > 0.5) {
      c.beginPath(); c.roundRect(bx, by, w * p, h, 3); c.fill();
    }
    if (isBoss) {
      c.font = '700 10.5px "Chakra Petch", "Be Vietnam Pro", system-ui';
      c.textAlign = 'center';
      c.lineWidth = 2.5; c.strokeStyle = 'rgba(0,0,0,.85)';
      const hpTxt = `${Math.ceil(e.hp)}`;
      c.strokeText(hpTxt, e.x, by - 3);
      c.fillStyle = '#fde68a';
      c.fillText(hpTxt, e.x, by - 3);
      c.textAlign = 'start';
    }
  }
}
