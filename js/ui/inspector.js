// Khung quản lý tháp đã xây (hiện trong Build Panel khi bấm chọn một tháp trên bản đồ).

import { S } from '../core/state.js';
import { TOWERS, TARGET_MODES } from '../data/towers.js';
import { upCost, sellValue, upgradeTower, sellTower, setTargetMode, clearSelection } from '../logic/towers.js';
import { ICONS } from '../render/icons.js';
import { STAT_DEFS, statRows } from './towerStats.js';
import { $ } from './dom.js';

export function renderInspector() {
  const shopEl = $('shop');
  const el = $('inspector');
  const t = S.selTower;

  if (!t) {
    shopEl.hidden = false;
    el.hidden = true;
    el.innerHTML = '';
    S.previewUpgrade = false;
    return;
  }

  shopEl.hidden = true;
  el.hidden = false;

  const d = TOWERS[t.type], up = d.upgrades[t.level - 1], c = upCost(t);
  let h = `<button class="back-btn" id="back-shop">← Quay lại chọn tháp để mua</button>`;
  h += `<div class="insp-head">
    <img src="${ICONS[t.type].toDataURL()}" alt="${d.name}">
    <div>
      <div class="nm-row"><span class="nm">${d.name}</span><span class="lvbadge">Cấp ${t.level}/4</span></div>
      <div class="lvl">${[1, 2, 3, 4].map(i => `<i class="${i <= t.level ? 'on' : ''}"></i>`).join('')}</div>
    </div>
  </div>`;
  h += `<div class="lbl2">Chỉ số hiện tại</div><div class="stats">${statRows(t.type, t.level - 1, null)}</div>`;
  if (d.beam !== 'aura') {
    h += `<div class="lbl2">Ưu tiên mục tiêu</div><div class="modes">${TARGET_MODES.map(([k, n]) =>
      `<button data-m="${k}" class="${t.mode === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  }

  if (up) {
    const cl = d.levels[t.level - 1], nl = d.levels[t.level], items = [];
    for (const sd of STAT_DEFS) {
      const a = sd.get(cl), b = sd.get(nl);
      if (Math.abs(a - b) > 1e-9) items.push(`<li><span>${sd.label}</span><span>${sd.fmt(a)} → <b>${sd.fmt(b)}</b></span></li>`);
    }
    const lack = Math.max(0, c - S.gold);
    const btnLabel = lack > 0 ? `Nâng cấp · 💰${c} (thiếu ${lack})` : `⬆ Nâng cấp · 💰${c}`;
    h += `<div class="upbox" id="upbox"><div class="t">⬆ Cấp ${t.level + 1}: ${up.name}</div><div class="d">${up.desc}</div><ul>${items.join('')}</ul>
      <button class="primary" id="up" ${lack > 0 ? 'disabled' : ''}>${btnLabel}</button></div>`;
  } else {
    h += `<div class="upbox"><div class="t">⭐ Đã đạt cấp tối đa</div><div class="d">Tháp này đã được nâng cấp hoàn chỉnh.</div></div>`;
  }
  h += `<button class="danger" id="sell" style="width:100%">Bán tháp · +💰${sellValue(t)}</button>`;
  el.innerHTML = h;

  $('back-shop').onclick = clearSelection;

  // Rê chuột vào khung nâng cấp -> bản đồ hiện vòng tầm bắn mới
  const ub = $('upbox');
  if (ub && up) {
    ub.onmouseenter = () => { S.previewUpgrade = true; };
    ub.onmouseleave = () => { S.previewUpgrade = false; };
    S.previewUpgrade = ub.matches(':hover');
    $('up').onclick = upgradeTower;
  } else S.previewUpgrade = false;
  $('sell').onclick = sellTower;
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setTargetMode(t, b.dataset.m));
}

// Chuỗi "chữ ký" của trạng thái đang hiển thị; đổi thì mới vẽ lại HTML.
export function inspectorSignature() {
  const t = S.selTower, c = t ? upCost(t) : null;
  const lack = c != null ? Math.max(0, c - S.gold) : -1;
  return [t ? t.id : 0, t ? t.level : 0, t ? t.mode : '', lack].join('|');
}
