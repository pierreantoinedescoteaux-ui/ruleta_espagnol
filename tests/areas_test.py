"""Coverage and routing checks for the area briefs. Run without a browser."""
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'scripts'))
import areas


class ProductAreas(unittest.TestCase):
    def test_one_lead_no_orphans(self):
        for text in ['R01 D\nR01 B', 'R01 DD', 'R01 Z', 'R01', 'R01 D\nR02 D', '']:
            with self.subTest(text=text), self.assertRaises(ValueError):
                areas.owners(text, {'R01'})

    def test_ui_duplicates_are_not_silently_overwritten(self):
        row = '| UX08 | P1 | Open | Home | test | route | verify | - | - |\n'
        with self.assertRaises(ValueError):
            areas.ui_rows(row * 2)

    def test_lookup_respects_prefixes_and_ranges(self):
        self.assertEqual(list(areas.references('R260–262 UX09-10 A07 A2 B1 R07')),
                         ['R260', 'R261', 'R262', 'UX09', 'UX10', 'A07', 'R07'])
        with self.assertRaises(ValueError):
            areas.routes('UNKNOWN', {}, {})

    def test_notes_include_older_prose_and_id_ranges(self):
        lines = list(areas.notes('E', {'R260': 'FE'}))
        self.assertTrue(any('LEARNER.md:' in loc and 'daily assignments' in line for loc, line in lines))
        self.assertTrue(any('ROADMAP.md:' in loc and 'R260' in line for loc, line in lines))
        self.assertFalse(any('<!-- areas' in line for _, line in lines))
        self.assertTrue(all('R260' in set(areas.references(text))
                            for _, text in areas.notes('F', {}, 'R260')))

    def test_handoffs_do_not_assume_another_chat_finished(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            folder = root/'research'/'TUTOR'
            folder.mkdir(parents=True)
            path = folder/'REPORT.md'
            path.write_text('  ')
            self.assertTrue(all(state.startswith('missing') for _, state in areas.handoffs(root)))
            path.write_text('Observed a loop. Reproduction pending.')
            reports = dict(areas.handoffs(root))
            self.assertIn('verify', reports['TUTOR'])
            self.assertIn('missing', reports['COMPOSE'])

    def test_goal_consumer_cannot_use_untracked_inputs(self):
        source = (ROOT/'docs/RESEARCH-GOALS.md').read_text()
        with self.assertRaisesRegex(ValueError, 'reference outcomes'):
            areas.assignments(source, {})

    def test_current_register_and_guides(self):
        areas.check_guides()
        checks = areas.acceptance.requirements()[0]
        ui = areas.ui_rows((ROOT/'docs/UI-BOARD.md').read_text())
        table = areas.owners((ROOT/'data/areas.txt').read_text(), [*checks, *ui])
        self.assertEqual({s[0] for s in table.values()}, set(areas.CODES))
        goals = areas.assignments((ROOT/'docs/RESEARCH-GOALS.md').read_text(), table)
        for key in [*checks, *ui]:
            self.assertEqual(areas.routes(key, table, goals), table[key])
        for name in areas.GOALS:
            self.assertLessEqual(set(areas.routes(name, table, goals)), set(areas.CODES))
        self.assertEqual(areas.routes('COMPOSE', table, goals), 'CA')
        self.assertEqual(areas.routes('CONNECT', table, goals)[0], 'X')
        self.assertEqual(areas.routes('R260', table, goals)[0], 'F')
        for key in ('R265', 'UX25'):
            self.assertEqual(table[key][0], 'E')
            self.assertTrue(set('CDFG').issubset(table[key]))
        # A01 is a feature ID, not area A.
        self.assertEqual(areas.routes('A01', table, goals)[0], 'F')


if __name__ == '__main__':
    unittest.main()
