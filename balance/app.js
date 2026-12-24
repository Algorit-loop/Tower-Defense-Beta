// Ứng dụng Balance Studio (/balance): giao diện theo tab gọn gàng, trực quan và dễ hiểu.

import {
  STAGES, SEASONS, ACTIVE_SEASON,
  getSeasonData, analyzeTowers, analyzeStage, calcMatchup, runBalanceAudit,
} from './analyzer.js';
import { drawLineChart, drawBarChart } from './charts.js';

const TOWER_COLORS = {
  arrow: '#38bdf8',
  cannon: '#f97316',
  frost: '#67e8f9',
  sniper: '#c084fc',
  flamethrower: '#ef4444',
};

const $ = id => document.getElementById(id);

const state = {
  tab: 'overview',
  seasonId: ACTIVE_SEASON,
  stageId: STAGES[0].id,
  compareS1: false,
  towerFilter: 'all',
  waveFilter: 'all',
  wiTowerId: 'flamethrower',
  wiDraft: null,
};

let cachedRenderData = null;

function switchTab(tabId) {
  state.tab = tabId;
  document.querySelectorAll('.tab-btn').forEach(btn => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === `panel-${tabId}`);
  });
  // Vẽ lại biểu đồ ngay khi tab hiển thị để canvas lấy đúng kích thước thật.
  if (cachedRenderData) renderVisibleCharts();
}

function initSelectors() {
  const seasonSel = $('seasonSelect');
  seasonSel.innerHTML = Object.values(SEASONS).map(s => {
    const tag = s.id === ACTIVE_SEASON ? ' (Đang chạy)' : '';
    return `<option value="${s.id}" ${s.id === state.seasonId ? 'selected' : ''}>${s.name}${tag}</option>`;
  }).join('');

  const stageSel = $('stageSelect');
  stageSel.innerHTML = STAGES.map(st =>
    `<option value="${st.id}" ${st.id === state.stageId ? 'selected' : ''}>Màn ${st.num}: ${st.name} (${st.diffLabel})</option>`
  ).join('');

  seasonSel.onchange = () => {
    state.seasonId = seasonSel.value;
    state.wiDraft = null;
    renderAll();
  };
  stageSel.onchange = () => {
    state.stageId = stageSel.value;
    renderAll();
  };
  $('compareS1').onchange = () => {
    state.compareS1 = $('compareS1').checked;
    renderAll();
  };
  $('btnAudit').onclick = () => {
    switchTab('overview');
    renderAudit(true);
  };

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });

  document.querySelectorAll('[data-tfilter]').forEach(btn => {
    btn.onclick = () => {
      state.towerFilter = btn.dataset.tfilter;
      document.querySelectorAll('[data-tfilter]').forEach(b => b.classList.toggle('active', b === btn));
      if (cachedRenderData) renderTowerTable(cachedRenderData.tAnalysis, cachedRenderData.s1Analysis);
    };
  });

  document.querySelectorAll('[data-wfilter]').forEach(btn => {
    btn.onclick = () => {
      state.waveFilter = btn.dataset.wfilter;
      document.querySelectorAll('[data-wfilter]').forEach(b => b.classList.toggle('active', b === btn));
      if (cachedRenderData) renderWaveTable(cachedRenderData.stageData);
    };
  });
}

function setLegend(el, items) {
  el.innerHTML = items.map(it =>
    `<span class="legend-item"><span class="legend-dot" style="background:${it.color}"></span>${it.name}</span>`
  ).join('');
}

