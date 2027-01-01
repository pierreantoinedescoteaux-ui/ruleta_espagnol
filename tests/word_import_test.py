"""Prove an unreviewed course expression cannot enter the offline cache."""
from pathlib import Path
import json
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class CourseImport(unittest.TestCase):
    def test_new_expression_requires_review_before_cache_refresh(self):
        # A miniature release tree, isolated from real course and cache files.
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for area in ('js', 'checker'):
                shutil.copytree(ROOT / area, root / area)
            (root / 'scripts').mkdir()
            for name in ('offline_integrity.py', 'word-senses.mjs'):
                shutil.copyfile(ROOT / 'scripts' / name, root / 'scripts' / name)
            sw = root / 'sw.js'
            initial = "const FILES = ['js/catalog.js'];\nconst integrity = {};\n"
            sw.write_text(initial)
            item = dict(es='visitar el piso', fr='visiter l’appartement')
            with (root / 'js/catalog.js').open('a') as out:
                out.write('\nuniqueCards.push(' + json.dumps(item) + ');\n')

            def refresh():
                return subprocess.run([sys.executable, '-B', 'scripts/offline_integrity.py'],
                                      cwd=root, text=True, capture_output=True)

            blocked = refresh()
            self.assertNotEqual(blocked.returncode, 0)
            self.assertEqual(sw.read_text(), initial)
            self.assertIn('w1441 el piso · l’étage', blocked.stderr)
            self.assertIn('s0162 el piso · l’appartement', blocked.stderr)
            draft = next(json.loads(line[:-1]) for line in blocked.stderr.splitlines()
                         if line.startswith('["w') and item['es'] in line)
            self.assertEqual(draft[3:], ['w0763 ? ?', None])
            # Choose the apartment from the complete French cue.
            draft[3:] = ['w0763 s0003 s0162', False]
            with (root / 'js/word-sense-data.js').open('a') as out:
                out.write('\ncatalogSenses.push(' + json.dumps(draft) + ');\n')
            accepted = refresh()
            self.assertEqual(accepted.returncode, 0, accepted.stderr)
            self.assertIn('sha256-', sw.read_text())


if __name__ == '__main__':
    unittest.main()
