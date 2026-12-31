"""Independent SciPy fits. Run from the repository root after running examples/loading."""
import csv
import sys
import numpy as np
from scipy.optimize import least_squares


def table(path):
    with open(path, newline='') as f:
        return list(csv.DictReader(f))


source = table('examples/loading/data/tran.csv')
out = table(sys.argv[1] if len(sys.argv) > 1 else 'docs/experiments/loading.csv')
assert len(out) == len(source) == 10
p, strain, sigma, split = np.array([list(r.values()) for r in source], float).T
strain /= 100
sigma /= 10
train = split == 0
test = split == 1
assert sorted(p[test]) == [200, 500, 800]


def fit(model, start, observed):
    def residual(x):
        return model(p[train], *x) - observed[train]

    sol = least_squares(residual, start, bounds=(0, np.inf), gtol=1e-13, ftol=1e-13, xtol=1e-13)
    assert sol.success
    return model(p, *sol.x)


# Use dimensional pressure (MPa), a different initial guess and sigma rather
# than log sigma as the optimization variable for the plateau.
loss = fit(lambda t, a, b, c: a * (-np.expm1(-(t/b)**c)), [.3, 150, .7], strain)
pred = np.exp(fit(lambda t, a, b, c: np.log(a) - b*np.exp(-t/c),
                  [.13, 1, 100], np.log(sigma)))
for field, ref in [('pressure_mpa', p), ('validation', split),
                   ('observed_loss_pct', 100*strain), ('observed_sigma_S_m', sigma),
                   ('predicted_loss_pct', 100*loss), ('predicted_sigma_S_m', pred),
                   ('current_A_m', .1*pred/(1-loss))]:
    np.testing.assert_allclose([float(r[field]) for r in out], ref, rtol=2e-6, atol=1e-10)

d = (pred-sigma)[test]
print('held-out strain RMSE (percentage points)', 100*np.mean((loss-strain)[test]**2)**.5)
print('held-out conductivity RMSE (S/m)', np.mean(d**2)**.5)
print('held-out conductivity MAPE (%)', 100*np.mean(abs(d)/sigma[test]))
