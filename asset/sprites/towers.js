// Bộ sprite tháp cao cấp phong cách chiến thuật trung cổ huyền ảo.
// Mỗi loại tháp có kiến trúc nền riêng, nét viền sắc nét và tiến hoá hình dáng rõ rệt từ Lv1 đến Lv4.

const TIER_RING = ['', '#94a3b8', '#4ade80', '#38bdf8', '#fbbf24'];
const MAX_TIER_GLOW = 'rgba(251,191,36,.65)';
const INK = '#161b28';

function polyPath(c, sides, r, rot = 0) {
  c.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rot + (i * Math.PI * 2) / sides;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
}

function drawTierStars(c, x, y, lvl, alpha) {
  if (lvl <= 0) return;
  c.save();
  c.globalAlpha = alpha == null ? 1 : alpha;
  c.translate(x, y + 23.5);
  const pw = lvl * 8 + 8;
  c.fillStyle = 'rgba(11, 16, 30, .86)';
  c.strokeStyle = TIER_RING[lvl];
  c.lineWidth = 1.1;
  c.beginPath();
  c.roundRect(-pw / 2, -5, pw, 10, 5);
  c.fill();
  c.stroke();

  c.fillStyle = TIER_RING[lvl];
  for (let i = 0; i < lvl; i++) {
    const sx = (i - (lvl - 1) / 2) * 7.6;
    c.beginPath();
    c.moveTo(sx, -3.1);
    c.lineTo(sx + 2.6, 0);
    c.lineTo(sx, 3.1);
    c.lineTo(sx - 2.6, 0);
    c.closePath();
    c.fill();
  }
  c.restore();
}

