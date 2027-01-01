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
            for name in ('offline_integrity.py', 'word-senses.mjs', 'word-review.mjs'):
                shutil.copyfile(ROOT / 'scripts' / name, root / 'scripts' / name)
            sw = root / 'sw.js'
            initial = "const FILES = ['js/catalog.js'];\nconst integrity = {};\n"
            sw.write_text(initial)
            item = dict(es='visitar el piso', fr='visiter l’appartement')
            batch = [item, dict(es='tomar un tintico', fr='prendre un petit café noir'),
                     dict(es='preparar un tintico', fr='préparer un petit café noir')]
            with (root / 'js/catalog.js').open('a') as out:
                out.write('\nuniqueCards.push(...' + json.dumps(batch) + ');\n')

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
            # Resolve homographs and add one new word shared by two expressions.
            (root / 'pending.json').write_text('[]')
            def run(*args):
                return subprocess.run(['node', 'scripts/word-review.mjs', *args, 'pending.json'],
                                      cwd=root, text=True, capture_output=True)
            prepared = run('--prepare')
            self.assertEqual(prepared.returncode, 0, prepared.stderr)
            queue = json.loads(prepared.stdout)
            self.assertEqual(len(queue), 3)
            apartment = queue[0]['words'][-1]
            self.assertEqual({x['id'] for x in apartment['options']}, {'w1441', 's0162'})
            self.assertIsNone(apartment['id'])
            data = root / 'js/word-sense-data.js'
            prior = data.read_text()

            def apply():
                (root / 'decisions.json').write_text(json.dumps(queue))
                return run('--apply', 'decisions.json')

            self.assertNotEqual(apply().returncode, 0)
            self.assertEqual(data.read_text(), prior)
            for row in queue:
                row['fixed'] = False
            queue[0]['words'][1]['id'] = 's0003'
            apartment['id'] = 's0162'
            queue[1]['words'][0]['id'] = 'w0761'
            for row in queue[1:]:
                row['words'][1]['id'] = 's0029'
                row['words'][2]['create'] = dict(es='el tintico', fr='le petit café noir', pos='Nom')
            queue[0]['fr'] = 'visiter l’étage'
            self.assertNotEqual(apply().returncode, 0)
            self.assertEqual(data.read_text(), prior)
            queue[0]['fr'] = item['fr']
            saved = apply()
            self.assertEqual(saved.returncode, 0, saved.stderr)
            self.assertEqual(json.loads(saved.stdout)['created'], 1)
            self.assertEqual(json.loads(run('--prepare').stdout), [])
            self.assertNotEqual(apply().returncode, 0)
            self.assertEqual(data.read_text().count('"el tintico","le petit café noir"'), 1)
            self.assertIn('"w0763 s0003 s0162",false', data.read_text())
            accepted = refresh()
            self.assertEqual(accepted.returncode, 0, accepted.stderr)
            self.assertIn('sha256-', sw.read_text())


if __name__ == '__main__':
    unittest.main()