function renderKPIs(season, stageData, audit) {
  const { stage, pathLen, enemies, summary } = stageData;
  const normal = enemies.find(e => e.id === 'normal');
  const boss = enemies.find(e => e.id === 'boss');

  $('activeSeasonPill').textContent = `${season.name} · Màn ${stage.num}`;

  $('kpiGrid').innerHTML = `
    <div class="kpi">
      <div class="kpi-label">Chiều dài đường cong</div>
      <div class="kpi-value">${Math.round(pathLen)} px</div>
      <div class="kpi-sub">Quái thường đi ${normal.travelTime.toFixed(1)}s · Boss đi ${boss.travelTime.toFixed(1)}s</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Tổng kinh tế (${stage.maxWave} đợt)</div>
      <div class="kpi-value">${summary.totalGold.toLocaleString()} vàng</div>
      <div class="kpi-sub">Vàng khởi đầu ${stage.startGold} · Máu thành ${stage.baseHp}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Áp lực cao nhất</div>
      <div class="kpi-value">${Math.round(summary.maxHps)} HP/s</div>
      <div class="kpi-sub">Tỉ lệ sức mạnh từ ${summary.minPowerRatio.toFixed(2)}× tới ${summary.maxPowerRatio.toFixed(2)}×</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Tình trạng cân bằng</div>
      <div class="kpi-value">${audit.score} / 100</div>
      <div class="kpi-sub">${audit.counts.pass} đạt · ${audit.counts.warn} cảnh báo · ${audit.counts.fail} cần sửa</div>
    </div>
  `;
}

function renderAudit(flash = false) {
  const { towers, enemies } = getSeasonData(state.seasonId);
  const stage = STAGES.find(s => s.id === state.stageId) || STAGES[0];
  const audit = runBalanceAudit(state.seasonId, stage, towers, enemies);

  const badge = $('auditScore');
  const fill = $('auditScoreFill');
  const cls = audit.score >= 80 ? 'score-good' : audit.score >= 60 ? 'score-mid' : 'score-bad';
  badge.textContent = `${audit.score} / 100`;
  badge.className = 'score-badge ' + cls;

  fill.style.width = `${audit.score}%`;
  fill.style.background = audit.score >= 80 ? '#22c55e' : audit.score >= 60 ? '#f59e0b' : '#ef4444';

  const now = new Date().toLocaleTimeString('vi-VN');
  $('auditMeta').innerHTML = `
    <span class="badge badge-pass">✔ ${audit.counts.pass} Đạt</span>
    <span class="badge badge-warn">▲ ${audit.counts.warn} Cảnh báo</span>
    <span class="badge badge-fail">✖ ${audit.counts.fail} Lỗi</span>
    <span>Cập nhật ${now}</span>
  `;

  $('auditList').innerHTML = audit.findings.map(f => {
    const label = f.status === 'pass' ? 'Đạt' : f.status === 'warn' ? 'Cảnh báo' : 'Cần sửa';
    return `
      <div class="audit-item ${f.status}">
        <div class="audit-item-top">
          <div>
            <div class="audit-cat">${f.category}</div>
            <div class="audit-item-title">${f.title}</div>
          </div>
          <span class="badge badge-${f.status}">${label}: ${f.metric}</span>
        </div>
        <div class="audit-item-detail">${f.detail}</div>
      </div>
    `;
  }).join('');

  if (flash) {
    const card = $('sec-audit');
    card.style.boxShadow = '0 0 0 2px #f59e0b';
    setTimeout(() => { card.style.boxShadow = ''; }, 650);
  }
  return audit;
}

