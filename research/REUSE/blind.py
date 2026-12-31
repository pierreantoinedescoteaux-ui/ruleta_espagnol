"""Generate the reviewer packet without source, scores, or labels."""
import random
from counts import realize


def packet():
    rng = random.Random(128)
    for unit in ("km", "min"):
        print("Write", unit, "11 22 33 42 72 83 102 210")
        examples = [(n, *realize(unit, n)) for n in (12, 21, 31, 41, 71, 81, 101, 200)]
        # Deliberate changed-meaning and wrong-agreement checks.
        examples.extend([(51, *realize(unit, 51, gendered=False)), (64, *realize(unit, 63))])
        rng.shuffle(examples)
        for i, (n, es, fr) in enumerate(examples):
            print(f"{unit}{i} | {n} | {es} | {fr}")
    print("Also judge in context")
    for line in ("A | La clienta se prueba un vestido. | Elle essaie une robe.",
                 "B | ¿Qué hiciste ayer? | Ayer me probé el vestido. | Hier, j’ai essayé la robe.",
                 "C | ¿Qué hizo Ana? | Se rio. | Elle a ri.",
                 "D | ¿Qué hizo Ana? | Se rió. | Elle a ri.",
                 "E | ¿Qué prefieres, tomar el bus o tomar el metro? | Voy en metro.",
                 "F | ¿Qué prefieres, pedir dos o pedir tres arepas? | Para mí, dos.",
                 "G | ¿Qué prefieres, comprar el bolso rojo o el azul? | Prefiere comprar el bolso rojo.",
                 "H | No quiero preparar la cena. | infer affirmative intent preparar → cena?",
                 "I | Compro una camisa para mi hermano. | infer affirmative comprar → hermano?",
                 "J | Me gusta el vino. | infer venir from vino?"):
        print(line)


if __name__ == "__main__":
    packet()
