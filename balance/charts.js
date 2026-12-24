// Thư viện vẽ biểu đồ nhẹ bằng HTML5 Canvas (HiDPI, có tooltip khi rê chuột, 0 thư viện ngoài).

const CHART_FONT = '12px "Be Vietnam Pro", system-ui, -apple-system, Segoe UI, sans-serif';
const CHART_FONT_SM = '11px "Be Vietnam Pro", system-ui, -apple-system, Segoe UI, sans-serif';

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(300, Math.round(rect.width));
  const h = Math.max(200, Math.round(rect.height));
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function niceMax(val) {
  if (!val || val <= 0) return 1;
  const exp = Math.floor(Math.log10(val));
  const base = Math.pow(10, exp);
  const f = val / base;
  if (f <= 1.2) return 1.2 * base;
  if (f <= 1.5) return 1.5 * base;
  if (f <= 2) return 2 * base;
  if (f <= 2.5) return 2.5 * base;
  if (f <= 3) return 3 * base;
  if (f <= 4) return 4 * base;
  if (f <= 5) return 5 * base;
  if (f <= 6) return 6 * base;
  if (f <= 8) return 8 * base;
  return 10 * base;
}

function formatNum(v, decimals = 0) {
  if (v === null || v === undefined || Number.isNaN(v)) return '0';
  if (Math.abs(v) >= 1000 && decimals === 0) return (v / 1000).toFixed(1) + 'k';
  return Number(v).toFixed(decimals);
}

// Vẽ biểu đồ đường đa chuỗi (Multi-series Line Chart) kèm hover crosshair + tooltip.
export function drawLineChart(canvas, tooltipEl, config) {
  const { labels, series, yLabel = '', yDecimals = 0, yMax: forcedMax, referenceLine } = config;
  const pad = { top: 22, right: 20, bottom: 34, left: 54 };

  const allVals = [];
  for (const s of series) {
    for (const v of s.data) {
      if (v !== null && v !== undefined && Number.isFinite(v)) allVals.push(v);
    }
  }
  if (referenceLine && Number.isFinite(referenceLine.value)) allVals.push(referenceLine.value);
  const maxVal = forcedMax ?? niceMax(Math.max(...allVals, 0.001));

  const render = (hoverIdx = -1) => {
    const { ctx, w, h } = setupCanvas(canvas);
    ctx.clearRect(0, 0, w, h);

    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;
    const n = labels.length;
    const xOf = i => pad.left + (n > 1 ? (i / (n - 1)) * plotW : plotW / 2);
    const yOf = v => pad.top + plotH - (Math.max(0, v) / maxVal) * plotH;

    // Lưới ngang & trục Y
    const ticks = 5;
    ctx.font = CHART_FONT_SM;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= ticks; i++) {
      const val = (maxVal / ticks) * i;
      const y = yOf(val);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.fillText(formatNum(val, yDecimals), pad.left - 8, y);
    }

    // Nhãn trục Y
    if (yLabel) {
      ctx.save();
      ctx.fillStyle = '#64748b';
      ctx.font = CHART_FONT_SM;
      ctx.textAlign = 'left';
      ctx.fillText(yLabel, pad.left, 10);
      ctx.restore();
    }

    // Trục X
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const step = n <= 10 ? 1 : Math.ceil(n / 10);
    for (let i = 0; i < n; i++) {
      if (i % step !== 0 && i !== n - 1) continue;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(labels[i], xOf(i), h - pad.bottom + 10);
    }

    // Đường tham chiếu (nếu có, vd ngưỡng 50% đường của Boss)
    if (referenceLine && Number.isFinite(referenceLine.value)) {
      const ry = yOf(referenceLine.value);
      ctx.save();
      ctx.strokeStyle = referenceLine.color || '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(pad.left, ry);
      ctx.lineTo(w - pad.right, ry);
      ctx.stroke();
      ctx.fillStyle = referenceLine.color || '#f59e0b';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(referenceLine.label || '', w - pad.right - 4, ry - 4);
      ctx.restore();
    }

    // Vẽ từng chuỗi
    for (const s of series) {
      ctx.save();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width || 2.2;
      if (s.dashed) ctx.setLineDash([6, 4]);
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < n; i++) {
        const v = s.data[i];
        if (v === null || v === undefined || !Number.isFinite(v)) {
          started = false;
          continue;
        }
        const x = xOf(i), y = yOf(v);
        if (!started) { ctx.moveTo(x, y); started = true; }
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Điểm dữ liệu
      for (let i = 0; i < n; i++) {
        const v = s.data[i];
        if (v === null || v === undefined || !Number.isFinite(v)) continue;
        const x = xOf(i), y = yOf(v);
        const isHover = i === hoverIdx;
        if (s.dots || isHover || n <= 8) {
          ctx.fillStyle = isHover ? '#fff' : s.color;
          ctx.beginPath();
          ctx.arc(x, y, isHover ? 5 : 3.2, 0, Math.PI * 2);
          ctx.fill();
          if (isHover) {
            ctx.strokeStyle = s.color;
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
      }
    }

    // Đường crosshair khi hover
    if (hoverIdx >= 0 && hoverIdx < n) {
      const hx = xOf(hoverIdx);
      ctx.save();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(hx, pad.top);
      ctx.lineTo(hx, h - pad.bottom);
      ctx.stroke();
      ctx.restore();
    }
  };

  render(-1);

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const plotW = rect.width - pad.left - pad.right;
    const ratio = (mx - pad.left) / Math.max(1, plotW);
    const idx = Math.max(0, Math.min(labels.length - 1, Math.round(ratio * Math.max(1, labels.length - 1))));
    render(idx);

    if (tooltipEl) {
      const lines = [`<div class="tt-title">${labels[idx]}</div>`];
      for (const s of series) {
        const v = s.data[idx];
        if (v === null || v === undefined) continue;
        const fmt = s.format ? s.format(v) : formatNum(v, yDecimals);
        lines.push(`<div class="tt-row"><span class="tt-dot" style="background:${s.color}"></span><span>${s.name}:</span><b>${fmt}</b></div>`);
      }
      tooltipEl.innerHTML = lines.join('');
      tooltipEl.style.display = 'block';
      const tx = Math.min(rect.width - 180, Math.max(8, mx + 12));
      tooltipEl.style.left = tx + 'px';
      tooltipEl.style.top = '12px';
    }
  };

  canvas.onmouseleave = () => {
    render(-1);
    if (tooltipEl) tooltipEl.style.display = 'none';
  };
}

