"""Render the clean background and aligned transparent sail for offline motion."""
from pathlib import Path
import sys

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
sys.dont_write_bytecode=True
# Reuse the guarded studio, with no top-level jobs.
sys.argv=['layers','--']
import studio

dest=HERE/'motion'
assert dest.resolve().parent==HERE
dest.mkdir(exist_ok=True)
studio.OUT=dest
for job in ['sail','bay']:
    studio.render(job)
