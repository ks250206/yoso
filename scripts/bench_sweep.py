"""Time complete Shiki v0.14.3 CLI runs. Compare fields before reporting medians."""
import csv
import io
import math
from pathlib import Path
import statistics
import subprocess
import time


def benchmark(name, modes, columns):
    root = Path(__file__).resolve().parents[1] / 'examples' / name
    samples = {mode: [] for mode in modes}
    reference = None
    for trial in range(3):
        for mode in (modes if trial % 2 == 0 else modes[::-1]):
            start = time.perf_counter()
            text = subprocess.check_output(
                ['shiki', '--frontend', 'stage0', 'run', '--', mode], cwd=root, text=True)
            elapsed = time.perf_counter() - start
            rows = list(csv.DictReader(io.StringIO(text)))
            if len(rows) != 21:
                raise ValueError(f'{name} {mode} expected 21 rows')
            if reference is None:
                reference = rows
            for row, ref in zip(rows, reference):
                for key in columns:
                    if not math.isclose(float(row[key]), float(ref[key]), rel_tol=1e-7, abs_tol=1e-9):
                        raise ValueError(f'{name} {mode} {key} differs at {row}')
            samples[mode].append(elapsed)
            steps = sum(int(r['iterations']) for r in rows)
            residual = max(float(r['relative_residual']) for r in rows)
            error = max(float(r.get('relative_error', 0)) for r in rows)
            print(name, mode, f'{elapsed:.3f}s, {steps} iterations, max residual {residual:.3g}',
                  f'max Z error {error:.3g}' if name == 'sweep' else '', flush=True)
    for mode in modes:
        print(name, mode, f'median {statistics.median(samples[mode]):.3f}s', flush=True)


if __name__ == '__main__':
    benchmark('sweep', ['cold', 'warm'], ['frequency_hz', 'real_ohm', 'imag_ohm'])
    benchmark('loads', ['native', 'direct', 'ic0'], ['input_A_m2', 'voltage_V', 'reaction_A_m'])
