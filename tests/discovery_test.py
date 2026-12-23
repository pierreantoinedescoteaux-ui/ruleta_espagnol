"""Offline checks for the discovery companion. No model or external sources required."""
from pathlib import Path
import sqlite3
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import enrich_catalog as catalog
from discovery_vectors import comparison_label


class Discovery(unittest.TestCase):
    def setUp(self):
        self.rows = [
            dict(id="file", es="el archivo", fr="le fichier", pos="Nom", path=["Technologie"]),
            dict(index=0, es="archivo", fr="Archives", pos="Nom", code="n"),
            dict(index=1, es="archivo", fr="Fichier", pos="Nom", code="n", card="file"),
            dict(id="knee", es="la rodilla", fr="le genou", pos="Nom",
                 path=["Corps", "Jambes"], contexts=["run"], field="Anatomie"),
            dict(index=2, es="rodilla", fr="Genou", pos="Nom", code="n", card="knee"),
        ]
        self.contexts = [dict(id="gym", title="Gym", categories=["Corps"]),
                         dict(id="run", title="Course", categories=["Corps"])]

    def test_ignore_only_regional_suffixes(self):
        row = dict(es="el morral", fr="le sac à dos (Colombie)")
        self.assertEqual(comparison_label(row), "el morral / le sac à dos")
        self.assertTrue(row["fr"].endswith("(Colombie)"))
        self.assertEqual(comparison_label(dict(es="el mango", fr="la mangue (fruit)")),
                         "el mango / la mangue (fruit)")

    def test_identity_and_neighbours(self):
        rows = catalog.prepare(self.rows)
        self.assertNotEqual(rows[1]["source_id"], rows[2]["source_id"])
        self.assertEqual(catalog.identity(dict(self.rows[1], index=70)), catalog.identity(self.rows[1]))
        with self.assertRaises(ValueError):
            catalog.prepare(self.rows + [self.rows[1]])
        self.assertEqual(list(catalog.unique_neighbours(rows, 0, [(i, 1) for i in range(5)])), [(3, 1)])

    def test_separate_readings_and_contexts(self):
        with patch.object(catalog, "neighbours", return_value=[]), sqlite3.connect(":memory:") as con:
            catalog.build(con, self.rows, None, ({}, {}), {}, self.contexts)
            self.assertEqual(con.execute("select target from other_readings where entry_id=0").fetchall(), [(1,)])
            self.assertEqual(set(con.execute("select context_id, via from context_link where entry_id=3")),
                             {("gym", "category/Corps"), ("run", "direct")})
            self.assertEqual(con.execute("select field from course_links where entry_id=4").fetchone(), ("Anatomie",))
            self.assertFalse(con.execute("select * from practice_pairs").fetchall())

    def test_conflicts_and_voting(self):
        rows = catalog.prepare(self.rows)
        trap = dict(categories=["furniture"], joint=["a"])
        self.assertEqual(next(catalog.tags(rows[0], trap, None))[-1], "hold")
        self.assertEqual(next(catalog.tags(rows[0], dict(categories=[]), (("Arts",), 5)))[-1], "hold")
        self.assertIsNone(catalog.proposal(rows, [(0, 1), (3, .9), (4, .8)]))
        rows = [dict(path=["A"]), dict(path=["A"]), dict(path=["A"], origin="conflict")]
        self.assertIsNone(catalog.proposal(rows, [(0, 1), (1, .9), (2, .8)]))

    def test_no_inheritance_through_ambiguous_parent(self):
        rows = catalog.prepare(self.rows + [dict(id="other", es="otro", fr="autre", pos="Nom",
                                                 path=["Autre", "Corps"])])
        self.assertEqual(list(catalog.context_links(rows, self.contexts)), [(3, "run", "Course", "direct")])


if __name__ == "__main__":
    unittest.main()
