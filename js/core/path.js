// Hình học bản đồ: đường cong uốn lượn mềm mại, ô đường đi và chướng ngại vật (cây, đá).
// Hỗ trợ nạp lại khi đổi màn qua loadMap(stage).

import { TILE, ROAD_WIDTH, COLS, ROWS } from '../config.js';
import { STAGES } from '../data/stages.js';
import { rng } from '../util/random.js';
import { buildSmoothPath, samplePathAt } from './pathMath.js';

export const WP = [];
export const CURVE = [];
export let totalLen = 0;
export const pathCells = new Set();
export const blocked = new Map();
export let currentStage = STAGES[0];

let pathData = null;

export function loadMap(stage) {
  currentStage = stage;
  pathData = buildSmoothPath(stage.waypoints, 40);

  WP.length = 0;
  for (const p of pathData.ctrl) WP.push(p);

  CURVE.length = 0;
  for (const p of pathData.points) CURVE.push(p);

  totalLen = pathData.totalLen;

  // Đánh dấu mọi ô nằm trên phần lòng đường để không đặt tháp hay cây/đá đè lên đường.
  pathCells.clear();
  const clearRadius = ROAD_WIDTH * 0.45;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cx = (c + 0.5) * TILE;
      const cy = (r + 0.5) * TILE;
      let minDistSq = Infinity;
      for (let i = 0; i < CURVE.length; i++) {
        const dx = CURVE[i].x - cx;
        const dy = CURVE[i].y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < minDistSq) minDistSq = d2;
      }
      if (minDistSq <= clearRadius * clearRadius) {
        pathCells.add(c + ',' + r);
      }
    }
  }

  // Ô bị cây/đá chắn: Map "cột,hàng" -> 'tree' | 'rock'.
  blocked.clear();
  const obs = stage.obstacles;
  const rnd = rng(obs.seed);
  let tries = 0;
  while (blocked.size < obs.count && tries++ < 2500) {
    const c = Math.floor(rnd() * COLS), r = Math.floor(rnd() * ROWS), k = c + ',' + r;
    if (pathCells.has(k) || blocked.has(k)) continue;
    // Giữ thoáng quanh khu vực lâu đài cuối đường để dễ quan sát.
    const endPt = CURVE[CURVE.length - 1];
    if (Math.hypot((c + 0.5) * TILE - endPt.x, (r + 0.5) * TILE - endPt.y) < TILE * 1.65) continue;
    blocked.set(k, rnd() < obs.treeChance ? 'tree' : 'rock');
  }
}

// Vị trí (x, y) tại quãng đường d với độ lệch làn ngang `lane` (px, vuông góc hướng đường).
export function posAt(d, lane = 0) {
  const s = samplePathAt(pathData, d);
  if (!lane) return { x: s.x, y: s.y };
  return { x: s.x + s.nx * lane, y: s.y + s.ny * lane };
}

// Lấy thông tin tiếp tuyến & pháp tuyến tại quãng đường d.
export function frameAt(d) {
  return samplePathAt(pathData, d);
}

// Tỉ lệ độ dài thực tế của làn `lane` so với tâm đường tại vị trí d.
// Dùng để giữ tốc độ di chuyển thực của quái ổn định ở mọi khúc cua (làn trong không chậm hay quay vòng, làn ngoài không bị vọt tốc).
export function laneMetric(d, lane = 0) {
  if (!lane) return 1;
  const clamped = Math.max(0, Math.min(totalLen, d));
  const a = Math.max(0, clamped - 4);
  const b = Math.min(totalLen, clamped + 4);
  const dd = b - a;
  if (dd < 1e-4) return 1;
  const p1 = posAt(a, lane);
  const p2 = posAt(b, lane);
  const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  return Math.max(0.55, Math.min(1.65, dist / dd));
}

// Khoảng cách ngắn nhất từ điểm (x, y) tới tâm đường đi (dùng cho trang trí nền).
export function distToRoad(x, y) {
  let minSq = Infinity;
  for (let i = 0; i < CURVE.length; i += 2) {
    const dx = CURVE[i].x - x;
    const dy = CURVE[i].y - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < minSq) minSq = d2;
  }
  return Math.sqrt(minSq);
}

// Nạp mặc định màn 1 khi khởi tạo module.
loadMap(STAGES[0]);
