// Ứng dụng Balance Studio (/balance) — trực quan hóa, biểu đồ, kiểm tra cân bằng nhanh & What-If.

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
  seasonId: ACTIVE_SEASON,
  stageId: STAGES[0].id,
  compareS1: false,
  wiTowerId: 'flamethrower',
  wiDraft: null,
};

function initSelectors() {
  const seasonSel = $('seasonSelect');
  seasonSel.innerHTML = Object.values(SEASONS).map(s => {
    const tag = s.id === ACTIVE_SEASON ? ' (Đang kích hoạt)' : '';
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
    renderAudit(true);
    $('sec-audit').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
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
  const scoreCls = audit.score >= 80 ? 'score-good' : audit.score >= 60 ? 'score-mid' : 'score-bad';

  $('kpiGrid').innerHTML = `
    <div class="kpi">
      <div class="kpi-label">Mùa đang xem</div>
      <div class="kpi-value">${season.name}</div>
      <div class="kpi-sub">${season.id === ACTIVE_SEASON ? 'Đang chạy trong game' : 'Chế độ xem trước'}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Đường đi · Màn ${stage.num}</div>
      <div class="kpi-value">${Math.round(pathLen)} px</div>
      <div class="kpi-sub">Thường: ${normal.travelTime.toFixed(1)}s · Boss: ${boss.travelTime.toFixed(1)}s</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Tổng vàng (${stage.maxWave} đợt)</div>
      <div class="kpi-value">${summary.totalGold.toLocaleString()} g</div>
      <div class="kpi-sub">Khởi đầu: ${stage.startGold}g · Máu thành: ${stage.baseHp}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Đỉnh áp lực HPS</div>
      <div class="kpi-value">${Math.round(summary.maxHps)} HP/s</div>
      <div class="kpi-sub">Power Ratio: ${summary.minPowerRatio.toFixed(2)}× → ${summary.maxPowerRatio.toFixed(2)}×</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Điểm cân bằng nhanh</div>
      <div class="kpi-value"><span class="score-badge ${scoreCls}" style="font-size:18px;padding:2px 10px">${audit.score}/100</span></div>
      <div class="kpi-sub">${audit.counts.pass} đạt · ${audit.counts.warn} cảnh báo · ${audit.counts.fail} lỗi</div>
    </div>
  `;
}

function renderAudit(flash = false) {
  const { towers, enemies } = getSeasonData(state.seasonId);
  const stage = STAGES.find(s => s.id === state.stageId) || STAGES[0];
  const audit = runBalanceAudit(state.seasonId, stage, towers, enemies);

  const badge = $('auditScore');
  badge.textContent = `${audit.score} / 100`;
  badge.className = 'score-badge ' + (audit.score >= 80 ? 'score-good' : audit.score >= 60 ? 'score-mid' : 'score-bad');

  const now = new Date().toLocaleTimeString('vi-VN');
  $('auditMeta').innerHTML = `
    <span class="badge badge-pass">✔ ${audit.counts.pass} Đạt</span>
    <span class="badge badge-warn">▲ ${audit.counts.warn} Cảnh báo</span>
    <span class="badge badge-fail">✖ ${audit.counts.fail} Lỗi</span>
    <span>Kiểm tra lúc ${now} · Mùa <code>${state.seasonId}</code> · <code>${stage.id}</code></span>
  `;

  $('auditList').innerHTML = audit.findings.map(f => {
    const label = f.status === 'pass' ? 'ĐẠT' : f.status === 'warn' ? 'CẢNH BÁO' : 'LỖI';
    return `
      <div class="audit-item ${f.status}">
        <div class="audit-item-top">
          <span class="audit-item-title">[${f.category}] ${f.title}</span>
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

function renderTowerChartsAndTable(tAnalysis, s1Analysis) {
  const ids = Object.keys(tAnalysis.byId);
  const labels = ['Lv 1', 'Lv 2', 'Lv 3', 'Lv 4'];

  // Chart 1: DPS/Gold curve
  const dpgSeries = [];
  for (const id of ids) {
    const t = tAnalysis.byId[id];
    dpgSeries.push({
      name: t.name,
      color: TOWER_COLORS[id] || '#94a3b8',
      data: t.levels.map(l => l.dpsPerGold),
      dots: true,
      format: v => v.toFixed(3) + ' DPS/G',
    });
    if (state.compareS1 && state.seasonId !== 's1' && s1Analysis.byId[id]) {
      dpgSeries.push({
        name: t.name + ' (S1)',
        color: TOWER_COLORS[id] || '#94a3b8',
        data: s1Analysis.byId[id].levels.map(l => l.dpsPerGold),
        dashed: true,
        width: 1.4,
        format: v => v.toFixed(3) + ' DPS/G',
      });
    }
  }
  setLegend($('legendDpg'), ids.map(id => ({ name: tAnalysis.byId[id].name, color: TOWER_COLORS[id] })));
  drawLineChart($('chartTowerDpg'), $('ttTowerDpg'), {
    labels,
    series: dpgSeries,
    yLabel: 'DPS / Gold (càng cao càng lời vàng)',
    yDecimals: 2,
  });

  // Chart 2: Total DPS by level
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

  // Table
  const tbody = $('towerTable').querySelector('tbody');
  tbody.innerHTML = tAnalysis.rows.map(r => {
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

function renderWaveChartsAndTable(stageData) {
  const { waves } = stageData;
  const labels = waves.map(w => 'W' + w.wave);

  // Chart 3: HPS, Required DPS vs Est Player DPS
  const waveDpsSeries = [
    { name: 'Est. Player DPS (từ vàng)', color: '#22c55e', data: waves.map(w => w.estPlayerDps), width: 2.6, format: v => Math.round(v) + ' DPS' },
    { name: 'Wave HPS (HP/s ra)', color: '#ef4444', data: waves.map(w => w.hps), width: 2.2, format: v => Math.round(v) + ' HP/s' },
    { name: 'Required DPS (duy trì)', color: '#f59e0b', data: waves.map(w => w.requiredDps), dashed: true, width: 2, format: v => Math.round(v) + ' DPS' },
  ];
  setLegend($('legendWaveDps'), waveDpsSeries);
  drawLineChart($('chartWaveDps'), $('ttWaveDps'), {
    labels,
    series: waveDpsSeries,
    yLabel: 'DPS / HPS',
    yDecimals: 0,
  });

  // Chart 4: Power Ratio & Boss Path %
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
      name: 'Power Ratio (×100%)',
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
    yLabel: '% (Boss đường & Power×100)',
    yDecimals: 0,
    referenceLine: { value: 50, color: '#f59e0b', label: 'Ngưỡng 50% đường Boss' },
  });

  // Chart 5: Economy vs Wave HP
  const econSeries = [
    { name: 'Vàng tích lũy đầu đợt', color: '#fbbf24', data: waves.map(w => w.goldStart), width: 2.4, format: v => Math.round(v).toLocaleString() + ' g' },
    { name: 'Tổng HP của đợt', color: '#f43f5e', data: waves.map(w => w.totalHp), width: 2.2, format: v => Math.round(v).toLocaleString() + ' HP' },
  ];
  setLegend($('legendEconomy'), econSeries);
  drawLineChart($('chartEconomy'), $('ttEconomy'), {
    labels,
    series: econSeries,
    yLabel: 'Vàng / Tổng HP',
    yDecimals: 0,
  });

  // Wave table
  const tbody = $('waveTable').querySelector('tbody');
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
      ? '—'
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

function renderEnemyTable(stageData) {
  const tbody = $('enemyTable').querySelector('tbody');
  tbody.innerHTML = stageData.enemies.map(e => {
    const note = e.healPerSec > 0
      ? `Hồi ${e.healPerSec.toFixed(1)} HP/s (giảm 25% khi cháy)`
      : e.id === 'fast' ? 'Dễ né đạn pháo bay chậm'
      : e.id === 'boss' ? 'Xuất hiện mỗi 5 đợt'
      : '—';
    return `
      <tr>
        <td><span class="tower-dot" style="background:${e.color}"></span><b>${e.name}</b> (<code>${e.id}</code>)</td>
        <td class="num">${e.baseHp}</td>
        <td class="num"><b>${Math.round(e.hp)}</b></td>
        <td class="num">${e.speed.toFixed(1)}</td>
        <td class="num">${e.travelTime.toFixed(1)}s</td>
        <td class="num">${e.reward}g</td>
        <td class="num">${e.hpPerGold.toFixed(1)}</td>
        <td class="num">-${e.cost}</td>
        <td>${note}</td>
      </tr>
    `;
  }).join('');
}

// ---------- Matchup Calculator ----------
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
      <div class="mu-stat"><div class="lbl">Tổng DPS (${m.effectiveTargets} MT)</div><div class="val">${m.multiTargetDps.toFixed(1)}</div></div>
      <div class="mu-stat"><div class="lbl">Thời gian hạ (TTK)</div><div class="val">${m.ttk.toFixed(2)}s</div></div>
      <div class="mu-stat"><div class="lbl">% đường quái đi được</div><div class="val">${m.pathPct.toFixed(1)}%</div></div>
      <div class="mu-stat"><div class="lbl">Số phát bắn (đạn thường)</div><div class="val">${m.shots} phát</div></div>
      <div class="mu-stat"><div class="lbl">Sát thương dư (Overkill)</div><div class="val">${Math.round(m.overkill)} HP</div></div>
    `;
  };

  tSel.onchange = update;
  $('muLevel').onchange = update;
  eSel.onchange = update;
  $('muTargets').oninput = update;
  update();
}

// ---------- What-If Sandbox ----------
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
      rows.push(
        `Lv${i + 1}: vốn <b>${spent}g</b> · tổng DPS <b>${totalDps.toFixed(1)}</b> · DPS/G <b>${dpg.toFixed(3)}</b> ` +
        (i === 0 ? '' : inverted ? '<span class="badge badge-fail">▲ Ngược</span>' : '<span class="badge badge-pass">▼ Đạt</span>')
      );
    }
    $('wiPreview').innerHTML = rows.join('<br>');
  };

  const renderEditor = () => {
    const d = state.wiDraft;
    const html = [
      `<div class="wi-row wi-header"><span>Cấp</span><span>Giá (g)</span><span>DMG</span><span>Rate (s)</span><span>Burn DPS</span></div>`,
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
      $('btnWiCopy').textContent = 'Đã copy!';
      setTimeout(() => { $('btnWiCopy').textContent = 'Copy Patch JS'; }, 1400);
    } catch {
      prompt('Copy đoạn patch bên dưới:', snippet);
    }
  };

  renderEditor();
}

function renderAll() {
  const { season, towers, enemies } = getSeasonData(state.seasonId);
  const s1Data = getSeasonData('s1');
  const stage = STAGES.find(s => s.id === state.stageId) || STAGES[0];

  const tAnalysis = analyzeTowers(towers);
  const s1Analysis = analyzeTowers(s1Data.towers);
  const stageData = analyzeStage(stage, enemies, towers);

  const audit = renderAudit(false);
  renderKPIs(season, stageData, audit);
  renderTowerChartsAndTable(tAnalysis, s1Analysis);
  renderWaveChartsAndTable(stageData);
  renderEnemyTable(stageData);
  initMatchup(tAnalysis, stageData);
  initWhatIf(towers);
}

initSelectors();
renderAll();
window.addEventListener('resize', () => renderAll());
