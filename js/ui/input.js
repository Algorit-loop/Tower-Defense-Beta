// Nhập liệu hoàn toàn bằng chuột: bản đồ, nút điều khiển, chọn màn.

import { TILE, W } from '../config.js';
import { S } from '../core/state.js';
import { placeTower, selectTower, clearSelection, towerAt } from '../logic/towers.js';
import { startWave } from '../logic/waves.js';
import { getNextStage } from '../data/stages.js';
import { restart, selectStage, togglePause, cycleSpeed } from '../logic/game.js';
import { openStageSelect } from './stageSelect.js';
import { $ } from './dom.js';

// Đổi toạ độ chuột (px màn hình) sang ô (cột, hàng); canvas có thể bị co giãn bằng CSS.
function cellFromEvent(canvas, ev) {
  const r = canvas.getBoundingClientRect(), k = W / r.width;
  return { c: Math.floor((ev.clientX - r.left) * k / TILE), r: Math.floor((ev.clientY - r.top) * k / TILE) };
}

export function bindInput(canvas) {
  // Mở màn hình chọn màn khi đang chơi hoặc sau khi thắng/thua
  $('open-stages').onclick = () => openStageSelect(true);
  $('over-stages').onclick = () => openStageSelect(false);

  // Tương tác chuột trên bản đồ
  canvas.addEventListener('mousemove', ev => { S.hover = cellFromEvent(canvas, ev); });
  canvas.addEventListener('mouseleave', () => { S.hover = null; });
  canvas.addEventListener('click', ev => {
    if (S.over) return;
    const { c, r } = cellFromEvent(canvas, ev), t = towerAt(c, r);
    if (S.selType && !t) {
      placeTower(c, r);
      return;
    }
    selectTower(t);
  });
  canvas.addEventListener('contextmenu', ev => { ev.preventDefault(); clearSelection(); });

  // Nút điều khiển
  $('next').onclick = startWave;
  $('pause').onclick = togglePause;
  $('speed').onclick = cycleSpeed;
  $('restart').onclick = restart;
  const nextStageBtn = $('next-stage');
  if (nextStageBtn) {
    nextStageBtn.onclick = () => {
      const nextSt = getNextStage(S.stageId);
      if (nextSt) selectStage(nextSt.id);
    };
  }
}
