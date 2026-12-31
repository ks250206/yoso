"""Compare interpreter output against all published v0.5–1.0 reference tables."""
import csv
import math
from pathlib import Path
import sys

def table(path):
    with path.open() as stream:
        return list(csv.reader(stream))

for folder in ("research", "validation"):
    for ref in sorted((Path("docs") / folder).glob("*.csv")):
        got = table(Path(sys.argv[1]) / (ref.stem + ".out"))
        want = table(ref)
        if len(got) != len(want) or got[0] != want[0]:
            raise ValueError(f"{ref}: row count or columns differ")
        for line, (row, expected) in enumerate(zip(got[1:], want[1:]), 2):
            if len(row) != len(expected) or len(row) != len(want[0]):
                raise ValueError(f"{ref}:{line}: wrong column count")
            for name, value, target in zip(want[0], row, expected):
                if not math.isclose(float(value), float(target), rel_tol=1e-7, abs_tol=1e-10):
                    raise ValueError(f"{ref}:{line} {name}: {value} vs {target}")
        print(f"{ref.stem}: {len(want)-1} rows OK")