// ---------- 1. CUNG THỦ: Tháp canh gỗ đá + Nỏ liên châu ----------
function drawArrowTower(c, lvl, ang, recoil) {
  // Bóng đổ
  c.fillStyle = 'rgba(0, 0, 0, .36)';
  c.beginPath();
  c.ellipse(2.5, 9, 23, 15.5, 0, 0, Math.PI * 2);
  c.fill();

  // Chân tháp đá bát giác
  const stone = c.createRadialGradient(-6, -8, 2, 0, 0, 23);
  stone.addColorStop(0, lvl >= 3 ? '#e2e8f0' : '#c9d2e0');
  stone.addColorStop(0.6, '#7e889c');
  stone.addColorStop(1, '#474f62');
  c.fillStyle = stone;
  c.strokeStyle = INK;
  c.lineWidth = 2;
  polyPath(c, 8, 22, Math.PI / 8);
  c.fill();
  c.stroke();

  // Sàn gỗ ấm bên trong tháp canh
  const deck = c.createRadialGradient(-4, -5, 1, 0, 0, 16.5);
  deck.addColorStop(0, '#c78c52');
  deck.addColorStop(0.7, '#8f5928');
  deck.addColorStop(1, '#5d3614');
  c.fillStyle = deck;
  c.strokeStyle = '#3b210b';
  c.lineWidth = 1.4;
  c.beginPath();
  c.arc(0, 0, 16.2, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Vân ván sàn gỗ
  c.strokeStyle = 'rgba(42, 22, 8, .35)';
  c.lineWidth = 1;
  for (const oy of [-9, -3, 3, 9]) {
    const hw = Math.sqrt(Math.max(0, 15 * 15 - oy * oy));
    c.beginPath();
    c.moveTo(-hw, oy);
    c.lineTo(hw, oy);
    c.stroke();
  }

  // 4 trụ bảo vệ ở góc tường thành (nâng cấp từ gỗ sang thép và viền vàng)
  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2) + Math.PI / 4;
    const px = Math.cos(a) * 18.2;
    const py = Math.sin(a) * 18.2;
    c.fillStyle = lvl === 4 ? '#fbbf24' : lvl === 3 ? '#93c5fd' : lvl === 2 ? '#86efac' : '#cbd5e1';
    c.strokeStyle = INK;
    c.lineWidth = 1.4;
    c.beginPath();
    c.roundRect(px - 3.6, py - 3.6, 7.2, 7.2, 1.8);
    c.fill();
    c.stroke();
  }

  // Ống đựng tên đặt gọn góc sàn
  c.save();
  c.translate(-10.5, 9.5);
  c.fillStyle = '#5c3317';
  c.strokeStyle = INK;
  c.lineWidth = 1.2;
  c.beginPath();
  c.arc(0, 0, 4.2, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#fef3c7';
  c.beginPath(); c.arc(-1.2, -1, 1.2, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(1.3, -0.6, 1.2, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(0, 1.4, 1.2, 0, Math.PI * 2); c.fill();
  c.restore();

  // Nỏ xoay hướng mục tiêu
  c.save();
  c.rotate(ang);
  c.translate(-recoil * 3.8, 0);

  // Cánh cung chính (cấp 3 trở lên có cánh cung kép thép/vàng)
  const limbColor = lvl === 4 ? '#f59e0b' : lvl === 3 ? '#38bdf8' : lvl === 2 ? '#92400e' : '#6b3e1d';
  c.strokeStyle = INK;
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(4, -16.5);
  c.quadraticCurveTo(17.5, 0, 4, 16.5);
  c.stroke();

  c.strokeStyle = limbColor;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(4, -16.5);
  c.quadraticCurveTo(17.5, 0, 4, 16.5);
  c.stroke();

  if (lvl >= 3) {
    c.strokeStyle = lvl === 4 ? '#fef08a' : '#bae6fd';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(1, -12.5);
    c.quadraticCurveTo(11, 0, 1, 12.5);
    c.stroke();
  }

  // Dây cung co giãn theo độ giật
  const pull = recoil > 0.08 ? 0 : 7.5;
  c.strokeStyle = '#fef3c7';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(4, -16);
  c.lineTo(4 - pull, 0);
  c.lineTo(4, 16);
  c.stroke();

  // Thân ray nỏ gỗ nẹp đồng
  const rail = c.createLinearGradient(0, -4.5, 0, 4.5);
  rail.addColorStop(0, '#e0a96d');
  rail.addColorStop(0.5, '#9f6632');
  rail.addColorStop(1, '#5a3414');
  c.fillStyle = rail;
  c.strokeStyle = INK;
  c.lineWidth = 1.6;
  c.beginPath();
  c.roundRect(-11, -4, 30, 8, 3);
  c.fill();
  c.stroke();

  // Mũi tên lắp sẵn trên ray
  if (recoil < 0.35) {
    c.strokeStyle = '#e2c092';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-2, 0);
    c.lineTo(19, 0);
    c.stroke();
    // Lông đuôi
    c.strokeStyle = lvl >= 4 ? '#fde047' : '#fef2f2';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-1, 0); c.lineTo(-4.5, -3);
    c.moveTo(-1, 0); c.lineTo(-4.5, 3);
    c.stroke();
    // Đầu mũi tên thép/vàng
    c.fillStyle = lvl === 4 ? '#fde047' : '#f8fafc';
    c.strokeStyle = INK;
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(25.5, 0);
    c.lineTo(17, -3.8);
    c.lineTo(18.5, 0);
    c.lineTo(17, 3.8);
    c.closePath();
    c.fill();
    c.stroke();
  }

  // Trục đồng giữa
  const hub = c.createRadialGradient(-2, -2, 1, 0, 0, 7.2);
  hub.addColorStop(0, '#fef08a');
  hub.addColorStop(0.55, '#d97706');
  hub.addColorStop(1, '#78350f');
  c.fillStyle = hub;
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(0, 0, 6.4, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  c.restore();
}

// ---------- 2. ĐẠI BÁC: Pháo đài thép người lùn + Pháo cối hạng nặng ----------
function drawCannonTower(c, lvl, ang, recoil, t) {
  // Bóng đổ dày
  c.fillStyle = 'rgba(0, 0, 0, .40)';
  c.beginPath();
  c.ellipse(3, 9.5, 24.5, 16.5, 0, 0, Math.PI * 2);
  c.fill();

  // Pháo đài vuông bo góc bọc thép tối
  const base = c.createLinearGradient(-20, -20, 20, 20);
  base.addColorStop(0, '#9aa4b8');
  base.addColorStop(0.5, '#5b6476');
  base.addColorStop(1, '#2f3542');
  c.fillStyle = base;
  c.strokeStyle = INK;
  c.lineWidth = 2.2;
  c.beginPath();
  c.roundRect(-21, -21, 42, 42, 10);
  c.fill();
  c.stroke();

  // Viền giáp góc gia cố
  c.strokeStyle = TIER_RING[lvl];
  c.lineWidth = 2.4;
  c.beginPath();
  c.roundRect(-18.5, -18.5, 37, 37, 8);
  c.stroke();

  // Sàn thép chìm bên trong
  c.fillStyle = '#242a36';
  c.beginPath();
  c.arc(0, 0, 15.5, 0, Math.PI * 2);
  c.fill();

  // Đinh tán đồng 4 góc
  for (const [rx, ry] of [[-15.5, -15.5], [15.5, -15.5], [-15.5, 15.5], [15.5, 15.5]]) {
    c.fillStyle = lvl >= 3 ? '#fbbf24' : '#94a3b8';
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(rx, ry, 2.5, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }

  // Chồng 3 viên đạn pháo nhỏ ở góc bệ
  for (const [bx, by] of [[-12, 12], [-7.5, 13.5], [-10, 8.8]]) {
    c.fillStyle = '#181d26';
    c.beginPath();
    c.arc(bx, by, 3, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#94a3b8';
    c.beginPath();
    c.arc(bx - 0.9, by - 0.9, 1, 0, Math.PI * 2);
    c.fill();
  }

  // Khối pháo xoay
  c.save();
  c.rotate(ang);
  c.translate(-recoil * 7, 0);

  // Giá đỡ gỗ nẹp sắt hai bên
  c.fillStyle = '#7c4720';
  c.strokeStyle = INK;
  c.lineWidth = 1.6;
  c.beginPath();
  c.roundRect(-11.5, -12, 18, 24, 3.5);
  c.fill();
  c.stroke();

  // Nòng pháo gang vuốt loe mạnh mẽ
  const barrel = c.createLinearGradient(0, -10, 0, 10);
  barrel.addColorStop(0, '#9ea7b8');
  barrel.addColorStop(0.32, '#4a5263');
  barrel.addColorStop(0.75, '#1e232d');
  barrel.addColorStop(1, '#0e1117');
  c.fillStyle = barrel;
  c.strokeStyle = INK;
  c.lineWidth = 1.9;
  c.beginPath();
  c.moveTo(-6, -8.5);
  c.lineTo(22, -7.2);
  c.lineTo(26.5, -10);
  c.lineTo(26.5, 10);
  c.lineTo(22, 7.2);
  c.lineTo(-6, 8.5);
  c.closePath();
  c.fill();
  c.stroke();

  // Vòng đai đồng / vàng gia cường quanh nòng
  c.fillStyle = lvl === 4 ? '#fbbf24' : lvl === 3 ? '#f59e0b' : '#b45309';
  c.fillRect(4, -8.2, 4, 16.4);
  if (lvl >= 3) {
    c.fillRect(14.5, -7.7, 3.4, 15.4);
  }
  // Vệt sáng phản chiếu kim loại dọc nòng
  c.fillStyle = 'rgba(255, 255, 255, .24)';
  c.fillRect(-2, -5.5, 22, 2.2);

  // Miệng nòng đen sâu
  c.fillStyle = '#07090d';
  c.beginPath();
  c.ellipse(26.5, 0, 2.4, 7.6, 0, 0, Math.PI * 2);
  c.fill();

  // Nắp đuôi pháo & tia lửa dây cháy chậm
  const cap = c.createRadialGradient(-4, -3, 1, -2, 0, 10);
  cap.addColorStop(0, '#b0b8c9');
  cap.addColorStop(0.55, '#3b4252');
  cap.addColorStop(1, '#141820');
  c.fillStyle = cap;
  c.strokeStyle = INK;
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(-2, 0, 9.5, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Lõi nhiệt ở cấp 4 hoặc tia lửa ngòi
  if (lvl >= 4) {
    const glow = 0.65 + 0.35 * Math.sin(t * 10);
    c.fillStyle = `rgba(251, 146, 60, ${glow})`;
    c.beginPath();
    c.arc(-2, 0, 4.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fef08a';
    c.beginPath();
    c.arc(-2, 0, 2.1, 0, Math.PI * 2);
    c.fill();
  } else {
    const spark = 0.7 + 0.3 * Math.sin(t * 18);
    c.fillStyle = '#fb923c';
    c.beginPath();
    c.arc(-11.5, 0, 2.8 * spark, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fef08a';
    c.beginPath();
    c.arc(-11.5, 0, 1.3 * spark, 0, Math.PI * 2);
    c.fill();
  }

  c.restore();
}

// ---------- 3. THÁP BĂNG: Đài đá cổ ngữ + Tinh thể băng lơ lửng ----------
function drawFrostTower(c, lvl, t) {
  const pulse = 0.78 + Math.sin(t * 3.1) * 0.22;

  // Bóng đổ lạnh
  c.fillStyle = 'rgba(6, 20, 38, .36)';
  c.beginPath();
  c.ellipse(2, 9.5, 23, 15, 0, 0, Math.PI * 2);
  c.fill();

  // Sương lạnh lan tỏa quanh chân tháp
  const frostAura = c.createRadialGradient(0, 0, 4, 0, 0, 28 + lvl * 2);
  frostAura.addColorStop(0, `rgba(125, 226, 255, ${(0.45 * pulse).toFixed(3)})`);
  frostAura.addColorStop(0.65, `rgba(56, 189, 248, ${(0.20 * pulse).toFixed(3)})`);
  frostAura.addColorStop(1, 'rgba(56, 189, 248, 0)');
  c.fillStyle = frostAura;
  c.beginPath();
  c.arc(0, 0, 28 + lvl * 2, 0, Math.PI * 2);
  c.fill();

  // Bệ đá cẩm thạch lục giác phủ tuyết
  const plinth = c.createRadialGradient(-6, -8, 2, 0, 0, 22);
  plinth.addColorStop(0, '#eef7ff');
  plinth.addColorStop(0.55, '#9dc5e8');
  plinth.addColorStop(1, '#3b5f8a');
  c.fillStyle = plinth;
  c.strokeStyle = '#132842';
  c.lineWidth = 2;
  polyPath(c, 6, 22, -Math.PI / 6);
  c.fill();
  c.stroke();

  // Viền cấp độ phát sáng nhẹ
  c.strokeStyle = TIER_RING[lvl];
  c.lineWidth = 2;
  polyPath(c, 6, 18.2, -Math.PI / 6);
  c.stroke();

  // Vòng cổ ngữ xoay chậm
  c.save();
  c.rotate(t * 0.65);
  c.strokeStyle = `rgba(224, 242, 254, ${(0.65 * pulse).toFixed(3)})`;
  c.lineWidth = 1.4;
  c.setLineDash([4, 4]);
  c.beginPath();
  c.arc(0, 0, 13.5, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  c.restore();

  // Các gai băng nhỏ mọc ở mép bệ
  const corners = lvl >= 3 ? 6 : 3;
  for (let i = 0; i < corners; i++) {
    const a = (i * Math.PI * 2) / corners - Math.PI / 6;
    c.save();
    c.translate(Math.cos(a) * 16.5, Math.sin(a) * 16.5);
    c.rotate(a + Math.PI / 2);
    c.fillStyle = '#bae6fd';
    c.strokeStyle = '#0c4a6e';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, -5.5);
    c.lineTo(3, 1.5);
    c.lineTo(-3, 1.5);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }

  // Cụm pha lê lơ lửng nhịp nhàng
  c.save();
  c.translate(0, Math.sin(t * 2.4) * 2 - 2.5);

  const drawCrystal = (ox, oy, rot, sx, sy) => {
    c.save();
    c.translate(ox, oy);
    c.rotate(rot);
    c.scale(sx, sy);
    const ic = c.createLinearGradient(-8, -18, 8, 16);
    ic.addColorStop(0, '#ffffff');
    ic.addColorStop(0.4, '#7dd3fc');
    ic.addColorStop(0.8, '#0284c7');
    ic.addColorStop(1, '#075985');
    c.fillStyle = ic;
    c.strokeStyle = '#0c2d48';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, -18);
    c.lineTo(8.5, -2);
    c.lineTo(0, 15);
    c.lineTo(-8.5, -2);
    c.closePath();
    c.fill();
    c.stroke();

    // Mặt cắt pha lê phản chiếu sáng trắng
    c.fillStyle = 'rgba(255, 255, 255, .58)';
    c.beginPath();
    c.moveTo(0, -17);
    c.lineTo(-1, -2);
    c.lineTo(-7.2, -2);
    c.closePath();
    c.fill();
    c.restore();
  };

  drawCrystal(-9, 3, -0.58, 0.65, 0.68);
  drawCrystal(9, 3, 0.58, 0.65, 0.68);
  if (lvl >= 3) {
    drawCrystal(-5.5, -4, -0.28, 0.52, 0.62);
    drawCrystal(5.5, -4, 0.28, 0.52, 0.62);
  }
  drawCrystal(0, 0, 0, 1.05, 1.12);

  // Hạt tuyết tinh thể quay quanh đỉnh
  const orbCount = 2 + lvl;
  for (let i = 0; i < orbCount; i++) {
    const a = t * 1.9 + (i * Math.PI * 2) / orbCount;
    const ox = Math.cos(a) * 16.5;
    const oy = Math.sin(a) * 11;
    c.fillStyle = i % 2 === 0 ? '#ffffff' : '#bae6fd';
    c.beginPath();
    c.arc(ox, oy, 2.1, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

// ---------- 4. BẮN TỈA: Đài quan sát ma pháp + Súng trường đường ray tầm xa ----------
function drawSniperTower(c, lvl, ang, recoil, t) {
  // Bóng đổ
  c.fillStyle = 'rgba(0, 0, 0, .38)';
  c.beginPath();
  c.ellipse(2.5, 9, 22, 14.5, 0, 0, Math.PI * 2);
  c.fill();

  // Đài đá phiến lục giác tối viền đồng tím
  const deck = c.createRadialGradient(-5, -7, 2, 0, 0, 22);
  deck.addColorStop(0, '#5a4a78');
  deck.addColorStop(0.6, '#2d2542');
  deck.addColorStop(1, '#151024');
  c.fillStyle = deck;
  c.strokeStyle = INK;
  c.lineWidth = 2;
  polyPath(c, 6, 21.5, 0);
  c.fill();
  c.stroke();

  // Rãnh năng lượng ma pháp tím trên đài
  c.strokeStyle = TIER_RING[lvl];
  c.lineWidth = 2.2;
  polyPath(c, 6, 17, 0);
  c.stroke();

  // Vòng chia độ la bàn ngắm bắn
  c.strokeStyle = 'rgba(216, 180, 254, .32)';
  c.lineWidth = 1;
  c.beginPath();
  c.arc(0, 0, 12.5, 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = i * (Math.PI / 4);
    c.beginPath();
    c.moveTo(Math.cos(a) * 10.5, Math.sin(a) * 10.5);
    c.lineTo(Math.cos(a) * 13.5, Math.sin(a) * 13.5);
    c.stroke();
  }

  // Súng bắn tỉa xoay
  c.save();
  c.rotate(ang);
  c.translate(-recoil * 8, 0);

  // Tia laser ngắm mờ ở cấp 2 trở lên
  if (lvl >= 2 && recoil < 0.2) {
    const lg = c.createLinearGradient(36, 0, 62, 0);
    lg.addColorStop(0, lvl === 4 ? 'rgba(56, 249, 255, .45)' : 'rgba(192, 132, 252, .35)');
    lg.addColorStop(1, 'rgba(56, 249, 255, 0)');
    c.strokeStyle = lg;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(36, 0);
    c.lineTo(62, 0);
    c.stroke();
  }

  // Hai chân giá kẹp nòng
  c.fillStyle = '#3f3459';
  c.strokeStyle = INK;
  c.lineWidth = 1.3;
  c.beginPath();
  c.roundRect(-12, -8, 15, 16, 3);
  c.fill();
  c.stroke();

  // Nòng súng trường siêu dài
  const barrel = c.createLinearGradient(0, -3.5, 0, 3.5);
  barrel.addColorStop(0, '#a78bfa');
  barrel.addColorStop(0.45, '#3b265e');
  barrel.addColorStop(1, '#120b20');
  c.fillStyle = barrel;
  c.strokeStyle = INK;
  c.lineWidth = 1.6;
  c.beginPath();
  c.roundRect(0, -3.4, 37, 6.8, 2);
  c.fill();
  c.stroke();

  // Các cuộn tụ năng lượng sáng dần theo cấp độ (1 đến 4 cuộn)
  const pulse = 0.72 + 0.28 * Math.sin(t * 7);
  for (let i = 0; i < lvl; i++) {
    const cx = 11 + i * 5.8;
    c.fillStyle = lvl === 4 ? `rgba(56, 249, 255, ${pulse})` : `rgba(216, 180, 254, ${pulse})`;
    c.fillRect(cx, -3.8, 2.5, 7.6);
  }

  // Loa giảm giật đầu nòng
  c.fillStyle = lvl >= 3 ? '#fbbf24' : '#581c87';
  c.strokeStyle = INK;
  c.lineWidth = 1.3;
  c.beginPath();
  c.roundRect(35, -4.6, 5.5, 9.2, 1.5);
  c.fill();
  c.stroke();

  // Ống ngắm quang học với thấu kính phát sáng xanh ngọc
  c.fillStyle = '#231738';
  c.strokeStyle = INK;
  c.lineWidth = 1.3;
  c.beginPath();
  c.roundRect(3, -10.5, 16, 5.4, 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#38f9ff';
  c.beginPath();
  c.arc(18.5, -7.8, 2.2, 0, Math.PI * 2);
  c.fill();

  // Khoang ngắm pha lê trung tâm
  const core = c.createRadialGradient(-3, -3, 1.5, 0, 0, 11.5);
  core.addColorStop(0, '#f3e8ff');
  core.addColorStop(0.45, '#a855f7');
  core.addColorStop(1, '#3b0764');
  c.fillStyle = core;
  c.strokeStyle = INK;
  c.lineWidth = 1.7;
  c.beginPath();
  c.arc(0, 0, 10.2, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Điểm sáng kính ngắm
  c.fillStyle = '#e9d5ff';
  c.beginPath();
  c.arc(-3, -3, 2.4, 0, Math.PI * 2);
  c.fill();

  c.restore();
}

// ---------- 5. CUNG TÊN LỬA: Lò rèn rồng + Nỏ hoả tiễn đa tia ----------
function drawFlameTower(c, lvl, ang, recoil, t) {
  const fl = 0.78 + Math.sin(t * 14) * 0.22;

  // Bóng đổ
  c.fillStyle = 'rgba(0, 0, 0, .40)';
  c.beginPath();
  c.ellipse(2.5, 9.5, 23.5, 15.5, 0, 0, Math.PI * 2);
  c.fill();

  // Ánh lửa hắt ấm quanh lò
  const ember = c.createRadialGradient(0, 0, 6, 0, 0, 27);
  ember.addColorStop(0, `rgba(249, 115, 22, ${(0.35 * fl).toFixed(3)})`);
  ember.addColorStop(1, 'rgba(239, 68, 68, 0)');
  c.fillStyle = ember;
  c.beginPath();
  c.arc(0, 0, 27, 0, Math.PI * 2);
  c.fill();

  // Bệ đá núi lửa tròn viền đồng nóng đỏ
  const hearth = c.createRadialGradient(-5, -7, 2, 0, 0, 22);
  hearth.addColorStop(0, '#6b5550');
  hearth.addColorStop(0.55, '#3b2926');
  hearth.addColorStop(1, '#1c1211');
  c.fillStyle = hearth;
  c.strokeStyle = INK;
  c.lineWidth = 2.2;
  c.beginPath();
  c.arc(0, 0, 21.5, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Các khe than đỏ dọc mép lò
  for (let i = 0; i < 8; i++) {
    const a = i * (Math.PI / 4);
    c.fillStyle = i % 2 === 0 ? '#f97316' : '#fbbf24';
    c.beginPath();
    c.arc(Math.cos(a) * 17.5, Math.sin(a) * 17.5, 2.2, 0, Math.PI * 2);
    c.fill();
  }

  // Viền cấp độ
  c.strokeStyle = TIER_RING[lvl];
  c.lineWidth = 2.2;
  c.beginPath();
  c.arc(0, 0, 14.8, 0, Math.PI * 2);
  c.stroke();

  // Khối bắn tên lửa xoay
  c.save();
  c.rotate(ang);
  c.translate(-recoil * 3, 0);

  // Bình dầu áp suất đôi đỏ rực nẹp đồng phía sau
  for (const ty of [-10.8, 3.2]) {
    const tank = c.createLinearGradient(-15, ty, -15, ty + 7.6);
    tank.addColorStop(0, '#ef4444');
    tank.addColorStop(0.6, '#b91c1c');
    tank.addColorStop(1, '#7f1d1d');
    c.fillStyle = tank;
    c.strokeStyle = INK;
    c.lineWidth = 1.4;
    c.beginPath();
    c.roundRect(-15, ty, 12.5, 7.6, 3.2);
    c.fill();
    c.stroke();
    // Đai vàng trên bình
    c.fillStyle = '#fbbf24';
    c.fillRect(-10, ty + 0.5, 2.4, 6.6);
  }

  // Cánh nỏ thép hình sừng rồng (lớn và rực rỡ hơn theo cấp)
  c.strokeStyle = INK;
  c.lineWidth = 6.5;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(4, -14.5 - lvl * 0.7);
  c.quadraticCurveTo(16, 0, 4, 14.5 + lvl * 0.7);
  c.stroke();

  c.strokeStyle = lvl >= 3 ? '#f59e0b' : '#b45309';
  c.lineWidth = 3.5;
  c.beginPath();
  c.moveTo(4, -14.5 - lvl * 0.7);
  c.quadraticCurveTo(16, 0, 4, 14.5 + lvl * 0.7);
  c.stroke();

  // Cụm ống phóng đa tia (hiển thị nhiều đầu phóng hơn ở cấp cao)
  const barrel = c.createLinearGradient(0, -6.5, 0, 6.5);
  barrel.addColorStop(0, '#94a3b8');
  barrel.addColorStop(0.5, '#334155');
  barrel.addColorStop(1, '#0f172a');
  c.fillStyle = barrel;
  c.strokeStyle = INK;
  c.lineWidth = 1.6;
  c.beginPath();
  c.roundRect(-4, -6, 25, 12, 3);
  c.fill();
  c.stroke();

  // Đầu miệng phun loe hình hàm rồng
  c.fillStyle = lvl >= 3 ? '#f59e0b' : '#c2410c';
  c.strokeStyle = INK;
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(18, -5.5);
  c.lineTo(25.5, -8.5);
  c.lineTo(23.5, 0);
  c.lineTo(25.5, 8.5);
  c.lineTo(18, 5.5);
  c.closePath();
  c.fill();
  c.stroke();

  // Ngọn lửa mồi bập bùng ở đầu phóng
  const fg = c.createRadialGradient(27, 0, 1, 27, 0, 7.5 * fl);
  fg.addColorStop(0, '#ffffff');
  fg.addColorStop(0.35, '#fef08a');
  fg.addColorStop(0.7, '#f97316');
  fg.addColorStop(1, 'rgba(239,68,68,0)');
  c.fillStyle = fg;
  c.beginPath();
  c.arc(27.5, 0, 7.5 * fl, 0, Math.PI * 2);
  c.fill();

  // Lõi lò đốt trung tâm rực sáng
  const core = c.createRadialGradient(-2, -2, 1, 0, 0, 9.2);
  core.addColorStop(0, '#fef9c3');
  core.addColorStop(0.45, '#f97316');
  core.addColorStop(1, '#7c2d12');
  c.fillStyle = core;
  c.strokeStyle = INK;
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(0, 0, 8.6, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  c.restore();
}

export function drawTower(c, type, x, y, lvl, ang, recoil, t, alpha) {
  c.save();
  c.globalAlpha = alpha == null ? 1 : alpha;
  c.translate(x, y);

  // Hào quang tinh tế cho tháp đạt cấp tối đa (Lv4)
  if (lvl === 4) {
    const glow = c.createRadialGradient(0, 0, 14, 0, 0, 29);
    glow.addColorStop(0, MAX_TIER_GLOW);
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    c.fillStyle = glow;
    c.beginPath();
    c.arc(0, 0, 29, 0, Math.PI * 2);
    c.fill();
  }

  if (type === 'arrow') drawArrowTower(c, lvl, ang, recoil);
  else if (type === 'cannon') drawCannonTower(c, lvl, ang, recoil, t);
  else if (type === 'frost') drawFrostTower(c, lvl, t);
  else if (type === 'sniper') drawSniperTower(c, lvl, ang, recoil, t);
  else if (type === 'flamethrower') drawFlameTower(c, lvl, ang, recoil, t);

  c.restore();
  drawTierStars(c, x, y, lvl, alpha);
}
