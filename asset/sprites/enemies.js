// Bộ sprite quái vật phong cách hoạt hoạ chiến thuật: dáng nhân vật rõ nét, bước chân tự nhiên, thanh máu dễ đọc.

import { ENEMIES } from '../../js/data/enemies.js';

const INK = '#15121e';

function drawFeet(c, r, stride, color) {
  c.fillStyle = color;
  c.strokeStyle = INK;
  c.lineWidth = 1.3;
  // Hai bàn chân nhịp bước so le theo hướng tiến
  c.beginPath();
  c.ellipse(stride * 3.2, -r * 0.56, r * 0.30, r * 0.20, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.beginPath();
  c.ellipse(-stride * 3.2, r * 0.56, r * 0.30, r * 0.20, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
}

export function drawEnemy(c, e, t) {
  const E = ENEMIES[e.type];
  const r = e.r;
  const walk = (e.walkDist != null ? e.walkDist : e.d) * 0.16 + e.phase;
  const stride = Math.sin(walk);
  const bob = Math.abs(Math.cos(walk)) * (e.type === 'boss' ? -1.8 : -2.2);
  const ang = Math.atan2(e.dy, e.dx);

  // Bóng đổ dưới chân
  c.fillStyle = 'rgba(0, 0, 0, .34)';
  c.beginPath();
  c.ellipse(e.x, e.y + r * 0.78, r * 1.12, r * 0.52, 0, 0, Math.PI * 2);
  c.fill();

  c.save();
  c.translate(e.x, e.y + bob);

  // Hào quang đặc biệt dưới thân (Hồi máu & Boss)
  if (e.type === 'healer') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4 + e.phase);
    const aura = c.createRadialGradient(0, 0, r * 0.4, 0, 0, r + 10);
    aura.addColorStop(0, `rgba(74, 222, 128, ${(0.28 + pulse * 0.18).toFixed(3)})`);
    aura.addColorStop(1, 'rgba(74, 222, 128, 0)');
    c.fillStyle = aura;
    c.beginPath();
    c.arc(0, 0, r + 10, 0, Math.PI * 2);
    c.fill();
  } else if (e.type === 'boss') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
    const aura = c.createRadialGradient(0, 0, r * 0.5, 0, 0, r + 16);
    aura.addColorStop(0, `rgba(168, 85, 247, ${(0.38 + pulse * 0.14).toFixed(3)})`);
    aura.addColorStop(1, 'rgba(168, 85, 247, 0)');
    c.fillStyle = aura;
    c.beginPath();
    c.arc(0, 0, r + 16, 0, Math.PI * 2);
    c.fill();
  }

  // Xoay nhẹ thân theo hướng di chuyển mượt mà
  c.save();
  c.rotate(ang);

  if (e.type === 'fast') {
    // Vệt gió mảnh phía sau quái Nhanh
    c.strokeStyle = 'rgba(255, 246, 170, .60)';
    c.lineWidth = 1.9;
    c.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const len = i === 0 ? 15 : 10;
      c.beginPath();
      c.moveTo(-(r + 2), i * 4.5);
      c.lineTo(-(r + len), i * 4.5);
      c.stroke();
    }
    drawFeet(c, r, stride, '#78350f');

    // Khăn choàng bay về sau
    c.fillStyle = '#ea580c';
    c.strokeStyle = INK;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-2, -4);
    c.quadraticCurveTo(-r - 5, -5 + stride * 2.5, -r - 7, 0);
    c.quadraticCurveTo(-r - 5, 5 + stride * 2.5, -2, 4);
    c.closePath();
    c.fill();
    c.stroke();

    // Thân gọn thuôn về phía trước
    const g = c.createRadialGradient(2, -2, 1, 0, 0, r * 1.15);
    g.addColorStop(0, E.hi);
    g.addColorStop(0.55, E.mid);
    g.addColorStop(1, E.lo);
    c.fillStyle = g;
    c.strokeStyle = INK;
    c.lineWidth = 1.8;
    c.beginPath();
    c.ellipse(1, 0, r * 1.08, r * 0.88, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Đôi tai nhọn vểnh về sau
    for (const s of [-1, 1]) {
      c.fillStyle = E.mid;
      c.beginPath();
      c.moveTo(-1, s * (r * 0.65));
      c.lineTo(-r * 0.95, s * (r * 1.15));
      c.lineTo(3, s * (r * 0.35));
      c.closePath();
      c.fill();
      c.stroke();
    }
  } else if (e.type === 'tank') {
    drawFeet(c, r * 0.95, stride * 0.8, '#334155');

    // Cầu vai thép hai bên
    for (const s of [-1, 1]) {
      c.fillStyle = '#64748b';
      c.strokeStyle = INK;
      c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(-2, s * (r * 0.72), r * 0.56, r * 0.42, s * 0.3, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }

    // Thân hiệp sĩ bọc giáp đồng nâu
    const g = c.createRadialGradient(-3, -3, 2, 0, 0, r * 1.15);
    g.addColorStop(0, E.hi);
    g.addColorStop(0.55, E.mid);
    g.addColorStop(1, E.lo);
    c.fillStyle = g;
    c.strokeStyle = INK;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, r * 0.96, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Mũ sắt có gai đỉnh
    c.fillStyle = '#94a3b8';
    c.beginPath();
    c.arc(-1, 0, r * 0.58, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#e2e8f0';
    c.beginPath();
    c.arc(-2, -2, r * 0.22, 0, Math.PI * 2);
    c.fill();

    // Khiên lớn cong chắn phía trước
    c.strokeStyle = INK;
    c.lineWidth = 8.2;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(2, 0, r - 0.5, -1.18, 1.18);
    c.stroke();
    c.strokeStyle = '#cbd5e1';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(2, 0, r - 0.5, -1.14, 1.14);
    c.stroke();
    c.strokeStyle = '#fbbf24';
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(2, 0, r - 0.5, -0.5, 0.5);
    c.stroke();
  } else if (e.type === 'healer') {
    drawFeet(c, r * 0.9, stride * 0.8, '#064e3b');

    // Quyền trượng hồi sinh cầm bên phải
    c.strokeStyle = '#78350f';
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(-4, r * 0.78);
    c.lineTo(r + 5, r * 0.62);
    c.stroke();
    c.fillStyle = '#6ee7b7';
    c.strokeStyle = '#065f46';
    c.lineWidth = 1.3;
    c.beginPath();
    c.arc(r + 6, r * 0.60, 3.6, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Áo choàng trùm đầu ngọc lục bảo
    const g = c.createRadialGradient(-2, -2, 1.5, 0, 0, r * 1.18);
    g.addColorStop(0, E.hi);
    g.addColorStop(0.55, E.mid);
    g.addColorStop(1, E.lo);
    c.fillStyle = g;
    c.strokeStyle = INK;
    c.lineWidth = 1.9;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Đường viền áo choàng vàng nhạt
    c.strokeStyle = '#fde68a';
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(0, 0, r - 2.4, 1.1, Math.PI * 2 - 1.1);
    c.stroke();
  } else if (e.type === 'boss') {
    drawFeet(c, r * 0.92, stride * 0.75, '#1e1033');

    // Gai năng lượng xoay nhẹ quanh thân Boss
    c.fillStyle = '#581c87';
    c.strokeStyle = INK;
    c.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.45;
      c.save();
      c.rotate(a);
      c.beginPath();
      c.moveTo(r - 2, -4.5);
      c.lineTo(r + 8, 0);
      c.lineTo(r - 2, 4.5);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }

    // Cầu vai khổng lồ
    for (const s of [-1, 1]) {
      c.fillStyle = '#3b0764';
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(-2, s * (r * 0.72), r * 0.55, r * 0.44, s * 0.25, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }

    // Thân Chúa tể
    const g = c.createRadialGradient(-4, -5, 2, 0, 0, r * 1.18);
    g.addColorStop(0, E.hi);
    g.addColorStop(0.55, E.mid);
    g.addColorStop(1, E.lo);
    c.fillStyle = g;
    c.strokeStyle = INK;
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Cặp sừng cong mạnh mẽ
    for (const s of [-1, 1]) {
      c.fillStyle = '#f8fafc';
      c.strokeStyle = INK;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(2, s * (r * 0.55));
      c.quadraticCurveTo(r * 0.65, s * (r * 1.2), r * 0.95, s * (r * 0.62));
      c.quadraticCurveTo(r * 0.45, s * (r * 0.85), -2, s * (r * 0.35));
      c.closePath();
      c.fill();
      c.stroke();
    }
  } else {
    // Quái Thường: Chiến binh Goblin đội nón da cầm chuỳ nhỏ
    drawFeet(c, r, stride, '#451a03');

    // Tay cầm chuỳ nhỏ đung đưa khi đi
    c.save();
    c.translate(2 + stride * 2, r * 0.84);
    c.fillStyle = '#78350f';
    c.strokeStyle = INK;
    c.lineWidth = 1.3;
    c.beginPath();
    c.roundRect(-2, -2, 10, 4, 2);
    c.fill();
    c.stroke();
    c.restore();

    // Đôi tai nhọn
    for (const s of [-1, 1]) {
      c.fillStyle = E.mid;
      c.strokeStyle = INK;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(0, s * (r * 0.72));
      c.lineTo(-4, s * (r * 1.16));
      c.lineTo(4, s * (r * 0.58));
      c.closePath();
      c.fill();
      c.stroke();
    }

    // Thân quái
    const g = c.createRadialGradient(-3, -3, 1.5, 0, 0, r * 1.15);
    g.addColorStop(0, E.hi);
    g.addColorStop(0.55, E.mid);
    g.addColorStop(1, E.lo);
    c.fillStyle = g;
    c.strokeStyle = INK;
    c.lineWidth = 1.9;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Đai nón sắt phía sau đầu
    c.strokeStyle = '#475569';
    c.lineWidth = 2.6;
    c.beginPath();
    c.arc(0, 0, r - 1.4, Math.PI * 0.65, Math.PI * 1.35);
    c.stroke();
  }

  // Đôi mắt sắc nét hướng thẳng về phía trước theo góc di chuyển
  const eyeX = r * 0.36;
  const eyeSep = r * 0.34;
  for (const s of [-1, 1]) {
    const ey = s * eyeSep;
    c.fillStyle = e.type === 'boss' ? '#fecdd3' : '#ffffff';
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(eyeX, ey, r * 0.25, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    c.fillStyle = e.type === 'boss' ? '#dc2626' : '#111827';
    c.beginPath();
    c.arc(eyeX + r * 0.09, ey, r * 0.12, 0, Math.PI * 2);
    c.fill();
  }

  c.restore(); // kết thúc xoay theo hướng đi

  // Biểu tượng thẳng đứng trên đỉnh đầu (Chữ thập Hồi máu & Vương miện Boss)
  if (e.type === 'healer') {
    c.fillStyle = '#ecfdf5';
    c.strokeStyle = '#065f46';
    c.lineWidth = 1.3;
    c.beginPath();
    c.roundRect(-2.3, -r - 3, 4.6, 10, 1.2);
    c.fill();
    c.stroke();
    c.beginPath();
    c.roundRect(-5, -r - 0.3, 10, 4.6, 1.2);
    c.fill();
    c.stroke();
  }

  if (e.type === 'boss') {
    c.fillStyle = '#fbbf24';
    c.strokeStyle = '#78350f';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-11, -r + 1);
    c.lineTo(-11, -r - 9.5);
    c.lineTo(-5.5, -r - 4.5);
    c.lineTo(0, -r - 13);
    c.lineTo(5.5, -r - 4.5);
    c.lineTo(11, -r - 9.5);
    c.lineTo(11, -r + 1);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#ef4444';
    c.beginPath();
    c.arc(0, -r - 4.5, 2.3, 0, Math.PI * 2);
    c.fill();
  }

  // Hiệu ứng bị làm chậm (phủ băng giá)
  if (e.slowT > 0) {
    c.fillStyle = 'rgba(125, 211, 252, .38)';
    c.beginPath();
    c.arc(0, 0, r + 0.5, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#e0f2fe';
    c.lineWidth = 1.8;
    c.setLineDash([3.5, 3]);
    c.beginPath();
    c.arc(0, 0, r + 3.5, t * 2, t * 2 + Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
  }

  // Hiệu ứng đang cháy (Cung tên lửa)
  if (e.burnT > 0) {
    const fl = 0.65 + 0.35 * Math.sin(t * 16 + e.phase);
    c.strokeStyle = `rgba(251, 146, 60, ${(0.78 * fl).toFixed(3)})`;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, r + 2.5, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#f97316';
    c.beginPath();
    c.arc(Math.sin(t * 9 + e.phase) * r * 0.45, -r - 2 - fl * 3, 3.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fef08a';
    c.beginPath();
    c.arc(Math.sin(t * 9 + e.phase) * r * 0.45, -r - 2 - fl * 3, 1.6, 0, Math.PI * 2);
    c.fill();
  }

  // Chớp trắng khi trúng đạn
  if (e.flash > 0) {
    c.fillStyle = `rgba(255, 255, 255, ${Math.min(0.82, e.flash * 4.8)})`;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
  }

  c.restore();

  // Thanh máu sắc nét (Boss hiện thêm số máu)
  if (e.hp < e.max || e.type === 'boss') {
    const isBoss = e.type === 'boss';
    const w = isBoss ? r * 2 + 26 : r * 2 + 10;
    const h = isBoss ? 7.2 : 5.5;
    const bx = e.x - w / 2;
    const by = e.y - r - (isBoss ? 27 : 14);
    const p = Math.max(0, e.hp / e.max);

    c.fillStyle = 'rgba(8, 12, 22, .88)';
    c.beginPath();
    c.roundRect(bx - 1.5, by - 1.5, w + 3, h + 3, 4);
    c.fill();
    c.fillStyle = p > 0.5 ? '#4ade80' : p > 0.25 ? '#fbbf24' : '#f87171';
    if (w * p > 0.5) {
      c.beginPath();
      c.roundRect(bx, by, w * p, h, 3);
      c.fill();
    }
    if (isBoss) {
      c.font = '700 10.5px "Chakra Petch", "Be Vietnam Pro", system-ui';
      c.textAlign = 'center';
      c.lineWidth = 2.6;
      c.strokeStyle = 'rgba(0,0,0,.85)';
      const hpTxt = `${Math.ceil(e.hp)}`;
      c.strokeText(hpTxt, e.x, by - 3.5);
      c.fillStyle = '#fde68a';
      c.fillText(hpTxt, e.x, by - 3.5);
      c.textAlign = 'start';
    }
  }
}
