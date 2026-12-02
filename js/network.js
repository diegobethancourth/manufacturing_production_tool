/*
 * Neural network forecast in the browser (TensorFlow.js, loaded only when needed).
 * Same design as the course starter notebook: inputs = 12 lags + 12 month switches, normalized;
 * Dense(64, relu) -> Dense(64, relu) -> Dense(1); Adam(0.01); mean absolute error;
 * up to 300 epochs, last 20% of rows for validation, early stopping (patience 40, best weights kept);
 * recursive multi-step forecast (each forecast becomes the newest lag).
 * Results are close to, not identical with, a Keras run: random numbers differ between libraries.
 */
(function (root) {
  'use strict';
  const TFJS = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js';
  let loading = null;
  function loadTF() {
    if (root.tf) return Promise.resolve(root.tf);
    if (!loading) loading = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = TFJS; s.onload = () => res(root.tf); s.onerror = () => rej(new Error('Could not load TensorFlow.js (needs internet).'));
      document.head.appendChild(s);
    });
    return loading;
  }
  function rng(seed) {                       // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function features(values, moyNext, W) {
    const lags = []; for (let k = 1; k <= W; k++) lags.push(values[values.length - k]);
    const sw = []; for (let mth = 1; mth <= 12; mth++) sw.push(moyNext === mth ? 1 : 0);
    return lags.concat(sw);
  }

  async function forecast(history, moy, H, opts = {}) {
    const tf = await loadTF();
    const W = opts.window || 12, seed = opts.seed || 510, epochs = opts.epochs || 300, patience = opts.patience || 40;
    const onEpoch = opts.onEpoch || (() => {});
    // training table
    const Xr = [], yr = [];
    for (let t = W; t < history.length; t++) { Xr.push(features(history.slice(0, t), moy[t], W)); yr.push(history[t]); }
    const nF = Xr[0].length, mean = new Array(nF).fill(0), sd = new Array(nF).fill(0);
    Xr.forEach(r => r.forEach((v, j) => mean[j] += v / Xr.length));
    Xr.forEach(r => r.forEach((v, j) => sd[j] += (v - mean[j]) ** 2 / Xr.length));
    for (let j = 0; j < nF; j++) sd[j] = Math.sqrt(sd[j]) || 1;
    const norm = r => r.map((v, j) => (v - mean[j]) / sd[j]);
    const nVal = Math.floor(Xr.length * 0.2), nTr = Xr.length - nVal;
    const Xtr = Xr.slice(0, nTr).map(norm), ytr = yr.slice(0, nTr), Xva = tf.tensor2d(Xr.slice(nTr).map(norm)), yva = tf.tensor2d(yr.slice(nTr), [nVal, 1]);
    const init = s => tf.initializers.glorotUniform({ seed: s });
    const model = tf.sequential();
    model.add(tf.layers.dense({ units: 64, activation: 'relu', inputShape: [nF], kernelInitializer: init(seed) }));
    model.add(tf.layers.dense({ units: 64, activation: 'relu', kernelInitializer: init(seed + 1) }));
    model.add(tf.layers.dense({ units: 1, kernelInitializer: init(seed + 2) }));
    model.compile({ optimizer: tf.train.adam(opts.lr || 0.01), loss: 'meanAbsoluteError' });
    const rand = rng(seed);
    let best = Infinity, bestW = null, wait = 0, ran = 0;
    for (let ep = 0; ep < epochs; ep++) {
      const idx = Xtr.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      const xb = tf.tensor2d(idx.map(i => Xtr[i])), yb = tf.tensor2d(idx.map(i => ytr[i]), [idx.length, 1]);
      await model.fit(xb, yb, { epochs: 1, batchSize: 32, shuffle: false, verbose: 0 });
      xb.dispose(); yb.dispose();
      const vl = tf.tidy(() => model.evaluate(Xva, yva, { verbose: 0 }).dataSync()[0]);
      ran = ep + 1;
      if (vl < best - 1e-9) { best = vl; wait = 0; if (bestW) bestW.forEach(w => w.dispose()); bestW = model.getWeights().map(w => w.clone()); }
      else if (++wait >= patience) break;
      if (ep % 5 === 0) { onEpoch(ep + 1, vl, best); await tf.nextFrame(); }
    }
    model.setWeights(bestW);
    // recursive forecast
    const values = history.slice(), out = [], steps = [];
    for (let k = 0; k < H; k++) {
      const t = values.length, raw = features(values, moy[t], W), x = norm(raw);
      const f = tf.tidy(() => model.predict(tf.tensor2d([x])).dataSync()[0]);
      steps.push({ lags: raw.slice(0, W), lagIndex: raw.slice(0, W).map((_, j) => t - 1 - j), month: moy[t], f });
      out.push(f); values.push(f);
    }
    Xva.dispose(); yva.dispose(); bestW.forEach(w => w.dispose()); model.dispose();
    return { forecast: out, epochs: ran, bestVal: best, steps, nHist: history.length };
  }
  root.Network = { forecast };
})(typeof self !== 'undefined' ? self : this);
