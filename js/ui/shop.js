// Build Panel (Xây tháp): danh sách tháp để mua (chỉ dùng chuột).

import { S } from '../core/state.js';
import { TOWERS } from '../data/towers.js';
import { selectType, clearSelection } from '../logic/towers.js';
import { ICONS } from '../render/icons.js';
import { $ } from './dom.js';

function effectPill(l) {
  if (l.burnDps) return `<span class="qpill hi">🔥 Đốt ${l.burnDps}/s</span>`;
  if (l.slow) return `<span class="qpill hi">❄️ Chậm ${Math.round((1 - l.slow) * 100)}%</span>`;
  if (l.splash) return `<span class="qpill hi">💥 Nổ lan ${l.splash}</span>`;
  if (l.range >= 250) return `<span class="qpill hi">🎯 Tầm xa</span>`;
  if (l.rate <= 0.5) return `<span class="qpill hi">⚡ Bắn nhanh</span>`;
  return '';
}

let cards = [];
let shopKey = '';
let hintEl = null;

export function renderShop() {
  const el = $('shop');
  el.innerHTML = '';
  cards = [];
  shopKey = '';

  hintEl = document.createElement('div');
  hintEl.className = 'shop-hint';
  el.appendChild(hintEl);

  for (const [id, d] of Object.entries(TOWERS)) {
    const l = d.levels[0], card = document.createElement('div');
    card.className = 'card'; card.dataset.t = id;
    const cnv = document.createElement('canvas');
    cnv.width = cnv.height = 116; cnv.getContext('2d').drawImage(ICONS[id], 0, 0);
    const info = document.createElement('div');
    const quickStats = l.rate
      ? `<span class="qpill">⚔️ ${l.dmg}</span>
        <span class="qpill">🎯 ${l.range}</span>
        <span class="qpill">⚡ ${(1 / l.rate).toFixed(1)}/s</span>`
      : `<span class="qpill">🎯 ${l.range}</span>
        <span class="qpill">⭕ 360°</span>`;
    info.innerHTML = `<div class="top"><span class="nm">${d.name}</span><span class="cost">💰${d.cost}</span></div>
      <div class="ds">${d.desc}</div>
      <div class="quick-stats">
        ${quickStats}
        ${effectPill(l)}
      </div>`;
    card.append(cnv, info);
    card.onclick = () => selectType(id);
    el.appendChild(card);
    cards.push(card);
  }
}

// Cập nhật trạng thái chọn / đủ vàng và hướng dẫn đặt tháp.
export function refreshShop() {
  const key = S.gold + '|' + S.selType;
  if (key === shopKey) return;
  shopKey = key;

  if (hintEl) {
    if (S.selType) {
      const d = TOWERS[S.selType];
      hintEl.innerHTML = `Đang chọn <b>${d.name}</b> — bấm ô cỏ để xây, hoặc chuột phải để hủy. <a href="#" id="cancel-place" style="color:var(--gold);margin-left:4px">Hủy</a>`;
      const cancel = $('cancel-place');
      if (cancel) cancel.onclick = ev => { ev.preventDefault(); clearSelection(); };
    } else {
      hintEl.innerHTML = `Chọn một tháp bên dưới rồi bấm vào ô cỏ để xây. Bấm tháp đã xây để <b>nâng cấp / bán</b>.`;
    }
  }

  for (const c of cards) {
    const d = TOWERS[c.dataset.t];
    c.classList.toggle('sel', S.selType === c.dataset.t);
    c.classList.toggle('poor', S.gold < d.cost);
  }
}
