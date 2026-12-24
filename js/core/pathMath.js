// Toán học đường cong mượt (Centripetal Catmull-Rom) dùng chung cho game và Balance Studio.
// Trả về danh sách điểm mẫu đều theo độ dài cung, tiếp tuyến và pháp tuyến liên tục.

import { TILE } from '../config.js';

function catmullPoint(p0, p1, p2, p3, t, alpha = 0.5) {
  const dist = (a, b) => Math.max(1e-4, Math.hypot(b.x - a.x, b.y - a.y));
  const t0 = 0;
  const t1 = t0 + Math.pow(dist(p0, p1), alpha);
  const t2 = t1 + Math.pow(dist(p1, p2), alpha);
  const t3 = t2 + Math.pow(dist(p2, p3), alpha);
  const u = t1 + (t2 - t1) * t;

  const lerp = (a, b, ta, tb) => {
    const f = (u - ta) / (tb - ta);
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  };

  const A1 = lerp(p0, p1, t0, t1);
  const A2 = lerp(p1, p2, t1, t2);
  const A3 = lerp(p2, p3, t2, t3);
  const B1 = lerp(A1, A2, t0, t2);
  const B2 = lerp(A2, A3, t1, t3);
  return lerp(B1, B2, t1, t2);
}

// Xây dựng dữ liệu đường cong mượt từ danh sách waypoint theo toạ độ ô [col, row].
export function buildSmoothPath(waypoints, samplesPerSeg = 36) {
  const ctrl = waypoints.map(([c, r]) => ({ x: (c + 0.5) * TILE, y: (r + 0.5) * TILE }));
  if (ctrl.length < 2) {
    const p = ctrl[0] || { x: 0, y: 0 };
    return {
      ctrl,
      points: [{ x: p.x, y: p.y, s: 0, tx: 1, ty: 0, nx: 0, ny: 1 }],
      totalLen: 0,
    };
  }

  // Điểm phụ hai đầu để tiếp tuyến vào/ra tự nhiên.
  const firstGhost = { x: ctrl[0].x * 2 - ctrl[1].x, y: ctrl[0].y * 2 - ctrl[1].y };
  const last = ctrl.length - 1;
  const lastGhost = { x: ctrl[last].x * 2 - ctrl[last - 1].x, y: ctrl[last].y * 2 - ctrl[last - 1].y };
  const ext = [firstGhost, ...ctrl, lastGhost];

  const raw = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ext[i], p1 = ext[i + 1], p2 = ext[i + 2], p3 = ext[i + 3];
    const startJ = i === 0 ? 0 : 1;
    for (let j = startJ; j <= samplesPerSeg; j++) {
      raw.push(catmullPoint(p0, p1, p2, p3, j / samplesPerSeg));
    }
  }

  // Tính độ dài cung tích luỹ.
  const points = [];
  let s = 0;
  for (let i = 0; i < raw.length; i++) {
    if (i > 0) s += Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
    points.push({ x: raw[i].x, y: raw[i].y, s, tx: 1, ty: 0, nx: 0, ny: 1 });
  }

  // Tính tiếp tuyến và pháp tuyến mượt tại từng điểm mẫu.
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const a = points[Math.max(0, i - 2)];
    const b = points[Math.min(n - 1, i + 2)];
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len, ty = dy / len;
    points[i].tx = tx;
    points[i].ty = ty;
    points[i].nx = -ty;
    points[i].ny = tx;
  }

  return { ctrl, points, totalLen: s };
}

// Nội suy mẫu tại quãng đường d trên bảng điểm đã dựng sẵn.
export function samplePathAt(pathData, d) {
  const pts = pathData.points;
  const last = pts.length - 1;
  if (last <= 0) return pts[0];
  const clamped = Math.max(0, Math.min(pathData.totalLen, d));

  // Tìm kiếm nhị phân theo độ dài cung s.
  let lo = 0, hi = last;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].s <= clamped) lo = mid;
    else hi = mid;
  }

  const a = pts[lo], b = pts[hi];
  const span = b.s - a.s;
  const t = span > 1e-6 ? (clamped - a.s) / span : 0;

  const nx0 = a.nx + (b.nx - a.nx) * t;
  const ny0 = a.ny + (b.ny - a.ny) * t;
  const nlen = Math.hypot(nx0, ny0) || 1;

  const tx0 = a.tx + (b.tx - a.tx) * t;
  const ty0 = a.ty + (b.ty - a.ty) * t;
  const tlen = Math.hypot(tx0, ty0) || 1;

  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    tx: tx0 / tlen,
    ty: ty0 / tlen,
    nx: nx0 / nlen,
    ny: ny0 / nlen,
  };
}