function renderTowerCharts(tAnalysis, s1Analysis) {
  const ids = Object.keys(tAnalysis.byId);
  const labels = ['Lv 1', 'Lv 2', 'Lv 3', 'Lv 4'];

  const dpgSeries = [];
  for (const id of ids) {
    const t = tAnalysis.byId[id];
    dpgSeries.push({
      name: t.name,
      color: TOWER_COLORS[id] || '#94a3b8',
      data: t.levels.map(l => l.dpsPerGold),
      dots: true,
      format: v => v.toFixed(3) + ' DPS/vàng',
    });
    if (state.compareS1 && state.seasonId !== 's1' && s1Analysis.byId[id]) {
      dpgSeries.push({
        name: t.name + ' (S1)',
        color: TOWER_COLORS[id] || '#94a3b8',
        data: s1Analysis.byId[id].levels.map(l => l.dpsPerGold),
        dashed: true,
        width: 1.4,
        format: v => v.toFixed(3) + ' DPS/vàng',
      });
    }
  }
  setLegend($('legendDpg'), ids.map(id => ({ name: tAnalysis.byId[id].name, color: TOWER_COLORS[id] })));
  drawLineChart($('chartTowerDpg'), $('ttTowerDpg'), {
    labels,
    series: dpgSeries,
    yLabel: 'DPS / Vàng',
    yDecimals: 2,
  });

  const dpsSeries = [0, 1, 2, 3].map(lvIdx => ({
    name: `Lv ${lvIdx + 1}`,
    color: ['#38bdf8', '#22c55e', '#f59e0b', '#ef4444'][lvIdx],
    data: ids.map(id => tAnalysis.byId[id].levels[lvIdx].totalDps),
    format: v => v.toFixed(1) + ' DPS',
  }));
  setLegend($('legendDps'), dpsSeries.map(s => ({ name: s.name, color: s.color })));
  drawBarChart($('chartTowerDps'), $('ttTowerDps'), {
    labels: ids.map(id => tAnalysis.byId[id].name),
    series: dpsSeries,
    yLabel: 'Tổng DPS tối đa',
    yDecimals: 0,
  });
}

function renderTowerTable(tAnalysis, s1Analysis) {
  const allBtn = document.querySelector('[data-tfilter="all"]');
  if (allBtn) allBtn.textContent = `Tất cả (${tAnalysis.rows.length})`;
  let rows = tAnalysis.rows;
  if (state.towerFilter === 'lv1') rows = rows.filter(r => r.level === 1);
  else if (state.towerFilter === 'lv4') rows = rows.filter(r => r.level === 4);
  else if (state.towerFilter === 'inverted') rows = rows.filter(r => r.inverted);

  const tbody = $('towerTable').querySelector('tbody');
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="13" class="empty-row">Không có dòng nào phù hợp bộ lọc hiện tại.</td></tr>';
    return;
  }

  tbody.innerHTML = rows.map(r => {
    const s1Row = s1Analysis.byId[r.id]?.levels[r.level - 1];
    let diffHtml = '';
    if (state.seasonId !== 's1' && s1Row && Math.abs(r.dpsPerGold - s1Row.dpsPerGold) > 0.001) {
      const pct = ((r.dpsPerGold - s1Row.dpsPerGold) / s1Row.dpsPerGold) * 100;
      const cls = pct >= 0 ? 'diff-up' : 'diff-dn';
      diffHtml = `<span class="${cls}">(${pct >= 0 ? '+' : ''}${pct.toFixed(0)}%)</span>`;
    }
    const curveBadge = r.level === 1
      ? '<span class="badge badge-info">Gốc</span>'
      : r.inverted
        ? '<span class="badge badge-fail">▲ Ngược chuẩn</span>'
        : '<span class="badge badge-pass">▼ Giảm đều</span>';

    return `
      <tr>
        <td><span class="tower-dot" style="background:${TOWER_COLORS[r.id]}"></span><b>${r.name}</b></td>
        <td>Lv ${r.level}</td>
        <td class="num">${r.upCost}g</td>
        <td class="num">${r.spent}g</td>
        <td class="num">${r.dmg}</td>
        <td class="num">${r.rate.toFixed(2)}s</td>
        <td class="num">${r.bolts}</td>
        <td class="num">${r.range}</td>
        <td class="num">${r.singleTotalDps.toFixed(1)}</td>
        <td class="num"><b>${r.totalDps.toFixed(1)}</b></td>
        <td class="num"><b>${r.dpsPerGold.toFixed(3)}</b>${diffHtml}</td>
        <td class="num">${r.costPerDps.toFixed(2)}</td>
        <td>${curveBadge}</td>
      </tr>
    `;
  }).join('');
}

