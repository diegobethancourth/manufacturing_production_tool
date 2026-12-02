"""
Production control room: the same models as the web page, in Python.

Run it on a demand file to print the numbers the control room shows, or add your own
model's forecasts to compare them. It also writes forecasts.csv, the file the control
room's "Load data" button accepts, so any team can model in Python and look at the
plan, the evaluation and the warehouse in the control room.

    python control_room.py demand.csv                       # DES and TES
    python control_room.py demand.csv network_forecast.csv  # plus your model(s)

demand.csv: columns month,demand (one row per month, oldest first).
forecast file: one row per set-aside month, one column per method (month,network,...).

Models (MFG 510): Holt (DES) and Winters (TES) smoothing, the aggregate planning LP,
the month-by-month test against actual demand, and EOQ.
"""
import sys
import numpy as np
import pandas as pd
from scipy.optimize import linprog

H = 6                      # months set aside (Jul-Dec 2024 for the course series)
CAP, P, HOLD, I0 = 1000, 40.0, 5.0, 0.0
SETUP = 400.0              # warehouse setup cost per order (open question)


def des(a, alpha=0.2, beta=0.2, h=H):
    F, T = a[0], 0.0
    for t in range(1, len(a)):
        Fp = F
        F = alpha * a[t] + (1 - alpha) * (Fp + T)
        T = beta * (F - Fp) + (1 - beta) * T
    return np.array([F + k * T for k in range(1, h + 1)])


def tes(a, alpha=0.2, beta=0.2, gamma=0.2, N=12, h=H):
    F, T = np.mean(a[:N]), 0.0
    c = list(a[:N] / F)
    for t in range(N, len(a)):
        co, Fp = c[t % N], F
        F = alpha * a[t] / co + (1 - alpha) * (Fp + T)
        T = beta * (F - Fp) + (1 - beta) * T
        c[t % N] = gamma * a[t] / F + (1 - gamma) * co
    L = len(a)
    return np.array([(F + k * T) * c[(L + k - 1) % N] for k in range(1, h + 1)])


def plan(d, cap=CAP, p=P, h=HOLD, i0=I0):
    """max p*sum(S) - h*sum(I)  s.t.  S <= d, X <= cap, I_t = I_{t-1} + X_t - S_t >= 0."""
    n = len(d)
    # variables x = [X_1..X_n, S_1..S_n]; I_t = i0 + sum_{k<=t}(X_k - S_k)
    c = np.concatenate([[h * (n - k) for k in range(n)], [-(p + h * (n - k)) for k in range(n)]])
    A, b = [], []
    for t in range(n):                      # I_t >= 0  ->  sum(S - X) <= i0
        row = np.zeros(2 * n); row[:t + 1] = -1; row[n:n + t + 1] = 1
        A.append(row); b.append(i0)
    bounds = [(0, cap)] * n + [(0, max(v, 0)) for v in d]
    r = linprog(c, A_ub=np.array(A), b_ub=b, bounds=bounds, method='highs')
    return r.x[:n]


def evaluate(X, A, p=P, h=HOLD, i0=I0):
    inv, sold, lost, held = i0, 0.0, 0.0, 0.0
    for x, a in zip(X, A):
        avail = inv + x
        s = min(a, avail)
        lost += a - s
        inv = avail - s
        sold += s
        held += inv
    return dict(sold=sold, lost=lost, held=held, profit=p * sold - h * held)


def eoq_cost(f, A, setup=SETUP, h=HOLD):
    Df, Da = np.mean(f), np.mean(A)
    Q, Qs = np.sqrt(2 * setup * Df / h), np.sqrt(2 * setup * Da / h)
    C = lambda q: h * q / 2 + setup * Da / q
    return Q, Qs, len(A) * (C(Q) - C(Qs))


def main():
    dem = pd.read_csv(sys.argv[1])
    d = dem['demand'].to_numpy(float)
    hist, A = d[:-H], d[-H:]
    fc = {'DES': des(hist), 'TES': tes(hist)}
    if len(sys.argv) > 2:                    # your own model(s)
        own = pd.read_csv(sys.argv[2])
        for col in own.columns:
            if col.lower() in ('month', 'date', 'period'):
                continue
            name = col.replace('_forecast', '').replace('_', ' ')
            fc['Network' if name.lower() == 'network' else name] = own[col].to_numpy(float)[:H]

    best = evaluate(plan(A), A)
    print(f"Best possible profit (plan with d = A): ${best['profit']:,.2f}\n")
    print(f"{'Policy':<10}{'MAD':>9}{'MAPE':>9}{'Profit':>14}{'Lost':>9}{'Stored':>9}{'Gap':>12}{'Warehouse':>12}")
    for k, f in fc.items():
        e = np.abs(f - A)
        ev = evaluate(plan(f), A)
        _, _, cw = eoq_cost(f, A)
        print(f"{k:<10}{e.mean():>9.2f}{100 * np.mean(e / A):>8.2f}%{ev['profit']:>14,.2f}{ev['lost']:>9.2f}"
              f"{ev['held']:>9.2f}{best['profit'] - ev['profit']:>12,.2f}{cw:>12.4f}")
    # Step 4: TES planned 5% higher
    ev = evaluate(plan(fc['TES'] * 1.05), A)
    print(f"\nTES + 5% buffer: profit ${ev['profit']:,.2f}, gap ${best['profit'] - ev['profit']:,.2f}")
    # the file the control room accepts
    months = dem['month'].iloc[-H:].tolist()
    pd.DataFrame({'month': months, **{k: np.round(v, 6) for k, v in fc.items() if k not in ('DES', 'TES')}}) \
        .to_csv('forecasts.csv', index=False) if len(fc) > 2 else None


if __name__ == '__main__':
    main()
