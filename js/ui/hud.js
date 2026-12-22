// HUD nổi trên bản đồ (vàng, mạng, đợt, quái còn lại, tốc độ/tạm dừng), xem trước đợt bên phải và màn hình thắng/thua.

import { MAX_WAVE } from '../config.js';
import { S } from '../core/state.js';
import { on } from '../core/events.js';
import { ENEMIES } from '../data/enemies.js';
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
  $('ot').textContent = win ? '🏆 Chiến thắng!' : '💀 Thất bại';
  $('os').textContent = (win ? `Bạn đã bảo vệ thành công cả ${MAX_WAVE} đợt` : `Bạn dừng ở đợt ${S.wave}/${MAX_WAVE}`) + ` · Hạ ${S.kills} quái`;
  $('overlay').style.display = 'flex';
});
on('reset', () => { $('overlay').style.display = 'none'; });

// ---------- Xem trước đợt kế tiếp (hiển thị bên cột phải) ----------
let previewKey;
function renderPreview() {
  const n = S.wave + 1;
  if (n > MAX_WAVE) {
    $('preview').innerHTML = `<span class="plbl">Đợt cuối:</span><span class="e">Hoàn thành mục tiêu!</span>`;
    return;
  }
  const items = Object.entries(composition(n)).filter(([, v]) => v).map(([k, v]) => {
    const isBoss = k === 'boss';
    return `<span class="e${isBoss ? ' boss' : ''}"><i style="background:${ENEMIES[k].mid}"></i>${isBoss ? '👑 ' : ''}${ENEMIES[k].name} ×${v}</span>`;
  }).join('');
  $('preview').innerHTML = `<span class="plbl">Đợt ${n}:</span>${items}`;
}

export function resetHud() { previewKey = null; }

export function updateHud() {
  const foesLeft = S.queue.length + S.enemies.length;
  setText('gold', S.gold);
  setText('lives', S.lives);
  setText('wave', S.wave);
  setText('maxwave', MAX_WAVE);
  setText('foes', foesLeft);

  $('lifechip').classList.toggle('low', S.lives <= 5);
  $('foeschip').classList.toggle('active', foesLeft > 0);

  const nb = $('next'), disabled = S.waveActive || S.over || S.wave >= MAX_WAVE;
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

  const key = S.wave + '|' + S.waveActive;
  if (key !== previewKey) { previewKey = key; renderPreview(); }
}
