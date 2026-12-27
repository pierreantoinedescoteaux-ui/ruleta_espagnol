"""Local evidence checks, independent of the licensed reference downloads."""
from pathlib import Path
from runpy import run_path
import sys
import tempfile
import unittest

scripts = Path(__file__).resolve().parents[1]/'scripts'
sys.path.insert(0, str(scripts))
reuse = run_path(str(scripts/'lexical-reuse.py'))


class Checks(unittest.TestCase):
    def test_only_grammar_decisions_count_and_y_is_a_conjunction(self):
        rows = reuse['usage']()
        g = reuse['grammar_index'](rows)
        for key in ['soler', 'gana', 'sólo', 'el', 'de', 'y', 'mi', 'mí']:
            self.assertIn(key, g)
        self.assertIn('accords-este', g['este'])
        self.assertIn('regime-compter', g['con'])
        self.assertNotEqual(g['mi'], g['mí'])
        self.assertEqual(len(g['soler']), 3)
        self.assertNotIn('domingo', g)
        with self.assertRaises(ValueError):
            reuse['grammar_index']([rows[0], rows[0]])
        entries = {'y': {'CC': 90}, 'b': {'NCF': 25}, 'san': {'AQ0': 20}, 'luis': {'NP0': 22}}
        items = reuse['rank'](set(entries), entries, [], [], [], g)
        self.assertEqual([(item['word'], item['state']) for item in items if item['state']!='hold'],
                         [('y', 'grammar-focus')])

    def test_do_not_pool_or_mistake_mentions_for_practice(self):
        def row(word, tag, a1, a2):
            return dict(word=word, tag=tag, **{'nb_doc@a1':a1, 'nb_doc@a2':a2})
        counts = reuse['shortlist']([row('fin', 'NCF', 10, 2), row('fin','NCM',9,5),
                                     row('carrera','NCF',11,9), row('conducir','VM',24,0)], ['a1','a2'])
        self.assertNotIn('fin', counts)
        cards = [dict(id='p', es='la licencia de conducir', pos='Expression', example='Es una carrera.')]
        dictionary = [dict(es='carrera', fr=fr, pos='Nom', code='n') for fr in ('Course','Cursus')]
        dictionary += [dict(es='conducir', fr='Conduire', pos='Verbe', code='v'),
                       dict(es='conducir', fr='Faux', pos='Nom', code='n')]
        links = [[3, 1, 'A1', 'la licencia de conducir', '¿Quieres conducir?']]
        items = reuse['rank'](set(counts), counts, cards, dictionary, links, {})
        self.assertEqual([i['state'] for i in items], ['single-lead', 'select-sense'])
        self.assertEqual(items[0]['expressions'], ['p'])
        self.assertEqual(items[0]['reviewed_uses'], [3])
        self.assertEqual(items[1]['examples'], ['p'])
        self.assertEqual(items[1]['active'], [])
        self.assertEqual(len(items[0]['dictionary']), 2)

    def test_review_flags_cross_class_and_same_class_homonyms(self):
        rows = [dict(es='la tarde', fr='l’après-midi', pos='Nom', id='noun'),
                dict(es='el banco', fr='la banque', pos='Nom', id='finance')]
        flags = list(reuse['sense_leads']({'tarde':{'NCF':38,'RG':28},'banco':{'NCM':29}}, rows))
        self.assertEqual(flags, [dict(word='tarde', tags=['RG'], ids=['noun'])])
        self.assertEqual(reuse['sense_check'](rows)['banco'], 1)
        rows.append(dict(es='el banco del parque', fr='le banc du parc'))
        self.assertEqual(reuse['sense_check'](rows)['banco'], 2)

    def test_private_queue_cannot_overwrite_or_go_in_git(self):
        with self.assertRaises(ValueError):
            reuse['write_private'](scripts/'private.jsonl', [])
        with tempfile.TemporaryDirectory() as tmp:
            file = Path(tmp)/'private.jsonl'
            reuse['write_private'](file, [dict(id=1)])
            with self.assertRaises(FileExistsError):
                reuse['write_private'](file, [])
            self.assertIn('"id": 1', file.read_text())


if __name__ == '__main__':
    unittest.main()
