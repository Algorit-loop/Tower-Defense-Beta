// Sprite địa hình và công trình bản đồ: cây, đá tảng, bụi cây, đường cong, cổng xuất phát và lâu đài.

import { ROAD_WIDTH, W, H } from '../../js/config.js';

// Tìm điểm đường cong cắt qua mép trái (x = targetX) để đặt cổng vào chính tâm lòng đường.
export function curveEntryAtX(curve, targetX = 8) {
  for (let i = 1; i < curve.length; i++) {
    const a = curve[i - 1], b = curve[i];
    if (b.x >= targetX) {
      const span = b.x - a.x;
      const t = span > 1e-4 ? Math.max(0, Math.min(1, (targetX - a.x) / span)) : 0;
      return {
        x: targetX,
        y: a.y + (b.y - a.y) * t,
        tx: b.tx,
        ty: b.ty,
      };
    }
  }
  const p = curve[0] || { x: targetX, y: H / 2, tx: 1, ty: 0 };
  return { x: targetX, y: p.y, tx: p.tx || 1, ty: p.ty || 0 };
}

// Vẽ cây tán tròn hoặc cây thông nhiều lớp với viền nét tối và ánh sáng nắng.
export function drawStylizedTree(c, x, y, rnd, theme) {
  const isPine = rnd() < 0.38;
  const s = 0.90 + rnd() * 0.22;
  const pal = theme.treeLeafPalettes[Math.floor(rnd() * theme.treeLeafPalettes.length)];

  c.save();
  c.translate(x, y);
  c.scale(s, s);

  // Bóng đổ mềm dưới tán cây
  c.fillStyle = 'rgba(10, 22, 12, .34)';
  c.beginPath();
  c.ellipse(5, 16, 20, 9, 0, 0, Math.PI * 2);
  c.fill();

  // Thân cây có vân vỏ
  const trunk = c.createLinearGradient(-5, 0, 5, 0);
  trunk.addColorStop(0, '#8a5830');
  trunk.addColorStop(0.55, '#613a1c');
  trunk.addColorStop(1, '#3d220e');
  c.fillStyle = trunk;
  c.strokeStyle = '#241409';
  c.lineWidth = 1.6;
  c.beginPath();
  c.roundRect(-4.5, 0, 9, 16, 2.5);
  c.fill();
  c.stroke();

  if (isPine) {
    const tiers = [
      { y: 7, w: 18, h: 16 },
      { y: -2, w: 15, h: 15 },
      { y: -10, w: 11, h: 14 },
    ];
    for (let i = 0; i < tiers.length; i++) {
      const tr = tiers[i];
      const gr = c.createLinearGradient(-tr.w, tr.y - tr.h, tr.w, tr.y);
      gr.addColorStop(0, pal[2 + Math.min(1, i)]);
      gr.addColorStop(0.55, pal[1]);
      gr.addColorStop(1, pal[0]);
      c.fillStyle = gr;
      c.strokeStyle = '#132818';
      c.lineWidth = 1.7;
      c.beginPath();
      c.moveTo(0, tr.y - tr.h);
      c.quadraticCurveTo(tr.w * 0.6, tr.y - tr.h * 0.25, tr.w, tr.y);
      c.quadraticCurveTo(0, tr.y + 4.5, -tr.w, tr.y);
      c.quadraticCurveTo(-tr.w * 0.6, tr.y - tr.h * 0.25, 0, tr.y - tr.h);
      c.closePath();
      c.fill();
      c.stroke();

      c.fillStyle = pal[3];
      c.globalAlpha = 0.28;
      c.beginPath();
      c.moveTo(0, tr.y - tr.h + 2);
      c.lineTo(-tr.w * 0.55, tr.y - 2);
      c.lineTo(-1, tr.y - 3);
      c.closePath();
      c.fill();
      c.globalAlpha = 1;
    }
  } else {
    const puffs = [
      [-10, 2, 12.5],
      [10, 2, 12],
      [0, -6, 15.5],
      [-5, -11, 10],
    ];
    c.fillStyle = '#142917';
    for (const [ox, oy, rad] of puffs) {
      c.beginPath();
      c.arc(ox, oy, rad + 1.8, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < puffs.length; i++) {
      const [ox, oy, rad] = puffs[i];
      const gr = c.createRadialGradient(ox - rad * 0.35, oy - rad * 0.35, 1.5, ox, oy, rad);
      gr.addColorStop(0, i >= 2 ? pal[3] : pal[2]);
      gr.addColorStop(0.6, pal[1]);
      gr.addColorStop(1, pal[0]);
      c.fillStyle = gr;
      c.beginPath();
      c.arc(ox, oy, rad, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = 'rgba(255, 255, 215, .28)';
    c.beginPath();
    c.ellipse(-6, -13, 5.5, 3, -0.35, 0, Math.PI * 2);
    c.fill();
  }

  c.restore();
}

// Vẽ cụm đá tảng sắc khối với mặt cắt sáng tối và lớp rêu/tuyết/nham.
export function drawStylizedRock(c, x, y, rnd, theme) {
  const s = 0.92 + rnd() * 0.18;
  const [hi, mid, lo] = theme.rockColors;

  c.save();
  c.translate(x, y);
  c.scale(s, s);

  c.fillStyle = 'rgba(10, 16, 18, .36)';
  c.beginPath();
  c.ellipse(4, 12, 19, 8, 0, 0, Math.PI * 2);
  c.fill();

  const drawFacetStone = (ox, oy, rx, ry, rot) => {
    c.save();
    c.translate(ox, oy);
    c.rotate(rot);
    const gr = c.createLinearGradient(-rx, -ry, rx, ry);
    gr.addColorStop(0, hi);
    gr.addColorStop(0.55, mid);
    gr.addColorStop(1, lo);
    c.fillStyle = gr;
    c.strokeStyle = '#1c2029';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-rx, ry * 0.35);
    c.lineTo(-rx * 0.78, -ry * 0.62);
    c.lineTo(-rx * 0.12, -ry);
    c.lineTo(rx * 0.65, -ry * 0.72);
    c.lineTo(rx, ry * 0.25);
    c.lineTo(rx * 0.45, ry * 0.88);
    c.lineTo(-rx * 0.55, ry * 0.85);
    c.closePath();
    c.fill();
    c.stroke();

    c.fillStyle = 'rgba(255, 255, 255, .22)';
    c.beginPath();
    c.moveTo(-rx * 0.74, -ry * 0.56);
    c.lineTo(-rx * 0.12, -ry * 0.92);
    c.lineTo(rx * 0.42, -ry * 0.52);
    c.lineTo(-rx * 0.15, -ry * 0.15);
    c.closePath();
    c.fill();
    c.restore();
  };

  drawFacetStone(-8, 4, 10.5, 8, -0.15);
  drawFacetStone(9, 6, 8.5, 6.8, 0.2);
  drawFacetStone(0, -1, 13.5, 10.5, (rnd() - 0.5) * 0.25);

  c.fillStyle = theme.rockMoss;
  c.beginPath();
  c.ellipse(-3, -7.5, 6, 2.7, -0.25, 0, Math.PI * 2);
  c.fill();

  c.restore();
}

// Vẽ bụi cây nhỏ trang trí gần gốc chướng ngại vật.
export function drawBush(c, x, y, rnd, theme) {
  const pal = theme.treeLeafPalettes[0];
  c.save();
  c.translate(x, y);
  c.fillStyle = 'rgba(10, 24, 12, .25)';
  c.beginPath();
  c.ellipse(1, 5, 10, 4.5, 0, 0, Math.PI * 2);
  c.fill();

  const blobs = [[-5, 1, 5.5], [5, 1, 5.2], [0, -2, 6.5]];
  c.fillStyle = '#162d19';
  for (const [bx, by, br] of blobs) {
    c.beginPath(); c.arc(bx, by, br + 1.2, 0, Math.PI * 2); c.fill();
  }
  for (const [bx, by, br] of blobs) {
    const g = c.createRadialGradient(bx - 2, by - 2, 1, bx, by, br);
    g.addColorStop(0, pal[2]);
    g.addColorStop(1, pal[0]);
    c.fillStyle = g;
    c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2); c.fill();
  }
  if (rnd() < 0.55) {
    c.fillStyle = theme.flowers[Math.floor(rnd() * theme.flowers.length)];
    c.beginPath(); c.arc(-3, -2, 1.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(3.5, 0, 1.4, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

// Vẽ bề mặt đường cong uốn lượn nhiều lớp chất liệu, viền cỏ và đá cuội.
export function drawCurvedRoad(c, curve, posAt, totalLen, rnd, theme) {
  const trace = () => {
    c.beginPath();
    c.moveTo(curve[0].x, curve[0].y);
    for (let i = 1; i < curve.length; i++) c.lineTo(curve[i].x, curve[i].y);
  };

  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';

  c.save();
  c.translate(0, 4);
  trace();
  c.strokeStyle = theme.roadShadow;
  c.lineWidth = ROAD_WIDTH + 18;
  c.stroke();
  c.restore();

  trace();
  c.strokeStyle = theme.roadVerge;
  c.lineWidth = ROAD_WIDTH + 12;
  c.stroke();

  trace();
  c.strokeStyle = theme.roadBorder;
  c.lineWidth = ROAD_WIDTH + 6;
  c.stroke();

  trace();
  c.strokeStyle = theme.roadOuter;
  c.lineWidth = ROAD_WIDTH;
  c.stroke();

  trace();
  c.strokeStyle = theme.roadMid;
  c.lineWidth = ROAD_WIDTH - 12;
  c.stroke();

  trace();
  c.strokeStyle = theme.roadInner;
  c.lineWidth = ROAD_WIDTH - 28;
  c.stroke();

  // Vệt bánh xe mờ song song dọc theo khúc uốn
  for (const offset of [-13, 13]) {
    c.beginPath();
    for (let i = 0; i < curve.length; i++) {
      const p = curve[i];
      const rx = p.x + p.nx * offset;
      const ry = p.y + p.ny * offset;
      if (i === 0) c.moveTo(rx, ry);
      else c.lineTo(rx, ry);
    }
    c.strokeStyle = 'rgba(92, 62, 28, .12)';
    c.lineWidth = 4;
    c.stroke();
  }

  // Các phiến đá lát nhỏ rải rác tự nhiên dọc đường
  for (let d = 36; d < totalLen - 55; d += 34 + rnd() * 24) {
    const lane = (rnd() - 0.5) * (ROAD_WIDTH - 24);
    const p = posAt(d, lane);
    const rx = 4.5 + rnd() * 4.5;
    const ry = 2.8 + rnd() * 2.5;
    c.save();
    c.translate(p.x, p.y);
    c.rotate(rnd() * Math.PI);
    c.fillStyle = rnd() < 0.5 ? 'rgba(255, 244, 218, .22)' : 'rgba(110, 82, 46, .18)';
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // Sỏi mịn & chấm đất
  for (let i = 0; i < 460; i++) {
    const p = posAt(rnd() * totalLen);
    const a = rnd() * Math.PI * 2;
    const dist = rnd() * ROAD_WIDTH * 0.44;
    c.fillStyle = rnd() < 0.5 ? theme.pebbleDark : theme.pebbleLight;
    c.beginPath();
    c.arc(p.x + Math.cos(a) * dist, p.y + Math.sin(a) * dist, 0.9 + rnd() * 1.7, 0, Math.PI * 2);
    c.fill();
  }

  // Đá viền nhỏ rải nhẹ dọc hai mép đường
  for (let d = 28; d < totalLen - 40; d += 52 + rnd() * 34) {
    const side = rnd() < 0.5 ? -1 : 1;
    const p = posAt(d, side * (ROAD_WIDTH * 0.5 + 3 + rnd() * 3));
    c.fillStyle = theme.rockColors[1];
    c.strokeStyle = 'rgba(24, 26, 32, .55)';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(p.x, p.y, 3.2 + rnd() * 2.2, 2.2 + rnd() * 1.4, rnd() * Math.PI, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }

  // Mũi tên chỉ hướng rất nhẹ dọc đường đi
  c.strokeStyle = theme.arrowColor;
  c.lineWidth = 2.2;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (let d = 105; d < totalLen - 95; d += 155) {
    for (const lane of [-14, 14]) {
      const p = posAt(d, lane);
      const q = posAt(d + 6, lane);
      const ang = Math.atan2(q.y - p.y, q.x - p.x);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(ang);
      c.beginPath();
      c.moveTo(-4, -4.5);
      c.lineTo(3, 0);
      c.lineTo(-4, 4.5);
      c.stroke();
      c.restore();
    }
  }

  c.restore();
}

// Cổng xuất phát bên mép trái, tự căn đúng vị trí tâm đường cắt vào bản đồ.
export function drawSpawnGate(c, curve, theme) {
  const entry = curveEntryAtX(curve, 8);
  const sy = Math.max(46, Math.min(H - 46, entry.y));
  c.save();

  const glow = c.createRadialGradient(6, sy, 4, 6, sy, ROAD_WIDTH * 0.65);
  glow.addColorStop(0, theme.portalGlow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = glow;
  c.beginPath();
  c.arc(6, sy, ROAD_WIDTH * 0.65, 0, Math.PI * 2);
  c.fill();

  for (const dir of [-1, 1]) {
    const py = sy + dir * (ROAD_WIDTH * 0.48);
    c.fillStyle = 'rgba(8, 14, 12, .38)';
    c.beginPath();
    c.ellipse(10, py + 6, 12, 6, 0, 0, Math.PI * 2);
    c.fill();

    const pg = c.createLinearGradient(0, py - 10, 18, py + 10);
    pg.addColorStop(0, theme.rockColors[0]);
    pg.addColorStop(0.55, theme.rockColors[1]);
    pg.addColorStop(1, theme.rockColors[2]);
    c.fillStyle = pg;
    c.strokeStyle = '#1b1f2a';
    c.lineWidth = 1.8;
    c.beginPath();
    c.roundRect(1, py - 9, 15, 18, 4);
    c.fill();
    c.stroke();

    c.fillStyle = '#f97316';
    c.beginPath();
    c.arc(8.5, py - 1, 4.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fef08a';
    c.beginPath();
    c.arc(8.5, py - 1.5, 2, 0, Math.PI * 2);
    c.fill();
  }

  c.strokeStyle = theme.portalRune;
  c.lineWidth = 2.2;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const dy of [-13, 0, 13]) {
    c.beginPath();
    c.moveTo(6, sy + dy - 5);
    c.lineTo(13, sy + dy);
    c.lineTo(6, sy + dy + 5);
    c.stroke();
  }

  c.restore();
}

// Lâu đài trung cổ chi tiết ở cuối đường.
export function drawFortressCastle(c, endPt, theme) {
  const kx = Math.min(W - 64, Math.max(8, Math.round(endPt.x - 32)));
  const ky = Math.min(H - 80, Math.max(24, Math.round(endPt.y - 40)));

  c.save();

  c.fillStyle = 'rgba(8, 16, 12, .42)';
  c.beginPath();
  c.ellipse(kx + 30, ky + 74, 42, 12, 0, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = '#8b95a8';
  c.strokeStyle = '#1f2533';
  c.lineWidth = 1.5;
  c.beginPath();
  c.roundRect(kx + 12, ky + 66, 36, 9, 3);
  c.fill();
  c.stroke();

  const wall = c.createLinearGradient(kx, ky, kx + 60, ky);
  wall.addColorStop(0, '#dde3ee');
  wall.addColorStop(0.55, '#a6b0c3');
  wall.addColorStop(1, '#6c7589');
  c.fillStyle = wall;
  c.strokeStyle = '#1d2230';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(kx + 2, ky + 12, 56, 58, 3);
  c.fill();
  c.stroke();

  c.strokeStyle = 'rgba(34, 42, 58, .30)';
  c.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const ly = ky + 22 + i * 11;
    c.beginPath();
    c.moveTo(kx + 10, ly);
    c.lineTo(kx + 50, ly);
    c.stroke();
  }

  for (const ox of [-5, 49]) {
    const tw = c.createLinearGradient(kx + ox, 0, kx + ox + 16, 0);
    tw.addColorStop(0, '#e2e8f0');
    tw.addColorStop(0.6, '#9ba4b8');
    tw.addColorStop(1, '#646d80');
    c.fillStyle = tw;
    c.strokeStyle = '#1d2230';
    c.lineWidth = 1.8;
    c.beginPath();
    c.roundRect(kx + ox, ky + 4, 16, 66, 2);
    c.fill();
    c.stroke();

    c.fillStyle = '#1e293b';
    c.beginPath();
    c.roundRect(kx + ox + 5.5, ky + 18, 5, 9, 2.5);
    c.fill();
    c.fillStyle = '#fde047';
    c.globalAlpha = 0.65;
    c.fillRect(kx + ox + 6.8, ky + 21, 2.4, 4.5);
    c.globalAlpha = 1;

    c.fillStyle = theme.castleRoof;
    c.strokeStyle = '#172033';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(kx + ox - 3, ky + 5);
    c.lineTo(kx + ox + 8, ky - 14);
    c.lineTo(kx + ox + 19, ky + 5);
    c.closePath();
    c.fill();
    c.stroke();

    c.fillStyle = theme.castleRoofDark;
    c.globalAlpha = 0.45;
    c.beginPath();
    c.moveTo(kx + ox + 8, ky - 14);
    c.lineTo(kx + ox + 19, ky + 5);
    c.lineTo(kx + ox + 8, ky + 5);
    c.closePath();
    c.fill();
    c.globalAlpha = 1;

    c.fillStyle = '#fbbf24';
    c.beginPath();
    c.arc(kx + ox + 8, ky - 15, 2.4, 0, Math.PI * 2);
    c.fill();
  }

  c.fillStyle = '#cdd5e4';
  c.strokeStyle = '#1d2230';
  c.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    c.fillRect(kx + 12 + i * 10, ky + 4, 7, 10);
    c.strokeRect(kx + 12 + i * 10, ky + 4, 7, 10);
  }

  const gate = c.createLinearGradient(kx + 17, ky + 38, kx + 43, ky + 70);
  gate.addColorStop(0, '#7c4d29');
  gate.addColorStop(1, '#3b2110');
  c.fillStyle = gate;
  c.beginPath();
  c.moveTo(kx + 17, ky + 70);
  c.lineTo(kx + 17, ky + 49);
  c.arc(kx + 30, ky + 49, 13, Math.PI, 0);
  c.lineTo(kx + 43, ky + 70);
  c.closePath();
  c.fill();
  c.strokeStyle = '#1f1510';
  c.lineWidth = 2.2;
  c.stroke();

  c.strokeStyle = 'rgba(214, 224, 238, .55)';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(kx + 30, ky + 36); c.lineTo(kx + 30, ky + 70);
  c.moveTo(kx + 17, ky + 51); c.lineTo(kx + 43, ky + 51);
  c.moveTo(kx + 17, ky + 61); c.lineTo(kx + 43, ky + 61);
  c.stroke();

  c.strokeStyle = '#334155';
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(kx + 30, ky + 5);
  c.lineTo(kx + 30, ky - 24);
  c.stroke();

  const flag = c.createLinearGradient(kx + 30, ky - 24, kx + 54, ky - 14);
  flag.addColorStop(0, theme.castleFlag[0]);
  flag.addColorStop(1, theme.castleFlag[1]);
  c.fillStyle = flag;
  c.strokeStyle = '#172033';
  c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(kx + 30, ky - 24);
  c.quadraticCurveTo(kx + 42, ky - 21, kx + 52, ky - 17);
  c.quadraticCurveTo(kx + 42, ky - 14, kx + 30, ky - 11);
  c.closePath();
  c.fill();
  c.stroke();

  c.fillStyle = '#fde047';
  c.beginPath();
  c.arc(kx + 30, ky - 25, 2.6, 0, Math.PI * 2);
  c.fill();

  c.restore();
}