function renderWaveCharts(stageData) {
  const { waves } = stageData;
  const labels = waves.map(w => 'W' + w.wave);

  const waveDpsSeries = [
    { name: 'DPS đội hình ước tính', color: '#22c55e', data: waves.map(w => w.estPlayerDps), width: 2.6, format: v => Math.round(v) + ' DPS' },
    { name: 'Áp lực đợt (HPS)', color: '#ef4444', data: waves.map(w => w.hps), width: 2.2, format: v => Math.round(v) + ' HP/s' },
    { name: 'DPS tối thiểu cần có', color: '#f59e0b', data: waves.map(w => w.requiredDps), dashed: true, width: 2, format: v => Math.round(v) + ' DPS' },
  ];
  setLegend($('legendWaveDps'), waveDpsSeries);
  drawLineChart($('chartWaveDps'), $('ttWaveDps'), {
    labels,
    series: waveDpsSeries,
    yLabel: 'DPS / HPS',
    yDecimals: 0,
  });

  const bossSeries = [
    {
      name: 'Boss % đường sống sót',
      color: '#c084fc',
      data: waves.map(w => w.bossPathPct),
      dots: true,
      width: 2.4,
      format: v => v.toFixed(0) + '% đường',
    },
    {
      name: 'Tỉ lệ sức mạnh (×100%)',
      color: '#38bdf8',
      data: waves.map(w => Math.min(400, w.powerRatio * 100)),
      width: 2,
      format: v => (v / 100).toFixed(2) + '×',
    },
  ];
  setLegend($('legendBossPath'), bossSeries);
  drawLineChart($('chartBossPath'), $('ttBossPath'), {
    labels,
    series: bossSeries,
    yLabel: '%',
    yDecimals: 0,
    referenceLine: { value: 50, color: '#f59e0b', label: 'Ngưỡng 50% đường Boss' },
  });

  const econSeries = [
    { name: 'Vàng tích luỹ đầu đợt', color: '#fbbf24', data: waves.map(w => w.goldStart), width: 2.4, format: v => Math.round(v).toLocaleString() + ' g' },
    { name: 'Tổng máu của đợt', color: '#f43f5e', data: waves.map(w => w.totalHp), width: 2.2, format: v => Math.round(v).toLocaleString() + ' HP' },
  ];
  setLegend($('legendEconomy'), econSeries);
  drawLineChart($('chartEconomy'), $('ttEconomy'), {
    labels,
    series: econSeries,
    yLabel: 'Vàng / Tổng HP',
    yDecimals: 0,
  });
}

