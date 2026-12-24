// Popup Cẩm nang ở màn hình Home: 2 tab riêng biệt cho Tháp (đủ 4 cấp) và Quái vật.

import { TOWERS } from '../data/towers.js';
import { ENEMIES } from '../data/enemies.js';
import { ICONS } from '../render/icons.js';
import { $ } from './dom.js';

function levelEffect(l) {
  if (l.burnDps) return `${l.bolts || 1} tia · Cháy ${l.burnDps}/s (${l.burnT}s)`;
  if (l.slow) return `Chậm ${Math.round((1 - l.slow) * 100)}% (${l.slowT}s)`;
  if (l.splash) return `Nổ ${l.splash}`;
  return 'Không';
}

function renderTowers() {
  let html = '';
  for (const [id, d] of Object.entries(TOWERS)) {
    const rows = d.levels.map((l, idx) => {
      const cost = idx === 0 ? d.cost : d.upgrades[idx - 1].cost;
      const costTxt = idx === 0 ? `💰${cost}` : `+${cost}`;
      return `<tr>
        <td>Lv${idx + 1}</td>
        <td>${costTxt}</td>
        <td>${l.dmg ?? '0'}</td>
        <td>${l.range}</td>
        <td>${l.rate ? (1 / l.rate).toFixed(1) + '/s' : 'Liên tục'}</td>
        <td class="fx">${levelEffect(l)}</td>
      </tr>`;
    }).join('');

    html += `<div class="ref-card">
      <div class="ref-head">
        <img src="${ICONS[id].toDataURL()}" alt="${d.name}">
        <div>
          <div class="nm">${d.name}</div>
          <div class="sub">${d.desc}</div>
        </div>
      </div>
      <table class="lv-table">
        <thead><tr><th>Cấp</th><th>Giá</th><th>ST</th><th>Tầm</th><th>Tốc</th><th>Hiệu ứng</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
  }
  return html;
}

function renderEnemies() {
  let html = '';
  for (const [id, e] of Object.entries(ENEMIES)) {
    html += `<div class="enemy-row">
      <div class="enemy-dot" style="background:radial-gradient(circle at 35% 30%, ${e.hi}, ${e.mid} 55%, ${e.lo})"></div>
      <div>
        <div class="top">
          <span class="nm">${id === 'boss' ? '👑 ' : ''}${e.name}</span>
        </div>
        <div class="meta">
          <span>❤️ Máu gốc <b>${e.hp}</b></span>
          <span>🏃 Tốc <b>${e.speed}</b></span>
          <span>💰 <b>+${e.reward}</b></span>
          <span>🛡️ Trừ <b>-${e.cost}</b> mạng</span>
          ${e.heal ? `<span>💚 Hồi <b>+${e.heal.amount}</b> / ${e.heal.interval}s · Bán kính <b>${e.heal.range}px</b></span>` : ''}
        </div>
      </div>
    </div>`;
  }
  return html;
}

export function switchGuideTab(name) {
  const isTowers = name === 'towers';
  const tBtn = $('guide-tab-towers');
  const eBtn = $('guide-tab-enemies');
  const tPane = $('guide-towers');
  const ePane = $('guide-enemies');

  if (tBtn) { tBtn.classList.toggle('on', isTowers); tBtn.setAttribute('aria-selected', String(isTowers)); }
  if (eBtn) { eBtn.classList.toggle('on', !isTowers); eBtn.setAttribute('aria-selected', String(!isTowers)); }
  if (tPane) tPane.classList.toggle('on', isTowers);
  if (ePane) ePane.classList.toggle('on', !isTowers);
}

export function renderInfoTab() {
  const tPane = $('guide-towers');
  const ePane = $('guide-enemies');
  if (tPane) tPane.innerHTML = renderTowers();
  if (ePane) ePane.innerHTML = renderEnemies();

  const tBtn = $('guide-tab-towers');
  const eBtn = $('guide-tab-enemies');
  if (tBtn) tBtn.onclick = () => switchGuideTab('towers');
  if (eBtn) eBtn.onclick = () => switchGuideTab('enemies');
}
