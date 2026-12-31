"""Verify archived cycles. Use --quick for two small graded CI cases."""
import csv
import io
import math
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
quick = sys.argv[1:] == ['--quick']
if sys.argv[1:] and not quick:
    raise SystemExit('usage: python scripts/mesh_study.py [--quick]')

checked = 0
with (root / 'docs/refinement.csv').open() as file:
    for row in csv.DictReader(file):
        n, mode = int(row['nx']), row['mode']
        steps = round(5 / float(row['dt_s']))
        if quick and (mode != 'graded' or n not in (12, 24) or steps != 5):
            continue
        output = subprocess.check_output(
            ['shiki', '--frontend', 'stage0', 'run', '--', mode, str(n), str(steps)],
            cwd=root / 'examples/meshes', text=True)
        result, = csv.DictReader(io.StringIO(output))
        result['increment'] = float(result['d_final']) - float(result['d_initial'])
        for name, value in result.items():
            if not math.isclose(float(value), float(row[name]), rel_tol=1e-7, abs_tol=1e-10):
                raise ValueError(f'{mode} n={n} steps={steps} {name} {value} vs {row[name]}')
        print(f'{mode} n={n} steps={steps}: OK', flush=True)
        checked += 1
if not checked or (quick and checked != 2):
    raise SystemExit('missing study rows')
