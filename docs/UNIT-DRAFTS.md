# Préparer une unité de pratique libre

Utiliser [draft-unit.mjs](../scripts/draft-unit.mjs) depuis la racine avec Node récent. Le script assemble un brouillon JSON pour la relecture. Aucun changement dans le jeu, aucun accès aux comptes ni aux sauvegardes. Les fichiers intermédiaires restent hors du dépôt.

## Partir d’un sujet

```sh
node scripts/subject.mjs Gym | node scripts/draft-unit.mjs --new gym > /tmp/gym.json
node scripts/draft-unit.mjs --check /tmp/gym.json --summary
node scripts/subject.mjs Salsa | node scripts/draft-unit.mjs --new salsa > /tmp/salsa.json
```

Le [repérage des sujets](../scripts/subject.mjs) accepte un titre et des termes facultatifs en français, espagnol ou anglais. Les alias de lieux comme `workout` retrouvent aussi le tag Gym. Pour cibler une autre activité, essayer `node scripts/subject.mjs "Les loisirs" caminar correr nadar bailar`.

### Ce que proposent les scripts

- **Gym** donne 34 paires de phrases avec leurs répliques, réparties sur trois intentions et six modèles. Par exemple, *Me duele la rodilla desde ayer.* donne *J’ai mal au genou depuis hier.* La valeur en contexte est « au genou », et la clé reste celle de *la rodilla* et *le genou*. Le contrôle `--check` sort avec le code 1 car il manque encore deux intentions. Les 17 sens directs sans emplacement, dont *entrenar*, restent à traiter. Relire aussi les propositions reprises de la course, comme « Après cette montée… », pour vérifier leur pertinence à la salle.
- **Salsa** réutilise les quatre styles musicaux et les deux modèles du café, soit huit phrases. Les deux sens de *el descanso*, « la pause » et « le repos », restent distincts. Aucun n’entre dans les phrases sur la musique.
- **Sujet peu couvert**. Faute de groupe compatible, le fichier contient des emplacements à compléter. Une simple mention dans un exemple ou une traduction du dictionnaire ne suffit jamais à déclencher un modèle.

Dans `discovery.categories`, chaque famille et thème sépare les clés directement trouvées (`matched`) des sens voisins (`related`). Dans `discovery.aims`, vérifier les modèles existants, leurs identifiants nommés (`frameIds`), les cibles (`senseKeys`) et les appuis explicites (`supportKeys`). Les compteurs `simple` et `named` mesurent les consignes trouvées dans le jeu. Les reformulations acceptées restent rattachées à leur consigne.

Le [sélecteur de groupes](../scripts/draft-pools.mjs) exige une clé du catalogue et une correspondance directe pour proposer un groupe. Il réutilise soit un groupe complet avec ses valeurs en contexte, soit un modèle réservé à des catégories compatibles. Par exemple, seuls des noms de parties du corps au singulier entrent dans *Me duele @*. Pour ajouter une règle, préciser la famille, les catégories, les contraintes de forme, les valeurs en contexte si nécessaire et les répliques. Relire toutes les combinaisons avant l’intégration.

### Relire un brouillon

1. Lire `discovery.sentenceReview.pools` pour l’origine des groupes proposés et `uncovered` pour les sens directs sans emplacement. Dans `discovery.seedReview`, chaque terme pointe vers des clés du catalogue et des indices, comptés à partir de zéro, dans `discovery.dictionary.candidates`. Les pistes du dictionnaire restent séparées. Toute adaptation redistribuée conserve les [crédits, liens de source et d’historique, licence CC BY-SA et mention des modifications](DICTIONARY.md).
2. Modifier **unit**. Regrouper les paires interchangeables par intention et par fonction dans la phrase. Renommer les intentions provisoires, écarter les faux amis, conserver une graphie stable. Garder au moins cinq intentions pour un tour et quatre choix distincts par groupe. Chaque entrée de `words` contient la valeur française puis la valeur espagnole. Si les formes en contexte diffèrent des titres du livre, ajouter le titre espagnol puis le titre français. Pour les émotions, on obtient `["de la peur","miedo","el miedo","la peur"]`.
3. Dans `lines`, compléter un premier modèle de vocabulaire et au moins un autre modèle avec une réplique différente. Le symbole `@` reçoit une valeur dans chaque langue. Le symbole `#` reçoit une conjugaison en espagnol uniquement. Dans ce cas renseigner `inf`, `tense` et `person` de 0 à 4 selon [le conjugueur](../js/conjugate.js). Prévoir deux verbes distincts répartis sur au moins deux intentions.
4. Relancer `--check` après chaque modification. Sans `--summary`, lire `report.cards` pour les clés et tags, `byAim` pour la couverture, et **toutes** les lignes de `variants` pour les traductions et réponses. Vérifier les reformulations dans `equivalents` pour les modèles simples et dans `named` pour les modèles nommés. Le contrôle relit `unit` et recalcule le rapport. Le rapport initial du fichier ne se met pas à jour tout seul. Un modèle peut satisfaire les contrôles mécaniques et rester peu naturel. Vérifier les accords, l’intention et l’interlocuteur à la main.
5. Intégrer uniquement les groupes relus selon [la recette du jeu](TOPIC-PRACTICE.md#production-recipe). Vérifier les [sources complémentaires](DATA-ENRICHMENT.md) pour les mots manquants et relancer les tests ci-dessous.

Exemple de modèle de vocabulaire pour le groupe de quatre verbes des loisirs. Il faut encore prévoir une autre réplique et les autres intentions.

```json
{"es":"¿Te gusta @?","fr":"Tu aimes @ ?","reply":"Sí, sobre todo los domingos.","replyFr":"Oui, surtout le dimanche."}
```

## Réutiliser une unité existante

```sh
node scripts/draft-unit.mjs --pack run > /tmp/course.json
node scripts/draft-unit.mjs --check /tmp/course.json --summary
node --test tests/subject.test.mjs tests/draft-unit.test.mjs tests/free-engine.test.mjs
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
| Course à pied | 11 | 264 | 60 |
| Émotions | 4 | 46 | 24 |
| Au café | 4 | 120 | 32 |

Dans Compás, les 430 phrases de `variations(id)` complètent les 264 exemples de `examples(id)`. Les modèles nommés acceptent 116 reformulations et les modèles simples en acceptent huit. Aucune de ces reformulations ne constitue une consigne de plus.
