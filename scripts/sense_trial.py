"""Can extra context distinguish two plausible translations of the very same headword?"""

import argparse
from collections import Counter
from math import log
from pathlib import Path

from offline_es_fr import Translator

# Identical starts, two different endings. Compare against the same short, neutral fragment.
# Use articles in the scored phrase so that the prefix cannot reveal gender.
CASES = [
    (
        "El banco",
        "La banque",
        "Le banc",
        " me cobra intereses por el préstamo.",
        " del parque tiene un asiento de madera.",
    ),
    (
        "La carta",
        "La lettre",
        "La carte",
        " llegó por correo en un sobre.",
        " del restaurante incluye varios postres.",
    ),
    (
        "El gato",
        "Le chat",
        "Le cric",
        " está maullando porque tiene hambre.",
        " sirve para levantar el coche y cambiar una rueda.",
    ),
    (
        "La hoja",
        "La feuille",
        "La lame",
        " del árbol se puso amarilla en otoño.",
        " del cuchillo está muy afilada.",
    ),
    (
        "La muñeca",
        "La poupée",
        "Le poignet",
        " de juguete tiene un vestido rojo.",
        " me duele después de jugar al tenis.",
    ),
    (
        "La planta",
        "La plante",
        "L'étage",
        " necesita agua y luz para crecer.",
        " superior del edificio tiene tres apartamentos.",
    ),
    (
        "La vela",
        "La voile",
        "La bougie",
        " del barco se llena de viento.",
        " de cumpleaños está encendida sobre el pastel.",
    ),
    (
        "La copa",
        "Le verre",
        "La coupe",
        " de vino se rompió en la mesa.",
        " del campeonato fue para el equipo ganador.",
    ),
    (
        "El mango",
        "La mangue",
        "Le manche",
        " está maduro y listo para comer.",
        " del martillo es de madera.",
    ),
    (
        "La estación",
        "La gare",
        "La saison",
        " de tren está cerca del centro.",
        " del año que prefiero es el otoño.",
    ),
    (
        "La cola",
        "La queue",
        "La colle",
        " del perro se mueve cuando llego.",
        " sirve para pegar dos hojas de papel.",
    ),
    (
        "La sierra",
        "La scie",
        "La montagne",
        " sirve para cortar madera.",
        " está cubierta de nieve en invierno.",
    ),
]


def decision(score):
    if score is None:
        return "unknown"
    if score > log(3):
        return "supported"
    if score < -log(3):
        return "opposite"
    return "unclear"


def compare(model, case):
    stem, a, b, x, y = case
    scores = model.conditional(
        [(line, fr, 0, len(fr)) for line in (stem, stem + x, stem + y) for fr in (a, b)]
    )
    if None in scores:
        return ["unknown"] * 2
    neutral, first, second = [s - t for s, t in zip(scores[::2], scores[1::2])]
    return [decision(first - neutral), decision(neutral - second)]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    engine = Translator(parser.parse_args().model)
    totals = Counter()
    generated = engine.translate([start + end for start, _, _, a, b in CASES for end in (a, b)])
    initial = Counter()
    for case in CASES:
        results = compare(engine, case)
        print(case[0], *results)
        totals.update(results)
        start, a, b, x, y = case
        for ending, expected in ((x, a), (y, b)):
            line = generated[start + ending]
            print(start, line)
            initial[
                "exact prefix" if line.casefold().startswith(expected.casefold() + " ") else "inspect"
            ] += 1
    print(initial)
    print(totals)
