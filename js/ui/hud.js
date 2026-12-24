// HUD nổi trên bản đồ (màn, vàng, mạng, đợt, quái còn lại, tốc độ/tạm dừng), xem trước đợt bên phải và màn hình thắng/thua.

import { S } from '../core/state.js';
import { on } from '../core/events.js';
import { ENEMIES } from '../data/enemies.js';
import { getNextStage } from '../data/stages.js';
import { composition } from '../data/waves.js';
import { $, setText } from './dom.js';

// ---------- Thông báo ----------
let toastTimer;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
}
on('toast', toast);

// ---------- Màn hình thắng/thua ----------
on('gameover', win => {
  const st = S.stage;
  $('ot').textContent = win ? '🏆 Chiến thắng!' : '💀 Thất bại';
  $('os').textContent = (win
    ? `Hoàn thành Màn ${st.num}: ${st.name} (${st.diffLabel}) · Vượt qua cả ${S.maxWave} đợt`
    : `Màn ${st.num}: ${st.name} (${st.diffLabel}) · Dừng ở đợt ${S.wave}/${S.maxWave}`) + ` · Hạ ${S.kills} quái`;
  const nextBtn = $('next-stage');
  const restartBtn = $('restart');
  const nextSt = win ? getNextStage(st.id) : null;
  if (nextBtn) {
    nextBtn.hidden = !nextSt;
    if (nextSt) nextBtn.textContent = `▶ Sang Màn ${nextSt.num}: ${nextSt.name}`;
  }
  if (restartBtn) restartBtn.classList.toggle('primary', !nextSt);
  $('overlay').style.display = 'flex';
});
on('reset', () => {
  $('overlay').style.display = 'none';
  const nextBtn = $('next-stage');
  const restartBtn = $('restart');
  if (nextBtn) nextBtn.hidden = true;
  if (restartBtn) restartBtn.classList.add('primary');
});

// ---------- Xem trước đợt kế tiếp (hiển thị bên cột phải) ----------
let previewKey;
function renderPreview() {
  const n = S.wave + 1;
  if (n > S.maxWave) {
    $('preview').innerHTML = `<span class="plbl">Đợt cuối:</span><span class="e">Hoàn thành mục tiêu!</span>`;
    return;
  }
  const items = Object.entries(composition(n, S.stage)).filter(([, v]) => v).map(([k, v]) => {
    const isBoss = k === 'boss';
    return `<span class="e${isBoss ? ' boss' : ''}"><i style="background:${ENEMIES[k].mid}"></i>${isBoss ? '👑 ' : ''}${ENEMIES[k].name} ×${v}</span>`;
  }).join('');
  $('preview').innerHTML = `<span class="plbl">Đợt ${n}:</span>${items}`;
}

export function resetHud() { previewKey = null; }

export function updateHud() {
  const foesLeft = S.queue.length + S.enemies.length;
  setText('stage-label', `Màn ${S.stage.num} · ${S.stage.diffLabel}`);
  setText('gold', S.gold);
  setText('lives', S.lives);
  setText('wave', S.wave);
  setText('maxwave', S.maxWave);
  setText('foes', foesLeft);

  $('stagechip').classList.toggle('easy', S.stage.difficulty === 'easy');
  $('stagechip').classList.toggle('hard', S.stage.difficulty === 'hard');
  $('stagechip').classList.toggle('extreme', S.stage.difficulty === 'extreme');
  $('lifechip').classList.toggle('low', S.lives <= 5);
  $('foeschip').classList.toggle('active', foesLeft > 0);

  const nb = $('next'), disabled = S.waveActive || S.over || S.wave >= S.maxWave;
  if (nb.disabled !== disabled) nb.disabled = disabled;
  setText('next', S.waveActive
    ? `Đang giao tranh · Còn ${foesLeft} quái`
    : S.wave === 0 ? '▶ Bắt đầu đợt 1' : `▶ Gọi đợt ${S.wave + 1}`);

  const pb = $('pause');
  pb.classList.toggle('active', S.paused);
  setText('pause', S.paused ? '▶ Tiếp tục' : '⏸ Tạm dừng');

  const sb = $('speed');
  sb.classList.toggle('active', S.speed > 1);
  setText('speed', '⏩ x' + S.speed);

  const key = S.stageId + '|' + S.wave + '|' + S.waveActive;
  if (key !== previewKey) { previewKey = key; renderPreview(); }
}
