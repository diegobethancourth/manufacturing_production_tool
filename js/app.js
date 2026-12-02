/* Page logic: read the data and settings, run the four steps, the open question and the production manager tools. */
(function () {
  'use strict';
  const E = window.Engine, C = window.Charts;
  const $ = id => document.getElementById(id);
  const f2 = v => C.fmt(v, 2), f0 = v => C.fmt(v, 0), f4 = v => C.fmt(v, 4);
  const usd = v => (v < -0.004 ? '−$' : '$') + C.fmt(Math.abs(v), 2);
  const sgn = (v, fmt = f2) => (v > 0.004 ? '+' : v < -0.004 ? '−' : '') + fmt(Math.abs(v));
  const dusd = v => (v > 0.004 ? '+$' : v < -0.004 ? '−$' : '$') + C.fmt(Math.abs(v), 2);
  const COLORS = { DES: '#78BE20', TES: '#00A3E0', Network: '#B88600', Improved: '#7B4FA0', Best: '#8C1D40' };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const state = { data: null, netFile: null, netTrained: null, base: null, ledger: null, next: null };

  // ------------------------------------------------------------ example data
  function exampleSeries() {
    let a = 20260601 >>> 0;
    const rand = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand());
    const s = [0.86, 0.84, 0.90, 0.95, 0.98, 1.00, 1.02, 1.03, 1.10, 1.18, 1.16, 0.98];
    const months = [], demand = [];
    for (let t = 0; t < 240; t++) {
      const y = 2005 + Math.floor(t / 12), m = (t % 12) + 1;
      months.push(`${y}-${String(m).padStart(2, '0')}`);
      demand.push(Math.round((420 + 2.1 * t) * s[m - 1] + 14 * gauss()));
    }
    return { months, demand, name: 'example series (made up, 240 months)' };
  }
  const shortMonth = m => { const x = /^(\d{4})[-/](\d{1,2})/.exec(m); return x ? MONTHS[+x[2] - 1] : m; };
  const longMonth = m => { const x = /^(\d{4})[-/](\d{1,2})/.exec(m); return x ? MONTHS[+x[2] - 1] + ' ' + x[1] : m; };

  // ------------------------------------------------------------ settings
  function settings() {
    const num = id => parseFloat($(id).value);
    return {
      plant: { capacity: num('cap'), profit: num('profit'), holding: num('hold'), initialInventory: num('inv0') || 0 },
      H: Math.round(num('horizon')),
      des: [num('des-a'), num('des-b')], tes: [num('tes-a'), num('tes-b'), num('tes-g')], N: Math.round(num('tes-n')),
      net: document.querySelector('input[name=net]:checked').value,
      setup: num('eoq-a'), whHold: num('eoq-h')
    };
  }
  const clone = o => JSON.parse(JSON.stringify(o));

  function setData(d) {
    state.data = d; state.netTrained = null;
    const n = d.demand.length;
    $('data-info').textContent = `${d.name || 'your file'}: ${n} months, ${d.months[0]} to ${d.months[n - 1]}.`;
    drawSeries();
  }
  function drawSeries() {
    const d = state.data; if (!d) return;
    const H = Math.round(parseFloat($('horizon').value)) || 6, n = d.demand.length;
    $('chart-series').innerHTML = C.line({
      cats: d.months, W: 1100, H: 240, yTitle: 'units',
      series: [{ name: 'history (used to forecast)', values: d.demand.map((v, i) => i < n - H ? v : NaN), color: '#1F77B4', width: 1.4, marker: false },
               { name: 'set aside (actual demand Aₜ, used only to test)', values: d.demand.map((v, i) => i >= n - H - 1 ? v : NaN), color: '#FF7F0E', width: 1.8, marker: false }]
    });
  }

  function table(head, rows, opts = {}) {
    let h = '<table><thead><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr></thead><tbody>';
    rows.forEach((r, i) => {
      const cls = (opts.rowClass && opts.rowClass(i)) || '';
      h += `<tr class="${cls}">` + r.map((c, j) => `<td class="${(opts.cellClass && opts.cellClass(i, j)) || ''}">${c}</td>`).join('') + '</tr>';
    });
    return h + '</tbody></table>';
  }
  const lowest = (R, names) => names.reduce((a, b) => R[a].sc.mape <= R[b].sc.mape ? a : b);
  const highest = (R, names) => names.reduce((a, b) => R[a].ev.profit >= R[b].ev.profit ? a : b);

  // ------------------------------------------------------------ compute (no DOM)
  /**
   * Everything for one set of conditions. S = settings, A = actual demand of the set-aside months,
   * net = network forecast (kept fixed when a condition changes), imp = {k, p} improvement of step 4.
   */
  function compute(S, hist, A, net, imp) {
    const H = A.length;
    const det = { DES: E.des(hist, S.des[0], S.des[1], H), TES: E.tes(hist, S.tes[0], S.tes[1], S.tes[2], S.N, H) };
    const fc = { DES: det.DES.forecast, TES: det.TES.forecast };
    if (net) fc.Network = net;
    const names = Object.keys(fc);
    const ch = E.chain(fc, A, S.plant);
    const res = { S, hist, A, fc, det, names, ...ch };
    if (imp && fc[imp.k]) {
      const d = fc[imp.k].map(v => v * (1 + imp.p));
      const plan = E.solvePlan(d, S.plant), ev = E.evaluatePlan(plan.X, A, S.plant);
      res.imp = { k: imp.k, p: imp.p, d, plan, ev, cost: ch.bestEval.profit - ev.profit };
    }
    res.oq = names.map(k => ({ k, q: E.eoqCompare(fc[k], A, S.setup, S.whHold), pctP: 100 * ch.R[k].cost / ch.bestEval.profit }));
    return res;
  }

  // ------------------------------------------------------------ run
  async function run() {
    if (!state.data) setData(exampleSeries());
    const S = settings(), d = state.data, n = d.demand.length, H = S.H;
    if (n < 3 * 12 + H + 1) { alert(`Need at least ${3 * 12 + H + 1} months of data.`); return; }
    const hist = d.demand.slice(0, n - H), A = d.demand.slice(n - H), months = d.months.slice(n - H).map(shortMonth);
    const moy = E.monthOfYear(d.months);
    let net = null;
    if (S.net === 'file') {
      if (!state.netFile || state.netFile.length < H) { alert('Choose your network_forecast.csv first (it needs ' + H + ' values).'); return; }
      net = state.netFile.slice(0, H);
    } else if (S.net === 'train') {
      if (!state.netTrained || state.netTrained.key !== n + '|' + H) {
        $('btn-run').disabled = true;
        try {
          $('net-info').textContent = 'Loading TensorFlow.js and training the network…';
          const r = await window.Network.forecast(hist, moy, H, { onEpoch: (ep, vl, best) => $('net-info').textContent = `Training… epoch ${ep}, validation MAD ${f2(vl)} (best ${f2(best)})` });
          state.netTrained = { key: n + '|' + H, ...r };
        } catch (e) { $('net-info').textContent = e.message + ' Running without the network.'; }
        $('btn-run').disabled = false;
      }
      if (state.netTrained) { net = state.netTrained.forecast; $('net-info').textContent = `Trained here: ${state.netTrained.epochs} epochs, best validation MAD ${f2(state.netTrained.bestVal)} units. A Keras/Colab run gives close, not identical, numbers; load your network_forecast.csv to match your slides.`; }
    }
    const base = compute(S, hist, A, net, null);
    Object.assign(base, { months, moy, monthsLong: d.months.slice(n - H).map(longMonth), netSource: S.net, netSteps: S.net === 'train' && state.netTrained ? state.netTrained.steps : null });
    state.base = base;
    $('results').hidden = false;
    $('tools').hidden = false;
    step1(); step2(); step3(base.names.includes('TES') ? 'TES' : base.names[0]); step4(true); openQ();
    initTrace(); initWhatIf(); sensitivity(); initNext(); questionBank();
    $('sec-ask').scrollIntoView({ behavior: 'smooth' });
  }

  // ------------------------------------------------------------ step 1
  function step1() {
    const { R, names, A, months, S, det } = state.base;
    const low = lowest(R, names);
    $('s1-take').textContent = `${low} has the lowest MAPE (${f2(R[low].sc.mape)}%).` + (R.DES ? ` DES ends the history with a trend of ${f2(det.DES.trend)} units/month and has no season, so it misses the peak.` : '') + (R.Network ? '' : ' (No network forecast in this run.)');
    $('chart-fc').innerHTML = C.line({
      cats: months, yTitle: 'units per month',
      series: [{ name: 'Actual Aₜ', values: A, color: '#111', width: 3 }].concat(names.map(k => ({ name: k, values: R[k].f, color: COLORS[k] }))),
      hlines: [{ y: S.plant.capacity, color: '#8C1D40', label: `Capacity C = ${f0(S.plant.capacity)}` }]
    });
    const rows = months.map((m, i) => [m, f2(A[i])].concat(names.map(k => f2(R[k].f[i]))));
    rows.push(['MAD', ''].concat(names.map(k => f2(R[k].sc.mad))));
    rows.push(['MAPE', ''].concat(names.map(k => f2(R[k].sc.mape) + '%')));
    rows.push(['Units under demand', ''].concat(names.map(k => f2(R[k].sc.under))));
    rows.push(['Units over demand', ''].concat(names.map(k => f2(R[k].sc.over))));
    $('tbl-fc').innerHTML = table(['Month', 'Actual Aₜ'].concat(names), rows, {
      cellClass: (i, j) => i === months.length + 1 && names[j - 2] === low ? 'hi' : '',
      rowClass: i => i >= months.length ? 'best' : ''
    });
  }

  // ------------------------------------------------------------ step 2
  function buildDesc(f, X, months) {
    const above = [], ahead = []; let tb = 0;
    f.forEach((v, i) => {
      if (v - X[i] > 0.005) above.push(`${months[i]} ${f2(v - X[i])}`);
      if (X[i] - v > 0.005) { ahead.push(`${months[i]} ${f2(X[i] - v)}`); tb += X[i] - v; }
    });
    return [above.join(' + ') || 'never above C', ahead.join(' + ') || '–', f2(tb)];
  }
  function step2() {
    const { R, names, months, S, best, A } = state.base, Cap = S.plant.capacity;
    const groups = names.filter(k => R[k].plan.X.some((x, i) => Math.abs(x - R[k].f[i]) > 0.005));
    const shown = groups.length ? groups : names.slice(0, 2);
    $('chart-build').innerHTML = C.buildAhead({ groups: shown.map(k => ({ name: k, f: R[k].f, X: R[k].plan.X })), months, capacity: Cap });
    $('build-key').innerHTML = `<span class="swatch" style="background:#D9D9D9"></span>grey + <span class="swatch" style="background:#FFC627"></span>gold = production Xₜ · grey + <span class="swatch" style="background:#F4C7C3;border:1px solid #C0392B"></span>red = forecast fₜ · dashed = capacity C = ${f0(Cap)}`;
    const rows = names.map(k => [k].concat(buildDesc(R[k].f, R[k].plan.X, months)));
    rows.push(['Best (d = A)'].concat(buildDesc(A, best.X, months)));
    $('tbl-build').innerHTML = table(['Plan', 'Above C (not met in its month)', 'Built ahead', 'Total built ahead'], rows, { rowClass: i => i === names.length ? 'best' : '' });
    const prow = names.map(k => [k].concat(R[k].plan.X.map(f2)));
    prow.push(['Best (d = A)'].concat(best.X.map(f2)));
    $('tbl-plan').innerHTML = '<h3 class="note">Production Xₜ of each plan (highlighted: months that make more than their forecast)</h3>' +
      table(['Production Xₜ'].concat(months), prow, {
        rowClass: i => i === names.length ? 'best' : '',
        cellClass: (i, j) => { if (j === 0) return ''; const f = i < names.length ? R[names[i]].f[j - 1] : A[j - 1]; const X = i < names.length ? R[names[i]].plan.X[j - 1] : best.X[j - 1]; return X - f > 0.005 ? 'hi' : ''; }
      });
    const p = S.plant;
    $('s2-take').textContent = `A unit built early costs $${f2(p.holding)} per month and saves a $${f2(p.profit)} sale, so building ahead pays for up to ${f2(p.profit / p.holding)} months; holding still costs, so the LP builds as late as possible.`;
  }

  // ------------------------------------------------------------ step 3
  function step3(sel) {
    const { R, names, months, S, bestEval } = state.base;
    state.ledger = sel;
    const low = lowest(R, names), top = highest(R, names);
    $('s3-take').textContent = low === top
      ? `Yes: ${low} has the lowest MAPE and its plan earns the most (${usd(R[top].ev.profit)}).`
      : `No: ${low} has the lowest MAPE, but the ${top} plan earns the most (${usd(R[top].ev.profit)} vs ${usd(R[low].ev.profit)}).`;
    const rows = [
      ['MAPE'].concat(names.map(k => f2(R[k].sc.mape) + '%')),
      ['Total sales (units)'].concat(names.map(k => f2(R[k].ev.sold))),
      ['Lost sales (units)'].concat(names.map(k => f2(R[k].ev.lost))),
      ['Sum of month-end inventories'].concat(names.map(k => f2(R[k].ev.held))),
      ['Profit with actual demand'].concat(names.map(k => usd(R[k].ev.profit))),
      ['Cost of the forecast error'].concat(names.map(k => usd(R[k].cost)))
    ];
    $('tbl-eval').innerHTML = table(['Metric'].concat(names), rows, {
      cellClass: (i, j) => j && ((i === 0 && names[j - 1] === low) || (i >= 4 && names[j - 1] === top)) ? 'hi' : ''
    }) + `<p class="note">Best possible profit (plan solved with dₜ = Aₜ): <strong>${usd(bestEval.profit)}</strong>; it loses ${f2(bestEval.lost)} units and holds ${f2(bestEval.held)} unit-months. Cost of the forecast error = best possible profit − profit of the plan = $${f2(S.plant.profit)} × (ΣL − ${f2(bestEval.lost)}) + $${f2(S.plant.holding)} × (ΣI − ${f2(bestEval.held)}).</p>`;
    $('ledger-tabs').innerHTML = names.concat(['Best']).map(k => `<button type="button" data-k="${k}" class="${k === sel ? 'on' : ''}">${k === 'Best' ? 'Best (d = A)' : k}</button>`).join('');
    $('ledger-tabs').querySelectorAll('button').forEach(b => b.onclick = () => step3(b.dataset.k));
    const ev = sel === 'Best' ? bestEval : R[sel].ev;
    $('chart-ledger').innerHTML = C.ledger({ rows: ev.rows, months, capacity: S.plant.capacity });
    $('tbl-ledger').innerHTML = table(['Month', 'In', 'Made Xₜ', 'Available', 'Demand Aₜ', 'Sold Sₜ', 'Lost', 'Left Iₜ'],
      ev.rows.map((r, i) => [months[i], f2(r.start), f2(r.made), f2(r.avail), f2(r.demand), f2(r.sold), f2(r.lost), f2(r.end)])
        .concat([['Total', '', '', '', '', f2(ev.sold), f2(ev.lost), f2(ev.held)]]),
      { rowClass: i => i === ev.rows.length ? 'best' : '', cellClass: (i, j) => j === 6 && i < ev.rows.length && ev.rows[i].lost > 0.005 ? 'lo' : '' }) +
      `<p class="note">Available = carried in + made · sold = smaller of demand and available · lost = demand − sold · left = available − sold. Profit = ${f2(S.plant.profit)} × ${f2(ev.sold)} − ${f2(S.plant.holding)} × ${f2(ev.held)} = <strong>${usd(ev.profit)}</strong>.</p>`;
    let why = '';
    if (low !== top) {
      const a = R[top].ev, b = R[low].ev, p = S.plant;
      const dS = (b.lost - a.lost) * p.profit, dH = (a.held - b.held) * p.holding;
      why = `<p><strong>Why ${top} beats ${low}:</strong> it loses ${f2(b.lost - a.lost)} fewer units (+${usd(dS)} of sales) and holds ${f2(a.held - b.held)} more unit-months (−${usd(dH)} of holding): net ${usd(dS - dH)}.</p>` +
        `<p>${low} is ${f2(R[low].sc.under)} units under demand and ${f2(R[low].sc.over)} over; ${top} is ${f2(R[top].sc.under)} under and ${f2(R[top].sc.over)} over. MAPE weighs both directions the same, but a unit short costs $${f2(p.profit)} and a unit extra $${f2(p.holding)} a month.</p>`;
    } else {
      why = `<p>The most accurate forecast also gave the best plan here. Check the ledger: the months where a plan runs short are where its cost comes from.</p>`;
    }
    $('s3-why').innerHTML = why;
  }

  // ------------------------------------------------------------ step 4
  function forecasterFor(k, S, H) {
    return k === 'DES' ? (a => E.des(a, S.des[0], S.des[1], H).forecast) : k === 'TES' ? (a => E.tes(a, S.tes[0], S.tes[1], S.tes[2], S.N, H).forecast) : null;
  }
  function step4(init) {
    const b = state.base, { R, names, S, A, months, hist, moy, bestEval } = b;
    if (init) $('s4-method').innerHTML = names.map(k => `<option ${k === lowest(R, names) ? 'selected' : ''}>${k}</option>`).join('');
    const k = $('s4-method').value; let mode = $('s4-mode').value;
    const forecaster = forecasterFor(k, S, S.H);
    if (mode === 'hist' && !forecaster) { mode = 'manual'; $('s4-mode').value = 'manual'; }
    $('s4-manual-l').hidden = mode !== 'manual';
    let p, bt = null, reason = '';
    if (mode === 'hist') {
      bt = E.bufferFromHistory(hist, moy, S.H, forecaster, S.plant, 3);
      if (bt.p == null) { p = 0.05; reason = 'Not enough history to backtest; using 5%.'; }
      else {
        p = bt.p;
        reason = `Backtest of ${k} from every earlier forecast origin in the same month of the year (${bt.errs.length} errors, history only). Critical fractile ${f2(S.plant.profit)} ÷ (${f2(S.plant.profit)} + ${f2(S.plant.holding)}) = ${C.fmt(bt.q, 3)} → ${C.fmt(bt.q * 100, 1)}th percentile of the errors = ${f2(bt.pct * 100)}% → p = ${f0(p * 100)}% (rounded up, kept within 1–10%).`;
      }
    } else {
      p = (parseFloat($('s4-p').value) || 0) / 100;
      reason = k === 'Network' ? `The network cannot be backtested here (it would need retraining for every year), so p is set by hand: ${f2(p * 100)}%.` : `p set by hand: ${f2(p * 100)}%.`;
    }
    const tmp = compute(S, hist, A, R.Network ? R.Network.f : null, { k, p });
    b.imp = tmp.imp; b.bt = bt; b.btMethod = k;
    const { plan: plan2, ev: ev2, cost: cost2 } = b.imp, ev1 = R[k].ev;
    $('s4-take').textContent = `Planning ${k} ${f2(p * 100)}% higher changes the cost of its forecast error from ${usd(R[k].cost)} to ${usd(cost2)}.`;
    $('tbl-s4').innerHTML = table(['Plan', 'Profit with actual demand', 'Best possible profit', 'Cost of the forecast error'], [
      [`${k} (original)`, usd(ev1.profit), usd(bestEval.profit), usd(R[k].cost)],
      [`${k}, dₜ = ${C.fmt(1 + p, 3)}·fₜ`, usd(ev2.profit), usd(bestEval.profit), usd(cost2)]], { rowClass: i => i === 1 ? 'best' : '' }) +
      table(['Production Xₜ'].concat(months), [[`${k}`].concat(R[k].plan.X.map(f2)), [`${k} + ${f2(p * 100)}%`].concat(plan2.X.map(f2))]);
    const dSales = (ev2.sold - ev1.sold) * S.plant.profit, dInv = (ev2.held - ev1.held) * S.plant.holding;
    const fp = R[k].f, bestF = E.evaluatePlan(E.solvePlan(fp, S.plant).X, fp, S.plant).profit;
    const alt1 = bestF - E.evaluatePlan(R[k].plan.X, fp, S.plant).profit, alt2 = bestF - E.evaluatePlan(plan2.X, fp, S.plant).profit;
    $('s4-dollars').innerHTML = `<p><strong>Why we expect it to help:</strong> a unit short costs $${f2(S.plant.profit)}, a unit extra $${f2(S.plant.holding)} per month, and ${k} was ${f2(R[k].sc.under)} units under demand. ${reason}</p>` +
      `<p><strong>In dollars:</strong> sales ${sgn(ev2.sold - ev1.sold)} units × $${f2(S.plant.profit)} = ${dusd(dSales)}; inventory ${sgn(ev2.held - ev1.held)} unit-months × $${f2(S.plant.holding)} = ${dusd(-dInv)}; best possible profit unchanged. Change in cost: <strong>${dusd(cost2 - R[k].cost)}</strong>.</p>` +
      `<p><strong>When it would differ:</strong> if demand had equalled the ${k} forecast, the cost would go from ${usd(alt1)} to ${usd(alt2)}: the extra ${f2(p * 100)}% would only add inventory.</p>`;
    $('chart-bt').innerHTML = bt && bt.p != null ? C.histogram({ errs: bt.errs, pct: bt.pct, p }) : '<p class="note">No backtest for this choice.</p>';
    if (!init) { initWhatIf(); sensitivity(); questionBank(); }
  }

  // ------------------------------------------------------------ open question (a)-(d)
  const fmtP = v => Math.abs(v) < 1e-12 ? '0%' : Math.abs(v) >= 0.01 ? C.fmt(v, 4) + '%' : v.toFixed(6) + '%';
  const fmtD = v => Math.abs(v) < 1e-12 ? '$0' : Math.abs(v) >= 0.01 ? '$' + C.fmt(v, 4) : '$' + v.toFixed(6);
  function openQ() {
    const b = state.base, S = settings();
    b.S.setup = S.setup; b.S.whHold = S.whHold;
    b.oq = b.names.map(k => ({ k, q: E.eoqCompare(b.fc[k], b.A, S.setup, S.whHold), pctP: 100 * b.R[k].cost / b.bestEval.profit }));
    const { R, names, A, bestEval, oq: rows, months } = b, H = A.length, Cap = b.S.plant.capacity, pp = b.S.plant;
    const Qs = rows[0].q.Qs, CQs = rows[0].q.CQs, Da = rows[0].q.Da;
    // (a)
    $('oq-a').innerHTML = table(['', 'D (mean of the ' + H + ' months)', 'Q = √(2·A·D ÷ h)'],
      rows.map(r => [`${r.k} forecast (D_f)`, f4(r.q.Df), f4(r.q.Q)]).concat([['Actual (Dₐ → Q*)', f4(Da), f4(Qs)]]), { rowClass: i => i === rows.length ? 'best' : '' }) +
      `<p class="note">A = $${f2(S.setup)} per order, h = $${f2(S.whHold)} per unit-month. Q* = √(2 × ${f2(S.setup)} × ${f4(Da)} ÷ ${f2(S.whHold)}) = ${f4(Qs)}.</p>`;
    // (b)
    $('oq-b').innerHTML = table(['', 'C(Q) = hQ/2 + A·Dₐ/Q', 'Check ½(Q/Q* + Q*/Q)', 'C(Q)/C(Q*)', `Cost_W = ${H}·[C(Q) − C(Q*)]`],
      rows.map(r => [r.k, f4(r.q.CQ), C.fmt(r.q.ratioCheck, 8), C.fmt(r.q.ratio, 8), fmtD(r.q.costW)]).concat([['Q*', f4(CQs), '1', '1', '$0']]), { rowClass: i => i === rows.length ? 'best' : '' }) +
      `<p class="note">The actual demand decides how often the warehouse orders (Dₐ/Q orders per month), so the forecast only moves Q.</p>`;
    // (c)
    $('oq-c').innerHTML = table(['', 'Warehouse Cost_W', `%W of ${H}·C(Q*) = ${f2(H * CQs)}`, 'Plan cost of error (step 3)', `%P of ${f2(bestEval.profit)}`, '%P ÷ %W'],
      rows.map(r => [r.k, fmtD(r.q.costW), fmtP(r.q.pctW), usd(R[r.k].cost), fmtP(r.pctP), r.q.pctW > 1e-12 ? C.fmt(r.pctP / r.q.pctW, 0) + '×' : '–']));
    $('chart-oq').innerHTML = C.logPairs({ rows: rows.map(r => ({ name: r.k, color: COLORS[r.k], w: Math.max(r.q.pctW, 1e-8), p: Math.max(r.pctP, 1e-8) })) });
    $('oq-take').textContent = `The same forecast errors cost the warehouse ${fmtD(Math.min(...rows.map(r => r.q.costW)))}–${fmtD(Math.max(...rows.map(r => r.q.costW)))} but the production plan ${usd(Math.min(...rows.map(r => R[r.k].cost)))}–${usd(Math.max(...rows.map(r => R[r.k].cost)))}.`;
    // (d) explanation + own calculations
    const worst = rows.reduce((a, c) => a.pctP >= c.pctP ? a : c), inv = E.eoqInverse(worst.pctP);
    const capMonths = A.map((a, i) => a > Cap ? months[i] : null).filter(Boolean);
    let d = `<h3>(d) Explain</h3>
      <p><strong>Warehouse:</strong> the EOQ sees only the ${H}-month mean, so errors of opposite sign in different months cancel; Q ∝ √D, so a mean error of e% moves Q by about e/2%; and C(Q) is flat near Q*: C(Q)/C(Q*) − 1 ≈ ½(Q/Q* − 1)². A mean error of a few percent becomes a cost of a few thousandths of a percent.</p>
      <p><strong>Plan:</strong> it feels every month separately. A month planned short is a lost sale worth $${f2(pp.profit)} that later months cannot recover${capMonths.length ? `, and capacity C = ${f0(Cap)} is below actual demand in ${capMonths.join(', ')}, so those months need units built before` : ''}; a month planned long costs $${f2(pp.holding)} per unit-month. Shortage is ${f2(pp.profit / pp.holding)} times more expensive than one month of extra stock.</p>`;
    // d1 inverse
    d += `<h4>Own calculation 1 · How wrong would D_f have to be for the warehouse to lose the ${worst.k} plan's ${fmtP(worst.pctP)}?</h4>
      <p class="formula">½(r + 1/r) = 1 + ${C.fmt(worst.pctP / 100, 6)} = ${C.fmt(1 + worst.pctP / 100, 6)} &nbsp;⇒&nbsp; r = Q/Q* = ${C.fmt(inv.r, 4)} or ${C.fmt(inv.rLow, 4)} &nbsp;⇒&nbsp; D_f/Dₐ = r² = <strong>${C.fmt(inv.high, 2)}</strong> or <strong>${C.fmt(inv.low, 2)}</strong></p>
      <p>The ${worst.k} forecast mean would have to be ${C.fmt(inv.high, 2)} times the actual mean (or ${C.fmt(inv.low * 100, 0)}% of it). Its real mean error is ${sgn(100 * (worst.q.Df / Da - 1))}%.</p>`;
    // d2 curve
    const xs = [0.25, 0.33, 0.5, 0.67, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 2, 3, 4];
    d += `<h4>Own calculation 2 · Warehouse cost for any error in the mean, against each plan's cost</h4>
      <div class="chart">${C.line({ cats: xs.map(x => String(x)), W: 1100, H: 300, yTitle: '% of best',
        series: [{ name: 'Warehouse %W for D_f/Dₐ', values: xs.map(x => 100 * (0.5 * (Math.sqrt(x) + 1 / Math.sqrt(x)) - 1)), color: '#555', width: 2.5 }],
        hlines: rows.map(r => ({ y: r.pctP, color: COLORS[r.k], label: `${r.k} plan %P = ${f2(r.pctP)}%` })) })}</div>
      <p class="note">x axis: forecast mean ÷ actual mean. Your forecasts have D_f/Dₐ = ${rows.map(r => `${r.k} ${C.fmt(r.q.Df / Da, 3)}`).join(', ')}, all near 1, where the curve is almost 0.</p>`;
    // d3 net vs gross
    d += `<h4>Own calculation 3 · What each decision "sees" of the same error</h4>` + table(['Forecast', 'Net error Σ(f − A) (EOQ sees this)', 'Gross error Σ|f − A| (months)', 'Units short Σ(A − f)⁺', 'Units the plan lost', 'Lost × $' + f2(pp.profit)],
      rows.map(r => { const f = R[r.k].f; const net = f.reduce((a, v, i) => a + v - A[i], 0); return [r.k, `${sgn(net)} (${sgn(100 * net / A.reduce((a, v) => a + v, 0))}%)`, f2(R[r.k].sc.mad * H), f2(R[r.k].sc.under), f2(R[r.k].ev.lost), usd(R[r.k].ev.lost * pp.profit)]; }));
    // d4 breakdown
    d += `<h4>Own calculation 4 · Where the plan's cost comes from</h4>` + table(['Plan', `Lost sales: $${f2(pp.profit)} × (ΣL − L*)`, `Inventory: $${f2(pp.holding)} × (ΣI − I*)`, 'Cost of the forecast error', 'Months with lost sales'],
      rows.map(r => { const ev = R[r.k].ev; return [r.k, usd(pp.profit * (ev.lost - bestEval.lost)), usd(pp.holding * (ev.held - bestEval.held)), usd(R[r.k].cost), ev.rows.map((x, i) => x.lost > 0.005 ? `${months[i]} ${f2(x.lost)}` : null).filter(Boolean).join(', ') || 'none']; })) +
      `<p class="note">Best plan: L* = ${f2(bestEval.lost)}, I* = ${f2(bestEval.held)} unit-months. A negative inventory part means the plan holds less stock than the best plan, usually because it ran short.</p>`;
    $('oq-d').innerHTML = d;
  }

  // ------------------------------------------------------------ download (steps)
  function exportCSV() {
    const { R, names, months, A, best, bestEval, imp } = state.base;
    const L = [['section', 'item'].concat(months).join(',')];
    L.push(['data', 'actual'].concat(A).join(','));
    names.forEach(k => L.push(['forecast', k].concat(R[k].f.map(v => v.toFixed(6))).join(',')));
    names.forEach(k => L.push(['plan_X', k].concat(R[k].plan.X.map(v => v.toFixed(6))).join(',')));
    if (imp) L.push(['plan_X', `${imp.k}+${(imp.p * 100).toFixed(2)}%`].concat(imp.plan.X.map(v => v.toFixed(6))).join(','));
    L.push(['plan_X', 'Best'].concat(best.X.map(v => v.toFixed(6))).join(','));
    names.forEach(k => ['sold', 'lost', 'end'].forEach(f => L.push([`eval_${f}`, k].concat(R[k].ev.rows.map(r => r[f].toFixed(6))).join(','))));
    L.push(''); L.push('summary,method,MAD,MAPE_pct,profit,cost_of_error');
    names.forEach(k => L.push(['summary', k, R[k].sc.mad.toFixed(6), R[k].sc.mape.toFixed(6), R[k].ev.profit.toFixed(2), R[k].cost.toFixed(2)].join(',')));
    L.push(['summary', 'Best', '', '', bestEval.profit.toFixed(2), '0'].join(','));
    download(L.join('\n'), 'production_tool_results.csv');
  }
  function download(text, name) {
    const blob = new Blob([text], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  }

  // ============================================================ PRODUCTION MANAGER TOOLS
  /** All plans with a label, their planning demand d, production X and evaluation. */
  function plansOf(res) {
    const out = res.names.map(k => ({ id: k, label: k, d: res.R[k].f, X: res.R[k].plan.X, ev: res.R[k].ev, cost: res.R[k].cost }));
    if (res.imp) out.push({ id: 'Improved', label: `${res.imp.k} + ${f2(res.imp.p * 100)}%`, d: res.imp.d, X: res.imp.plan.X, ev: res.imp.ev, cost: res.imp.cost });
    out.push({ id: 'Best', label: 'Best (d = A)', d: res.A, X: res.best.X, ev: res.bestEval, cost: 0 });
    return out;
  }

  // ------------------------------------------------------------ trace
  function initTrace() {
    const b = state.base, pl = plansOf(b);
    const keep = $('tr-plan').value;
    $('tr-plan').innerHTML = pl.map(p => `<option value="${p.id}">${p.label}</option>`).join('');
    if (pl.some(p => p.id === keep)) $('tr-plan').value = keep;
    const km = $('tr-month').value;
    $('tr-month').innerHTML = b.months.map((m, i) => `<option value="${i}">${b.monthsLong[i]} (month ${i + 1})</option>`).join('');
    if (km) $('tr-month').value = km;
    trace();
  }
  function forecastCard(b, id, t, d) {
    const tau = t + 1, n = b.hist.length;
    if (id === 'Best') return `<p>The best possible plan is solved with the actual demand as if it were known: d<sub>${tau}</sub> = A<sub>${tau}</sub> = <strong>${f2(b.A[t])}</strong>. No real plan can know this; it is the yardstick for the cost of the forecast error.</p>`;
    if (id === 'Improved') return forecastCard(b, b.imp.k, t, null) + `<p>Step 4 plans for slightly more: d<sub>${tau}</sub> = (1 + p)·f<sub>${tau}</sub> = ${C.fmt(1 + b.imp.p, 3)} × ${f2(b.fc[b.imp.k][t])} = <strong>${f2(d)}</strong>.</p>`;
    if (id === 'DES') {
      const x = b.det.DES, a = b.S.des;
      return `<p>Holt's method, run over the ${n} months of history only (α = ${a[0]}, β = ${a[1]}), starting from F₁ = A₁ = ${f2(x.start)}, T₁ = 0:</p>
        <p class="formula">Fₜ = αAₜ + (1 − α)(Fₜ₋₁ + Tₜ₋₁) &nbsp;&nbsp; Tₜ = β(Fₜ − Fₜ₋₁) + (1 − β)Tₜ₋₁</p>
        <p>At the end of the history: F = ${f4(x.level)}, T = ${f4(x.trend)}. The forecast τ = ${tau} months ahead:</p>
        <p class="formula">f = F + τT = ${f4(x.level)} + ${tau} × (${f4(x.trend)}) = <strong>${f2(b.fc.DES[t])}</strong></p>
        <p class="note">DES has no season: every month ahead moves by the same trend ${f2(x.trend)}.</p>`;
    }
    if (id === 'TES') {
      const x = b.det.TES, a = b.S.tes;
      return `<p>Multiplicative Winters, run over the ${n} months of history only (α = ${a[0]}, β = ${a[1]}, γ = ${a[2]}, N = ${b.S.N}; start level = mean of the first ${b.S.N} months, trend 0):</p>
        <p class="formula">Fₜ = α·Aₜ/cₜ₋ₙ + (1 − α)(Fₜ₋₁ + Tₜ₋₁) &nbsp; Tₜ = β(Fₜ − Fₜ₋₁) + (1 − β)Tₜ₋₁ &nbsp; cₜ = γ·Aₜ/Fₜ + (1 − γ)cₜ₋ₙ</p>
        <p>At the end of the history: level F = ${f4(x.level)}, trend T = ${f4(x.trend)}, season factor for ${b.months[t]} c = ${f4(x.factors[t])}.</p>
        <p class="formula">f = (F + τT)·c = (${f4(x.level)} + ${tau} × ${f4(x.trend)}) × ${f4(x.factors[t])} = <strong>${f2(b.fc.TES[t])}</strong></p>
        <p class="note">A factor above 1 means ${b.months[t]} usually sells above the level; that is how TES sees the peak.</p>`;
    }
    if (id === 'Network') {
      if (!b.netSteps) return `<p>Read from your network_forecast.csv: f<sub>${tau}</sub> = <strong>${f2(b.fc.Network[t])}</strong>. Choose "Train here" to see the inputs the network used.</p>`;
      const st = b.netSteps[t], dm = state.data.months;
      const src = j => j < n ? `actual ${shortMonth(dm[j])} ${dm[j].slice(0, 4)}` : `<em>forecast for ${b.months[j - n]}</em>`;
      return `<p>The network takes 12 inputs of past demand plus 12 month switches (only ${MONTHS[st.month - 1]} = 1), normalized, then Dense 64 ReLU → Dense 64 ReLU → 1 output. It forecasts one month at a time and feeds each forecast back as the newest input:</p>` +
        table(['Input', 'Value', 'Comes from'], st.lags.map((v, j) => [`lag ${j + 1}`, f2(v), src(st.lagIndex[j])])) +
        `<p class="formula">output = <strong>${f2(st.f)}</strong></p>` + (t > 0 ? `<p class="note">${Math.min(t, 12)} of the 12 inputs are the network's own forecasts, so an early error carries into later months.</p>` : '');
    }
    return '';
  }
  function trace() {
    const b = state.base; if (!b) return;
    const pl = plansOf(b), P = pl.find(p => p.id === $('tr-plan').value) || pl[0], t = +$('tr-month').value || 0;
    const S = b.S, pp = S.plant, Cap = pp.capacity, m = b.months, tau = t + 1;
    const map = E.buildAheadMap(P.d, P.X, pp.initialInventory);
    const outs = map.uses.filter(u => u.from === t), ins = map.uses.filter(u => u.to === t);
    const X = P.X[t], dt = P.d[t];
    // production card
    let prod = `<p class="formula">X<sub>${tau}</sub> = <strong>${f2(X)}</strong> &nbsp;·&nbsp; capacity used ${f2(100 * X / Cap)}% of C = ${f0(Cap)}</p>`;
    prod += `<p>Planned demand d<sub>${tau}</sub> = ${f2(dt)}. Of the ${f2(X)} units, ${f2(map.own[t])} are for ${m[t]} itself.</p>`;
    if (outs.length) {
      prod += `<p><strong>Built ahead:</strong> ${outs.map(u => `${f2(u.qty)} units for ${m[u.to]} (held ${u.to - t} month${u.to - t > 1 ? 's' : ''} → $${f2(pp.holding * (u.to - t))} per unit, less than the $${f2(pp.profit)} sale it saves)`).join('; ')}.</p>`;
      const later = [...new Set(outs.map(u => u.to))].map(k => `${m[k]} plans ${f2(P.d[k])} > C`).join(', ');
      prod += `<p>Why: ${later}, so those months cannot make all their own demand. The LP fills the latest earlier months with spare capacity first, because every month earlier costs $${f2(pp.holding)} more per unit.</p>`;
    }
    if (ins.length) prod += `<p><strong>Served from inventory:</strong> ${ins.map(u => `${f2(u.qty)} units ${u.from < 0 ? 'from the starting inventory' : 'built in ' + m[u.from]}`).join('; ')}.</p>`;
    if (Math.abs(X - Cap) < 0.005) prod += `<p>Capacity binds in this month (X = C).</p>`;
    if (map.unmet[t] > 0.005) prod += `<p class="lo">The plan itself gives up ${f2(map.unmet[t])} units of planned demand here: no earlier month had spare capacity worth using.</p>`;
    if (!outs.length && !ins.length && Math.abs(X - dt) < 0.005) prod += `<p>Made to the planned demand: nothing later needs it, and building earlier would only add holding cost.</p>`;
    // month card
    const r = P.ev.rows[t];
    let mon = `<p class="formula">available = carried in + made = ${f2(r.start)} + ${f2(r.made)} = ${f2(r.avail)}</p>
      <p class="formula">sold S = min(A, available) = min(${f2(r.demand)}, ${f2(r.avail)}) = ${f2(r.sold)}</p>
      <p class="formula">lost L = A − S = ${f2(r.lost)} &nbsp;·&nbsp; left I = available − S = ${f2(r.end)}</p>`;
    if (r.lost > 0.005) mon += `<p class="lo">Actual demand ${f2(r.demand)} was above what the plan had available: ${f2(r.lost)} sales lost.</p>`;
    else if (r.end > 0.005) mon += `<p>${f2(r.end)} units carried into ${t + 1 < m.length ? m[t + 1] : 'the next period'}.</p>`;
    // dollars card
    const B = b.bestEval.rows[t], monthP = pp.profit * r.sold - pp.holding * r.end, monthB = pp.profit * B.sold - pp.holding * B.end;
    let cum = 0; for (let k = 0; k <= t; k++) cum += pp.profit * P.ev.rows[k].sold - pp.holding * P.ev.rows[k].end;
    let dol = `<p class="formula">month profit = p·S − h·I = ${f2(pp.profit)} × ${f2(r.sold)} − ${f2(pp.holding)} × ${f2(r.end)} = <strong>${usd(monthP)}</strong></p>
      <p>Running total through ${m[t]}: ${usd(cum)} (whole plan ${usd(P.ev.profit)}).</p>`;
    if (P.id !== 'Best') dol += `<p>The best plan earns ${usd(monthB)} in ${m[t]} (S* = ${f2(B.sold)}, I* = ${f2(B.end)}), so this month adds <strong>${usd(monthB - monthP)}</strong> to the cost of the forecast error (total ${usd(P.cost)}).</p>
      <p class="note">Monthly gaps can be negative: a plan that has not yet built ahead holds less stock than the best plan, and pays for it later.</p>`;
    $('tr-out').innerHTML = `
      <div class="tcard"><h4>1 · How the demand for ${b.monthsLong[t]} was obtained</h4>${forecastCard(b, P.id, t, dt)}</div>
      <div class="tcard"><h4>2 · Why the plan makes X<sub>${tau}</sub> = ${f2(X)}</h4>${prod}</div>
      <div class="tcard"><h4>3 · What happened with the actual demand</h4>${mon}</div>
      <div class="tcard"><h4>4 · What it is worth in dollars</h4>${dol}</div>`;
  }
  function goTrace(id, t) {
    $('tr-plan').value = id; $('tr-month').value = String(t); trace();
    $('sec-trace').scrollIntoView({ behavior: 'smooth' });
  }

  // ------------------------------------------------------------ what if
  const CONDS = {
    cap: { label: 'Capacity C (units/month)', unit: 'units', get: S => S.plant.capacity, set: (S, v) => { S.plant.capacity = v; } },
    profit: { label: 'Net profit per unit p ($)', unit: '$', get: S => S.plant.profit, set: (S, v) => { S.plant.profit = v; } },
    hold: { label: 'Holding cost h ($/unit-month)', unit: '$', get: S => S.plant.holding, set: (S, v) => { S.plant.holding = v; } },
    inv0: { label: 'Inventory at the start (units)', unit: 'units', get: S => S.plant.initialInventory, set: (S, v) => { S.plant.initialInventory = v; } },
    demOne: { label: 'Actual demand in one month (% change)', unit: '%', month: true, get: () => 0 },
    demAll: { label: 'Actual demand in every month (% change)', unit: '%', get: () => 0 },
    buffer: { label: 'Step 4 buffer p (%)', unit: '%', get: () => state.base.imp ? state.base.imp.p * 100 : 5 },
    desA: { label: 'DES α', unit: '', get: S => S.des[0], set: (S, v) => { S.des[0] = v; } },
    tesA: { label: 'TES α', unit: '', get: S => S.tes[0], set: (S, v) => { S.tes[0] = v; } },
    tesG: { label: 'TES γ', unit: '', get: S => S.tes[2], set: (S, v) => { S.tes[2] = v; } },
    setup: { label: 'Warehouse setup cost per order A ($)', unit: '$', get: S => S.setup, set: (S, v) => { S.setup = v; } }
  };
  function initWhatIf() {
    const b = state.base;
    if (!$('wi-cond').options.length) $('wi-cond').innerHTML = Object.entries(CONDS).map(([k, c]) => `<option value="${k}">${c.label}</option>`).join('');
    $('wi-month').innerHTML = b.months.map((m, i) => `<option value="${i}">${m}</option>`).join('');
    const peak = b.A.indexOf(Math.max(...b.A)); $('wi-month').value = String(peak);
    const p = b.S.plant, bp = b.imp ? b.imp.p * 100 : 5;
    const presets = [
      ['Capacity −10%', 'cap', Math.round(p.capacity * 0.9)], ['Capacity +10%', 'cap', Math.round(p.capacity * 1.1)],
      ['Holding cost ×2', 'hold', p.holding * 2], ['Profit per unit −25%', 'profit', p.profit * 0.75],
      ['Start with 100 units', 'inv0', 100], [`${b.months[peak]} demand +10%`, 'demOne', 10, peak],
      ['All demand −5%', 'demAll', -5], [`Buffer ${f0(bp * 2)}%`, 'buffer', bp * 2],
      ['TES α = 0.5', 'tesA', 0.5], ['Setup cost A ×2', 'setup', b.S.setup * 2]
    ];
    $('wi-presets').innerHTML = presets.map((x, i) => `<button type="button" class="chip" data-i="${i}">${x[0]}</button>`).join('');
    $('wi-presets').querySelectorAll('button').forEach(btn => btn.onclick = () => { const x = presets[+btn.dataset.i]; runWhatIf(x[1], x[2], x[3]); });
    condChanged();
    $('wi-out').innerHTML = '<p class="note">Pick a condition and a new value, or click one of the examples.</p>';
  }
  function condChanged() {
    const c = CONDS[$('wi-cond').value];
    $('wi-month-l').hidden = !c.month;
    const k = $('wi-cond').value;
    $('wi-now').textContent = !state.base ? '' : (k === 'demOne' || k === 'demAll') ? 'enter a % change, e.g. 10 or −5' : `now: ${f2(c.get(state.base.S))}${c.unit === '%' ? '%' : ''}`;
  }
  function runWhatIf(cond, val, month) {
    const b = state.base; if (!b) return;
    if (cond) { $('wi-cond').value = cond; condChanged(); $('wi-val').value = val; if (month != null) $('wi-month').value = String(month); }
    cond = $('wi-cond').value; val = parseFloat($('wi-val').value); month = +$('wi-month').value;
    if (!isFinite(val)) { alert('Enter a new value.'); return; }
    const c = CONDS[cond], S2 = clone(b.S);
    let A2 = b.A.slice(), imp = b.imp ? { k: b.imp.k, p: b.imp.p } : null, what;
    if (c.set) { c.set(S2, val); what = `${c.label}: ${f2(c.get(b.S))} → ${f2(val)}`; }
    else if (cond === 'demOne') { A2[month] = b.A[month] * (1 + val / 100); what = `Actual demand in ${b.months[month]}: ${f2(b.A[month])} → ${f2(A2[month])} (${sgn(val)}%)`; }
    else if (cond === 'demAll') { A2 = b.A.map(a => a * (1 + val / 100)); what = `Actual demand in every month ${sgn(val)}%`; }
    else if (cond === 'buffer') { if (imp) imp.p = val / 100; what = `Step 4 buffer on ${imp ? imp.k : '–'}: ${f2(b.imp ? b.imp.p * 100 : 0)}% → ${f2(val)}%`; }
    const net = b.fc.Network || null;
    const n2 = compute(S2, b.hist, A2, net, imp);
    const P1 = plansOf(b), P2 = plansOf(n2);
    const rows = P1.map((p, i) => { const q = P2[i]; return [p.label, usd(p.ev.profit), usd(q.ev.profit), dusd(q.ev.profit - p.ev.profit), `${f2(p.ev.lost)} → ${f2(q.ev.lost)}`, `${f2(p.ev.held)} → ${f2(q.ev.held)}`, p.id === 'Best' ? '–' : `${usd(p.cost)} → ${usd(q.cost)}`]; });
    const top1 = highest(b.R, b.names), top2 = highest(n2.R, n2.names), low1 = lowest(b.R, b.names), low2 = lowest(n2.R, n2.names);
    // production comparison: plans whose X changed
    const xr = [];
    P1.forEach((p, i) => { const q = P2[i]; if (q.X.some((x, j) => Math.abs(x - p.X[j]) > 0.005)) { xr.push([`${p.label} before`].concat(p.X.map(f2))); xr.push([`${p.label} after`].concat(q.X.map((x, j) => f2(x)))); } });
    // decomposition for each plan
    const pp1 = b.S.plant, pp2 = S2.plant;
    const dec = P1.map((p, i) => { const q = P2[i]; const sales = pp2.profit * q.ev.sold - pp1.profit * p.ev.sold, hold = -(pp2.holding * q.ev.held - pp1.holding * p.ev.held); return `<li><strong>${p.label}:</strong> sales ${sgn(q.ev.sold - p.ev.sold)} units → ${dusd(sales)}; holding ${sgn(q.ev.held - p.ev.held)} unit-months → ${dusd(hold)}; profit ${dusd(sales + hold)}.</li>`; }).join('');
    // condition-specific reading
    let note = '';
    if (cond === 'cap') note = `Capacity decides which months must be built ahead. Months whose forecast is above C now — ${b.names.map(k => `${k}: ${n2.R[k].f.map((v, j) => v > val + 1e-9 ? b.months[j] : null).filter(Boolean).join(', ') || 'none'}`).join(' · ')}. The best possible profit moves too (${usd(b.bestEval.profit)} → ${usd(n2.bestEval.profit)}), because perfect foresight also needs capacity.`;
    else if (cond === 'hold' || cond === 'profit') note = `Building ahead pays for p/h = ${f2(pp1.profit / pp1.holding)} → ${f2(pp2.profit / pp2.holding)} months, and the critical fractile p/(p+h) moves from ${C.fmt(pp1.profit / (pp1.profit + pp1.holding), 3)} to ${C.fmt(pp2.profit / (pp2.profit + pp2.holding), 3)}, so the step 4 buffer chosen from history would move as well (the comparison keeps p = ${f2((imp ? imp.p : 0) * 100)}%).` + (cond === 'profit' ? ' Most of the change in profit is the price itself: every unit sold is worth less.' : '');
    else if (cond === 'inv0') note = `The plans are solved again with ${f2(val)} units on hand, so month 1 needs less production; the stock that is not needed early costs $${f2(pp1.holding)} per unit-month until it is sold.`;
    else if (cond === 'demOne' || cond === 'demAll') note = `The plans do not change: they were made from the forecasts before the demand was known. Only the evaluation (sales, lost sales, inventory) and the best possible plan change (${usd(b.bestEval.profit)} → ${usd(n2.bestEval.profit)}).`;
    else if (cond === 'buffer') note = `Only the step 4 plan changes. A bigger buffer turns lost sales ($${f2(pp1.profit)} each) into stock ($${f2(pp1.holding)} per unit-month) until demand stops running above the plan; after that it only adds inventory.`;
    else if (cond.startsWith('des') || cond.startsWith('tes')) note = `The forecast is recomputed from the history with the new setting (MAPE ${low1} lowest → ${low2} lowest); the network forecast stays as it was.`;
    else if (cond === 'setup') note = `Production plans do not change. In the warehouse Q ∝ √A, so every lot size grows by √(${f2(val)}/${f2(b.S.setup)}) = ${C.fmt(Math.sqrt(val / b.S.setup), 4)}, but Q/Q* stays the same, so the percent cost of the forecast error does not change.`;
    const wh = table(['Warehouse', 'Cost_W before', 'Cost_W after', '%W before', '%W after'], b.oq.map((r, i) => [r.k, fmtD(r.q.costW), fmtD(n2.oq[i].q.costW), fmtP(r.q.pctW), fmtP(n2.oq[i].q.pctW)]));
    $('wi-out').innerHTML = `<p class="takeaway">${what}. Highest profit: ${top1}${top2 !== top1 ? ` → <span class="lo">${top2}</span>` : ' (unchanged)'}; lowest MAPE: ${low1}${low2 !== low1 ? ` → ${low2}` : ' (unchanged)'}.</p>` +
      table(['Plan', 'Profit before', 'Profit after', 'Change', 'Lost sales (units)', 'Σ inventory (unit-months)', 'Cost of the forecast error'], rows, { rowClass: i => P1[i].id === 'Best' ? 'best' : '', cellClass: (i, j) => j === 3 ? ((P2[i].ev.profit - P1[i].ev.profit) < -0.004 ? 'lo' : '') : '' }) +
      `<div class="why"><p><strong>What happened:</strong> ${note}</p><ul>${dec}</ul></div>` +
      (xr.length ? '<h4>Production Xₜ that changed</h4>' + table(['Plan'].concat(b.months), xr, { rowClass: i => i % 2 ? 'best' : '' }) : '<p class="note">No production quantity changed.</p>') +
      '<h4>Warehouse (open question)</h4>' + wh;
    $('sec-whatif').scrollIntoView({ behavior: 'smooth' });
  }

  // ------------------------------------------------------------ sensitivity
  function sensitivity() {
    const b = state.base, S = b.S, C0 = S.plant.capacity, net = b.fc.Network || null;
    const facs = []; for (let x = 0.8; x <= 1.2001; x += 0.02) facs.push(+x.toFixed(2));
    const caps = facs.map(x => Math.round(C0 * x));
    const series = {}; b.names.concat(['Best']).forEach(k => series[k] = []);
    caps.forEach(cv => {
      const S2 = clone(S); S2.plant.capacity = cv;
      const ch = E.chain(b.fc, b.A, S2.plant);
      b.names.forEach(k => series[k].push(ch.R[k].ev.profit)); series.Best.push(ch.bestEval.profit);
    });
    $('chart-sens-cap').innerHTML = C.line({ cats: caps.map(String), W: 640, H: 320, yTitle: 'profit with actual demand ($)',
      series: b.names.concat(['Best']).map(k => ({ name: k === 'Best' ? 'Best possible' : k, values: series[k], color: COLORS[k], width: k === 'Best' ? 3 : 2, marker: false })) });
    const i0 = facs.indexOf(1), slope = (series.Best[i0 + 1] - series.Best[i0 - 1]) / (caps[i0 + 1] - caps[i0 - 1]);
    const top = highest(b.R, b.names), slopeTop = (series[top][i0 + 1] - series[top][i0 - 1]) / (caps[i0 + 1] - caps[i0 - 1]);
    // buffer sweep
    const ps = []; for (let x = 0; x <= 15.0001; x += 0.5) ps.push(+x.toFixed(1));
    const bseries = {}, bestP = {};
    b.names.forEach(k => {
      bseries[k] = ps.map(p => { const d = b.fc[k].map(v => v * (1 + p / 100)); return b.bestEval.profit - E.evaluatePlan(E.solvePlan(d, S.plant).X, b.A, S.plant).profit; });
      const mi = bseries[k].indexOf(Math.min(...bseries[k])); bestP[k] = { p: ps[mi], cost: bseries[k][mi] };
    });
    $('chart-sens-buf').innerHTML = C.line({ cats: ps.map(p => p + '%'), W: 640, H: 320, yTitle: 'cost of the forecast error ($)',
      series: b.names.map(k => ({ name: k, values: bseries[k], color: COLORS[k], marker: false })) });
    $('sens-take').innerHTML = `<p><strong>Capacity:</strong> near C = ${f0(C0)}, one more unit of monthly capacity is worth about ${usd(slope)} of best possible profit over the ${b.A.length} months (${usd(slopeTop)} for the ${top} plan). ${slope < 0.01 ? 'Capacity is not what limits profit here.' : `Below C the curves fall fast: lost peak sales cost $${f2(S.plant.profit)} each.`}</p>
      <p><strong>Buffer:</strong> looking back with the actual demand, the cheapest buffer would have been ${b.names.map(k => `${k} ${f2(bestP[k].p)}% (${usd(bestP[k].cost)})`).join(', ')}. ${b.imp ? `Step 4 chose ${f2(b.imp.p * 100)}% for ${b.imp.k} from history only (${usd(b.imp.cost)}).` : ''} The curve is what a manager can not see in advance, which is why step 4 picks p from history with the critical fractile.</p>`;
  }

  // ------------------------------------------------------------ next production plan (real use)
  function initNext() {
    const b = state.base;
    $('nx-method').innerHTML = ['TES', 'DES', 'Network'].map(k => `<option value="${k}">${k === 'Network' ? 'Network (trains on all data)' : k}</option>`).join('');
    $('nx-method').value = lowest(b.R, b.names) === 'DES' ? 'DES' : 'TES';
    if (!$('nx-h').value) $('nx-h').value = 12;
    const n = state.data.months.length;
    $('nx-intro').textContent = `Uses all ${n} months, through ${longMonth(state.data.months[n - 1])}, and plans the months after it, the way a production manager would on the first day of next month.`;
  }
  async function nextPlan() {
    const b = state.base, S = settings(), d = state.data, k = $('nx-method').value, H = Math.round(+$('nx-h').value) || 6;
    const all = d.demand, n = all.length, labels = E.nextMonths(d.months[n - 1], H);
    const plant = clone(S.plant); plant.initialInventory = parseFloat($('nx-inv').value) || 0;
    let f, note = '';
    if (k === 'DES') f = E.des(all, S.des[0], S.des[1], H).forecast;
    else if (k === 'TES') f = E.tes(all, S.tes[0], S.tes[1], S.tes[2], S.N, H).forecast;
    else {
      $('btn-nx').disabled = true; $('nx-take').textContent = 'Training the network on all data…';
      try {
        const moyAll = E.monthOfYear(d.months.concat(labels));
        const r = await window.Network.forecast(all, moyAll, H, { onEpoch: (ep, vl) => $('nx-take').textContent = `Training… epoch ${ep}, validation MAD ${f2(vl)}` });
        f = r.forecast; note = `Network trained on all data (${r.epochs} epochs). `;
      } catch (e) { $('nx-take').textContent = e.message; $('btn-nx').disabled = false; return; }
      $('btn-nx').disabled = false;
    }
    // buffer and risk from the backtest of the method on all data (network: TES errors as a stand-in)
    const btK = k === 'Network' ? 'TES' : k;
    const bt = E.bufferFromHistory(all, E.monthOfYear(d.months), H, forecasterFor(btK, S, H), plant, 3);
    let p;
    if ($('nx-bmode').value === 'hist' && bt.p != null) { p = bt.p; note += `Buffer p = ${f0(p * 100)}%: critical fractile ${C.fmt(bt.q, 3)} of ${bt.errs.length} backtest errors of ${btK}${k === 'Network' ? ' (stand-in for the network)' : ''}. `; }
    else { p = (parseFloat($('nx-p').value) || 0) / 100; note += `Buffer p = ${f2(p * 100)}% set by hand. `; }
    const dPlan = f.map(v => v * (1 + p)), plan = E.solvePlan(dPlan, plant), map = E.buildAheadMap(dPlan, plan.X, plant.initialInventory);
    const short = labels.map(shortMonth);
    const rows = labels.map((lab, t) => {
      const outs = map.uses.filter(u => u.from === t);
      return [longMonth(lab), f2(f[t]), f2(dPlan[t]), f2(plan.X[t]), f2(100 * plan.X[t] / plant.capacity) + '%',
        outs.length ? outs.map(u => `${f2(u.qty)} → ${short[u.to]}`).join(', ') : '–', f2(plan.S[t]), f2(plan.I[t]), usd(plant.holding * plan.I[t]), usd(plant.profit * plan.S[t] - plant.holding * plan.I[t])];
    });
    const tot = (a) => a.reduce((x, v) => x + v, 0);
    rows.push(['Total', f2(tot(f)), f2(tot(dPlan)), f2(tot(plan.X)), f2(100 * tot(plan.X) / (plant.capacity * H)) + '%', f2(tot(plan.X) - tot(dPlan.map((v, t) => Math.min(v, plan.X[t])))), f2(tot(plan.S)), f2(tot(plan.I)), usd(plant.holding * tot(plan.I)), usd(plan.profit)]);
    $('tbl-nx').innerHTML = table(['Month', 'Forecast fₜ', 'Plan for dₜ', 'Produce Xₜ', 'Capacity used', 'Built ahead → for', 'Planned sales', 'Planned end inventory', 'Holding $', 'Planned profit'], rows,
      { rowClass: i => i === H ? 'best' : '', cellClass: (i, j) => j === 3 && i < H && Math.abs(plan.X[i] - plant.capacity) < 0.005 ? 'hi' : '' });
    $('chart-nx').innerHTML = C.buildAhead({ groups: [{ name: k, f: dPlan, X: plan.X }], months: short, capacity: plant.capacity });
    // risk: same plan against demand at backtest error percentiles
    const qs = [[0.10, 'Low (10th percentile)'], [0.50, 'Typical (median)'], [0.90, 'High (90th percentile)']];
    const risk = bt.errs.length >= 6 ? qs.map(([q, lab]) => {
      const e = E.percentile(bt.errs, q), Ad = f.map(v => v * (1 + e)), ev = E.evaluatePlan(plan.X, Ad, plant);
      return [lab, sgn(100 * e) + '%', f2(tot(Ad)), f2(ev.sold), f2(ev.lost), f2(100 * ev.sold / tot(Ad)) + '%', f2(ev.held), usd(ev.profit)];
    }) : [];
    const evF = E.evaluatePlan(plan.X, f, plant);
    risk.unshift(['Forecast exactly right', '0%', f2(tot(f)), f2(evF.sold), f2(evF.lost), f2(100 * evF.sold / tot(f)) + '%', f2(evF.held), usd(evF.profit)]);
    $('tbl-nx-risk').innerHTML = table(['If demand comes in…', 'Error (A − f)/f', 'Demand', 'Sold', 'Lost', 'Fill rate', 'Σ inventory', 'Profit'], risk) +
      `<p class="note">Same production plan, demand moved by the ${btK} backtest error percentiles (history only). This is the range a manager should expect, not a promise.</p>`;
    const binding = labels.map((l, t) => Math.abs(plan.X[t] - plant.capacity) < 0.005 ? short[t] : null).filter(Boolean);
    const hi = risk.length > 3 ? risk[3] : null, lo = risk.length > 3 ? risk[1] : null;
    const riskTxt = !hi ? '' : parseFloat(hi[4].replace(/,/g, '')) > 0.005 ? `If demand comes in high (90th percentile), the plan loses ${hi[4]} units (fill rate ${hi[5]}); add buffer or capacity in the peak to protect them.` : `Even if demand comes in high (90th percentile) nothing is lost; if it comes in low (10th), inventory rises to ${lo[6]} unit-months (${usd(plant.holding * parseFloat(lo[6].replace(/,/g, '')))}).`;
    $('nx-take').innerHTML = `${note}Produce ${plan.X.map((x, t) => `${short[t]} ${f0(x)}`).join(', ')}. ${binding.length ? `Capacity is full in ${binding.join(', ')}. ` : 'Capacity never binds. '}${riskTxt}`;
    state.next = { labels, f, dPlan, plan, k, p, plant };
    $('btn-nx-csv').hidden = false;
  }
  function exportNext() {
    const x = state.next; if (!x) return;
    const L = ['month,forecast,plan_for,produce,capacity,end_inventory,planned_sales'];
    x.labels.forEach((l, t) => L.push([l, x.f[t].toFixed(4), x.dPlan[t].toFixed(4), x.plan.X[t].toFixed(4), x.plant.capacity, x.plan.I[t].toFixed(4), x.plan.S[t].toFixed(4)].join(',')));
    download(L.join('\n'), `production_schedule_${x.k}.csv`);
  }

  // ------------------------------------------------------------ question bank
  function questionBank() {
    const b = state.base; if (!b) return;
    const { R, names, months, A, S } = b, low = lowest(R, names), top = highest(R, names);
    const worst = names.reduce((a, c) => R[a].cost >= R[c].cost ? a : c);
    const bigErr = R[low].f.map((v, i) => Math.abs(v - A[i])).reduce((bi, v, i, arr) => v > arr[bi] ? i : bi, 0);
    const ba = R[top].plan.X.map((x, i) => x - R[top].f[i]), baM = ba.indexOf(Math.max(...ba));
    const lostW = R[worst].ev.rows.map(r => r.lost), lostM = lostW.indexOf(Math.max(...lostW));
    const peak = A.indexOf(Math.max(...A)), Cap = S.plant.capacity, bp = b.imp ? b.imp.p * 100 : 5;
    const Q = [];
    Q.push(['how', `How was the ${low} forecast for ${months[bigErr]} (${f2(R[low].f[bigErr])}) obtained?`, () => goTrace(low, bigErr)]);
    if (b.netSteps) Q.push(['how', `How did the network forecast ${months[months.length - 1]} without knowing the actual demand of ${months.slice(0, -1).join(', ')}?`, () => goTrace('Network', months.length - 1)]);
    Q.push(['how', `How is the best possible profit of ${usd(b.bestEval.profit)} obtained, and why is it not ${usd(S.plant.profit * A.reduce((a, v) => a + v, 0))}?`, () => goTrace('Best', peak)]);
    if (b.imp) Q.push(['how', `How was the buffer of ${f2(b.imp.p * 100)}% for ${b.imp.k} chosen?`, () => $('sec-s4').scrollIntoView({ behavior: 'smooth' })]);
    if (ba[baM] > 0.005) Q.push(['why', `Why does the ${top} plan make ${f2(R[top].plan.X[baM])} in ${months[baM]} when its forecast is only ${f2(R[top].f[baM])}?`, () => goTrace(top, baM)]);
    Q.push(['why', low === top ? `Why does the lowest MAPE (${low}) also give the highest profit here?` : `Why does ${low} have the lowest MAPE but ${top} the highest profit?`, () => $('s3-why').scrollIntoView({ behavior: 'smooth' })]);
    if (lostW[lostM] > 0.005) Q.push(['why', `Why does the ${worst} plan lose ${f2(lostW[lostM])} sales in ${months[lostM]}?`, () => goTrace(worst, lostM)]);
    Q.push(['why', `Why do the same forecast errors cost the warehouse so much less than the plan?`, () => $('oq-d').scrollIntoView({ behavior: 'smooth' })]);
    Q.push(['whatif', `What if capacity were ${f0(Cap * 0.9)} instead of ${f0(Cap)}?`, () => runWhatIf('cap', Math.round(Cap * 0.9))]);
    Q.push(['whatif', `What if holding a unit cost $${f2(S.plant.holding * 2)} per month?`, () => runWhatIf('hold', S.plant.holding * 2)]);
    Q.push(['whatif', `What if actual demand in ${months[peak]} had been 10% higher?`, () => runWhatIf('demOne', 10, peak)]);
    Q.push(['whatif', `What if the plant had started with 100 units in stock?`, () => runWhatIf('inv0', 100)]);
    if (b.imp) Q.push(['whatif', `What if the buffer were ${f0(bp * 2)}% instead of ${f2(bp)}%?`, () => runWhatIf('buffer', bp * 2)]);
    Q.push(['whatif', `What if the setup cost per order doubled in the warehouse?`, () => runWhatIf('setup', S.setup * 2)]);
    const title = { how: 'How did you obtain…', why: 'Why does … have this value?', whatif: 'What would change if…' };
    $('ask-list').innerHTML = ['how', 'why', 'whatif'].map(t => `<div class="qcol"><h3>${title[t]}</h3>` +
      Q.map((q, i) => q[0] === t ? `<button type="button" class="q" data-i="${i}">${q[1]}</button>` : '').join('') + '</div>').join('');
    $('ask-list').querySelectorAll('button').forEach(btn => btn.onclick = () => Q[+btn.dataset.i][2]());
  }

  // ------------------------------------------------------------ wiring
  function readFile(file, cb) { const r = new FileReader(); r.onload = () => cb(String(r.result)); r.readAsText(file); }
  function loadText(text, name) {
    try { const d = E.parseCSV(text); d.name = name; setData(d); }
    catch (e) { alert(e.message); }
  }
  $('file').onchange = e => { const f = e.target.files[0]; if (f) readFile(f, t => loadText(t, f.name)); };
  const drop = $('drop');
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) readFile(f, t => loadText(t, f.name)); });
  $('btn-example').onclick = () => setData(exampleSeries());
  $('horizon').onchange = drawSeries;
  const netNote = () => {
    const v = document.querySelector('input[name=net]:checked').value;
    $('net-info').textContent = v === 'train' ? 'Trains in your browser when you press Run (about 10–30 s). Close to, not identical with, a Keras/Colab run.' : v === 'file' ? (state.netFile ? $('net-info').textContent : 'Choose your file.') : 'Steps 1–4 will compare DES and TES only.';
  };
  document.querySelectorAll('input[name=net]').forEach(r => r.onchange = () => { if (r.value === 'file' && r.checked) $('netfile').click(); netNote(); });
  $('netfile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    readFile(f, t => {
      try {
        const lines = t.replace(/\r/g, '').trim().split('\n'), head = lines[0].toLowerCase().split(',');
        let col = head.findIndex(h => h.includes('forecast')); const start = col >= 0 ? 1 : 0; if (col < 0) col = head.length - 1;
        state.netFile = lines.slice(start).map(l => parseFloat(l.split(',')[col])).filter(v => isFinite(v));
        $('net-info').textContent = `${f.name}: ${state.netFile.length} values loaded (${state.netFile.map(v => f2(v)).join(', ')}).`;
      } catch (err) { alert('Could not read that file.'); }
    });
  };
  $('btn-run').onclick = run;
  $('btn-s4').onclick = () => step4(false);
  $('s4-method').onchange = () => step4(false);
  $('s4-mode').onchange = () => step4(false);
  $('btn-oq').onclick = () => { openQ(); questionBank(); };
  $('btn-csv').onclick = exportCSV;
  $('tr-plan').onchange = trace; $('tr-month').onchange = trace;
  $('wi-cond').onchange = condChanged; $('btn-wi').onclick = () => runWhatIf();
  $('btn-nx').onclick = nextPlan; $('btn-nx-csv').onclick = exportNext;
  $('nx-bmode').onchange = () => $('nx-p-l').hidden = $('nx-bmode').value !== 'manual';
  netNote();
  setData(exampleSeries());
})();
