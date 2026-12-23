"""Run with Python alone. No downloaded models or learner files required."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import concept_candidates as cc


class ConceptChecks(unittest.TestCase):
    def test_homograph_and_ambiguous_cue(self):
        root = next(k for k, v in cc.ROOTS.items() if v == "body")
        # Include a cycle and a common parent reached through a second sense.
        graph = {k: dict(spa=["muñeca"], parents=p) for k, p in
                 [(root, ["w"]), ("w", [root]), ("w2", ["w"]), ("toy", [])]}
        index = {("spa", "n", "muñeca"): {"w", "w2", "toy"},
                 ("fra", "n", "poignet"): {"w", "w2"}, ("fra", "n", "poupée"): {"toy"}}
        def find(fr, pos="Nom"):
            row = dict(id=fr, es="la muñeca", fr=fr, pos=pos, path=[], example="")
            return next(cc.candidates([row], graph, index))
        self.assertEqual(find("le poignet (anatomie)")["categories"], ["body"])
        self.assertEqual(find("la poupée")["joint"], ["toy"])
        self.assertEqual(find("le poignet / la poupée")["categories"], [])
        self.assertEqual(find("le poignet", "Verbe")["joint"], [])
        self.assertEqual(find("autre")["joint"], [])

    def test_broad_category_comparison(self):
        bird = {"categories": ["animal", "bird"]}
        self.assertEqual(cc.compare({"field": "Faune"}, bird), "agrees")
        self.assertEqual(cc.compare({"field": "Anatomie"}, bird), "conflict")
        self.assertEqual(cc.compare({}, bird), "needs review")
        self.assertEqual(cc.compare({"field": "Faune"}, {"categories": []}), "missed")
        self.assertEqual(cc.compare({"field": "Images"}, {"categories": []}), "outside")

    def test_review_is_evaluated_after_ranking(self):
        def term(k, es, joint, nearby=(), pos="Nom"):
            return dict(id=k, es=es, pos=pos, joint=joint, nearby=nearby)
        rows = [term("a", "el morral", ["pack"], ["c", "b"]),
                term("b", "la mochila", ["pack"], ["a"]),
                term("c", "la bolsa", ["bag"], ["a"]),
                term("d", "el morral", ["pack"]),
                term("e", "otro", ["pack"], pos="Expresión")]
        cc.prioritize(rows)
        self.assertEqual(rows[0]["overlap"], ["b"])
        self.assertEqual(rows[0]["shortlist"], ["b", "c"])
        self.assertEqual(rows[2]["shortlist"], ["a"])
        self.assertEqual(rows[2]["overlap"], [])
        labels = [dict(id=k, concept="backpack") for k in ("a", "b")]
        self.assertEqual(cc.pair_counts(labels, rows, "nearby"), ({1: 1, 5: 2}, 2))
        self.assertEqual(cc.pair_counts(labels, rows, "shortlist"), ({1: 2, 5: 2}, 2))


if __name__ == "__main__":
    unittest.main()
