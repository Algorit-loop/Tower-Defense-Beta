// Nền tĩnh (cỏ, đường, cây/đá, cổng xuất phát, lâu đài). Vẽ một lần vào canvas ẩn rồi chép lại mỗi khung hình.

import { TILE, ROAD_WIDTH, COLS, ROWS, W, H, RENDER_SCALE } from '../config.js';
import { rng } from '../util/random.js';
import { WP, posAt, totalLen, pathCells, blocked } from '../core/path.js';

function drawTree(c, x, y, rnd) {
  const s = 0.92 + rnd() * 0.18;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  // bóng đổ mềm
  c.fillStyle = 'rgba(10, 28, 12, .34)';
  c.beginPath(); c.ellipse(4, 15, 19, 8.5, 0, 0, Math.PI * 2); c.fill();
  // thân cây
  const trunk = c.createLinearGradient(-4, 0, 4, 0);
  trunk.addColorStop(0, '#7d502a'); trunk.addColorStop(1, '#4c2d14');
  c.fillStyle = trunk;
  c.beginPath(); c.roundRect(-3.5, 1, 7, 14, 2); c.fill();
  // tán lá nhiều lớp
  const puffs = [
    [-9, 3, 12, '#1f5e28', '#3c9442'],
    [9, 3, 12, '#1d5625', '#36893c'],
    [0, -5, 15.5, '#256b2e', '#4cb050'],
    [-3, -10, 9.5, '#3b963f', '#7de072'],
  ];
  for (const [ox, oy, rad, dark, light] of puffs) {
    const gr = c.createRadialGradient(ox - rad * .35, oy - rad * .35, 1.5, ox, oy, rad);
    gr.addColorStop(0, light);
    gr.addColorStop(1, dark);
    c.fillStyle = gr;
    c.beginPath(); c.arc(ox, oy, rad, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

function drawRock(c, x, y, rnd) {
  c.save();
  c.translate(x, y);
  c.fillStyle = 'rgba(10, 20, 15, .32)';
  c.beginPath(); c.ellipse(3, 12, 18, 7.5, 0, 0, Math.PI * 2); c.fill();

  const stones = [
    [-7, 5, 10.5, 8.2],
    [8, 7, 8.5, 6.8],
    [0, -1, 12.5, 9.8],
  ];
  for (const [ox, oy, rx, ry] of stones) {
    const gr = c.createRadialGradient(ox - 3, oy - 3.5, 1, ox, oy, rx);
    gr.addColorStop(0, '#cfd5e0');
    gr.addColorStop(.55, '#8a93a6');
    gr.addColorStop(1, '#4d5463');
    c.fillStyle = gr;
    c.beginPath(); c.ellipse(ox, oy, rx, ry, (rnd() - .5) * .25, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(20, 26, 36, .35)';
    c.lineWidth = 1;
    c.stroke();
  }
  // rêu xanh nhẹ trên đá
  c.fillStyle = 'rgba(102, 184, 84, .55)';
  c.beginPath(); c.ellipse(-3, -6, 5.5, 2.5, -.2, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawCastle(c, endPt) {
  const kx = Math.min(W - 56, Math.max(4, Math.round(endPt.x - 28)));
  const ky = Math.round(endPt.y - 38);

  // bóng nền lâu đài
  c.fillStyle = 'rgba(8, 18, 10, .38)';
  c.beginPath(); c.ellipse(kx + 28, ky + 70, 36, 10, 0, 0, Math.PI * 2); c.fill();

  // tường chính
  const wall = c.createLinearGradient(kx, ky, kx + 56, ky);
  wall.addColorStop(0, '#c6cddb');
  wall.addColorStop(.55, '#9aa3b5');
  wall.addColorStop(1, '#687082');
  c.fillStyle = wall;
  c.beginPath(); c.roundRect(kx, ky + 10, 56, 60, 3); c.fill();
  c.strokeStyle = 'rgba(30, 36, 48, .5)';
  c.lineWidth = 1.5;
  c.stroke();

  // tháp canh nhỏ 2 bên
  for (const ox of [-4, 48]) {
    const tw = c.createLinearGradient(kx + ox, 0, kx + ox + 12, 0);
    tw.addColorStop(0, '#d5dbe8'); tw.addColorStop(1, '#798194');
    c.fillStyle = tw;
    c.fillRect(kx + ox, ky + 2, 12, 68);
    c.strokeStyle = 'rgba(30, 36, 48, .45)';
    c.strokeRect(kx + ox, ky + 2, 12, 68);
    // mái nhọn xanh lam
    c.fillStyle = '#2563eb';
    c.beginPath();
    c.moveTo(kx + ox - 2, ky + 3);
    c.lineTo(kx + ox + 6, ky - 11);
    c.lineTo(kx + ox + 14, ky + 3);
    c.closePath(); c.fill();
    c.strokeStyle = '#1e3a8a'; c.lineWidth = 1; c.stroke();
  }

  // răng cưa thành
  c.fillStyle = '#b9c1d1';
  for (let i = 0; i < 4; i++) {
    c.fillRect(kx + 9 + i * 10, ky + 2, 7, 10);
  }

  // đường mạch gạch
  c.strokeStyle = 'rgba(40, 48, 64, .32)';
  c.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const ly = ky + 22 + i * 12;
    c.beginPath(); c.moveTo(kx + 8, ly); c.lineTo(kx + 48, ly); c.stroke();
  }

  // cổng gỗ vòm sắt
  const gate = c.createLinearGradient(kx + 16, ky + 38, kx + 40, ky + 70);
  gate.addColorStop(0, '#6a4326'); gate.addColorStop(1, '#3b2211');
  c.fillStyle = gate;
  c.beginPath();
  c.moveTo(kx + 16, ky + 70);
  c.lineTo(kx + 16, ky + 48);
  c.arc(kx + 28, ky + 48, 12, Math.PI, 0);
  c.lineTo(kx + 40, ky + 70);
  c.closePath(); c.fill();
  c.strokeStyle = '#2a1c12'; c.lineWidth = 2; c.stroke();
  // thanh sắt trên cổng
  c.strokeStyle = 'rgba(200, 210, 225, .45)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(kx + 28, ky + 36); c.lineTo(kx + 28, ky + 70); c.stroke();
  c.beginPath(); c.moveTo(kx + 16, ky + 52); c.lineTo(kx + 40, ky + 52); c.stroke();

  // cờ căn cứ
  c.strokeStyle = '#3c424f'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(kx + 28, ky + 4); c.lineTo(kx + 28, ky - 22); c.stroke();
  const flag = c.createLinearGradient(kx + 28, ky - 22, kx + 48, ky - 14);
  flag.addColorStop(0, '#60a5fa'); flag.addColorStop(1, '#2563eb');
  c.fillStyle = flag;
  c.beginPath();
  c.moveTo(kx + 28, ky - 22);
  c.lineTo(kx + 48, ky - 16);
  c.lineTo(kx + 28, ky - 10);
  c.closePath(); c.fill();
  c.fillStyle = '#fde047';
  c.beginPath(); c.arc(kx + 28, ky - 23, 2.3, 0, Math.PI * 2); c.fill();
}

export function buildBackground() {
  const BG = document.createElement('canvas');
  BG.width = W * RENDER_SCALE; BG.height = H * RENDER_SCALE;
  const c = BG.getContext('2d');
  c.scale(RENDER_SCALE, RENDER_SCALE);
  const rnd = rng(5);

  // nền cỏ gradient ấm & tự nhiên
  const gg = c.createLinearGradient(0, 0, 0, H);
  gg.addColorStop(0, '#4b8f42');
  gg.addColorStop(.55, '#3e7c38');
  gg.addColorStop(1, '#31652d');
  c.fillStyle = gg;
  c.fillRect(0, 0, W, H);

  // ánh sáng nắng nhẹ góc trên-trái
  const sun = c.createRadialGradient(W * .18, H * .12, 20, W * .18, H * .12, W * .65);
  sun.addColorStop(0, 'rgba(255, 245, 190, .12)');
  sun.addColorStop(1, 'rgba(255, 245, 190, 0)');
  c.fillStyle = sun;
  c.fillRect(0, 0, W, H);

  // ô cỏ caro rất nhẹ giúp căn vị trí đặt tháp dễ hơn
  for (let r = 0; r < ROWS; r++) {
    for (let col = 0; col < COLS; col++) {
      if ((r + col) % 2) {
        c.fillStyle = 'rgba(255, 255, 255, .038)';
        c.fillRect(col * TILE, r * TILE, TILE, TILE);
      } else {
        c.fillStyle = 'rgba(0, 0, 0, .025)';
        c.fillRect(col * TILE, r * TILE, TILE, TILE);
      }
    }
  }

  // bụi cỏ nhỏ
  for (let i = 0; i < 850; i++) {
    const x = rnd() * W, y = rnd() * H;
    c.strokeStyle = rnd() < .5 ? 'rgba(22, 68, 22, .32)' : 'rgba(175, 238, 130, .25)';
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - .5) * 3.5, y - 3 - rnd() * 3.5); c.stroke();
  }

  // cụm hoa dại
  for (let i = 0; i < 48; i++) {
    const x = rnd() * W, y = rnd() * H;
    if (pathCells.has(Math.floor(x / TILE) + ',' + Math.floor(y / TILE))) continue;
    const petal = ['#fff9f0', '#ffd2e1', '#ffe680', '#d4c2ff'][Math.floor(rnd() * 4)];
    c.fillStyle = petal;
    c.beginPath(); c.arc(x, y, 2.1, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f59e0b';
    c.beginPath(); c.arc(x, y, .9, 0, Math.PI * 2); c.fill();
  }

  // đường đi rộng nhiều lớp có viền cỏ & sỏi đá (đủ cho quân đoàn diễu hành đa làn)
  c.lineCap = 'round'; c.lineJoin = 'round';
  const trace = () => {
    c.beginPath(); c.moveTo(WP[0].x, WP[0].y);
    for (const p of WP) c.lineTo(p.x, p.y);
  };
  trace(); c.strokeStyle = 'rgba(18, 42, 16, .32)'; c.lineWidth = ROAD_WIDTH + 15; c.save(); c.translate(0, 3); c.stroke(); c.restore();
  trace(); c.strokeStyle = '#5c4323'; c.lineWidth = ROAD_WIDTH + 8; c.stroke();
  trace(); c.strokeStyle = '#9c7b4c'; c.lineWidth = ROAD_WIDTH; c.stroke();
  trace(); c.strokeStyle = '#c2a270'; c.lineWidth = ROAD_WIDTH - 10; c.stroke();
  trace(); c.strokeStyle = '#d3b584'; c.lineWidth = ROAD_WIDTH - 24; c.stroke();

  // sỏi & vệt đất trên đường
  for (let i = 0; i < 420; i++) {
    const p = posAt(rnd() * totalLen);
    const a = rnd() * Math.PI * 2, d = rnd() * ROAD_WIDTH * .42;
    c.fillStyle = rnd() < .5 ? 'rgba(102, 74, 38, .36)' : 'rgba(245, 228, 190, .42)';
    c.beginPath(); c.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, .9 + rnd() * 1.6, 0, Math.PI * 2); c.fill();
  }

  // mũi tên chỉ hướng di chuyển rất nhẹ dọc đường đi (2 hàng song song trên đường rộng)
  c.save();
  c.strokeStyle = 'rgba(110, 78, 38, .32)';
  c.lineWidth = 2.2;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (let d = 95; d < totalLen - 90; d += 145) {
    for (const lane of [-14, 14]) {
      const p = posAt(d, lane), q = posAt(d + 6, lane);
      const ang = Math.atan2(q.y - p.y, q.x - p.x);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(ang);
      c.beginPath(); c.moveTo(-4, -5); c.lineTo(3, 0); c.lineTo(-4, 5); c.stroke();
      c.restore();
    }
  }
  c.restore();

  // cổng xuất phát bên trái (nơi quân đoàn quái tràn vào)
  const sy = WP[0].y;
  c.save();
  c.fillStyle = 'rgba(239, 68, 68, .22)';
  c.beginPath(); c.ellipse(8, sy, 12, ROAD_WIDTH * .46, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#fca5a5';
  c.lineWidth = 2;
  for (const dy of [-14, 0, 14]) {
    c.beginPath(); c.moveTo(6, sy + dy - 5); c.lineTo(13, sy + dy); c.lineTo(6, sy + dy + 5); c.stroke();
  }
  c.restore();

  // cây & đá
  const obsList = [...blocked.entries()]
    .map(([k, kind]) => {
      const [col, row] = k.split(',').map(Number);
      return { x: (col + .5) * TILE, y: (row + .5) * TILE, kind };
    })
    .sort((a, b) => a.y - b.y);
  for (const o of obsList) {
    if (o.kind === 'tree') drawTree(c, o.x, o.y, rnd);
    else drawRock(c, o.x, o.y, rnd);
  }

  // lâu đài đặt động theo điểm cuối đường đi
  drawCastle(c, WP[WP.length - 1]);

  // vignette rất nhẹ quanh viền bản đồ để tăng chiều sâu
  const vig = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .38, W / 2, H / 2, Math.max(W, H) * .68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(8, 18, 12, .24)');
  c.fillStyle = vig;
  c.fillRect(0, 0, W, H);

  return BG;
}
