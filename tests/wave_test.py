"""Regression fixtures for separate lexical, topic and example decisions. No network."""

import io
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import wave_evidence as ev
from wave_trial import evidence_key, reserved


class ImportDecisionTests(unittest.TestCase):
    def test_later_prompt_blocks_retry_in_either_order(self):
        existing = {"candidate": {"draft": ["hogar", "Maison", "home", "Mi hogar.", "Mon foyer."]}}
        retry = {"draft": ["casa", "maison", "house", "Mi casa.", "Ma maison."]}
        for q in [[existing, {"candidate": None}], [{"candidate": None}, existing]]:
            self.assertEqual(evidence_key(retry) & reserved(q), {(1, "maison")})

    def test_typed_reverse_dictionary_keeps_accents_and_senses(self):
        xml = '<TEI xmlns="urn:tei"><entry><form><orth>livre</orth></form><gramGrp><pos>n</pos></gramGrp><sense><cit type="trans"><quote>libra</quote><quote>libro</quote></cit></sense></entry></TEI>'
        self.assertEqual(
            [k for k, v in ev.parse_tei(io.StringIO(xml), True)],
            [("libra", "livre", "Nom"), ("libro", "livre", "Nom")],
        )
        index = ev.clear_readings(
            [("papá", "papa", "n", "m", None), ("papa", "pape", "n", "m", None)],
            {("papa", "pomme de terre", "Nom")},
        )
        self.assertEqual(index, {("papá", "papa", "Nom")})

    def test_basic_works_without_a_sentence_and_stops_on_conflict(self):
        r = dict(
            word="casa",
            pos="Nom",
            translation="la maison",
            options=[dict(fr="maison", sources=["Kaikki"], gender="f")],
        )
        key = ("casa", "maison", "Nom")

        def run(gender="f", dup=False, prior=False):
            return ev.basic(
                r,
                {key: True},
                {("casa", "Nom", "maison"): ["a", "b"] if dup else ["a"]},
                {"casa": {gender}},
                {"maison"} if prior else set(),
            )

        self.assertEqual(run(), ["casa", "maison", "Nom", "f"])
        self.assertIsNone(run(gender="m"))
        self.assertIsNone(run(dup=True))
        self.assertIsNone(run(prior=True))
        r["translation"] = "mairie"
        self.assertIsNone(run())

    def test_french_prompt_can_hide_a_second_answer(self):
        book = [
            ("volar", "voler", "Verbe", ""),
            ("taza", "tasse", "Nom", "f"),
            ("asiento", "siège", "Nom", "m"),
            ("tren", "train", "Nom", "m"),
        ]
        cues = {r[:3] for r in book}
        free = {key: {"fra-spa"} for key in cues}
        free["asiento", "siège", "Nom"] = {"spa-fra"}
        free["robar", "voler", "Verbe"] = {"fra-spa"}
        free["apisonar", "tasse", "Verbe"] = {"fra-spa"}  # Different class.
        result = ev.reverse_prompts(book, cues, {"tren"}, free)
        self.assertEqual([r["status"] for r in result], ["several", "one", "unconfirmed"])
        self.assertEqual(result[0]["choices"], ["robar", "volar"])

    def test_mention_is_weaker_than_a_semantic_link(self):
        self.assertEqual(ev.topic_quality({}), "unassigned")
        self.assertEqual(ev.topic_quality({"Au marché": ["lesson pair"]}), "incidental")
        self.assertEqual(ev.topic_quality({"Pays et langues": ["parent"]}), "semantic")
        self.assertEqual(ev.topic_quality({"A": ["domain"], "B": ["parent"]}), "competing")
        self.assertNotIn("03247620-n", ev.ROOTS)  # Drug does not imply a pharmacy lesson.
        self.assertEqual(ev.ROOTS["03740161-n"], "À la pharmacie")


if __name__ == "__main__":
    unittest.main()