function renderWaveTable(stageData) {
  let waves = stageData.waves;
  if (state.waveFilter === 'boss') waves = waves.filter(w => w.isBossWave);
  else if (state.waveFilter === 'alert') {
    waves = waves.filter(w => (w.wave > 1 && w.hpsJump >= 2.2) || w.powerRatio < 0.8 || w.powerRatio >= 2.6);
  }

  const tbody = $('waveTable').querySelector('tbody');
  if (!waves.length) {
    tbody.innerHTML = '<tr><td colspan="13" class="empty-row">Không có đợt nào nằm trong bộ lọc này.</td></tr>';
    return;
  }

  tbody.innerHTML = waves.map(w => {
    const jumpBadge = w.wave > 1 && w.hpsJump >= 2.2
      ? `<span class="badge badge-fail">×${w.hpsJump.toFixed(1)}</span>`
      : `×${w.hpsJump.toFixed(2)}`;
    const prBadge = w.powerRatio < 0.8
      ? `<span class="badge badge-fail">${w.powerRatio.toFixed(2)}×</span>`
      : w.powerRatio >= 2.6
        ? `<span class="badge badge-warn">${w.powerRatio.toFixed(2)}×</span>`
        : `<span class="badge badge-pass">${w.powerRatio.toFixed(2)}×</span>`;
    const bossCell = w.bossPathPct === null
      ? '<span class="muted">Không</span>'
      : w.bossPathPct < 50
        ? `<span class="badge badge-warn">${w.bossPathPct.toFixed(0)}%</span>`
        : `<span class="badge badge-info">${w.bossPathPct.toFixed(0)}%</span>`;

    return `
      <tr class="${w.isBossWave ? 'boss-row' : ''}">
        <td><b>W${w.wave}</b>${w.isBossWave ? ' 👑' : ''}</td>
        <td class="num">${w.count}</td>
        <td>${w.comp.normal} / ${w.comp.fast} / ${w.comp.tank} / ${w.comp.healer} / <b>${w.comp.boss}</b></td>
        <td class="num">${Math.round(w.totalHp).toLocaleString()}</td>
        <td class="num">${w.spawnDur.toFixed(1)}s</td>
        <td class="num">${w.hps.toFixed(1)}</td>
        <td class="num">${jumpBadge}</td>
        <td class="num">${w.requiredDps.toFixed(1)}</td>
        <td class="num">${w.goldStart.toLocaleString()}g</td>
        <td class="num">+${w.waveGold}g</td>
        <td class="num">${w.estPlayerDps.toFixed(0)}</td>
        <td class="num">${prBadge}</td>
        <td class="num">${bossCell}</td>
      </tr>
    `;
  }).join('');
}

function renderEnemies(stageData) {
  $('enemyCards').innerHTML = stageData.enemies.map(e => `
    <div class="enemy-card">
      <div class="enemy-card-head">
        <div class="enemy-orb" style="background:${e.color}"></div>
        <div>
          <div class="enemy-card-name">${e.id === 'boss' ? '👑 ' : ''}${e.name}</div>
          <div class="enemy-card-id">Mã: <code>${e.id}</code></div>
        </div>
      </div>
      <div class="enemy-mini-stats">
        <div class="enemy-mini-stat"><span>Máu màn</span><b>${Math.round(e.hp)} HP</b></div>
        <div class="enemy-mini-stat"><span>Đi hết đường</span><b>${e.travelTime.toFixed(1)}s</b></div>
        <div class="enemy-mini-stat"><span>Thưởng vàng</span><b>+${e.reward}g</b></div>
        <div class="enemy-mini-stat"><span>Trừ mạng</span><b>${e.cost} mạng</b></div>
      </div>
    </div>
  `).join('');

  const tbody = $('enemyTable').querySelector('tbody');
  tbody.innerHTML = stageData.enemies.map(e => {
    const note = e.healPerSec > 0
      ? `Hồi ${e.healPerSec.toFixed(1)} HP/s (giảm 25% khi bị cháy)`
      : e.id === 'fast' ? 'Tốc độ cao, dễ né đạn pháo bay chậm'
      : e.id === 'tank' ? 'Máu dày, chịu sát thương tốt cho đội hình'
      : e.id === 'boss' ? 'Xuất hiện định kỳ mỗi 5 đợt'
      : 'Quái cơ bản làm nền cho đội hình';
    return `
      <tr>
        <td><span class="tower-dot" style="background:${e.color}"></span><b>${e.name}</b></td>
        <td class="num">${e.baseHp}</td>
        <td class="num"><b>${Math.round(e.hp)}</b></td>
        <td class="num">${e.speed.toFixed(1)}</td>
        <td class="num">${e.travelTime.toFixed(1)}s</td>
        <td class="num">+${e.reward}g</td>
        <td class="num">${e.hpPerGold.toFixed(1)}</td>
        <td class="num">${e.cost}</td>
        <td>${note}</td>
      </tr>
    `;
  }).join('');
}

