import { formatShortVND } from './store.js';

export function renderBarChartSVG(series, metric = 'cups') {
  if (!series || series.length === 0) {
    return '<div class="empty-state">Chưa có dữ liệu biểu đồ</div>';
  }

  const values = series.map((s) => Number(s[metric]) || 0);
  const maxVal = Math.max(...values, 1);
  const count = series.length;
  const minBarSlot = count > 18 ? 17 : (count > 10 ? 28 : 46);
  const width = Math.max(330, count * minBarSlot + 24);
  const height = 172;
  const padTop = 24;
  const padBottom = 34;
  const chartH = height - padTop - padBottom;
  const slotW = (width - 20) / count;
  const barW = Math.max(8, Math.min(28, slotW * 0.62));

  let bars = '';
  for (let i = 0; i < count; i++) {
    const s = series[i];
    const v = values[i];
    const h = v > 0 ? Math.max(4, (v / maxVal) * chartH) : 2;
    const x = 10 + i * slotW + (slotW - barW) / 2;
    const y = padTop + (chartH - h);
    const isPeak = v > 0 && v === maxVal;
    const fill = v === 0 ? 'var(--surface-alt)' : (isPeak ? 'var(--accent)' : 'var(--primary)');

    const valLabel = v > 0
      ? (metric === 'cups' ? `${v}` : formatShortVND(v))
      : '';

    const showLabel = count <= 14 || i % 3 === 0 || i === count - 1 || isPeak;
    const showVal = v > 0 && (count <= 14 || isPeak);
    const labelLines = String(s.label).split('\n');

    bars += `
      <g>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${fill}">
          <title>${s.fullDate || s.label}: ${s.cups} ly · ${formatShortVND(s.revenue)}</title>
        </rect>
        ${showVal ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="${isPeak ? 'var(--accent)' : 'var(--primary)'}">${valLabel}</text>` : ''}
        ${showLabel ? `<text x="${(x + barW / 2).toFixed(1)}" y="${height - 18}" text-anchor="middle" font-size="10" font-weight="600" fill="#6B625B">${labelLines[0]}</text>` : ''}
        ${showLabel && labelLines[1] ? `<text x="${(x + barW / 2).toFixed(1)}" y="${height - 6}" text-anchor="middle" font-size="9.5" fill="#9A8F86">${labelLines[1]}</text>` : ''}
      </g>
    `;
  }

  return `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" style="min-width:${Math.min(width, 330)}px;display:block;" role="img" aria-label="Biểu đồ doanh số">
      <line x1="8" y1="${padTop + chartH}" x2="${width - 8}" y2="${padTop + chartH}" stroke="#E5DDD3" stroke-width="1"/>
      ${bars}
    </svg>
  `;
}

export function renderProfitBreakdownBar(revenue, cogs, operatingExpenses, netProfit) {
  if (revenue <= 0) return '';
  const cogsPct = Math.min(100, Math.round((cogs / revenue) * 100));
  const expPct = Math.min(100 - cogsPct, Math.round((operatingExpenses / revenue) * 100));
  const netPct = Math.max(0, 100 - cogsPct - expPct);

  return `
    <div style="margin-top:10px;">
      <div style="display:flex;height:10px;border-radius:999px;overflow:hidden;background:#EFE8DF;">
        <div style="width:${cogsPct}%;background:#D9772B;" title="Giá vốn nguyên liệu ${cogsPct}%"></div>
        <div style="width:${expPct}%;background:#B91C1C;" title="Chi phí vận hành ${expPct}%"></div>
        <div style="width:${netPct}%;background:#15803D;" title="Lợi nhuận ròng ${netPct}%"></div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:7px;font-size:11.5px;color:#6B625B;">
        <span><strong style="color:#D9772B;">●</strong> Nguyên liệu ${cogsPct}%</span>
        <span><strong style="color:#B91C1C;">●</strong> Chi phí ${expPct}%</span>
        <span><strong style="color:#15803D;">●</strong> Lãi ròng ${netProfit >= 0 ? netPct : Math.round((netProfit / revenue) * 100)}%</span>
      </div>
    </div>
  `;
}