// Vẽ biểu đồ cột nhóm (Grouped Bar Chart) kèm tooltip.
export function drawBarChart(canvas, tooltipEl, config) {
  const { labels, series, yLabel = '', yDecimals = 0 } = config;
  const pad = { top: 22, right: 18, bottom: 34, left: 54 };

  const allVals = series.flatMap(s => s.data.filter(Number.isFinite));
  const maxVal = niceMax(Math.max(...allVals, 1));

  const render = (hoverIdx = -1) => {
    const { ctx, w, h } = setupCanvas(canvas);
    ctx.clearRect(0, 0, w, h);

    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;
    const n = labels.length;
    const groupW = plotW / Math.max(1, n);
    const yOf = v => pad.top + plotH - (Math.max(0, v) / maxVal) * plotH;

    // Lưới ngang
    const ticks = 5;
    ctx.font = CHART_FONT_SM;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= ticks; i++) {
      const val = (maxVal / ticks) * i;
      const y = yOf(val);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(formatNum(val, yDecimals), pad.left - 8, y);
    }

    if (yLabel) {
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'left';
      ctx.fillText(yLabel, pad.left, 10);
    }

    const barArea = groupW * 0.72;
    const barW = Math.max(4, barArea / Math.max(1, series.length) - 2);

    for (let i = 0; i < n; i++) {
      const gx = pad.left + i * groupW + (groupW - barArea) / 2;
      if (i === hoverIdx) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.fillRect(pad.left + i * groupW, pad.top, groupW, plotH);
      }

      series.forEach((s, si) => {
        const v = s.data[i] || 0;
        const x = gx + si * (barW + 2);
        const y = yOf(v);
        const bh = pad.top + plotH - y;
        ctx.fillStyle = s.color;
        ctx.fillRect(x, y, barW, bh);
      });

      ctx.fillStyle = '#cbd5e1';
      ctx.font = CHART_FONT_SM;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(labels[i], pad.left + i * groupW + groupW / 2, h - pad.bottom + 10);
    }
  };

  render(-1);

  canvas.onmousemove = e => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const plotW = rect.width - pad.left - pad.right;
    const idx = Math.max(0, Math.min(labels.length - 1, Math.floor(((mx - pad.left) / Math.max(1, plotW)) * labels.length)));
    render(idx);

    if (tooltipEl) {
      const lines = [`<div class="tt-title">${labels[idx]}</div>`];
      for (const s of series) {
        const v = s.data[idx] || 0;
        const fmt = s.format ? s.format(v) : formatNum(v, yDecimals);
        lines.push(`<div class="tt-row"><span class="tt-dot" style="background:${s.color}"></span><span>${s.name}:</span><b>${fmt}</b></div>`);
      }
      tooltipEl.innerHTML = lines.join('');
      tooltipEl.style.display = 'block';
      const tx = Math.min(rect.width - 180, Math.max(8, mx + 12));
      tooltipEl.style.left = tx + 'px';
      tooltipEl.style.top = '12px';
    }
  };

  canvas.onmouseleave = () => {
    render(-1);
    if (tooltipEl) tooltipEl.style.display = 'none';
  };
}
