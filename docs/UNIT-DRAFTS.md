# Préparer une unité de pratique libre

Utiliser [draft-unit.mjs](../scripts/draft-unit.mjs) depuis la racine avec Node récent. Le script assemble un brouillon JSON pour la relecture. Aucun changement dans le jeu, aucun accès aux comptes ni aux sauvegardes. Les fichiers intermédiaires restent hors du dépôt.

## Partir d’un sujet

```sh
node scripts/subject.mjs "Les loisirs" caminar correr nadar bailar |
  node scripts/draft-unit.mjs --new ocio > /tmp/ocio.json
node scripts/draft-unit.mjs --check /tmp/ocio.json --summary
```

La première commande réutilise le [repérage des sujets](../scripts/subject.mjs). On peut ajouter des mots français, espagnols et des alias anglais connus. Le deuxième appel signale un brouillon incomplet par le code de sortie 1. C’est attendu avant la rédaction des dialogues.

1. Lire `discovery.seedReview`. Chaque terme pointe vers des identifiants du catalogue et des indices, comptés à partir de zéro, dans `discovery.dictionary.candidates`. Les mots d’un exemple et les réponses du partenaire restent des pistes. Seuls les libellés, familles, thèmes ou tags directement pertinents alimentent les groupes proposés. Conserver les [crédits du dictionnaire](DICTIONARY.md) pour toute traduction adaptée.
2. Modifier **unit**. Regrouper les paires interchangeables par intention et par fonction dans la phrase. Renommer les intentions provisoires, écarter les faux amis, conserver une graphie stable. Garder au moins cinq intentions pour un tour et quatre choix distincts par groupe. Chaque entrée de `words` contient la valeur française puis la valeur espagnole. Si les formes en contexte diffèrent des titres du livre, ajouter le titre espagnol puis le titre français. Pour les émotions, on obtient `["de la peur","miedo","el miedo","la peur"]`.
3. Dans `lines`, compléter un premier modèle de vocabulaire et au moins un autre modèle avec une réplique différente. Le symbole `@` reçoit une valeur dans chaque langue. Le symbole `#` reçoit une conjugaison en espagnol uniquement. Dans ce cas renseigner `inf`, `tense` et `person` de 0 à 4 selon [le conjugueur](../js/conjugate.js). Prévoir deux verbes distincts répartis sur au moins deux intentions.
4. Relancer `--check` après chaque modification. Sans `--summary`, lire `report.cards` pour les clés et tags, `byAim` pour la couverture, et **toutes** les lignes de `variants` pour les traductions et réponses. Le contrôle relit `unit` et recalcule le rapport. Le rapport initial du fichier ne se met pas à jour tout seul. Un modèle peut satisfaire les contrôles mécaniques et rester peu naturel. Vérifier les accords, l’intention et l’interlocuteur à la main.
5. Intégrer uniquement les groupes relus selon [la recette du jeu](TOPIC-PRACTICE.md#production-recipe). Vérifier les [sources complémentaires](DATA-ENRICHMENT.md) pour les mots manquants et relancer les deux fichiers de tests ci-dessous.

Exemple de modèle de vocabulaire pour le groupe de quatre verbes des loisirs. Il faut encore prévoir une autre réplique et les autres intentions.

```json
{"es":"¿Te gusta @?","fr":"Tu aimes @ ?","reply":"Sí, sobre todo los domingos.","replyFr":"Oui, surtout le dimanche."}
```

## Réutiliser une unité existante

```sh
node scripts/draft-unit.mjs --pack run > /tmp/course.json
node scripts/draft-unit.mjs --check /tmp/course.json --summary
node --test tests/draft-unit.test.mjs tests/free-engine.test.mjs
```

Ces commandes acceptent aussi `feel` et `coffee`. Pour adapter une copie, modifier son identifiant, son titre et ses intentions dans `unit`. Vérifier l’unicité de l’identifiant avant l’intégration.

## Audit de départ à 3d77436

| Sujet | Mots | Groupes de mots | Propositions autonomes | Intentions | Modèles | Variantes |
|---|---:|---:|---:|---:|---:|---:|
| Course à pied | 23 | 32 | 4 | 12 | 29 | 116 |
| Émotions | 18 | 18 | 0 | 8 | 18 | 72 |
| Au café | 17 | 22 | 0 | 8 | 19 | 76 |

La colonne `kind` est une hypothèse indépendante de la classe grammaticale. Un nom avec article comme *la gorra* compte pour un mot. *La botella de agua* compte pour un groupe. *Tengo sed* et *me duele la rodilla* contiennent déjà un verbe conjugué. Le script détecte les formes connues en tête de proposition ou après certains pronoms. Les homonymes et les verbes absents de la table exigent une relecture. Les compteurs décrivent les cibles du livre. Les 264 variantes n’équivalent pas à 264 intentions différentes.

- En course, les quatre réponses de *Faire une pause* peuvent servir à produire une proposition entière. Enseigner aussi les noms *la sed*, *la rodilla*, *el costado* et *el calambre* séparément si nécessaire.
- Corrections dans Voz. *Prefiero parar* reçoit désormais *Claro, ¿qué necesitas?*. En cas d’oubli de matériel, *¿Y ahora qué hacemos?* laisse le choix de la suite.
- Essai de découverte avec `Famille padre madre hermana hermano` sur le catalogue initial. Six cartes mentionnent un terme, mais aucune ne donne directement l’une de ces quatre relations. Les pistes du dictionnaire incluent des sens religieux. Une sélection automatique aurait pu enseigner le mauvais sens de *padre*.

## Faire varier plusieurs détails d’un échange

Le jeu et l’audit utilisent [expandFrame](../js/frames.js). La liste `unit.frames` complète les groupes existants. Pour travailler sur une copie et relire le résultat après chaque modification, exécuter ces commandes.

```sh
node scripts/draft-unit.mjs --pack run > /tmp/run.json
node scripts/draft-unit.mjs --check /tmp/run.json --summary
node scripts/draft-unit.mjs --check /tmp/run.json > /tmp/run-review.json
node --test tests/draft-unit.test.mjs tests/frames.test.mjs
```

Extrait de `run.invite` avec deux jours pour commencer.

```json
{
  "id":"run.invite", "aim":"Proposer une sortie", "role":"invite", "target":"pace",
  "slots":{
    "time":[["demain","mañana"],["dimanche","el domingo"]],
    "location":"Choisir un itinéraire",
    "pace":"Choisir une allure"
  },
  "es":"¿Corremos {time} {location} {pace}?",
  "fr":"On court {time} {location} {pace} ?",
  "alternatives":["¿Qué tal si corremos {time} {location} {pace}?"],
  "reply":"¡De una! ¿Dónde nos vemos?",
  "replyFr":"Carrément ! On se retrouve où ?"
}
```

- Chaque nom entre accolades apparaît une fois par langue et par alternative. Un emplacement accepte le nom d’un groupe de l’unité ou des paires comme celles de `words`. Le rôle décrit l’action du locuteur parmi `invite`, `ask`, `answer` et `tell`.
- Placer une amorce espagnole avant la cible. Ses quatre choix au minimum doivent renvoyer aux cartes du livre. Si la cible est `verb`, indiquer des tuples comme `["caminar","irA",0,"je vais marcher"]`. Le conjugueur fournit la forme espagnole et les distracteurs. Écrire les formes françaises avec le sujet.
- Vérifier dans `report.dimensions` le nombre de combinaisons puis dans `report.named` les phrases, traductions, répliques et alternatives. Toutes les valeurs se combinent entre elles. Séparer les cadres si un accord ou un contexte ne fonctionne que pour certains choix. Les alternatives servent aux réponses entières en vocabulaire. La conjugaison et le mot manquant gardent leur cible stricte.
- Dans [free-data.js](../js/free-data.js), le cadre complet de l’invitation produit 48 questions à partir de trois jours, quatre parcours et quatre allures. Le cadre `run.future` produit 64 phrases avec deux jours, quatre parcours, deux verbes, deux personnes et deux formes de futur.

| Sujet | Modèles nommés | Phrases supplémentaires | Autres réponses acceptées |
|---|---:|---:|---:|
| Course à pied | 5 | 192 | 60 |
| Émotions | 4 | 46 | 24 |
| Au café | 4 | 120 | 32 |

Les 358 phrases de `variations(id)` complètent les 264 exemples de `examples(id)`. Les 116 autres réponses sont des reformulations des mêmes consignes.
