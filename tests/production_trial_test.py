"""Fast offline regressions from authoring trials. No third-party data required."""

import bz2
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import align_trial as align
import scale_trial as scale
import sense_trial as sense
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
            [
                "3",
                "Un vaso de agua con hielo, por favor.",
                "C",
                "4",
                "Un verre avec des glaçons.",
                "D",
            ],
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
            [
                ("chivo expiatorio", "Bouc émissaire", "x", "-", None),
                ("espalda", "Dos", "n", "f", None),
            ]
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


class ScaleChecks(unittest.TestCase):
    def test_inflection_keeps_the_dictionary_cue_fixed(self):
        lookup = {"tombent": "tomber", "crème": "crème"}
        with patch.object(scale, "lemma", side_effect=lookup.get):
            self.assertTrue(scale.inflected(("tombent",), ("tomber",)))
            self.assertFalse(scale.inflected(("tombent",), ("tombé",)))
            self.assertFalse(scale.inflected(("crème",), ("creme",)))
            self.assertFalse(scale.inflected(("tombent",), ("tomber", "sur")))

    def test_machine_draft_does_not_claim_a_french_author(self):
        data = dict(
            lines={"perro": ["9", "Mira el perro.", "Ana"]},
            translation={"Mira el perro.": "Regarde le chien."},
        )
        readings = [dict(pos="Nom", fr="chien", sources=["WordNet"], synsets=["001-n"], gender="m")]
        result, kind, _ = scale.find(
            "perro", readings, [], {"m"}, {"001-n": (5, "dog")}, lambda *_: [], data
        )
        self.assertEqual(kind, "translated")
        self.assertEqual(result["authors"], ["Ana"])
        self.assertEqual(result["ids"], ["9"])
        self.assertTrue(result["review"])
        self.assertEqual(len(result["links"]), 1)
        self.assertIn("model", result)
        data["translation"]["Mira el perro."] = "Mira el perro."
        self.assertFalse(scale.translated_pair(data, "perro"))

    def test_machine_cannot_displace_existing_example(self):
        rows = []
        for method, word in [("translated", "can"), ("paired", "perro")]:
            rows.append(
                dict(
                    method=method,
                    proposal=dict(draft=[word, "chien", "dog", word, "le chien"], sources=["Kaikki"]),
                )
            )
        accepted, stats = scale.select_safe(rows, {})
        self.assertEqual([r["draft"][0] for r in accepted], ["perro"])
        self.assertEqual(stats["held"]["conflict"], 1)

    def test_a_matching_cue_can_hide_multiple_senses(self):
        index = scale.dictionary_senses(
            [
                ["libra", "Livre", "n", "f", ["monnaie"]],
                ["libra", "Livre, mesure de masse", "n", "f", ["poids"]],
            ]
        )
        card = dict(
            dictionaryReadings=index["libra", "Nom", "livre"],
            draft=["libra", "livre", "pound", "Una libra de queso.", "Une livre de fromage."],
            route="review first",
            path=["Essai"],
            sharedPrompt=False,
            missingSlot=False,
        )
        self.assertEqual(align.review_step(card, "target"), "split meanings")
        card["dictionaryReadings"] = ["Livre"]
        self.assertEqual(align.review_step(card, "target"), "needs topic")
        card["path"] = ["Sciences", "Poids"]
        self.assertEqual(align.review_step(card, "rival"), "verify sense")
        card["sharedPrompt"] = True
        self.assertEqual(align.review_step(card, "target"), "clarify prompt")

    def test_supporting_word_and_metaphor(self):
        def warnings(w, es, fr, category="Outils"):
            return align.example_risks(dict(draft=[w, "", "", es, fr], path=[category]))

        self.assertTrue(
            warnings(
                "gato",
                "El gato sirve para levantar el coche y cambiar una rueda.",
                "Le chat sert à lever la voiture.",
            )
        )
        self.assertFalse(
            warnings("gato", "El gato está junto a la rueda.", "Le chat est près de la roue.")
        )
        self.assertTrue(
            warnings(
                "helecho", "La planta es un helecho.", "L'usine est une fougère.", "Espaces et plantes"
            )
        )
        self.assertTrue(
            warnings(
                "lince",
                "Arturo es un lince con los números.",
                "Arthur est un lynx avec les chiffres.",
                "Mammifères",
            )
        )
        self.assertFalse(warnings("lince", "El lince duerme.", "Le lynx dort.", "Mammifères"))

    def test_context_control_and_abstention(self):
        with patch.object(align, "inflected", return_value=False):
            block = align.ablations("oscuro", "azul", "bleu", "Es azul oscuro.", "C’est bleu foncé.")
            self.assertEqual([e[0] for e in block], ["Es azul oscuro.", "Es azul .", "Es oscuro."])
            self.assertTrue(all(s[i:j] == "bleu" for _, s, i, j in block))
            self.assertIsNone(align.cue_span("Bleu sur bleu", "bleu"))
        self.assertEqual(align.support([0, -1, 0]), "target")
        self.assertEqual(align.support([0, -0.5, 0]), "unclear")
        self.assertEqual(align.support([0, 0, -1]), "rival")
        self.assertEqual(align.support([0, None, 0]), "unknown")
        self.assertEqual(sense.decision(None), "unknown")
        self.assertEqual(sense.decision(0), "unclear")


if __name__ == "__main__":
    unittest.main()
