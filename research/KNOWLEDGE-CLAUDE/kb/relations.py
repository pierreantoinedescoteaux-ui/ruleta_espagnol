"""Relation frames. Each one = examples that show the pattern + how to name a row. The columns are any list of words."""
OBJ_N = ("Una acción normal con cada cosa.\nel pan (le pain): comer\nla puerta (la porte): abrir\nla hermana (la sœur): llamar\n"
         "la carta (la lettre): escribir\nel miedo (la peur): perder\nla playa (la plage): visitar\nel martillo (le marteau): usar\n")
def obj_n(r): return f"{r['es']} ({X.clean_fr(r['fr'])}):" if '(' not in r['fr'] else f"{r['es']} ({r['fr'].replace('(', '- ').replace(')', '')}):"

OBJ_ASK = {'es': ("¿Es una acción posible y normal? Contesta sí o no.\ncomer: el pan → sí\ncomer: la puerta → no\nabrir: la ventana → sí\nabrir: el hermano → no\n"
  "llamar: el médico → sí\nllamar: la sopa → no\nbeber: la botella → no\nbeber: la leche → sí\nvisitar: la playa → sí\nvolar: el pájaro → no\ncreer: la iglesia → no\n"
  "practicar: la natación → sí\nllevar: el abrigo → sí\nllevar: el lunes → no\nnadar: el pescado → no\nesperar: el bus → sí\n"),
 'fr': ("Est-ce une action possible et normale ? Réponds par oui ou non.\nmanger : le pain → oui\nmanger : la porte → non\nouvrir : la fenêtre → oui\nouvrir : le frère → non\n"
  "appeler : le médecin → oui\nappeler : la soupe → non\nboire : la bouteille → non\nboire : le lait → oui\nvisiter : la plage → oui\nvoler : l’oiseau → non\ncroire : l’église → non\n"
  "pratiquer : la natation → oui\nporter : le manteau → oui\nporter : le lundi → non\nnager : le poisson → non\nattendre : le bus → oui\n")}
def obj_ask(v, n, lang='es'):
    return f"{v['es']} ({X.clean_fr(v['fr'])}): {n['def']} ({X.clean_fr(n['fr'])}) →" if lang == 'es' else f"{X.clean_fr(v['fr'])} : {X.clean_fr(n['fr'])} →"
import lexicon as X

OBJ_V = ("Completa cada verbo con un objeto directo normal.\ncomer el pan\nabrir la puerta\nllamar a la hermana\nescribir la carta\nperder el miedo\n"
         "visitar la playa\nusar el martillo\nesperar el bus\nbeber la leche\nllevar los zapatos\ncortar las flores\n")
ARTS = {(0, 0): 'el', (1, 0): 'la', (0, 1): 'los', (1, 1): 'las'}
def by_article(N):
    g = {}
    for i, r in enumerate(N): g.setdefault(r['def'].split()[0], []).append(i)
    return g
def read_objects(w, V, N):
    """log P(noun | verb, article): the grammar slot itself forces the direct-object role."""
    out = np.full((len(V), len(N)), -20.0)
    for art, idx in by_article(N).items():
        words = sorted({N[i]['bare'] for i in idx}); pos = {b: j for j, b in enumerate(words)}
        p = w.read(OBJ_V, [f"{v['es']} {art}" for v in V], [' ' + b for b in words], floor=-6.0)
        for i in idx: out[:, i] = p[:, pos[N[i]['bare']]]
    return out
import numpy as np

# The model knows WHAT goes together long before it knows HOW. So ask only for the joining word.
LINK_H = ("Une la acción y la cosa con la palabra correcta. Escribe «él» o «ella» si la cosa misma hace la acción y «no» si no van juntas.\n"
 "el pan + comer = comer el pan\nel restaurante + cenar = cenar en el restaurante\nel pájaro + volar = volar él\nla hermana + llamar = llamar a la hermana\n"
 "la mesa + beber = beber no\nla moto + ir = ir en la moto\nla playa + ir = ir a la playa\nel cuchillo + cortar = cortar con el cuchillo\n"
 "la leche + beber = beber la leche\nel tenis + jugar = jugar al tenis\nla profesora + enseñar = enseñar ella\nel hotel + dormir = dormir en el hotel\n"
 "el lunes + abrir = abrir no\nel problema + hablar = hablar de el problema\nla escuela + salir = salir de la escuela\nel coche + comprar = comprar el coche\n")
def link_item(v, n): return f"{n['def']} + {v['es']} = {v['es']}"
def link_opts(n):
    a = n['def'].split()[0]
    return (' ' + a, ' en', ' a', ' al', ' con', ' de', ' por', ' él', ' ella', ' no')

TRANS_H = ("¿Se puede decir «verbo + algo» sin preposición (hacerle la acción a una cosa)? Contesta sí o no.\ncortar (couper) → sí\nir (aller) → no\nromper (casser) → sí\n"
 "crecer (grandir) → no\nllegar (arriver) → no\nescribir (écrire) → sí\ngustar (plaire) → no\nparticipar (participer) → no\nabrir (ouvrir) → sí\nsonar (sonner) → no\nponerse (mettre un vêtement) → sí\ndoler (faire mal) → no\nconocer (connaître) → sí\n")
def trans_item(v): return f"{v['es']} ({X.clean_fr(v['fr'])}) →"

PHRASE_H = ("¿Es una frase correcta y con sentido en español? Contesta sí o no.\nQuiero comer el pan. → sí\nQuiero comer el restaurante. → no\nQuiero cenar en el restaurante. → sí\nQuiero crecer la planta. → no\n"
 "Quiero llamar al médico. → sí\nQuiero beber la mesa. → no\nQuiero ir en la moto. → sí\nQuiero vender el panadero. → no\nQuiero ver la montaña. → sí\nQuiero trabajar el empleado. → no\nQuiero jugar al tenis. → sí\nQuiero ganar el jugador. → no\nQuiero buscar la llave. → sí\nQuiero cocinar la canción. → no\n")
def contract(s): return re.sub(r'\bde el\b', 'del', re.sub(r'\ba el\b', 'al', s))
def link_phrase(v, n, link, person=False):
    d = n['def']; v = v['es']
    if link == 'OBJ': s = f"{v} {'a ' if person else ''}{d}"
    else: s = f"{v} {'a' if link == 'al' else link} {d}"
    return contract(s)
import re
