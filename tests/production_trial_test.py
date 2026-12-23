"""Fast offline regressions from authoring trials. No third-party data required."""

import bz2
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import bulk_trial as bulk
import category_trial as ct
import production_examples as examples
import production_trial as trial


class AuthoringChecks(unittest.TestCase):
    def test_holdout_never_trains_on_answers(self):
        rows = trial.targets()
        groups = trial.sample(rows)
        self.assertEqual(groups["trial"], trial.sample(rows[::-1])["trial"])
        self.assertEqual(len(groups["trial"]), 100)
        self.assertEqual(sum(" " in trial.bare(r["es"], "es") for r in groups["trial"]), 65)
        self.assertTrue(groups["reserved"])
        self.assertTrue(all(r["unit"] != "theme-56" for r in groups["trial"]))

    def test_match_requires_part_of_speech_and_accents(self):
        row = dict(pos="Nom", fr="la qualité")
        self.assertTrue(trial.match(row, dict(pos="Nom", fr="qualité")))
        self.assertFalse(trial.match(row, dict(pos="Nom", fr="qualite")))
        self.assertFalse(trial.match(row, dict(pos="Adjectif", fr="qualité")))

    def test_ambiguous_meanings_and_existing_paths(self):
        r = dict(es="mango", fr="Mangue", code="n", origin="unmapped", gender="m")
        data = (
            {"mango": {"1-n", "2-n"}},
            {"1-n": {"mango"}},
            {"1-n": {"mangue"}, "2-n": {"manche"}},
            {"1-n": "fruit"},
        )
        self.assertEqual(ct.classify(r, data)[1]["path"][-1], "Fruits")
        self.assertIsNone(ct.classify(dict(r, origin="conflict"), data)[1])
        self.assertIsNone(ct.classify(dict(r, path=["A"]), data)[1])
        data[2]["2-n"].add("mangue")
        self.assertEqual(ct.classify(r, data), ("multiple meanings", None))

    def test_translation_direction_and_hash(self):
        with tempfile.TemporaryDirectory() as d:
            file = Path(d) / "data"
            file.write_text(
                "<dictionary><section>"
                + "".join(
                    f'<e r="{direction}"><p><l>maison<s n="n"/></l><r>casa<b/>{v}<s n="n"/></r></p></e>'
                    for direction, v in [("LR", "a"), ("RL", "b")]
                )
                + "</section></dictionary>"
            )
            with self.assertRaises(ValueError):
                list(trial.apertium(file))
            with patch.object(trial, "DIX", trial.sha256(file.read_bytes()).hexdigest()):
                self.assertEqual(list(trial.apertium(file)), [("casa b", "maison", "n")])

    def test_rights_and_ids(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "test.bz2"
            with bz2.open(path, "wt") as f:
                f.write("1\tspa\tuno\tAna\n2\tspa\tdos\t\\N\n3\tfra\ttrois\tEva\n")
            self.assertEqual(examples.attributed(path, "spa", {"1", "2", "3"}), {"1": ["uno", "Ana"]})

    def test_context_changes_order_without_changing_word(self):
        pairs = [
            ["1", "Una bolsa con hielo reduce el dolor.", "A", "2", "Un sac de glace soulage.", "B"],
            ["3", "Un vaso de agua con hielo, por favor.", "C", "4", "Un verre avec des glaçons.", "D"],
        ]
        idx = examples.index_pairs(pairs, ["con hielo"])
        neutral = examples.retrieve(idx, "con hielo", [])
        choice = examples.retrieve(idx, "con hielo", [], {"vaso", "agua"})
        self.assertEqual(neutral[0]["ids"], ["1", "2"])
        self.assertEqual(choice[0]["ids"], ["3", "4"])
        self.assertEqual(examples.retrieve(idx, "con hielos", []), [])
        self.assertEqual(examples.retrieve(idx, "con hielo", []), neutral)

    def test_negation_and_repeated_terms(self):
        pairs = [
            ["1", "No me siento bien.", "A", "2", "Je me sens mal.", "B"],
            ["3", "Hoy me siento bien.", "C", "4", "Je me sens bien.", "D"],
        ]
        idx = examples.index_pairs(pairs, ["me siento bien"])
        a, b = examples.retrieve(idx, "me siento bien", [])
        self.assertFalse(a["warnings"])
        self.assertIn("negated target", b["warnings"])
        self.assertEqual(
            examples.retrieve(
                examples.index_pairs(pairs[::-1], ["me siento bien"]), "me siento bien", []
            ),
            [a, b],
        )

    def test_ambiguous_prompts_all_held(self):
        for es, fr, sentence in [("caballero", "gentilhomme", "B"), ("marzo", "mars", "A")]:
            entries = [
                dict(draft=["caballero", "monsieur", "", "", "A"]),
                dict(draft=[es, fr, "", "", sentence]),
            ]
            ct.quarantine(entries)
            self.assertTrue(all("draft" not in r and "hold" in r for r in entries))

    def test_noun_in_context(self):
        self.assertTrue(ct.noun_evidence("africano", "Soy un africano.", "m"))
        self.assertFalse(ct.noun_evidence("africano", "Es un país africano.", "m"))
        self.assertFalse(ct.noun_evidence("mano", "El equipo juega a mano.", "f"))

    def test_longer_expression_and_supporting_noun(self):
        check = ct.pair_checks(
            [("chivo expiatorio", "Bouc émissaire", "x", "-", None), ("espalda", "Dos", "n", "f", None)]
        )
        self.assertTrue(check("chivo", "Es el chivo expiatorio.", "C’est le bouc émissaire."))
        self.assertFalse(check("chivo", "Es un chivo.", "C’est un bouc."))
        self.assertTrue(check("hombre", "Al hombre le duele la espalda.", "L’homme a mal à l’épaule."))
        self.assertFalse(check("hombre", "Al hombre le duele la espalda.", "L’homme a mal au dos."))

    def test_refuse_repo_and_overwrite(self):
        with self.assertRaises(ValueError):
            trial.private_output(trial.ROOT / "never.jsonl", [])
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "test.jsonl"
            trial.private_output(path, [dict(review=True)])
            with self.assertRaises(FileExistsError):
                trial.private_output(path, [])


class BulkChecks(unittest.TestCase):
    def test_distinct_whole_targets_and_frequency_aggregation(self):
        def row(word, tag, n):
            return dict(word=word, tag=tag, **{"nb_doc@a1": n, "nb_doc@a2": 0, "nb_doc@b1": 0})

        rows = [
            row("vino", "NCM", 4),
            row("vino", "VM", 3),
            row("oso", "NCM", 5),
            row("otoño", "NCM", 4),
            row("ya", "RG", 12),
            row("el_oso", "NCM", 8),
        ]
        order, pos, _ = bulk.select(rows, {"ya"})
        self.assertEqual(order, ["oso", "otoño", "vino"])
        self.assertEqual(pos["vino"], "Nom")
        self.assertEqual(order, bulk.select(reversed(rows), {"ya"})[0])

    def test_competing_translation_never_gets_priority(self):
        for target, cue, other in [
            ("oscuro", "bleu", "azul"),
            ("corazón", "pompe", "bomba"),
            ("segundo", "temps", "tiempo"),
        ]:
            item = dict(draft=[target, cue, "", target + " " + other], sources=["Apertium", "WordNet"])
            self.assertEqual(bulk.triage(item, {cue: {other}}), "check alignment")
            self.assertEqual(item["competingWords"], [other])
            item["draft"][3] = target
            self.assertEqual(bulk.triage(item, {}), "review first")
            self.assertNotIn("competingWords", item)
            item["sources"] = ["WordNet"]
            self.assertEqual(bulk.triage(item, {}), "check sense")

    def test_gender_conflict_and_coverage(self):
        self.assertEqual(bulk.gender({}, {"m"}), "m")
        self.assertIsNone(bulk.gender({}, {"m", "f"}))
        self.assertIsNone(bulk.gender({"gender": "f"}, {"m"}))
        self.assertEqual(bulk.AREAS[35], "contact")
        self.assertEqual(bulk.AREAS[43], "météo")

    def test_join_finds_third_suggestion_without_weakening_checks(self):
        readings = [
            dict(fr=fr, synsets=["001-n"], pos="Nom", gender="m", sources=["WordNet"])
            for fr in ["grange", "étable", "bâtiment"]
        ]
        pair = ["1", "Mira el edificio.", "A", "2", "Regarde le bâtiment.", "B"]
        idx = examples.index_pairs([pair], ["edificio"])

        def run(options):
            return bulk.propose(
                "edificio",
                options,
                idx[("edificio",)],
                set(),
                {"001-n": (6, "building")},
                lambda *args: [],
                False,
            )

        self.assertFalse(bulk.legacy("edificio", readings, idx, lambda *args: []))
        self.assertEqual(run(readings)[0]["draft"][1], "bâtiment")
        self.assertEqual(run(readings[:2])[1], "French cue absent")
        readings[-1]["synsets"].append("002-n")
        self.assertIsNone(run(readings)[0])

    def test_no_collision_favoured_by_input_order(self):
        items = [
            dict(draft=[es, fr, "", es, fr])
            for es, fr in [("andar", "marcher"), ("ir", "aller"), ("caminar", "Marcher")]
        ]
        self.assertEqual(bulk.collisions(items), {"andar", "caminar"})
        self.assertEqual(bulk.collisions(items[::-1]), {"andar", "caminar"})


if __name__ == "__main__":
    unittest.main()
