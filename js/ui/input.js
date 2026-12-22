// Nhập liệu hoàn toàn bằng chuột: bản đồ, nút điều khiển, chuyển tab, chọn màn.

import { TILE, W } from '../config.js';
import { S } from '../core/state.js';
import { placeTower, selectTower, clearSelection, towerAt } from '../logic/towers.js';
import { startWave } from '../logic/waves.js';
import { restart, togglePause, cycleSpeed } from '../logic/game.js';
import { openStageSelect } from './stageSelect.js';
import { $ } from './dom.js';

// Đổi toạ độ chuột (px màn hình) sang ô (cột, hàng); canvas có thể bị co giãn bằng CSS.
function cellFromEvent(canvas, ev) {
  const r = canvas.getBoundingClientRect(), k = W / r.width;
  return { c: Math.floor((ev.clientX - r.left) * k / TILE), r: Math.floor((ev.clientY - r.top) * k / TILE) };
}

export function switchTab(name) {
  $('tab-build').classList.toggle('on', name === 'build');
  $('tab-info').classList.toggle('on', name === 'info');
  $('pane-build').classList.toggle('on', name === 'build');
  $('pane-info').classList.toggle('on', name === 'info');
}

export function bindInput(canvas) {
  // Màn hình chào -> mở màn hình Chọn màn chơi
  const startScreen = $('start-screen');
  const playBtn = $('play-btn');
  if (playBtn && startScreen) {
    playBtn.onclick = () => {
      startScreen.classList.add('hide');
      openStageSelect(false);
    };
  }

  // Mở màn hình chọn màn khi đang chơi hoặc sau khi thắng/thua
  $('open-stages').onclick = () => openStageSelect(true);
  $('over-stages').onclick = () => openStageSelect(false);

  // Chuyển 2 tab bên phải
  $('tab-build').onclick = () => {
    switchTab('build');
    if (S.selTower) clearSelection();
  };
  $('tab-info').onclick = () => switchTab('info');

  // Tương tác chuột trên bản đồ
  canvas.addEventListener('mousemove', ev => { S.hover = cellFromEvent(canvas, ev); });
  canvas.addEventListener('mouseleave', () => { S.hover = null; });
  canvas.addEventListener('click', ev => {
    if (S.over) return;
    const { c, r } = cellFromEvent(canvas, ev), t = towerAt(c, r);
    if (S.selType && !t) {
      placeTower(c, r);
      switchTab('build');
      return;
    }
    selectTower(t);
    if (t) switchTab('build');
  });
  canvas.addEventListener('contextmenu', ev => { ev.preventDefault(); clearSelection(); });

  // Nút điều khiển
  $('next').onclick = startWave;
  $('pause').onclick = togglePause;
  $('speed').onclick = cycleSpeed;
  $('restart').onclick = restart;
}