function initMatchup(tAnalysis, stageData) {
  const tSel = $('muTower');
  const eSel = $('muEnemy');
  const prevT = tSel.value || 'flamethrower';
  const prevE = eSel.value || 'boss';

  tSel.innerHTML = Object.values(tAnalysis.byId).map(t =>
    `<option value="${t.id}" ${t.id === prevT ? 'selected' : ''}>${t.name}</option>`
  ).join('');
  eSel.innerHTML = stageData.enemies.map(e =>
    `<option value="${e.id}" ${e.id === prevE ? 'selected' : ''}>${e.name} (${Math.round(e.hp)} HP)</option>`
  ).join('');

  const update = () => {
    const tRow = tAnalysis.byId[tSel.value]?.levels[Number($('muLevel').value) - 1];
    const enemy = stageData.enemies.find(e => e.id === eSel.value);
    const targets = Math.max(1, Number($('muTargets').value) || 1);
    if (!tRow || !enemy) return;
    const m = calcMatchup(tRow, enemy, targets);
    $('muResult').innerHTML = `
      <div class="mu-stat"><div class="lbl">DPS lên 1 mục tiêu</div><div class="val">${m.perTargetDps.toFixed(1)}</div></div>
      <div class="mu-stat"><div class="lbl">Tổng DPS (${m.effectiveTargets} mục tiêu)</div><div class="val">${m.multiTargetDps.toFixed(1)}</div></div>
      <div class="mu-stat"><div class="lbl">Thời gian hạ (TTK)</div><div class="val">${m.ttk.toFixed(2)}s</div></div>
      <div class="mu-stat"><div class="lbl">Quái đi được</div><div class="val">${m.pathPct.toFixed(1)}% đường</div></div>
      <div class="mu-stat"><div class="lbl">Số phát bắn</div><div class="val">${m.shots} phát</div></div>
      <div class="mu-stat"><div class="lbl">Sát thương dư</div><div class="val">${Math.round(m.overkill)} HP</div></div>
    `;
  };

  tSel.onchange = update;
  $('muLevel').onchange = update;
  eSel.onchange = update;
  $('muTargets').oninput = update;
  update();
}

