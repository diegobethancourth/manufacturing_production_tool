# Production Control Room

A production manager's dashboard built from the MFG 510 Manufacturing Systems group project (Arizona State University). It turns a monthly demand history into forecasts, a production plan within capacity, a month-by-month test against real demand, an improvement, and an EOQ comparison, and shows all of it so a board can follow.

**Live tool:** https://diegobethancourth.github.io/manufacturing_production_tool/

Everything runs in the browser. Uploaded files never leave your computer.

## What it does

| Project step | In the control room |
|---|---|
| Step 1 · Forecast | DES (Holt) and TES (Winters) from the history, plus any model you upload (for example a neural network from Python). MAD and MAPE. |
| Step 2 · Plan | The aggregate planning LP: max p·ΣSₜ − h·ΣIₜ subject to Sₜ ≤ dₜ, Xₜ ≤ C, Iₜ = Iₜ₋₁ + Xₜ − Sₜ. |
| Step 3 · Evaluate | Each plan replayed against the actual demand: Sₜ = min(Aₜ, Iₜ₋₁ + Xₜ), lost sales, inventory, profit, and the cost of the forecast error (best possible profit − plan profit). |
| Step 4 · Improve | A safety buffer dₜ = (1 + b)·fₜ, with b chosen from history by the critical fractile p/(p + h). |
| Open question | The same forecasts in an EOQ warehouse: Q = √(2AD/h), C(Q) = hQ/2 + A·Dₐ/Q, compared with the plan in dollars and percent. |

Two views:

- **Control board** (one policy at a time): six status gauges (profit, customers served, sales lost, storage cost, capacity used, gap to a perfect plan), the production board, a plain-language briefing with the best single move, drifts (one what-if change at a time), and a scenario explorer that runs 4,374 combinations (3 demand × 3 peak × 3 capacity × 2 breakdown × 3 margin × 3 storage × 3 buffer × 3 forecasts).
- **Compare all models**: the project step by step with every model side by side, as on the slides, including the C(Q) curve and the warehouse-vs-plan comparison.

Every gauge has a **?** with what it measures, how it is calculated, its target and its source. The targets (for example ≥ 98% of customers served) are ours, not the course's.

## Your data

Click **Load data**:

- **Demand history (required):** a CSV with `month,demand`, one row per month, oldest first, at least 4 years. See `data/example_demand.csv`.
- **Forecasts from your own model (optional):** one row per set-aside month, one column per method, e.g. `month,network,arima`. The `network_forecast.csv` written by the course notebook works as it is. See `data/example_forecasts.csv`.

The tool opens with **MFG 510 Series B** (240 months, 2005–2024) and the team's network forecast, so it shows the project's results. **Load data → Try the made-up example** switches to a made-up series whose third model is a seasonal-naive forecast (same month last year); any other file can be uploaded the same way. The Series B files are in `data/` (`MFG510_Series_B.csv`, `network_forecast_series_b.csv`).

## Python

`python/control_room.py` runs the same models and prints the same numbers as the web page, so teams that model in Python can check them:

```
pip install -r python/requirements.txt
python python/control_room.py data/example_demand.csv data/example_forecasts.csv
```

## Videos

- `part1.mp4`: the project, with every symbol and formula (12:51)
- `part2.mp4`: how to use the control room and its what-if tools (6:04)

Both play inside the tool under **Watch the video**. They walk through the team's Series B results.

## Turning on GitHub Pages

Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save.

## Files

```
index.html          the page
app.js              models (DES, TES, LP simplex, evaluation, EOQ) and the interface
asu-logo.png        logo
part1.mp4, part2.mp4, poster.jpg, poster2.jpg   tutorial videos
data/               Series B demand and network forecast, made-up example demand and forecasts
python/             the same models in Python
```

## Author

Diego Bethancourth · M.Eng. Manufacturing, Arizona State University
