"""Small independent checks for editorial leads, without external files."""
import sys
from pathlib import Path
from runpy import run_path
import unittest

scripts = Path(__file__).resolve().parents[1] / 'scripts'
sys.path.insert(0, str(scripts))
locate = run_path(str(scripts / 'lexical-candidates.py'))['locate']


class Checks(unittest.TestCase):
    def test_word_boundary_and_competing_senses(self):
        rows = [dict(es='contar cuentos', fr='raconter des histoires', id='story'),
                dict(es='contar monedas', fr='compter des pièces', id='money'),
                dict(es='contar aquí', fr='compterais ici', id='partial'),
                dict(es='contarse cosas', fr='raconter entre amis', id='reflexive')]
        senses = [dict(es='contar', pos='Verbe', fr=f) for f in ('Conter, raconter', 'Compter')]
        senses.append(dict(es='contar', pos='Nom', fr='Compter'))
        result = dict(locate({'contar'}, rows, senses))
        self.assertEqual(result, dict(locate({'contar'}, reversed(rows), reversed(senses))))
        self.assertEqual(result['contar']['suggestions'],
                         [('money', ['contar', 'Compter', 'v']), ('story', ['contar', 'Conter, raconter', 'v'])])
        self.assertTrue(result['contar']['review_required'])

    def test_idiom_cannot_supply_a_french_verb_automatically(self):
        rows = [dict(es='echar de menos', fr='ressentir le manque de', id='miss')]
        result = dict(locate({'echar', 'sentar'}, rows, [dict(es='echar', pos='Verbe', fr='Jeter')]))
        self.assertEqual(result['echar']['suggestions'], [])
        self.assertEqual(result['sentar']['senses'], [])
        self.assertTrue(result['sentar']['review_required'])


if __name__ == '__main__':
    unittest.main()
