// Tab 2 (Thông tin): Bách khoa toàn thư về tất cả các Tháp (đủ 4 cấp) và Quái vật.

import { TOWERS } from '../data/towers.js';
import { ENEMIES } from '../data/enemies.js';
import { ICONS } from '../render/icons.js';
import { $ } from './dom.js';

const ENEMY_WAVE_NOTE = {
  normal: 'Từ đợt 1',
  fast: 'Từ đợt 3',
  tank: 'Từ đợt 5',
  boss: 'Mỗi 5 đợt',
};

function levelEffect(l) {
  if (l.slow) return `Chậm ${Math.round((1 - l.slow) * 100)}% (${l.slowT}s)`;
  if (l.splash) return `Nổ ${l.splash}`;
  return '—';
}

export function renderInfoTab() {
  const el = $('info-panel');
  if (!el) return;

  // 1. Bảng thông tin đầy đủ 4 cấp cho từng loại Tháp
  let towerHtml = `<div class="info-sec"><h4>🏰 Tháp phòng thủ (4 cấp)</h4>`;
  for (const [id, d] of Object.entries(TOWERS)) {
    const rows = d.levels.map((l, idx) => {
      const cost = idx === 0 ? d.cost : d.upgrades[idx - 1].cost;
      const costTxt = idx === 0 ? `💰${cost}` : `+${cost}`;
      return `<tr>
        <td>Lv${idx + 1}</td>
        <td>${costTxt}</td>
        <td>${l.dmg}</td>
        <td>${l.range}</td>
        <td>${(1 / l.rate).toFixed(1)}/s</td>
        <td class="fx">${levelEffect(l)}</td>
      </tr>`;
    }).join('');

    towerHtml += `<div class="ref-card">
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
  towerHtml += `</div>`;

  // 2. Danh sách Quái vật
  let enemyHtml = `<div class="info-sec"><h4>👾 Quái vật</h4>`;
  for (const [id, e] of Object.entries(ENEMIES)) {
    enemyHtml += `<div class="enemy-row">
      <div class="enemy-dot" style="background:radial-gradient(circle at 35% 30%, ${e.hi}, ${e.mid} 55%, ${e.lo})"></div>
      <div>
        <div class="top">
          <span class="nm">${id === 'boss' ? '👑 ' : ''}${e.name}</span>
          <span class="wv">${ENEMY_WAVE_NOTE[id] || ''}</span>
        </div>
        <div class="meta">
          <span>❤️ Máu gốc <b>${e.hp}</b></span>
          <span>🏃 Tốc <b>${e.speed}</b></span>
          <span>💰 <b>+${e.reward}</b></span>
          <span>🛡️ Trừ <b>-${e.cost}</b> mạng</span>
        </div>
      </div>
    </div>`;
  }
  enemyHtml += `</div>`;

  el.innerHTML = towerHtml + enemyHtml;
}
