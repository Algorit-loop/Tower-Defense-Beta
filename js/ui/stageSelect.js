// Màn hình Chọn màn chơi: hiển thị cả 10 màn kèm bản đồ thu nhỏ theo vùng đất và bộ lọc độ khó.

import { W, H } from '../config.js';
import { STAGES, TOTAL_PLANNED_STAGES } from '../data/stages.js';
import { S } from '../core/state.js';
import { buildSmoothPath } from '../core/pathMath.js';
import { getTheme, curveEntryAtX } from '../../asset/index.js';
import { selectStage } from '../logic/game.js';
import { $ } from './dom.js';

let enteredGame = false;
let activeFilter = 'all';

function drawMiniMap(canvas, stage) {
  const cw = 260, ch = 156;
  canvas.width = cw * 2;
  canvas.height = ch * 2;
  const c = canvas.getContext('2d');
  c.scale(2, 2);

  const theme = getTheme(stage.theme);
  const path = buildSmoothPath(stage.waypoints, 22);
  const sx = cw / W;
  const sy = ch / H;

  // Nền vùng đất theo chủ đề màn
  const bg = c.createLinearGradient(0, 0, 0, ch);
  bg.addColorStop(0, theme.grassTop);
  bg.addColorStop(0.55, theme.grassMid);
  bg.addColorStop(1, theme.grassBot);
  c.fillStyle = bg;
  c.fillRect(0, 0, cw, ch);

  // Vệt sáng góc trên trái
  const sun = c.createRadialGradient(cw * 0.2, ch * 0.15, 6, cw * 0.2, ch * 0.15, cw * 0.7);
  sun.addColorStop(0, theme.sunTint);
  sun.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sun;
  c.fillRect(0, 0, cw, ch);

  // Đường cong thu nhỏ
  const trace = () => {
    c.beginPath();
    for (let i = 0; i < path.points.length; i++) {
      const px = path.points[i].x * sx;
      const py = path.points[i].y * sy;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
  };

  c.lineCap = 'round';
  c.lineJoin = 'round';
  trace();
  c.strokeStyle = theme.roadBorder;
  c.lineWidth = 22;
  c.stroke();

  trace();
  c.strokeStyle = theme.roadMid;
  c.lineWidth = 17;
  c.stroke();

  trace();
  c.strokeStyle = theme.roadInner;
  c.lineWidth = 10;
  c.stroke();

  // Điểm vào bên trái (căn đúng tâm đường cắt mép trái)
  const p0 = curveEntryAtX(path.points, 8);
  const y0 = Math.max(10, Math.min(ch - 10, p0.y * sy));
  c.fillStyle = theme.portalRune;
  c.beginPath();
  c.moveTo(4, y0 - 5);
  c.lineTo(13, y0);
  c.lineTo(4, y0 + 5);
  c.closePath();
  c.fill();

  // Biểu tượng lâu đài nhỏ ở cuối đường
  const pEnd = path.points[path.points.length - 1];
  const ex = Math.min(cw - 14, pEnd.x * sx);
  const ey = Math.max(14, Math.min(ch - 14, pEnd.y * sy));
  c.fillStyle = '#cbd5e1';
  c.strokeStyle = '#161b28';
  c.lineWidth = 1.4;
  c.beginPath();
  c.roundRect(ex - 8, ey - 7, 16, 14, 2);
  c.fill();
  c.stroke();
  c.fillStyle = theme.castleRoof;
  c.beginPath();
  c.moveTo(ex - 10, ey - 6);
  c.lineTo(ex, ey - 14);
  c.lineTo(ex + 10, ey - 6);
  c.closePath();
  c.fill();
  c.stroke();
}

function renderGrid() {
  const grid = $('stage-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const list = activeFilter === 'all'
    ? STAGES
    : STAGES.filter(st => st.difficulty === activeFilter);

  for (const st of list) {
    const m = st.waveMod;
    const theme = getTheme(st.theme);
    const isCurrent = enteredGame && S.stageId === st.id;
    const card = document.createElement('div');
    card.className = `stage-card diff-${st.difficulty}${isCurrent ? ' current' : ''}`;
    card.innerHTML = `
      <div class="sc-preview-wrap">
        <canvas class="sc-preview"></canvas>
        <span class="sc-biome">${theme.label}</span>
        ${isCurrent ? '<span class="sc-playing">Đang chơi</span>' : ''}
      </div>
      <div class="sc-top">
        <span class="sc-num">MÀN ${String(st.num).padStart(2, '0')}</span>
        <span class="sc-diff ${st.difficulty}">${st.diffLabel}</span>
      </div>
      <div class="sc-name">${st.name}</div>
      <div class="sc-desc">${st.desc}</div>
      <div class="sc-stats">
        <span>❤️ Máu <b>${st.baseHp}</b></span>
        <span>💰 Vàng <b>${st.startGold}</b></span>
        <span>🌊 Đợt <b>${st.maxWave}</b></span>
        <span>👾 HP quái <b>×${m.hpScale}</b></span>
        <span>🏃 Tốc <b>×${m.speedScale}</b></span>
        <span>👑 Boss đôi <b>Đợt ${m.doubleBossFrom}+</b></span>
      </div>
      <button class="primary sc-play">▶ Chơi màn ${st.num}</button>
    `;
    const miniCanvas = card.querySelector('.sc-preview');
    drawMiniMap(miniCanvas, st);
    card.onclick = () => {
      enteredGame = true;
      selectStage(st.id);
      closeStageSelect();
    };
    grid.appendChild(card);
  }

  if (activeFilter === 'all') {
    const locked = document.createElement('div');
    locked.className = 'stage-card locked';
    locked.innerHTML = `
      <div class="sc-top">
        <span class="sc-num">MÀN ${String(STAGES.length + 1).padStart(2, '0')} ĐẾN ${TOTAL_PLANNED_STAGES}</span>
        <span class="sc-diff soon">Sắp ra mắt</span>
      </div>
      <div class="sc-name">🔒 Đang phát triển</div>
      <div class="sc-desc">Bản BETA hiện mở ${STAGES.length} màn trên 5 vùng đất khác nhau. Các bản cập nhật tới sẽ tiếp tục bổ sung thêm bản đồ, tháp và quái mới.</div>
    `;
    grid.appendChild(locked);
  }
}

export function openStageSelect(canClose = false) {
  const screen = $('stage-screen');
  const closeBtn = $('close-stages');
  if (closeBtn) closeBtn.hidden = !(canClose && enteredGame);
  renderGrid();
  screen.classList.remove('hide');
}

export function closeStageSelect() {
  $('stage-screen').classList.add('hide');
}

export function initStageSelect() {
  const filters = $('stage-filters');
  if (filters) {
    const defs = [
      ['all', `Tất cả (${STAGES.length})`],
      ['easy', 'Dễ'],
      ['normal', 'Thường'],
      ['hard', 'Khó'],
      ['extreme', 'Rất khó'],
    ];
    filters.innerHTML = defs.map(([id, label]) =>
      `<button class="stage-filter-btn${id === activeFilter ? ' active' : ''}" data-filter="${id}">${label}</button>`
    ).join('');

    filters.querySelectorAll('.stage-filter-btn').forEach(btn => {
      btn.onclick = () => {
        activeFilter = btn.dataset.filter;
        filters.querySelectorAll('.stage-filter-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderGrid();
      };
    });
  }

  renderGrid();

  const closeBtn = $('close-stages');
  if (closeBtn) closeBtn.onclick = closeStageSelect;
}
