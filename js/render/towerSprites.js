// Vẽ sprite tháp (dùng chung cho bản đồ, bản xem trước khi đặt, và icon trong cửa hàng).
// Thêm tháp mới: thêm một nhánh `else if (type === '...')` ở đây.

const TIER_RING = ['', '#94a3b8', '#4ade80', '#38bdf8', '#fbbf24'];
const TIER_DARK = ['', '#475569', '#166534', '#0369a1', '#b45309'];

export function drawTower(c, type, x, y, lvl, ang, recoil, t, alpha) {
  c.save();
  c.globalAlpha = alpha == null ? 1 : alpha;
  c.translate(x, y);

  // bóng đổ bệ tháp
  c.fillStyle = 'rgba(0, 0, 0, .34)';
  c.beginPath(); c.ellipse(2, 8, 22.5, 15.5, 0, 0, Math.PI * 2); c.fill();

  // bệ đá nhiều tầng
  const base = c.createRadialGradient(-7, -9, 2, 0, 0, 22);
  base.addColorStop(0, '#cfd6e4');
  base.addColorStop(.6, '#7a8499');
  base.addColorStop(1, '#3f4656');
  c.fillStyle = base;
  c.beginPath(); c.arc(0, 0, 21, 0, Math.PI * 2); c.fill();

  // viền cấp độ
  if (lvl === 4) {
    c.shadowColor = '#fbbf24';
    c.shadowBlur = 12;
  }
  c.lineWidth = 3.2;
  c.strokeStyle = TIER_RING[lvl];
  c.stroke();
  c.shadowBlur = 0;

  // rãnh trong bệ
  c.fillStyle = 'rgba(15, 20, 32, .32)';
  c.beginPath(); c.arc(0, 0, 15.5, 0, Math.PI * 2); c.fill();
  c.strokeStyle = TIER_DARK[lvl];
  c.lineWidth = 1;
  c.stroke();

  // đinh tán trang trí ở cấp 3-4
  if (lvl >= 3) {
    c.fillStyle = lvl === 4 ? '#fef08a' : '#bae6fd';
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      c.beginPath(); c.arc(Math.cos(a) * 18, Math.sin(a) * 18, 1.7, 0, Math.PI * 2); c.fill();
    }
  }

  if (type === 'arrow') {
    c.rotate(ang);
    c.translate(-recoil * 3.5, 0);
    // thân nỏ gỗ
    const w = c.createLinearGradient(0, -4.5, 0, 4.5);
    w.addColorStop(0, '#d89f63'); w.addColorStop(.5, '#a06a35'); w.addColorStop(1, '#633c19');
    c.fillStyle = w;
    c.beginPath(); c.roundRect(-10, -4, 30, 8, 3); c.fill();
    c.strokeStyle = '#3f240d'; c.lineWidth = 1; c.stroke();
    // cánh cung
    c.strokeStyle = lvl >= 3 ? '#d97706' : '#573315';
    c.lineWidth = 4.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(5, -15); c.quadraticCurveTo(16, 0, 5, 15); c.stroke();
    // dây cung
    c.strokeStyle = '#f8efd4'; c.lineWidth = 1.4;
    const pull = recoil > .05 ? 0 : 6;
    c.beginPath(); c.moveTo(5, -15); c.lineTo(5 - pull, 0); c.lineTo(5, 15); c.stroke();
    // mũi tên đặt sẵn
    if (recoil < .3) {
      c.strokeStyle = '#d4a373'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(19, 0); c.stroke();
      c.fillStyle = '#f1f5f9';
      c.beginPath(); c.moveTo(25, 0); c.lineTo(17, -3.5); c.lineTo(17, 3.5); c.closePath(); c.fill();
    }
    // trục xoay đồng
    const hub = c.createRadialGradient(-2, -2, 1, 0, 0, 7);
    hub.addColorStop(0, '#fbbf24'); hub.addColorStop(1, '#92400e');
    c.fillStyle = hub;
    c.beginPath(); c.arc(0, 0, 6.5, 0, Math.PI * 2); c.fill();
  } else if (type === 'cannon') {
    c.rotate(ang);
    c.translate(-recoil * 6.5, 0);
    // giá gỗ
    c.fillStyle = '#784821';
    c.beginPath(); c.roundRect(-10, -10.5, 16, 21, 3); c.fill();
    // nòng pháo gang
    const m = c.createLinearGradient(0, -8.5, 0, 8.5);
    m.addColorStop(0, '#858d9e'); m.addColorStop(.45, '#333844'); m.addColorStop(1, '#12151b');
    c.fillStyle = m;
    c.beginPath(); c.roundRect(-5, -8, 30, 16, 4.5); c.fill();
    // đai đồng trên nòng
    c.fillStyle = lvl >= 3 ? '#f59e0b' : '#b45309';
    c.fillRect(6, -8.5, 3.5, 17);
    c.fillStyle = '#474e5d';
    c.fillRect(20, -9.8, 6, 19.6);
    // miệng nòng
    c.fillStyle = '#090b0f';
    c.beginPath(); c.ellipse(26, 0, 2.2, 6.4, 0, 0, Math.PI * 2); c.fill();
    // chỏm sau
    const cap = c.createRadialGradient(-3, -3, 1, 0, 0, 9.5);
    cap.addColorStop(0, '#9ca3af'); cap.addColorStop(1, '#262b34');
    c.fillStyle = cap;
    c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.fill();
  } else if (type === 'frost') {
    const pulse = .78 + Math.sin(t * 3.2) * .22;
    const gl = c.createRadialGradient(0, 0, 2, 0, 0, 28);
    gl.addColorStop(0, `rgba(125, 225, 255, ${.7 * pulse})`);
    gl.addColorStop(.6, `rgba(56, 189, 248, ${.25 * pulse})`);
    gl.addColorStop(1, 'rgba(56, 189, 248, 0)');
    c.fillStyle = gl;
    c.beginPath(); c.arc(0, 0, 28, 0, Math.PI * 2); c.fill();

    // vòng rune băng
    c.strokeStyle = `rgba(186, 230, 253, ${.45 * pulse})`;
    c.lineWidth = 1.2;
    c.setLineDash([4, 4]);
    c.beginPath(); c.arc(0, 0, 14, t * .7, t * .7 + Math.PI * 2); c.stroke();
    c.setLineDash([]);

    c.translate(0, Math.sin(t * 2.2) * 1.6 - 2);
    const shard = (rot, s) => {
      c.save(); c.rotate(rot); c.scale(s, s);
      const ic = c.createLinearGradient(-8, -18, 8, 18);
      ic.addColorStop(0, '#ffffff'); ic.addColorStop(.45, '#7dd3fc'); ic.addColorStop(1, '#0284c7');
      c.fillStyle = ic;
      c.beginPath(); c.moveTo(0, -18); c.lineTo(8, 0); c.lineTo(0, 18); c.lineTo(-8, 0); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255, 255, 255, .85)'; c.lineWidth = 1; c.stroke();
      c.restore();
    };
    shard(-.72, .72); shard(.72, .72); shard(0, 1.05);
    c.fillStyle = '#fff';
    for (let i = 0; i < 3; i++) {
      const a = t * 1.7 + i * 2.094;
      c.beginPath(); c.arc(Math.cos(a) * 17.5, Math.sin(a) * 17.5, 2, 0, Math.PI * 2); c.fill();
    }
  } else if (type === 'sniper') {
    c.rotate(ang);
    c.translate(-recoil * 7.5, 0);
    // nòng dài
    c.fillStyle = '#181124';
    c.beginPath(); c.roundRect(1, -2.8, 37, 5.6, 2); c.fill();
    c.fillStyle = '#6d4c9c';
    c.fillRect(2, -2.8, 35, 1.7);
    // loa che lửa
    c.fillStyle = '#2e2047';
    c.fillRect(36, -3.8, 4.5, 7.6);
    // ống ngắm phát sáng
    c.fillStyle = '#261a3b';
    c.beginPath(); c.roundRect(6, -9, 14, 5.2, 2); c.fill();
    c.fillStyle = '#38f9ff';
    c.beginPath(); c.arc(20, -6.4, 2, 0, Math.PI * 2); c.fill();
    // thân xoay tím pha lê
    const b = c.createRadialGradient(-3, -3, 1.5, 0, 0, 11.5);
    b.addColorStop(0, '#e9d5ff'); b.addColorStop(.5, '#a855f7'); b.addColorStop(1, '#4c1d95');
    c.fillStyle = b;
    c.beginPath(); c.arc(0, 0, 10.5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#e9d5ff'; c.lineWidth = 1; c.stroke();
  } else if (type === 'flamethrower') {
    c.rotate(ang);
    c.translate(-recoil * 2.5, 0);
    // bình nhiên liệu đôi phía sau
    c.fillStyle = '#b91c1c';
    c.beginPath(); c.roundRect(-14, -10.5, 11, 7.5, 3); c.fill();
    c.beginPath(); c.roundRect(-14, 3, 11, 7.5, 3); c.fill();
    c.strokeStyle = '#fbbf24'; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(-9, -10.5); c.lineTo(-9, -3); c.moveTo(-9, 3); c.lineTo(-9, 10.5); c.stroke();
    // ống phun thép chịu nhiệt
    const barrel = c.createLinearGradient(0, -6, 0, 6);
    barrel.addColorStop(0, '#94a3b8'); barrel.addColorStop(.5, '#334155'); barrel.addColorStop(1, '#1e293b');
    c.fillStyle = barrel;
    c.beginPath(); c.roundRect(-4, -5.5, 25, 11, 3); c.fill();
    // miệng phun loe + lưới tản nhiệt
    c.fillStyle = lvl >= 3 ? '#f59e0b' : '#b45309';
    c.fillRect(9, -6.2, 4, 12.4);
    c.fillStyle = '#475569';
    c.beginPath(); c.moveTo(19, -5); c.lineTo(25, -7.5); c.lineTo(25, 7.5); c.lineTo(19, 5); c.closePath(); c.fill();
    // ngọn lửa mồi nhấp nháy ở đầu nòng
    const fl = 0.75 + Math.sin(t * 14) * 0.25;
    const fg = c.createRadialGradient(27, 0, 1, 27, 0, 6.5 * fl);
    fg.addColorStop(0, '#fef08a'); fg.addColorStop(.5, '#f97316'); fg.addColorStop(1, 'rgba(239,68,68,0)');
    c.fillStyle = fg;
    c.beginPath(); c.arc(27, 0, 6.5 * fl, 0, Math.PI * 2); c.fill();
    // lõi lò đốt trung tâm
    const core = c.createRadialGradient(-2, -2, 1, 0, 0, 9);
    core.addColorStop(0, '#fde047'); core.addColorStop(.55, '#ea580c'); core.addColorStop(1, '#7c2d12');
    c.fillStyle = core;
    c.beginPath(); c.arc(0, 0, 8.5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fed7aa'; c.lineWidth = 1; c.stroke();
  }

  c.restore();

  // huy hiệu cấp độ rõ nét dưới chân tháp
  if (lvl > 0) {
    c.save();
    c.globalAlpha = alpha == null ? 1 : alpha;
    c.translate(x, y + 25.5);
    const pw = lvl * 7.5 + 6;
    c.fillStyle = 'rgba(10, 14, 26, .72)';
    c.beginPath(); c.roundRect(-pw / 2, -4.5, pw, 9, 4.5); c.fill();
    c.fillStyle = TIER_RING[lvl];
    for (let i = 0; i < lvl; i++) {
      c.beginPath(); c.arc((i - (lvl - 1) / 2) * 7.2, 0, 2.5, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
}
