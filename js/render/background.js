// Nền tĩnh (địa hình theo màn, đường cong uốn lượn, cây/đá, bụi cây, cổng vào, lâu đài).
// Vẽ một lần vào canvas ẩn mỗi khi nạp màn rồi sao chép mỗi khung hình để giữ 60 FPS mượt mà.

import { TILE, ROAD_WIDTH, COLS, ROWS, W, H, RENDER_SCALE } from '../config.js';
import { rng } from '../util/random.js';
import { CURVE, posAt, totalLen, blocked, currentStage, distToRoad } from '../core/path.js';
import {
  getTheme,
  drawStylizedTree,
  drawStylizedRock,
  drawBush,
  drawCurvedRoad,
  drawSpawnGate,
  drawFortressCastle,
} from '../../asset/index.js';

export function buildBackground() {
  const BG = document.createElement('canvas');
  BG.width = W * RENDER_SCALE;
  BG.height = H * RENDER_SCALE;
  const c = BG.getContext('2d');
  c.scale(RENDER_SCALE, RENDER_SCALE);

  const theme = getTheme(currentStage?.theme);
  const rnd = rng((currentStage?.num || 1) * 37 + 5);

  // Nền địa hình gradient ấm tự nhiên
  const gg = c.createLinearGradient(0, 0, 0, H);
  gg.addColorStop(0, theme.grassTop);
  gg.addColorStop(0.55, theme.grassMid);
  gg.addColorStop(1, theme.grassBot);
  c.fillStyle = gg;
  c.fillRect(0, 0, W, H);

  // Các mảng sáng tối hữu cơ tạo cảm giác đồi cỏ hoặc địa tầng hẻm núi
  for (let i = 0; i < 24; i++) {
    const px = rnd() * W;
    const py = rnd() * H;
    const rx = 55 + rnd() * 115;
    const ry = 35 + rnd() * 75;
    c.save();
    c.translate(px, py);
    c.rotate((rnd() - 0.5) * 0.8);
    c.fillStyle = i % 2 === 0 ? theme.patchLight : theme.patchDark;
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // Ánh sáng nắng nhẹ góc trên trái
  const sun = c.createRadialGradient(W * 0.16, H * 0.10, 20, W * 0.16, H * 0.10, W * 0.68);
  sun.addColorStop(0, theme.sunTint);
  sun.addColorStop(1, 'rgba(255, 245, 190, 0)');
  c.fillStyle = sun;
  c.fillRect(0, 0, W, H);

  // Lưới ô caro cực nhẹ giúp người chơi ước lượng vị trí đặt tháp
  for (let r = 0; r < ROWS; r++) {
    for (let col = 0; col < COLS; col++) {
      if ((r + col) % 2) {
        c.fillStyle = 'rgba(255, 255, 255, .028)';
        c.fillRect(col * TILE, r * TILE, TILE, TILE);
      } else {
        c.fillStyle = 'rgba(0, 0, 0, .022)';
        c.fillRect(col * TILE, r * TILE, TILE, TILE);
      }
    }
  }

  // Ngọn cỏ & bụi nhỏ rải đều khắp bản đồ
  for (let i = 0; i < 720; i++) {
    const x = rnd() * W, y = rnd() * H;
    c.strokeStyle = rnd() < 0.5 ? theme.bladeDark : theme.bladeLight;
    c.lineWidth = 1.1;
    c.lineCap = 'round';
    const lean = (rnd() - 0.5) * 3.8;
    const h = 3.5 + rnd() * 4;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + lean, y - h);
    c.stroke();
  }

  // Hoa dại / cụm cỏ nhỏ ngoài lòng đường
  for (let i = 0; i < 56; i++) {
    const x = rnd() * W, y = rnd() * H;
    if (distToRoad(x, y) < ROAD_WIDTH * 0.62) continue;
    const petal = theme.flowers[Math.floor(rnd() * theme.flowers.length)];
    c.fillStyle = petal;
    for (let p = 0; p < 4; p++) {
      const a = p * Math.PI * 0.5 + rnd() * 0.4;
      c.beginPath();
      c.arc(x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.9, 1.5, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#f59e0b';
    c.beginPath();
    c.arc(x, y, 1.1, 0, Math.PI * 2);
    c.fill();
  }

  // Đường cong uốn lượn mềm mại
  drawCurvedRoad(c, CURVE, posAt, totalLen, rnd, theme);

  // Cổng xuất phát bên trái (căn đúng tâm đường cắt qua mép trái)
  drawSpawnGate(c, CURVE, theme);

  // Bụi cây nhỏ trang trí nhẹ gần gốc chướng ngại vật (không cản ô xây dựng)
  for (let i = 0; i < 18; i++) {
    const x = 24 + rnd() * (W - 72);
    const y = 20 + rnd() * (H - 40);
    const cellKey = Math.floor(x / TILE) + ',' + Math.floor(y / TILE);
    if (distToRoad(x, y) < ROAD_WIDTH * 0.68) continue;
    if (!blocked.has(cellKey)) continue;
    drawBush(c, x + (rnd() - 0.5) * 14, y + 10, rnd, theme);
  }

  // Cây & đá sắp xếp theo trục Y để đổ bóng và chồng lớp có chiều sâu
  const obsList = [...blocked.entries()]
    .map(([k, kind]) => {
      const [col, row] = k.split(',').map(Number);
      return { x: (col + 0.5) * TILE, y: (row + 0.5) * TILE, kind };
    })
    .sort((a, b) => a.y - b.y);

  for (const o of obsList) {
    if (o.kind === 'tree') drawStylizedTree(c, o.x, o.y, rnd, theme);
    else drawStylizedRock(c, o.x, o.y, rnd, theme);
  }

  // Lâu đài ở cuối đường đi
  drawFortressCastle(c, CURVE[CURVE.length - 1], theme);

  // Vignette nhẹ viền bản đồ giúp khung hình có chiều sâu
  const vig = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.40, W / 2, H / 2, Math.max(W, H) * 0.70);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(8, 16, 14, .24)');
  c.fillStyle = vig;
  c.fillRect(0, 0, W, H);

  return BG;
}
