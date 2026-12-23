// Hình học của bản đồ: đường đi, các ô bị chiếm (đường, cây, đá).
// Hỗ trợ nạp lại khi đổi màn qua loadMap(stage).

import { TILE, COLS, ROWS } from '../config.js';
import { STAGES } from '../data/stages.js';
import { rng } from '../util/random.js';

export const WP = [];
export let totalLen = 0;
export const pathCells = new Set();
export const blocked = new Map();

let segs = [];

export function loadMap(stage) {
  WP.length = 0;
  for (const [c, r] of stage.waypoints) {
    WP.push({ x: (c + .5) * TILE, y: (r + .5) * TILE });
  }

  segs = [];
  totalLen = 0;
  for (let i = 0; i < WP.length - 1; i++) {
    const a = WP[i], b = WP[i + 1], len = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push({ a, b, len, start: totalLen });
    totalLen += len;
  }

  // Tập các ô nằm trên đường đi, dạng "cột,hàng".
  pathCells.clear();
  for (const s of segs) {
    const n = Math.ceil(s.len / 6);
    for (let i = 0; i <= n; i++) {
      const x = s.a.x + (s.b.x - s.a.x) * i / n, y = s.a.y + (s.b.y - s.a.y) * i / n;
      pathCells.add(Math.floor(x / TILE) + ',' + Math.floor(y / TILE));
    }
  }

  // Ô bị cây/đá chắn: Map "cột,hàng" -> 'tree' | 'rock'. Cho phép đặt sát đường để giới hạn số tháp.
  blocked.clear();
  const obs = stage.obstacles;
  const rnd = rng(obs.seed);
  let tries = 0;
  while (blocked.size < obs.count && tries++ < 2000) {
    const c = Math.floor(rnd() * COLS), r = Math.floor(rnd() * ROWS), k = c + ',' + r;
    if (pathCells.has(k) || blocked.has(k)) continue;
    blocked.set(k, rnd() < obs.treeChance ? 'tree' : 'rock');
  }
}

// Vị trí tâm đường tại quãng đường d tính từ điểm bắt đầu.
function centerAt(d) {
  d = Math.max(0, Math.min(totalLen, d));
  for (const s of segs) {
    if (d <= s.start + s.len) {
      const t = (d - s.start) / s.len;
      return { x: s.a.x + (s.b.x - s.a.x) * t, y: s.a.y + (s.b.y - s.a.y) * t };
    }
  }
  const l = WP[WP.length - 1];
  return { x: l.x, y: l.y };
}

// Vị trí (x, y) tại quãng đường d với độ lệch làn ngang `lane` (px, vuông góc hướng đi).
// Lấy tiếp tuyến trung bình quanh d để quái ôm cua mượt, không giật ngang tại khúc ngoặt.
export function posAt(d, lane = 0) {
  const c = centerAt(d);
  if (!lane) return c;
  const p1 = centerAt(d - 18), p2 = centerAt(d + 18);
  const dx = p2.x - p1.x, dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: c.x + (-dy / len) * lane, y: c.y + (dx / len) * lane };
}

// Nạp mặc định màn 1 khi khởi tạo module.
loadMap(STAGES[0]);
