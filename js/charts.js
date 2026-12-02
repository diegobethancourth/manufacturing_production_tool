/* Small SVG chart helpers (no libraries). Each returns an SVG string. */
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const fmt = (v, d = 0) => Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function niceRange(lo, hi, steps) {
    const span = hi - lo || 1, raw = span / steps, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(s => s >= raw);
    return { lo: Math.floor(lo / step) * step, hi: Math.ceil(hi / step) * step, step };
  }
  function frame(W, H, m, y, yTitle, yFmt) {
    let s = '';
    for (let v = y.lo; v <= y.hi + 1e-9; v += y.step) {
      const py = m.t + (H - m.t - m.b) * (1 - (v - y.lo) / (y.hi - y.lo));
      s += `<line x1="${m.l}" x2="${W - m.r}" y1="${py}" y2="${py}" stroke="#ececec"/>`;
      s += `<text x="${m.l - 6}" y="${py + 4}" text-anchor="end" font-size="11" fill="#666">${yFmt ? yFmt(v) : fmt(v)}</text>`;
    }
    if (yTitle) s += `<text transform="translate(13 ${(H - m.b + m.t) / 2}) rotate(-90)" text-anchor="middle" font-size="11" fill="#666">${esc(yTitle)}</text>`;
    return s;
  }
  const svg = (W, H, body) => `<svg xmlns="${NS}" viewBox="0 0 ${W} ${H}" font-family="Arial, sans-serif">${body}</svg>`;

  /** Line chart. series: [{name, values, color, width, dash, marker}] ; hlines: [{y, color, label}] */
  function line({ cats, series, hlines = [], yTitle, W = 620, H = 330, legend = true }) {
    const m = { l: 56, r: 14, t: 14, b: legend ? 66 : 34 };
    const all = series.flatMap(s => s.values).concat(hlines.map(h => h.y)).filter(v => isFinite(v));
    const y = niceRange(Math.min(...all), Math.max(...all), 6);
    const X = i => m.l + (W - m.l - m.r) * (cats.length === 1 ? 0.5 : i / (cats.length - 1));
    const Y = v => m.t + (H - m.t - m.b) * (1 - (v - y.lo) / (y.hi - y.lo));
    let s = frame(W, H, m, y, yTitle);
    const every = Math.max(1, Math.ceil(cats.length / 14));
    cats.forEach((c, i) => { if (i % every === 0) s += `<text x="${X(i)}" y="${H - m.b + 16}" text-anchor="middle" font-size="11" fill="#555">${esc(c)}</text>`; });
    hlines.forEach(h => s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(h.y)}" y2="${Y(h.y)}" stroke="${h.color}" stroke-width="2" stroke-dasharray="7 5"/>`);
    series.forEach(se => {
      let d = '', pen = false;
      se.values.forEach((v, i) => { if (!isFinite(v)) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1) + ' '; pen = true; });
      s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="${se.width || 2}" ${se.dash ? 'stroke-dasharray="' + se.dash + '"' : ''}/>`;
      if (se.marker !== false && se.values.length <= 36) se.values.forEach((v, i) => isFinite(v) && (s += `<circle cx="${X(i)}" cy="${Y(v)}" r="3.4" fill="${se.color}"><title>${esc(se.name)} ${esc(cats[i])}: ${fmt(v, 2)}</title></circle>`));
    });
    if (legend) {
      const items = series.map(se => ({ name: se.name, color: se.color, dash: se.dash })).concat(hlines.filter(h => h.label).map(h => ({ name: h.label, color: h.color, dash: '7 5' })));
      let x = m.l, yy = H - 22;
      items.forEach(it => {
        const w = 34 + it.name.length * 6.6;
        if (x + w > W - 10) { x = m.l; yy += 18; }
        s += `<line x1="${x}" x2="${x + 22}" y1="${yy}" y2="${yy}" stroke="${it.color}" stroke-width="3" ${it.dash ? 'stroke-dasharray="6 4"' : ''}/>`;
        s += `<text x="${x + 27}" y="${yy + 4}" font-size="11.5" fill="#333">${esc(it.name)}</text>`;
        x += w;
      });
    }
    return svg(W, H, s);
  }

  /**
   * Build-ahead chart: for each plan, months as stacked bars:
   * grey = forecast made in its own month, gold = built ahead (X - f), red = forecast above capacity (f - X).
   */
  function buildAhead({ groups, months, capacity, W = 640, H = 330 }) {
    const m = { l: 56, r: 10, t: 22, b: 52 };
    const per = months.length, gap = 1.2, slots = groups.length * per + (groups.length - 1) * gap;
    let lo = Infinity, hi = -Infinity;
    groups.forEach(g => g.f.forEach((f, i) => { lo = Math.min(lo, f, g.X[i]); hi = Math.max(hi, f, g.X[i], capacity); }));
    const y = niceRange(lo * 0.93, hi * 1.03, 5);
    const sw = (W - m.l - m.r) / slots, bw = sw * 0.78;
    const Y = v => m.t + (H - m.t - m.b) * (1 - (v - y.lo) / (y.hi - y.lo));
    let s = frame(W, H, m, y, 'units per month');
    groups.forEach((g, gi) => {
      const x0 = m.l + gi * (per + gap) * sw;
      g.f.forEach((f, i) => {
        const X = g.X[i], base = Math.min(f, X), ahead = Math.max(X - f, 0), above = Math.max(f - X, 0);
        const cx = x0 + (i + 0.5) * sw, x = cx - bw / 2;
        s += `<rect x="${x}" y="${Y(base)}" width="${bw}" height="${Y(y.lo) - Y(base)}" fill="#D9D9D9"><title>${esc(g.name)} ${esc(months[i])}: made for its own month ${fmt(base, 2)}</title></rect>`;
        if (bw > 13) s += `<text transform="translate(${cx + 3.5} ${Y(y.lo) - 5}) rotate(-90)" font-size="9" fill="#444">${fmt(base, 2)}</text>`;
        if (ahead > 0.005) {
          s += `<rect x="${x}" y="${Y(base + ahead)}" width="${bw}" height="${Y(base) - Y(base + ahead)}" fill="#FFC627"><title>built ahead ${fmt(ahead, 2)}</title></rect>`;
          const tall = Y(base) - Y(base + ahead) > 13;
          s += `<text x="${cx}" y="${tall ? (Y(base) + Y(base + ahead)) / 2 + 4 : Y(base + ahead) - 3}" text-anchor="middle" font-size="10" font-weight="700">${fmt(ahead, 2)}</text>`;
        }
        if (above > 0.005) {
          s += `<rect x="${x}" y="${Y(base + above)}" width="${bw}" height="${Y(base) - Y(base + above)}" fill="#F4C7C3" stroke="#C0392B" stroke-width="1.4"><title>forecast above capacity ${fmt(above, 2)}</title></rect>`;
          s += `<text x="${cx}" y="${Y(base + above) - 4}" text-anchor="middle" font-size="10" font-weight="700">${fmt(above, 2)}</text>`;
        }
        s += `<text x="${cx}" y="${H - m.b + 15}" text-anchor="middle" font-size="10.5" fill="#555">${esc(months[i])}</text>`;
      });
      s += `<text x="${x0 + per * sw / 2}" y="${H - m.b + 34}" text-anchor="middle" font-size="12" font-weight="700" fill="#8C1D40">${esc(g.name)}</text>`;
      if (gi) s += `<line x1="${x0 - gap * sw / 2}" x2="${x0 - gap * sw / 2}" y1="${m.t}" y2="${H - m.b}" stroke="#bbb"/>`;
    });
    s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(capacity)}" y2="${Y(capacity)}" stroke="#8C1D40" stroke-width="2" stroke-dasharray="7 5"/>`;
    return svg(W, H, s);
  }

  /** Month-by-month ledger of one plan: made (green) + carried in (light blue), left over hatched, lost (red outline), demand line. */
  function ledger({ rows, months, capacity, W = 640, H = 340 }) {
    const m = { l: 56, r: 10, t: 26, b: 70 };
    let lo = Infinity, hi = -Infinity;
    rows.forEach(r => { lo = Math.min(lo, r.made, r.demand); hi = Math.max(hi, r.avail, r.demand, capacity); });
    const y = niceRange(lo * 0.9, hi * 1.04, 5);
    const n = rows.length, sw = (W - m.l - m.r) / n, bw = Math.min(sw * 0.7, 80);
    const Y = v => m.t + (H - m.t - m.b) * (1 - (Math.max(v, y.lo) - y.lo) / (y.hi - y.lo));
    let s = `<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#cfe0f5"/><rect width="2.4" height="6" fill="#1F4E8C"/></pattern></defs>`;
    s += frame(W, H, m, y, 'units per month');
    s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(capacity)}" y2="${Y(capacity)}" stroke="#8C1D40" stroke-width="1.6" stroke-dasharray="6 4"/>`;
    rows.forEach((r, i) => {
      const cx = m.l + (i + 0.5) * sw, x = cx - bw / 2;
      s += `<rect x="${x}" y="${Y(r.made)}" width="${bw}" height="${Y(y.lo) - Y(r.made)}" fill="#3a8f5c"/>`;
      if (r.start > 0.005) s += `<rect x="${x}" y="${Y(r.avail)}" width="${bw}" height="${Y(r.made) - Y(r.avail)}" fill="#7FB3E6"><title>carried in ${fmt(r.start, 2)}</title></rect>`;
      if (r.end > 0.005) s += `<rect x="${x}" y="${Y(r.avail)}" width="${bw}" height="${Math.max(1.5, Y(r.sold) - Y(r.avail))}" fill="url(#hatch)" stroke="#1F4E8C"><title>left over ${fmt(r.end, 2)}</title></rect>`;
      if (r.lost > 0.005) s += `<rect x="${x}" y="${Y(r.demand)}" width="${bw}" height="${Math.max(1.5, Y(r.sold) - Y(r.demand))}" fill="#fbe3e0" stroke="#C0392B" stroke-width="1.6"><title>lost ${fmt(r.lost, 2)}</title></rect>`;
      s += `<line x1="${x - 6}" x2="${x + bw + 6}" y1="${Y(r.demand)}" y2="${Y(r.demand)}" stroke="#111" stroke-width="2.6"/>`;
      const top = Math.min(Y(r.demand), Y(r.avail)) - 6;
      const lab = r.lost > 0.005 ? [`lost ${fmt(r.lost, 2)}`, '#C0392B'] : r.end > 0.005 ? [`left ${fmt(r.end, 2)}`, '#1F4E8C'] : ['exact fit', '#3a8f5c'];
      s += `<text x="${cx}" y="${top}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${lab[1]}">${lab[0]}</text>`;
      s += `<text x="${cx}" y="${H - m.b + 15}" text-anchor="middle" font-size="11" font-weight="700">${esc(months[i])}</text>`;
      s += `<text x="${cx}" y="${H - m.b + 29}" text-anchor="middle" font-size="9.5" fill="#555">made ${fmt(r.made, 2)}</text>`;
      s += `<text x="${cx}" y="${H - m.b + 41}" text-anchor="middle" font-size="9.5" fill="${r.start > 0.005 ? '#1F4E8C' : '#999'}">in ${fmt(r.start, 2)}</text>`;
      s += `<text x="${cx}" y="${H - m.b + 53}" text-anchor="middle" font-size="9.5" fill="#111">demand ${fmt(r.demand, 2)}</text>`;
    });
    return svg(W, H, s);
  }

  /** Histogram of backtest errors (in %) with a percentile line and the chosen p. */
  function histogram({ errs, pct, p, W = 620, H = 300 }) {
    const m = { l: 44, r: 12, t: 22, b: 46 };
    const v = errs.map(e => e * 100), lo = Math.floor(Math.min(...v)), hi = Math.ceil(Math.max(...v)) + 1;
    const bins = {}; v.forEach(e => { const b = Math.floor(e); bins[b] = (bins[b] || 0) + 1; });
    const ymax = Math.max(...Object.values(bins)), y = niceRange(0, ymax, 4);
    const X = e => m.l + (W - m.l - m.r) * (e - lo) / (hi - lo);
    const Y = c => m.t + (H - m.t - m.b) * (1 - c / y.hi);
    let s = frame(W, H, m, y, 'months');
    for (let b = lo; b < hi; b++) {
      const c = bins[b] || 0; if (!c) continue;
      s += `<rect x="${X(b) + 1}" y="${Y(c)}" width="${X(b + 1) - X(b) - 2}" height="${Y(0) - Y(c)}" fill="${b + 1 <= pct * 100 ? '#3a8f5c' : '#C0392B'}"/>`;
    }
    const st = Math.max(1, Math.ceil((hi - lo) / 12));
    for (let e = lo; e <= hi; e += st) s += `<text x="${X(e)}" y="${H - m.b + 15}" text-anchor="middle" font-size="10.5" fill="#666">${e}%</text>`;
    s += `<text x="${(W + m.l) / 2}" y="${H - 8}" text-anchor="middle" font-size="11.5" font-weight="700">error (A − f) ÷ f  ·  right of 0 = demand above forecast (short)</text>`;
    s += `<line x1="${X(pct * 100)}" x2="${X(pct * 100)}" y1="${m.t - 6}" y2="${Y(0)}" stroke="#111" stroke-width="2"/>`;
    s += `<text x="${X(pct * 100) + 4}" y="${m.t + 4}" font-size="11" font-weight="700">percentile = ${fmt(pct * 100, 2)}%</text>`;
    if (p != null) {
      s += `<line x1="${X(p * 100)}" x2="${X(p * 100)}" y1="${m.t + 12}" y2="${Y(0)}" stroke="#8C1D40" stroke-width="1.6" stroke-dasharray="5 3"/>`;
      s += `<text x="${X(p * 100) + 4}" y="${m.t + 20}" font-size="11" font-weight="700" fill="#8C1D40">p = ${fmt(p * 100, 0)}%</text>`;
    }
    return svg(W, H, s);
  }

  /** Horizontal paired bars on a log scale: warehouse % vs plan % per method. */
  function logPairs({ rows, W = 560, H = 260 }) {
    const m = { l: 82, r: 70, t: 14, b: 40 };
    const vals = rows.flatMap(r => [r.w, r.p]).filter(v => v > 0);
    const lo = Math.floor(Math.log10(Math.min(...vals))), hi = Math.max(2, Math.ceil(Math.log10(Math.max(...vals))));
    const X = v => m.l + (W - m.l - m.r) * (Math.log10(Math.max(v, Math.pow(10, lo))) - lo) / (hi - lo);
    const band = (H - m.t - m.b) / rows.length;
    let s = '';
    for (let e = lo; e <= hi; e++) {
      s += `<line x1="${X(Math.pow(10, e))}" x2="${X(Math.pow(10, e))}" y1="${m.t}" y2="${H - m.b}" stroke="#ececec"/>`;
      s += `<text x="${X(Math.pow(10, e))}" y="${H - m.b + 14}" text-anchor="middle" font-size="10" fill="#666">${e >= 0 ? Math.pow(10, e) : Math.pow(10, e).toFixed(-e)}%</text>`;
    }
    s += `<text x="${(W + m.l - m.r) / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#555">% of its best case (log scale)</text>`;
    rows.forEach((r, i) => {
      const y0 = m.t + i * band + band * 0.18, bh = band * 0.3;
      s += `<text x="${m.l - 8}" y="${y0 + bh + 4}" text-anchor="end" font-size="12.5" font-weight="700" fill="${r.color}">${esc(r.name)}</text>`;
      [[r.w, '#7FB3E6', '#1F4E8C'], [r.p, '#C0392B', '#C0392B']].forEach(([v, c, tc], k) => {
        const yy = y0 + k * (bh + 3);
        s += `<rect x="${m.l}" y="${yy}" width="${Math.max(1, X(v) - m.l)}" height="${bh}" fill="${c}"/>`;
        s += `<text x="${X(v) + 4}" y="${yy + bh - 2}" font-size="10" font-weight="700" fill="${tc}">${v >= 0.01 ? fmt(v, 4) : v.toPrecision(2)}%</text>`;
      });
    });
    return svg(W, H, s);
  }

  root.Charts = { line, buildAhead, ledger, histogram, logPairs, fmt };
})(typeof self !== 'undefined' ? self : this);