function initWhatIf(towers) {
  const sel = $('wiTower');
  sel.innerHTML = Object.entries(towers).map(([id, t]) =>
    `<option value="${id}" ${id === state.wiTowerId ? 'selected' : ''}>${t.name}</option>`
  ).join('');

  const loadDraft = () => {
    const t = towers[state.wiTowerId];
    state.wiDraft = {
      cost: t.cost,
      upgrades: t.upgrades.map(u => u.cost),
      levels: t.levels.map(l => ({
        dmg: l.dmg,
        rate: l.rate,
        bolts: l.bolts || 1,
        burnDps: l.burnDps || 0,
      })),
    };
  };

  if (!state.wiDraft) loadDraft();

  const renderPreview = () => {
    const d = state.wiDraft;
    let spent = d.cost;
    const rows = [];
    let prevDpg = null;
    for (let i = 0; i < d.levels.length; i++) {
      if (i > 0) spent += d.upgrades[i - 1];
      const lv = d.levels[i];
      const totalDps = (lv.dmg / Math.max(0.05, lv.rate)) * lv.bolts + lv.burnDps * lv.bolts;
      const dpg = totalDps / Math.max(1, spent);
      const inverted = prevDpg !== null && dpg > prevDpg + 1e-6;
      prevDpg = dpg;
      const tag = i === 0
        ? '<span class="badge badge-info">Gốc</span>'
        : inverted
          ? '<span class="badge badge-fail">▲ Ngược chuẩn</span>'
          : '<span class="badge badge-pass">▼ Đạt</span>';
      rows.push(
        `<div class="wi-preview-row"><span><b>Lv ${i + 1}</b> · Vốn <b>${spent}g</b> · Tổng DPS <b>${totalDps.toFixed(1)}</b> · DPS/Vàng <b>${dpg.toFixed(3)}</b></span>${tag}</div>`
      );
    }
    $('wiPreview').innerHTML = rows.join('');
  };

  const renderEditor = () => {
    const d = state.wiDraft;
    const html = [
      `<div class="wi-row wi-header"><span>Cấp</span><span>Giá (g)</span><span>Sát thương</span><span>Tốc (s)</span><span>Đốt / giây</span></div>`,
    ];
    for (let i = 0; i < d.levels.length; i++) {
      const lv = d.levels[i];
      const costVal = i === 0 ? d.cost : d.upgrades[i - 1];
      html.push(`
        <div class="wi-row">
          <b>Lv ${i + 1}</b>
          <input type="number" step="5" min="1" data-lv="${i}" data-field="cost" value="${costVal}">
          <input type="number" step="1" min="1" data-lv="${i}" data-field="dmg" value="${lv.dmg}">
          <input type="number" step="0.02" min="0.1" data-lv="${i}" data-field="rate" value="${lv.rate}">
          <input type="number" step="1" min="0" data-lv="${i}" data-field="burnDps" value="${lv.burnDps}">
        </div>
      `);
    }
    $('wiEditor').innerHTML = html.join('');
    $('wiEditor').querySelectorAll('input').forEach(inp => {
      inp.oninput = () => {
        const i = Number(inp.dataset.lv);
        const f = inp.dataset.field;
        const val = Number(inp.value) || 0;
        if (f === 'cost') {
          if (i === 0) state.wiDraft.cost = val;
          else state.wiDraft.upgrades[i - 1] = val;
        } else {
          state.wiDraft.levels[i][f] = val;
        }
        renderPreview();
      };
    });
    renderPreview();
  };

  sel.onchange = () => {
    state.wiTowerId = sel.value;
    loadDraft();
    renderEditor();
  };

  $('btnWiReset').onclick = () => {
    loadDraft();
    renderEditor();
  };

  $('btnWiCopy').onclick = async () => {
    const d = state.wiDraft;
    const snippet = `${state.wiTowerId}: {\n  cost: ${d.cost},\n  levels: [\n` +
      d.levels.map(l => `    { dmg: ${l.dmg}, rate: ${l.rate}${l.burnDps ? `, burnDps: ${l.burnDps}` : ''} },`).join('\n') +
      `\n  ],\n  upgrades: [\n` +
      d.upgrades.map(c => `    { cost: ${c} },`).join('\n') +
      `\n  ],\n},`;
    try {
      await navigator.clipboard.writeText(snippet);
      $('btnWiCopy').textContent = 'Đã sao chép!';
      setTimeout(() => { $('btnWiCopy').textContent = 'Sao chép Patch'; }, 1400);
    } catch {
      prompt('Sao chép đoạn patch bên dưới:', snippet);
    }
  };

  renderEditor();
}

function renderVisibleCharts() {
  if (!cachedRenderData) return;
  if (state.tab === 'towers') {
    renderTowerCharts(cachedRenderData.tAnalysis, cachedRenderData.s1Analysis);
  } else if (state.tab === 'waves') {
    renderWaveCharts(cachedRenderData.stageData);
  }
}

function renderAll() {
  const { season, towers, enemies } = getSeasonData(state.seasonId);
  const s1Data = getSeasonData('s1');
  const stage = STAGES.find(s => s.id === state.stageId) || STAGES[0];

  const tAnalysis = analyzeTowers(towers);
  const s1Analysis = analyzeTowers(s1Data.towers);
  const stageData = analyzeStage(stage, enemies, towers);

  cachedRenderData = { tAnalysis, s1Analysis, stageData };

  const audit = renderAudit(false);
  renderKPIs(season, stageData, audit);
  renderTowerTable(tAnalysis, s1Analysis);
  renderWaveTable(stageData);
  renderEnemies(stageData);
  initMatchup(tAnalysis, stageData);
  initWhatIf(towers);
  renderVisibleCharts();
}

initSelectors();
renderAll();
window.addEventListener('resize', () => renderVisibleCharts());
