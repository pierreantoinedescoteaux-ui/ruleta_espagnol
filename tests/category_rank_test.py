"""External frequency and category retrieval are suggestions only."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
from category_rank import shortlists, descend, Sections


class Ranking(unittest.TestCase):
    def test_topic_caps_and_sense_identity(self):
        def candidate(fr,status):
            return dict(key=['ratón',fr,'n'],status=status,path=['Nature','Animaux'],
                        classes=['Animaux','Mammifères'],pos='Nom',sections=[('1.1','A1'),('1.1','B1')])
        pool=[candidate('old','existing'),candidate('Souris','ambiguous'),candidate('Rongeur','review')]
        lists=list(shortlists(pool,2))
        self.assertEqual(len(lists),4)
        for item in lists:
            self.assertEqual(item['candidates'],pool[1:])
        for item in shortlists(pool,1):
            self.assertEqual(item['candidates'],pool[1:2])
        self.assertEqual(descend({'a':['b'],'b':['a']},'a'),{'a','b'})

    def test_exact_headings_with_subsections_and_no_unlabelled_carryover(self):
        scan=Sections('A')
        cell='<td headers="a1"><li>gato</li><li>el gato</li></td>'
        scan.feed('<h2 id="p1">1. General</h2><h3 id="p1_1">1.1. Animals</h3>'+cell+
                  '<h3>Unlabelled</h3>'+cell)
        self.assertEqual(dict(scan.words),{('1.1','A1'):{'gato'}})

if __name__=='__main__':
    unittest.main()
