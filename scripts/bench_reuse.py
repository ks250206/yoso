"""Compare the same CLI workload in two checkouts, with alternating run order."""
import argparse
import csv
import io
import math
from pathlib import Path
import statistics
import subprocess
import time


def run(root):
    start = time.perf_counter()
    text = subprocess.check_output(
        ['shiki', '--frontend', 'stage0', 'run', '--', 'graded', '24'],
        cwd=root / 'examples' / 'meshes', text=True)
    elapsed = time.perf_counter() - start
    row, = csv.DictReader(io.StringIO(text))
    values = {key: float(value) for key, value in row.items()}
    values['increment'] = values['d_final'] - values['d_initial']
    return elapsed, values


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline', type=Path, help='path to the yoso v1.5.0 checkout')
    parser.add_argument('--rounds', type=int, default=3)
    args = parser.parse_args()
    current = Path(__file__).resolve().parents[1]
    if args.rounds < 1 or args.baseline.resolve() == current:
        parser.error('supply a different checkout and a positive number of rounds')
    samples = [[], []]
    reference = None
    for i in range(args.rounds):
        for which in ([0, 1] if i % 2 == 0 else [1, 0]):
            root = (args.baseline, current)[which]
            seconds, values = run(root)
            if reference is None:
                reference = values
            for key, value in reference.items():
                if not math.isclose(values[key], value, rel_tol=1e-7, abs_tol=1e-10):
                    raise ValueError(f'{key}: {values[key]} vs {value}')
            samples[which].append(seconds)
            print(root, f'{seconds:.3f}s', values, flush=True)
    before, after = map(statistics.median, samples)
    print(f'Medians {before:.3f}s -> {after:.3f}s, reduction {100*(1-after/before):.1f}%')


if __name__ == '__main__':
    main()
