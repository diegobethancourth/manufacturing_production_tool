/* Page logic: read the data and settings, run the four steps and the open question, draw tables and charts. */
(function () {
  'use strict';
  const E = window.Engine, C = window.Charts;
  const $ = id => document.getElementById(id);
  const f2 = v => C.fmt(v, 2), f0 = v => C.fmt(v, 0), usd = v => (v < 0 ? '−$' : '$') + C.fmt(Math.abs(v), 2);
  const COLORS = { DES: '#78BE20', TES: '#00A3E0', Network: '#B88600', Best: '#8C1D40' };
  const state = { data: null, netFile: null, netTrained: null, res: null, ledger: null };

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

  // ------------------------------------------------------------ settings
  function settings() {
    const num = id => parseFloat($(id).value);
    return {
      plant: { capacity: num('cap'), profit: num('profit'), holding: num('hold'), initialInventory: num('inv0') || 0 },
      H: Math.round(num('horizon')),
      des: [num('des-a'), num('des-b')], tes: [num('tes-a'), num('tes-b'), num('tes-g')], N: Math.round(num('tes-n')),
      net: document.querySelector('input[name=net]:checked').value
    };
  }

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
      series: [{ name: 'history', values: d.demand.map((v, i) => i < n - H ? v : NaN), color: '#1F77B4', width: 1.4, marker: false },
               { name: 'set aside (actual demand Aₜ)', values: d.demand.map((v, i) => i >= n - H - 1 ? v : NaN), color: '#FF7F0E', width: 1.8, marker: false }]
    });
  }

  // ------------------------------------------------------------ table helper
  function table(head, rows, opts = {}) {
    let h = '<table><thead><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr></thead><tbody>';
    rows.forEach((r, i) => {
      const cls = (opts.rowClass && opts.rowClass(i)) || '';
      h += `<tr class="${cls}">` + r.map((c, j) => `<td class="${(opts.cellClass && opts.cellClass(i, j)) || ''}">${c}</td>`).join('') + '</tr>';
    });
    return h + '</tbody></table>';
  }

  // ------------------------------------------------------------ run
  async function run() {
    if (!state.data) setData(exampleSeries());
    const S = settings(), d = state.data, n = d.demand.length, H = S.H;
    if (n < 2 * S.N + H + 1) { alert(`Need at least ${2 * S.N + H + 1} months of data.`); return; }
    const hist = d.demand.slice(0, n - H), A = d.demand.slice(n - H), months = d.months.slice(n - H).map(shortMonth);
    const moy = E.monthOfYear(d.months);
    const fc = {};
    fc.DES = E.des(hist, S.des[0], S.des[1], H).forecast;
    const tesRes = E.tes(hist, S.tes[0], S.tes[1], S.tes[2], S.N, H);
    fc.TES = tesRes.forecast;
    const desRes = E.des(hist, S.des[0], S.des[1], H);
    if (S.net === 'file') {
      if (!state.netFile || state.netFile.length < H) { alert('Choose your network_forecast.csv first (it needs ' + H + ' values).'); return; }
      fc.Network = state.netFile.slice(0, H);
    } else if (S.net === 'train') {
      if (!state.netTrained || state.netTrained.key !== n + '|' + H) {
        $('btn-run').disabled = true;
        try {
          $('net-info').textContent = 'Loading TensorFlow.js and training…';
          const r = await window.Network.forecast(hist, moy, H, { onEpoch: (ep, vl, best) => $('net-info').textContent = `Training… epoch ${ep}, validation MAD ${f2(vl)} (best ${f2(best)})` });
          state.netTrained = { key: n + '|' + H, ...r };
        } catch (e) { $('net-info').textContent = e.message; $('btn-run').disabled = false; return; }
        $('btn-run').disabled = false;
      }
      fc.Network = state.netTrained.forecast;
      $('net-info').textContent = `Trained: ${state.netTrained.epochs} epochs, best validation MAD ${f2(state.netTrained.bestVal)} units.`;
    }
    const names = Object.keys(fc);
    const best = E.solvePlan(A, S.plant), bestEval = E.evaluatePlan(best.X, A, S.plant);
    const R = {};
    names.forEach(k => {
      const sc = E.score(fc[k], A), plan = E.solvePlan(fc[k], S.plant), ev = E.evaluatePlan(plan.X, A, S.plant);
      R[k] = { f: fc[k], sc, plan, ev, cost: bestEval.profit - ev.profit };
    });
    state.res = { S, hist, A, months, moy, R, names, best, bestEval, desRes, tesRes };
    $('results').hidden = false;
    step1(); step2(); step3(names.find(k => k === 'TES') || names[0]); step4(true); openQ();
    $('sec-s1').scrollIntoView({ behavior: 'smooth' });
  }
  const shortMonth = m => { const x = /^(\d{4})[-/](\d{1,2})/.exec(m); return x ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+x[2] - 1] : m; };

  // ------------------------------------------------------------ step 1
  function step1() {
    const { R, names, A, months, S, desRes } = state.res;
    const low = names.reduce((a, b) => R[a].sc.mape <= R[b].sc.mape ? a : b);
    $('s1-take').textContent = `${low} has the lowest MAPE (${f2(R[low].sc.mape)}%).` + (R.DES ? ` DES ends June with a trend of ${f2(desRes.trend)} units/month and has no season.` : '');
    $('chart-fc').innerHTML = C.line({
      cats: months, yTitle: 'units per month',
      series: [{ name: 'Actual Aₜ', values: A, color: '#111', width: 3 }].concat(names.map(k => ({ name: k, values: R[k].f, color: COLORS[k] }))),
      hlines: [{ y: S.plant.capacity, color: '#8C1D40', label: `Capacity C = ${f0(S.plant.capacity)}` }]
    });
    const rows = months.map((m, i) => [m, f2(A[i])].concat(names.map(k => f2(R[k].f[i]))));
    rows.push(['MAD', ''].concat(names.map(k => f2(R[k].sc.mad))));
    rows.push(['MAPE', ''].concat(names.map(k => f2(R[k].sc.mape) + '%')));
    rows.push(['Units under', ''].concat(names.map(k => f2(R[k].sc.under))));
    rows.push(['Units over', ''].concat(names.map(k => f2(R[k].sc.over))));
    $('tbl-fc').innerHTML = table(['Month', 'Actual Aₜ'].concat(names), rows, {
      cellClass: (i, j) => i === months.length + 1 && names[j - 2] === low ? 'hi' : '',
      rowClass: i => i >= months.length ? 'best' : ''
    });
  }

  // ------------------------------------------------------------ step 2
  function step2() {
    const { R, names, months, S, best, A } = state.res, Cap = S.plant.capacity;
    const groups = names.filter(k => R[k].plan.X.some((x, i) => Math.abs(x - R[k].f[i]) > 0.005));
    const shown = groups.length ? groups : names.slice(0, 2);
    $('chart-build').innerHTML = C.buildAhead({ groups: shown.map(k => ({ name: k, f: R[k].f, X: R[k].plan.X })), months, capacity: Cap });
    $('build-key').innerHTML = `<span class="swatch" style="background:#D9D9D9"></span>grey + <span class="swatch" style="background:#FFC627"></span>gold = production Xₜ · grey + <span class="swatch" style="background:#F4C7C3;border:1px solid #C0392B"></span>red = forecast fₜ · dashed = capacity C = ${f0(Cap)}`;
    const desc = (f, X) => {
      const above = [], ahead = []; let ta = 0, tb = 0;
      f.forEach((v, i) => {
        if (v - X[i] > 0.005) { above.push(`${months[i]} ${f2(v - X[i])}`); ta += v - X[i]; }
        if (X[i] - v > 0.005) { ahead.push(`${months[i]} ${f2(X[i] - v)}`); tb += X[i] - v; }
      });
      return [above.join(' + ') || 'never above C', ahead.join(' + ') || '–', f2(tb)];
    };
    const rows = names.map(k => [k].concat(desc(R[k].f, R[k].plan.X)));
    rows.push(['Best (d = A)'].concat(desc(A, best.X)));
    $('tbl-build').innerHTML = table(['Plan', 'Above C (not met in its month)', 'Built ahead', 'Total built ahead'], rows, { rowClass: i => i === names.length ? 'best' : '' });
    const prow = names.map(k => [k].concat(R[k].plan.X.map(f2)));
    prow.push(['Best (d = A)'].concat(best.X.map(f2)));
    const all = names.map(k => R[k]);
    $('tbl-plan').innerHTML = '<h3 class="note">Production Xₜ of each plan (highlighted: months that make more than their forecast)</h3>' +
      table(['Production Xₜ'].concat(months), prow, {
        rowClass: i => i === names.length ? 'best' : '',
        cellClass: (i, j) => { if (j === 0) return ''; const f = i < names.length ? all[i].f[j - 1] : A[j - 1]; const X = i < names.length ? all[i].plan.X[j - 1] : best.X[j - 1]; return X - f > 0.005 ? 'hi' : ''; }
      });
    const p = S.plant;
    $('s2-take').textContent = `A unit built early costs $${f2(p.holding)} per month and saves a $${f2(p.profit)} sale, so building ahead pays for up to ${f2(p.profit / p.holding)} months; holding still costs, so the LP builds as late as possible.`;
  }

  // ------------------------------------------------------------ step 3
  function step3(sel) {
    const { R, names, months, S, bestEval, best } = state.res;
    state.ledger = sel;
    const low = names.reduce((a, b) => R[a].sc.mape <= R[b].sc.mape ? a : b);
    const top = names.reduce((a, b) => R[a].ev.profit >= R[b].ev.profit ? a : b);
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
    }) + `<p class="note">Best possible profit (plan solved with dₜ = Aₜ): <strong>${usd(bestEval.profit)}</strong>; it still loses ${f2(bestEval.lost)} units and holds ${f2(bestEval.held)} unit-months. Cost of the forecast error = best possible profit − profit of the plan = $${f2(S.plant.profit)} × (ΣL − ${f2(bestEval.lost)}) + $${f2(S.plant.holding)} × (ΣI − ${f2(bestEval.held)}).</p>`;
    $('ledger-tabs').innerHTML = names.concat(['Best']).map(k => `<button type="button" data-k="${k}" class="${k === sel ? 'on' : ''}">${k === 'Best' ? 'Best (d = A)' : k}</button>`).join('');
    $('ledger-tabs').querySelectorAll('button').forEach(b => b.onclick = () => step3(b.dataset.k));
    const ev = sel === 'Best' ? bestEval : R[sel].ev;
    $('chart-ledger').innerHTML = C.ledger({ rows: ev.rows, months, capacity: S.plant.capacity });
    $('tbl-ledger').innerHTML = table(['Month', 'In', 'Made Xₜ', 'Available', 'Demand Aₜ', 'Sold Sₜ', 'Lost', 'Left Iₜ'],
      ev.rows.map((r, i) => [months[i], f2(r.start), f2(r.made), f2(r.avail), f2(r.demand), f2(r.sold), f2(r.lost), f2(r.end)])
        .concat([['Total', '', '', '', '', f2(ev.sold), f2(ev.lost), f2(ev.held)]]),
      { rowClass: i => i === ev.rows.length ? 'best' : '', cellClass: (i, j) => j === 6 && i < ev.rows.length && ev.rows[i].lost > 0.005 ? 'lo' : '' }) +
      `<p class="note">Available = carried in + made · sold = smaller of demand and available · lost = demand − sold · left = available − sold. Profit = ${f2(S.plant.profit)} × ${f2(ev.sold)} − ${f2(S.plant.holding)} × ${f2(ev.held)} = <strong>${usd(ev.profit)}</strong>.</p>`;
    // why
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
  function step4(init) {
    const st = state.res, { R, names, S, A, months, hist, moy, bestEval } = st;
    if (init) {
      const low = names.reduce((a, b) => R[a].sc.mape <= R[b].sc.mape ? a : b);
      $('s4-method').innerHTML = names.map(k => `<option ${k === low ? 'selected' : ''}>${k}</option>`).join('');
    }
    const k = $('s4-method').value, mode = $('s4-mode').value;
    $('s4-manual-l').hidden = mode !== 'manual';
    let p, bt = null, reason = '';
    const forecaster = k === 'DES' ? (a => E.des(a, S.des[0], S.des[1], S.H).forecast) : k === 'TES' ? (a => E.tes(a, S.tes[0], S.tes[1], S.tes[2], S.N, S.H).forecast) : null;
    if (mode === 'hist' && forecaster) {
      bt = E.bufferFromHistory(hist, moy, S.H, forecaster, S.plant, 3);
      if (bt.p == null) { p = 0.05; reason = 'Not enough history to backtest; using 5%.'; }
      else {
        p = bt.p;
        reason = `Backtest of ${k} from every earlier forecast origin in the same month of the year (${bt.errs.length} errors, history only). Critical fractile ${f2(S.plant.profit)} ÷ (${f2(S.plant.profit)} + ${f2(S.plant.holding)}) = ${C.fmt(bt.q, 3)} → ${C.fmt(bt.q * 100, 1)}th percentile of the errors = ${f2(bt.pct * 100)}% → p = ${f0(p * 100)}% (rounded up, kept within 1–10%).`;
      }
    } else {
      p = (parseFloat($('s4-p').value) || 0) / 100;
      reason = mode === 'hist' ? `The network cannot be backtested here (it would need retraining for every year), so p is set by hand: ${f2(p * 100)}%.` : `p set by hand: ${f2(p * 100)}%.`;
      if (mode === 'hist') { $('s4-mode').value = 'manual'; $('s4-manual-l').hidden = false; }
    }
    const fNew = R[k].f.map(v => v * (1 + p));
    const plan2 = E.solvePlan(fNew, S.plant), ev2 = E.evaluatePlan(plan2.X, A, S.plant), ev1 = R[k].ev;
    const cost2 = bestEval.profit - ev2.profit;
    $('s4-take').textContent = `Planning ${k} ${f2(p * 100)}% higher changes the cost of its forecast error from ${usd(R[k].cost)} to ${usd(cost2)}.`;
    $('tbl-s4').innerHTML = table(['Plan', 'Profit with actual demand', 'Best possible profit', 'Cost of the forecast error'], [
      [`${k} (original)`, usd(ev1.profit), usd(bestEval.profit), usd(R[k].cost)],
      [`${k}, dₜ = ${C.fmt(1 + p, 3)}·fₜ`, usd(ev2.profit), usd(bestEval.profit), usd(cost2)]], { rowClass: i => i === 1 ? 'best' : '' }) +
      table(['Production Xₜ'].concat(months), [[`${k}`].concat(R[k].plan.X.map(f2)), [`${k} + ${f2(p * 100)}%`].concat(plan2.X.map(f2))]);
    // dollars + condition
    const dSales = (ev2.sold - ev1.sold) * S.plant.profit, dInv = (ev2.held - ev1.held) * S.plant.holding;
    const fp = R[k].f, bestF = E.evaluatePlan(E.solvePlan(fp, S.plant).X, fp, S.plant).profit;
    const alt1 = bestF - E.evaluatePlan(R[k].plan.X, fp, S.plant).profit, alt2 = bestF - E.evaluatePlan(plan2.X, fp, S.plant).profit;
    $('s4-dollars').innerHTML = `<p><strong>Why we expect it to help:</strong> a unit short costs $${f2(S.plant.profit)}, a unit extra $${f2(S.plant.holding)} per month, and ${k} was ${f2(R[k].sc.under)} units under demand. ${reason}</p>` +
      `<p><strong>In dollars:</strong> sales ${ev2.sold >= ev1.sold ? '+' : ''}${f2(ev2.sold - ev1.sold)} units × $${f2(S.plant.profit)} = ${usd(dSales)}; inventory ${ev2.held >= ev1.held ? '+' : ''}${f2(ev2.held - ev1.held)} unit-months × $${f2(S.plant.holding)} = ${usd(-dInv)}; best possible profit unchanged. Change in cost: <strong>${usd(cost2 - R[k].cost)}</strong>.</p>` +
      `<p><strong>When it would differ:</strong> if demand had equalled the ${k} forecast, the cost would go from ${usd(alt1)} to ${usd(alt2)}: the extra ${f2(p * 100)}% would only add inventory.</p>`;
    $('chart-bt').innerHTML = bt && bt.p != null ? C.histogram({ errs: bt.errs, pct: bt.pct, p }) : '<p class="note">No backtest for this choice.</p>';
  }

  // ------------------------------------------------------------ open question
  function openQ() {
    const { R, names, A, bestEval } = state.res, setup = parseFloat($('eoq-a').value), h = parseFloat($('eoq-h').value), H = A.length;
    const rows = names.map(k => ({ k, q: E.eoqCompare(R[k].f, A, setup, h), pctP: 100 * R[k].cost / bestEval.profit }));
    const Qs = rows[0].q.Qs, CQs = rows[0].q.CQs;
    const fmtP = v => v === 0 ? '0%' : v >= 0.01 ? C.fmt(v, 4) + '%' : v.toFixed(6) + '%';
    const fmtD = v => Math.abs(v) >= 0.01 ? '$' + C.fmt(v, 4) : '$' + v.toFixed(6);
    const T = [['(a) D = mean of the ' + H + ' months'].concat(rows.map(r => C.fmt(r.q.Df, 4)), C.fmt(rows[0].q.Da, 4)),
      ['(a) Q = √(2·A·D ÷ h)'].concat(rows.map(r => C.fmt(r.q.Q, 4)), 'Q* = ' + C.fmt(Qs, 4)),
      ['(b) C(Q) = hQ/2 + A·Dₐ/Q'].concat(rows.map(r => C.fmt(r.q.CQ, 4)), C.fmt(CQs, 4)),
      ['(b) Check: ½(Q/Q* + Q*/Q)'].concat(rows.map(r => C.fmt(r.q.ratioCheck, 8)), '1'),
      [`(b) Cost_W = ${H}·[C(Q) − C(Q*)]`].concat(rows.map(r => fmtD(r.q.costW)), '$0'),
      [`(c) %W = Cost_W ÷ ${C.fmt(H * CQs, 2)}`].concat(rows.map(r => fmtP(r.q.pctW)), '0%'),
      ['(c) Plan cost of error (step 3)'].concat(rows.map(r => usd(R[r.k].cost)), '$0'),
      [`(c) %P = cost ÷ ${C.fmt(bestEval.profit, 2)}`].concat(rows.map(r => fmtP(r.pctP)), '0%')];
    $('tbl-oq').innerHTML = table(['Step (formula)'].concat(names, 'Actual (Dₐ, Q*)'), T, { cellClass: (i, j) => j === names.length + 1 ? 'hi' : '' });
    $('chart-oq').innerHTML = C.logPairs({ rows: rows.map(r => ({ name: r.k, color: COLORS[r.k], w: Math.max(r.q.pctW, 1e-8), p: Math.max(r.pctP, 1e-8) })) });
    const worst = rows.reduce((a, b) => a.pctP >= b.pctP ? a : b), inv = E.eoqInverse(worst.pctP);
    const ratios = rows.filter(r => r.q.pctW > 0).map(r => `${r.k} ${C.fmt(r.pctP / r.q.pctW, 0)}×`).join(', ');
    $('oq-take').textContent = `The same forecast errors cost the warehouse ${fmtD(Math.min(...rows.map(r => r.q.costW)))}–${fmtD(Math.max(...rows.map(r => r.q.costW)))} but the plan ${usd(Math.min(...rows.map(r => R[r.k].cost)))}–${usd(Math.max(...rows.map(r => R[r.k].cost)))}.`;
    $('oq-why').innerHTML = `<p><strong>Plan ÷ warehouse (in percent):</strong> ${ratios}.</p>` +
      `<p><strong>Why:</strong> the EOQ sees only the ${H}-month mean, so monthly errors cancel; Q ∝ √D halves the error; and C(Q) is flat at Q*: C(Q)/C(Q*) − 1 ≈ ½(Q/Q* − 1)². The plan feels every month, capacity can bind, and a unit short costs a whole sale.</p>` +
      `<p><strong>How wrong would the forecast mean have to be</strong> for the warehouse to lose the ${worst.k} plan's ${fmtP(worst.pctP)}? ½(r + 1/r) = ${C.fmt(1 + worst.pctP / 100, 4)} → r = ${C.fmt(inv.r, 3)} or ${C.fmt(inv.rLow, 3)}, so D_f/Dₐ = r² = <strong>${C.fmt(inv.high, 2)}</strong> or <strong>${C.fmt(inv.low, 2)}</strong>.</p>`;
    state.res.oq = rows;
  }

  // ------------------------------------------------------------ CSV export
  function exportCSV() {
    const { R, names, months, A, best, bestEval } = state.res;
    const L = [['section', 'item'].concat(months).join(',')];
    L.push(['data', 'actual'].concat(A).join(','));
    names.forEach(k => L.push(['forecast', k].concat(R[k].f.map(v => v.toFixed(6))).join(',')));
    names.forEach(k => L.push(['plan_X', k].concat(R[k].plan.X.map(v => v.toFixed(6))).join(',')));
    L.push(['plan_X', 'Best'].concat(best.X.map(v => v.toFixed(6))).join(','));
    names.forEach(k => ['sold', 'lost', 'end'].forEach(f => L.push([`eval_${f}`, k].concat(R[k].ev.rows.map(r => r[f].toFixed(6))).join(','))));
    L.push(''); L.push('summary,method,MAD,MAPE_pct,profit,cost_of_error');
    names.forEach(k => L.push(['summary', k, R[k].sc.mad.toFixed(6), R[k].sc.mape.toFixed(6), R[k].ev.profit.toFixed(2), R[k].cost.toFixed(2)].join(',')));
    L.push(['summary', 'Best', '', '', bestEval.profit.toFixed(2), '0'].join(','));
    const blob = new Blob([L.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'production_tool_results.csv'; a.click();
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
  document.querySelectorAll('input[name=net]').forEach(r => r.onchange = () => {
    if (r.value === 'file' && r.checked) $('netfile').click();
    $('net-info').textContent = r.value === 'train' ? 'Trains in your browser when you press Run (about 10–30 s). Results are close to, not identical with, a Keras/Colab run.' : '';
  });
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
  $('btn-oq').onclick = openQ;
  $('btn-csv').onclick = exportCSV;
  setData(exampleSeries());
})();
