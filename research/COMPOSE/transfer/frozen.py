"""Optional rebuild of the duration fixture. Requires reviewed f1958f2 and ICU 76."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

rev = "f1958f2eb1f87f2d309d238659fad35697a41e13"
src = subprocess.check_output(["git", "show", rev + ":research/REUSE/counts.py"])
with tempfile.TemporaryDirectory() as tmp:
    path = Path(tmp) / "counts.py"
    path.write_bytes(src)
    sys.path.insert(0, tmp)
    import counts
    for unit, forms in {
        'month': (('masculine','mes','meses'),('masculine','mois','mois')),
        'week': (('feminine','semana','semanas'),('feminine','semaine','semaines'))
    }.items():
        counts.units[unit] = forms
    for unit in ['min', 'week', 'month']:
        for n in (1, 2, 3, 5, 7, 12, 21, 31, 41, 52):
            print(json.dumps(counts.draft(unit, n), ensure_ascii=False))
