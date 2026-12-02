# manufacturing_production_tool

Virtual tool for forecasting, planning, evaluating and improving production plans.

**The question it answers:** does the forecast with the lowest MAPE lead to the production plan with the highest profit?

Load a monthly demand series and the page runs the whole chain in your browser:

| Step | What happens |
|---|---|
| 0 · Data and plant | Upload a CSV (`month,demand`), set capacity, profit per unit, holding cost, starting inventory and the number of months set aside. |
| 1 · Forecast | Double exponential smoothing (Holt), triple exponential smoothing (Winters, multiplicative) and an optional neural network. MAD, MAPE, and units under and over demand. |
| 2 · Plan | The aggregate planning LP is solved once per forecast: maximize p·ΣSₜ − h·ΣIₜ subject to Sₜ ≤ dₜ, Xₜ ≤ C, Iₜ = Iₜ₋₁ + Xₜ − Sₜ. The page shows which forecast months are above capacity and where the plan builds them ahead. |
| 3 · Evaluate | Each plan's production is kept fixed and tested against the actual demand month by month: sales, lost sales, inventory, profit, and the cost of the forecast error compared with the best possible plan (LP with dₜ = Aₜ). |
| 4 · Improve | Plan for slightly more demand, dₜ = (1 + p)·fₜ. p comes from history: the method is backtested from earlier forecast origins and p is the p/(p+h) percentile of the errors (critical fractile). |
| Open question | The same forecasts in an EOQ warehouse, in four parts: (a) lot sizes Q = √(2AD/h) and Q*; (b) C(Q) = hQ/2 + A·Dₐ/Q and the cost of the error, checked with ½(Q/Q* + Q*/Q); (c) side by side with the plan, in dollars and percent; (d) the explanation with four calculations: how wrong D_f would have to be, the warehouse cost curve against each plan's cost, net vs gross error, and where the plan's cost comes from. |

## Production manager tools

The four steps answer "which forecast gives the best plan?". A production manager also needs to explain the plan and decide what to build next, so the page adds:

| Tool | What it answers |
|---|---|
| Ask the tool | Writes the three kinds of question a manager or a professor asks (how a number was obtained, why it has that value, what would change if one condition changed) from your own results. Each one links to its answer. |
| 5 · Trace any number | Pick a plan and a month: how its demand was forecast (DES level and trend, TES level, trend and season factor, or the network's 12 inputs, showing which ones are its own earlier forecasts), why the plan makes that Xₜ (made for the month, built ahead for a later month, served from stock, capacity binding), what happened with the actual demand, and what the month is worth in dollars against the best plan. |
| 6 · What if | Change one condition (capacity, profit per unit, holding cost, starting stock, demand in one month or every month, the buffer, a smoothing constant, the warehouse setup cost). Every plan is solved again; the page shows profit, lost sales, inventory and cost of the error before and after, the change split into sales and holding dollars, the production that moved, and why. |
| 7 · Sensitivity | Profit as capacity moves ±20% (what one more unit of capacity is worth), and the cost of the forecast error for every buffer from 0% to 15%. |
| 8 · Next production plan | Uses all the data to plan the months after it: forecast, buffer from the backtest, production against capacity, what is built ahead and for which month, planned inventory and profit, and the same plan tested at low, typical and high demand (10th, 50th and 90th percentile of the backtest errors). Downloads the schedule as a CSV. |

Everything runs client-side. Your file never leaves your computer.

## Use it

* **Online:** enable GitHub Pages for this repository (Settings → Pages → *Deploy from a branch* → `main` / `root`). The tool is then at `https://diegobethancourth.github.io/manufacturing_production_tool/`.
* **Locally:** open `index.html` in a browser. Training the network needs an internet connection, because TensorFlow.js is loaded from a CDN.

### Data format

```csv
month,demand
2005-01,360
2005-02,317
...
```

One row per month, oldest first. Labels like `2024-07` set the month of the year for the seasonal methods. A made-up example is in [`data/example_demand.csv`](data/example_demand.csv) and loads by default.

### The neural network

The third forecast follows the design of the course starter notebook: 12 lags plus 12 month switches (normalized), Dense(64, ReLU) → Dense(64, ReLU) → Dense(1), Adam with a learning rate of 0.01, mean absolute error, up to 300 epochs, the last 20% of rows for validation, and early stopping with patience 40 that keeps the best weights. It forecasts recursively. You can either:

* **Train it here** with TensorFlow.js. The results are close to a Keras/Colab run but not identical, because the two libraries draw different random numbers.
* **Use your own `network_forecast.csv`** from a Colab run, to reproduce your numbers exactly.

## Checked against a course project

With the MFG 510 Series B data (capacity 1,000, $40 per unit, $5 per unit-month, α = β = γ = 0.2) and the team's `network_forecast.csv`, the tool reproduces the submitted results to the cent:

| | DES | TES | Network | Best |
|---|---|---|---|---|
| MAPE | 16.04% | 2.71% | 3.17% | |
| Profit | $193,582.60 | $227,070.97 | $228,970.49 | $230,520.00 |
| Cost of the forecast error | $36,937.40 | $3,449.03 | $1,549.51 | $0 |
| TES + 5% (p from 96 backtest errors) | | $229,310.07 | | |
| EOQ warehouse cost (6 months) | $49.1399 | $0.3445 | $0.004896 | |

(The course data is not included in this public repository.)

## Files

```
index.html          page layout
css/style.css       styles
js/engine.js        forecasts, LP (simplex), evaluation, buffer from history, EOQ; also runs in Node
js/charts.js        small SVG charts, no libraries
js/network.js       neural network forecast with TensorFlow.js
js/app.js           page logic
data/example_demand.csv
```

## Author

Diego Bethancourth, M.Eng. Manufacturing, Arizona State University. Built from the MFG 510 Manufacturing Systems Management group project (Fall 2026).
