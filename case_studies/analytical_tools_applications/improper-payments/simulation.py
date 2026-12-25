"""Reproduce the population, sampling experiment and web data (Python 3.13).

pip install improper-payments-dgp==0.1.9 truncated-gamma-rvs==0.1.8 numpy==2.5.5 pandas==3.1.2 scipy==1.18.1
"""
from pathlib import Path
import json

import numpy as np
from improper_payments_dgp import improper_payments_dgp


population = improper_payments_dgp(
    mean_target=100, cv_target=0.50, A=0, B=1000,
    b=(0.40, 0.60), p_improper=0.10, size=100000, random_state=123
)
y = population.Y.to_numpy()
total = y.sum()
positive = y[y > 0]
print(f"Payments: {len(y):,}, mean ${population.X.mean():,.2f}, total ${population.X.sum():,.2f}")
print(f"Improper payments: {len(positive):,}, mean ${positive.mean():,.2f}, total ${total:,.2f}")
print(f"Improper dollar rate: {total / population.X.sum():.2%}")

# The browser draws uniform indices. Grouping zeros together preserves the
# sampling distribution and saves storing more than 90,000 zero amounts.
data = {"size": len(y), "positive": positive.tolist()}
Path("population.json").write_text(json.dumps(data, separators=(",", ":")))

histograms = []
for n in (100, 400, 1600):
    rng = np.random.default_rng(42)
    estimates = np.array([
        len(y) * rng.choice(y, n, replace=False).mean() for _ in range(10000)
    ])
    errors = np.abs(estimates - total)
    print(f"n={n}, SD ${estimates.std():,.0f}, median absolute error "
          f"${np.median(errors):,.0f}, within 20%: {np.mean(errors <= 0.2 * total):.2%}")
    counts, _ = np.histogram(estimates, bins=60, range=(0, 1500000))
    assert counts.sum() == len(estimates)
    histograms.append(counts)

# Shared horizontal and vertical scales for all three histograms.
for n, counts in zip((100, 400, 1600), histograms):
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 100">']
    for i, count in enumerate(counts):
        height = count * 96 / np.max(histograms)
        svg.append(f'<rect x="{i*10}" y="{99-height:.3f}" width="9" height="{height:.3f}" fill="#267968"/>')
    svg.append(f'<path d="M0 99H600" stroke="#bacac4"/><path d="M{total/2500:.3f} 0V100" stroke="#b84617" stroke-width="3"/></svg>')
    Path(f"samples-{n}.svg").write_text("\n".join(svg))
