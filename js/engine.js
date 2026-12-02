/*
 * Manufacturing production tool: calculation engine.
 * Forecast -> plan (aggregate planning LP) -> evaluate against actual demand -> improve,
 * plus the EOQ comparison. Pure JavaScript, no dependencies, works in the browser and in Node.
 * Methods follow MFG 510 (Lectures 1, 3 and 4).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------------------------------------------------------------- data
  /** Parse a CSV with a demand column (and optionally a month column). */
  function parseCSV(text) {
    const lines = text.replace(/\r/g, '').split('\n').map(l => l.trim()).filter(l => l.length);
    if (!lines.length) throw new Error('The file is empty.');
    const sep = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
    const head = lines[0].split(sep).map(h => h.trim().replace(/^"|"$/g, '').toLowerCase());
    let iDem = head.indexOf('demand'), iMon = head.indexOf('month'), start = 1;
    if (iDem < 0) {
      // no header: one column of numbers, or month,value
      const first = lines[0].split(sep);
      if (isNaN(parseFloat(first[first.length - 1]))) throw new Error('Could not find a "demand" column.');
      start = 0; iDem = first.length - 1; iMon = first.length > 1 ? 0 : -1;
    }
    const months = [], demand = [];
    for (let k = start; k < lines.length; k++) {
      const cells = lines[k].split(sep).map(c => c.trim().replace(/^"|"$/g, ''));
      const v = parseFloat(cells[iDem]);
      if (!isFinite(v)) throw new Error('Row ' + (k + 1) + ' has no numeric demand.');
      demand.push(v);
      months.push(iMon >= 0 ? cells[iMon] : String(k - start + 1));
    }
    return { months, demand };
  }

  /** Month of year (1-12) for each row: from "YYYY-MM" labels if possible, else assume the series starts in January. */
  function monthOfYear(months) {
    const m0 = /^(\d{4})[-/](\d{1,2})/.exec(months[0] || '');
    const start = m0 ? parseInt(m0[2], 10) : 1;
    return months.map((_, t) => ((start - 1 + t) % 12) + 1);
  }

  // ----------------------------------------------------------- forecasts
  /** Double exponential smoothing (Holt). F1 = first observation, T1 = 0. Returns f(t0+1..t0+h). */
  function des(A, alpha, beta, h) {
    let F = A[0], T = 0;
    for (let t = 1; t < A.length; t++) {
      const Fp = F;
      F = alpha * A[t] + (1 - alpha) * (Fp + T);
      T = beta * (F - Fp) + (1 - beta) * T;
    }
    const out = [];
    for (let tau = 1; tau <= h; tau++) out.push(F + tau * T);
    return { forecast: out, level: F, trend: T, n: A.length, start: A[0] };
  }

  /** Multiplicative triple exponential smoothing (Winters), as in the lecture: start level = mean of the first N, trend 0. */
  function tes(A, alpha, beta, gamma, N, h) {
    let F = 0;
    for (let i = 0; i < N; i++) F += A[i];
    F /= N;
    let T = 0;
    const c = A.slice(0, N).map(a => a / F);
    for (let t = N; t < A.length; t++) {
      const cOld = c[t % N], Fp = F;
      F = alpha * A[t] / cOld + (1 - alpha) * (Fp + T);
      T = beta * (F - Fp) + (1 - beta) * T;
      c[t % N] = gamma * A[t] / F + (1 - gamma) * cOld;
    }
    const L = A.length, out = [], factors = [];
    for (let tau = 1; tau <= h; tau++) { const cf = c[(L + tau - 1) % N]; factors.push(cf); out.push((F + tau * T) * cf); }
    return { forecast: out, level: F, trend: T, factors, n: A.length };
  }

  /** Error scorecard. e_t = f_t - A_t. "under" = units below demand, "over" = units above. */
  function score(f, A) {
    let mad = 0, mape = 0, under = 0, over = 0;
    for (let t = 0; t < A.length; t++) {
      const e = f[t] - A[t];
      mad += Math.abs(e); mape += Math.abs(e / A[t]);
      if (e < 0) under -= e; else over += e;
    }
    return { mad: mad / A.length, mape: 100 * mape / A.length, under, over, bias: (over - under) / A.length };
  }

  // ------------------------------------------------------------------ LP
  /**
   * Dense simplex for: maximize c.x  s.t.  M x <= b,  x >= 0,  with b >= 0 (origin feasible).
   * Bland's rule, so it cannot cycle. Small problems only (tens of variables).
   */
  function simplexMax(c, M, b) {
    const m = M.length, n = c.length, W = n + m + 1;
    const T = [];
    for (let i = 0; i < m; i++) {
      const row = new Float64Array(W);
      for (let j = 0; j < n; j++) row[j] = M[i][j];
      row[n + i] = 1; row[W - 1] = b[i];
      T.push(row);
    }
    const z = new Float64Array(W);
    for (let j = 0; j < n; j++) z[j] = -c[j];
    const basis = [];
    for (let i = 0; i < m; i++) basis.push(n + i);
    const EPS = 1e-9;
    for (let iter = 0; iter < 5000; iter++) {
      let col = -1;
      for (let j = 0; j < W - 1; j++) if (z[j] < -EPS) { col = j; break; }      // Bland: first improving column
      if (col < 0) break;
      let row = -1, best = Infinity;
      for (let i = 0; i < m; i++) {
        if (T[i][col] > EPS) {
          const r = T[i][W - 1] / T[i][col];
          if (r < best - 1e-12 || (Math.abs(r - best) <= 1e-12 && basis[i] < basis[row])) { best = r; row = i; }
        }
      }
      if (row < 0) throw new Error('The plan LP is unbounded.');
      const piv = T[row][col];
      for (let j = 0; j < W; j++) T[row][j] /= piv;
      for (let i = 0; i < m; i++) if (i !== row && Math.abs(T[i][col]) > 0) {
        const f = T[i][col];
        for (let j = 0; j < W; j++) T[i][j] -= f * T[row][j];
      }
      const f = z[col];
      for (let j = 0; j < W; j++) z[j] -= f * T[row][j];
      basis[row] = col;
    }
    const x = new Array(n).fill(0);
    for (let i = 0; i < m; i++) if (basis[i] < n) x[basis[i]] = T[i][W - 1];
    return { x, objective: z[W - 1] };
  }

  /**
   * Aggregate planning model (Lecture 3, Part 1, Example 1):
   *   maximize  p*sum S_t - h*sum I_t
   *   s.t. S_t <= d_t, X_t <= C, I_t = I_{t-1} + X_t - S_t, I_0 given, all >= 0.
   * I_t is substituted out: I_t = I0 + sum_{k<=t}(X_k - S_k).
   */
  function solvePlan(d, plant) {
    const { capacity: C, profit: p, holding: h } = plant;
    const I0 = plant.initialInventory || 0;
    const n = d.length, c = [], M = [], b = [];
    for (let k = 0; k < n; k++) c.push(-h * (n - k));            // X_k
    for (let k = 0; k < n; k++) c.push(p + h * (n - k));         // S_k
    for (let t = 0; t < n; t++) {                                // S_t <= d_t
      const r = new Array(2 * n).fill(0); r[n + t] = 1; M.push(r); b.push(Math.max(d[t], 0));
    }
    for (let t = 0; t < n; t++) {                                // X_t <= C
      const r = new Array(2 * n).fill(0); r[t] = 1; M.push(r); b.push(C);
    }
    for (let t = 0; t < n; t++) {                                // I_t >= 0  <=>  sum(S - X) <= I0
      const r = new Array(2 * n).fill(0);
      for (let k = 0; k <= t; k++) { r[k] = -1; r[n + k] = 1; }
      M.push(r); b.push(I0);
    }
    const sol = simplexMax(c, M, b);
    const X = sol.x.slice(0, n).map(v => Math.max(v, 0)), S = sol.x.slice(n).map(v => Math.max(v, 0));
    const I = []; let inv = I0;
    for (let t = 0; t < n; t++) { inv += X[t] - S[t]; I.push(Math.max(inv, 0)); }
    const profit = p * S.reduce((a, v) => a + v, 0) - h * I.reduce((a, v) => a + v, 0);
    return { X, S, I, profit };
  }

  /** Step 3: keep production fixed and go through the months with the actual demand. */
  function evaluatePlan(X, A, plant) {
    const { profit: p, holding: h } = plant;
    let inv = plant.initialInventory || 0;
    const rows = [];
    let sold = 0, lost = 0, held = 0;
    for (let t = 0; t < A.length; t++) {
      const start = inv, avail = inv + X[t], s = Math.min(A[t], avail), l = A[t] - s;
      inv = avail - s;
      rows.push({ start, made: X[t], avail, demand: A[t], sold: s, lost: l, end: inv });
      sold += s; lost += l; held += inv;
    }
    return { rows, sold, lost, held, profit: p * sold - h * held };
  }

  // -------------------------------------------------------------- step 4
  /** Linear-interpolation percentile (same as numpy's default). q in [0, 1]. */
  function percentile(values, q) {
    const v = values.slice().sort((a, b) => a - b);
    const pos = (v.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
    return v[lo] + (v[hi] - v[lo]) * (pos - lo);
  }

  /**
   * Choose the planning buffer p from history only: backtest the method from every earlier
   * forecast origin in the same month of the year, error (A - f)/f, and take the percentile
   * p/(p+h) (critical fractile). Rounded up to a whole percent and kept within 1%..10%.
   */
  function bufferFromHistory(history, moy, H, forecaster, plant, minSeasons) {
    const N = 12, origin = moy[history.length - 1];          // month of year of the last history month
    const errs = [];
    for (let end = N * (minSeasons || 3); end + H <= history.length; end++) {
      if (moy[end - 1] !== origin) continue;
      const f = forecaster(history.slice(0, end));
      for (let t = 0; t < H; t++) errs.push((history[end + t] - f[t]) / f[t]);
    }
    const q = plant.profit / (plant.profit + plant.holding);
    if (errs.length < 6) return { errs, q, pct: null, p: null };
    const pct = percentile(errs, q);
    let p = Math.ceil(pct * 100 - 1e-9) / 100;
    p = Math.min(Math.max(p, 0.01), 0.10);
    return { errs, q, pct, p, mean: errs.reduce((a, v) => a + v, 0) / errs.length };
  }

  // ----------------------------------------------------------------- EOQ
  /** Open question: EOQ lot size from the forecast mean vs the actual mean, cost over the horizon. */
  function eoqCompare(f, A, setup, hold) {
    const H = A.length;
    const Df = f.reduce((a, v) => a + v, 0) / H, Da = A.reduce((a, v) => a + v, 0) / H;
    const Q = Math.sqrt(2 * setup * Df / hold), Qs = Math.sqrt(2 * setup * Da / hold);
    const C = q => hold * q / 2 + setup * Da / q;
    const CQ = C(Q), CQs = C(Qs);
    const costW = H * (CQ - CQs);
    const r = Q / Qs;
    return { Df, Da, Q, Qs, CQ, CQs, ratio: CQ / CQs, ratioCheck: 0.5 * (r + 1 / r), costW, pctW: 100 * costW / (H * CQs) };
  }

  /** Solve 1/2 (r + 1/r) = 1 + pct/100 for r: how wrong the forecast mean would have to be. */
  function eoqInverse(pctP) {
    const k = 1 + pctP / 100, r = k + Math.sqrt(k * k - 1);
    return { r, rLow: 1 / r, high: r * r, low: 1 / (r * r) };
  }

  // ------------------------------------------------------ chain + traces
  /** Run steps 2-3 for a set of forecasts: one plan per forecast, evaluated with A; plus the best possible plan. */
  function chain(fc, A, plant) {
    const best = solvePlan(A, plant), bestEval = evaluatePlan(best.X, A, plant), R = {};
    Object.keys(fc).forEach(k => {
      const sc = score(fc[k], A), plan = solvePlan(fc[k], plant), ev = evaluatePlan(plan.X, A, plant);
      R[k] = { f: fc[k], sc, plan, ev, cost: bestEval.profit - ev.profit };
    });
    return { R, best, bestEval };
  }

  /**
   * Where each unit of production goes (planning view, demand d): every month first serves its own demand,
   * extra units (X > d) become inventory, and inventory serves the earliest later month that its own
   * production cannot cover. Returns own[t], uses [{from, to, qty}] (from = -1: starting inventory), unmet[t], left.
   */
  function buildAheadMap(d, X, I0) {
    const n = d.length, lots = [], uses = [], own = [], unmet = [];
    if (I0 > 1e-9) lots.push({ from: -1, qty: I0 });
    for (let t = 0; t < n; t++) {
      own.push(Math.min(d[t], X[t]));
      let need = d[t] - own[t];
      while (need > 1e-9 && lots.length) {
        const q = Math.min(need, lots[0].qty);
        uses.push({ from: lots[0].from, to: t, qty: q });
        lots[0].qty -= q; need -= q;
        if (lots[0].qty <= 1e-9) lots.shift();
      }
      unmet.push(Math.max(need, 0));
      if (X[t] - d[t] > 1e-9) lots.push({ from: t, qty: X[t] - d[t] });
    }
    return { own, uses, unmet, left: lots.reduce((a, l) => a + l.qty, 0) };
  }

  /** Next H month labels after the last label "YYYY-MM" (else "+1", "+2", ...). */
  function nextMonths(last, H) {
    const m = /^(\d{4})[-/](\d{1,2})/.exec(last || '');
    const out = [];
    for (let k = 1; k <= H; k++) {
      if (!m) { out.push('+' + k); continue; }
      const t = parseInt(m[1], 10) * 12 + parseInt(m[2], 10) - 1 + k;
      out.push(Math.floor(t / 12) + '-' + String((t % 12) + 1).padStart(2, '0'));
    }
    return out;
  }

  return { chain, buildAheadMap, nextMonths, parseCSV, monthOfYear, des, tes, score, simplexMax, solvePlan, evaluatePlan,
           percentile, bufferFromHistory, eoqCompare, eoqInverse };
});
