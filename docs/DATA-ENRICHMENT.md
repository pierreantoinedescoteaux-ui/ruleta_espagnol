# Vocabulaire et niveaux • audit hors ligne

**Décision proposée.** Pour un nouveau sujet, commencer par les intentions et les mots du catalogue. Utiliser ELELex pour repérer les mots déjà fréquents dans les lectures de débutants et Apera pour suggérer des correspondances anglaises. Relire chaque sens en contexte colombien. Garder ces rapports de travail hors du jeu. La conjugaison, les objectifs de conversation et les résultats personnels du joueur restent indépendants des fréquences de lecture.

## Nouvel essai · 1.48.0 · 22 décembre 2026

[Plan de progression](INTERMEDIATE.md) · [24 fiches proposées](FOUNDATION-PILOT.md). Le test porte sur les mots présents dans des textes de lecture. Un indice est retenu si la forme et la classe concordent et si au moins trois documents du même niveau contiennent le mot. Ce seuil interne sert à filtrer des pistes. Il ne correspond à aucune norme du CECRL.

| Entrées | Même forme et classe compatible | Seuil de trois documents atteint |
|---|---:|---:|
| 639 fiches actives | 352 | 315 |
| 29 887 sens du dictionnaire | 11 022 | 5 382 |

Les 5 382 sens correspondent à 3 841 libellés normalisés. Parmi ces sens, 2 870 partagent un libellé avec au moins un autre sens et 862 possèdent aussi un classement thématique. Ces groupes se chevauchent. Un texte sur une mangue peut faire remonter le mot *mango* sans donner d’indice fiable sur le sens « manche d’un outil ». Conserver un identifiant distinct par sens et vérifier l’emploi avant tout classement. Un mot absent conserve un niveau inconnu.

Reproduire les comptages avec le [TSV officiel](https://cental.uclouvain.be/cefrlex/static/resources/es/ELELex.tsv) hors dépôt. Empreinte SHA-256 du fichier de cet essai — `87a28dc6d3c5c2344883698f7bc77e259bd42212446ac2b52761a3fc8f5f26cf`.

```sh
python3 -B scripts/enrich.py --elelex ../ELELex.tsv
python3 -B scripts/enrich.py --elelex ../ELELex.tsv --dictionary
node scripts/curriculum-audit.mjs
node --test tests/curriculum-audit.test.mjs
```

ELELex est réservé ici à l’analyse locale selon la licence de CENTAL. Aucun score externe n’entre dans l’application. [MasterDeck](https://github.com/LearnMaster5/MasterDeck) propose des paires français–espagnol et une échelle multilingue indicative. [Wordhoard](https://github.com/natema/wordhoard) s’appuie sur la fréquence. Les deux demandent une vérification de l’usage colombien avant toute adoption. Le contrôle actuel préserve les liens du dictionnaire français déjà utilisé et des fiches de phrases existantes.


## Couverture mesurée

Le [script](../scripts/enrich.py) analyse les cartes fournies avec le jeu, sans lire de sauvegarde. La première ligne correspond au catalogue de `9eddd9a`. Les lignes suivantes concernent le prototype de pratique libre, fichier `js/free-data.js` d’empreinte SHA-256 `d2409469881414a53ec30ed2fdfbe19360788502b24acd850ed2938a4b36f74d`. Les ensembles peuvent se chevaucher.

| Ensemble | Cartes | ELELex, forme et classe compatibles | Dont ≥ 3 documents dans au moins un niveau | Pistes par composants seulement | Apera, forme ou lemme |
|---|---:|---:|---:|---:|---:|
| Catalogue initial | 281 | 199 | 175 | 15 | 133 |
| Catalogue enrichi | 391 | 228 | 200 | 80 | 143 |
| Course à pied | 59 | 22 | 20 | 28 | 10 |
| Émotions | 36 | 15 | 15 | 17 | 8 |
| Au café | 39 | 16 | 14 | 20 | 10 |

- Dans le catalogue enrichi, 228 cartes sur 391 ont un candidat de même classe dans ELELex. Pour Apera, 131 cartes ont une forme écrite identique et 12 autres un lemme correspondant.
- Les 281 cartes correspondent à 277 libellés normalisés. Les deux sens de *el descanso* gardent leurs identités. Pour ELELex, 8 formes ont une classe à vérifier et 74 n’ont aucune correspondance exacte. Pour Apera, 123 cartes correspondent à une forme écrite et 10 seulement à un lemme.
- En course, *correr*, *trotar*, *respirar*, *estirar* et *calentar* ont des candidats verbaux. Pour *a un ritmo suave*, on retrouve *ritmo* et *suave* séparément. Les 28 pistes de ce type s’ajoutent aux 22 correspondances, sans donner de niveau à la locution. *Tengo un calambre* mérite une vérification manuelle malgré l’absence de piste.
- *Un tinto* illustre le risque d’une importation automatique. La liste culinaire d’Apera évoque le vin. Dans le café colombien de Ruleta, on veut commander un café noir. Une forme ou une classe identique ne garantit jamais le sens. Même prudence pour *cerca* dans *cerca del puente*, où un homonyme nominal peut remonter.

## Sources consultées et droits

| Source et vérification | Contenu accessible et décision |
|---|---|
| [ELELex, CENTAL, UCLouvain](https://cental.uclouvain.be/cefrlex/elelex/download/) · [TSV](https://cental.uclouvain.be/cefrlex/static/resources/es/ELELex.tsv) · [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) | 14 290 couples forme–étiquette FreeLing, 12 992 formes distinctes, dont des expressions. Fréquences et nombres de documents par niveau de lecture A1 à C1. Aucun C2. Réserver les données à la recherche pédagogique non commerciale. Garder les adaptations sous la même licence, avec attribution et modifications. |
| [Apera (apera.me), listes espagnoles](https://github.com/aperalanguages/word-lists/tree/831e6c08aa4dc0adae19269bfac7650f701b14f1/spanish) · [CC BY-SA 4.0](https://github.com/aperalanguages/word-lists/blob/831e6c08aa4dc0adae19269bfac7650f701b14f1/LICENSE) | 1 000 formes de sous-titres et quatre listes de lecture de 500 formes chacune, sport, alimentation, actualités et technologie. Anglais et lemmes disponibles. Conserver [crédits et méthode](https://apera.me/sources), y compris [FrequencyWords de Hermit Dave](https://github.com/hermitdave/FrequencyWords) (CC BY-SA 3.0) et [OPUS OpenSubtitles](https://opus.nlpl.eu/) (ODC-BY). Le rang dépend du corpus. La liste sportive contient beaucoup de vocabulaire général. |
| [PCIC structuré par pollow](https://github.com/pollow/spanish-pcic-json/tree/5d018b1fcab45dd5cf0d65faa8e09b84ec2f21ff/grammar) · [notice](https://github.com/pollow/spanish-pcic-json/blob/5d018b1fcab45dd5cf0d65faa8e09b84ec2f21ff/LICENSE) | Six fichiers vérifiés, 15 catégories et 2 523 entrées de grammaire. A1 à C2 comptent respectivement 247, 360, 407, 540, 530 et 439 entrées. La structure est annoncée sous CC BY 4.0 avec crédit explicite de l’[Instituto Cervantes](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/). Le texte d’origine reste protégé. Comparer les étapes de grammaire sans importer la prose ni les exemples. |
| [MeloLingua](https://github.com/MeloLingua/melolingua-language-stories-dataset/tree/737b4b8f35bb16f7490717ea939b6d3c430ae76a/data) · [licence des données](https://github.com/MeloLingua/melolingua-language-stories-dataset/blob/737b4b8f35bb16f7490717ea939b6d3c430ae76a/LICENSE-DATA.md) | 24 histoires espagnoles, toutes es-ES. A1, A2, B1 et B2 comptent 7, 5, 6 et 6 histoires. 206 phrases, 138 annotations de vocabulaire et 98 questions. Traductions anglaises. Données CC BY-NC 4.0, code sous licence distincte. Référence de structure uniquement. |
| [Compilation Anki, sources déclarées par akuzee](https://github.com/akuzee/spanish-sentence-decks/blob/main/docs/SOURCES.md) | Les cinq jeux d’origine ont des droits différents. La notice distingue le texte Tatoeba, l’audio natif sous CC BY-NC-ND 3.0 et des pistes sans licence déclarée. Éviter l’import global. Préférer les [paires espagnol–français avec leurs deux auteurs](CONTEXT-SOURCES.md). |
| [Heartade, spanish-words-cefr](https://github.com/Heartade/spanish-words-cefr) | Le dépôt fournit un collecteur. Les 11 141 mots annoncés ne sont pas distribués, l’auteur signalant une incertitude sur les droits. |

## Reproduire les comparaisons

Utiliser Python 3 et Node récent depuis la racine. Le script ne fait aucune requête réseau. Télécharger séparément les sources à l’extérieur du dépôt et vérifier leurs conditions d’utilisation. Le fichier ELELex utilisé a pour SHA-256 `87a28dc6d3c5c2344883698f7bc77e259bd42212446ac2b52761a3fc8f5f26cf`.

```sh
python3 scripts/enrich.py --elelex /tmp/enrich-ruleta/ELELex.tsv
python3 scripts/enrich.py --apera /tmp/enrich-ruleta/apera/spanish
python3 scripts/enrich.py --elelex /tmp/enrich-ruleta/ELELex.tsv --pack run --review /tmp/run-elelex.jsonl
python3 scripts/enrich.py --apera /tmp/enrich-ruleta/apera/spanish --pack coffee
```

- Sans option, les totaux portent sur le catalogue. Utiliser `--pack run`, `--pack feel`, `--pack coffee` ou `--cards candidats.csv` avec les colonnes obligatoires `es,pos` et, au besoin, `id,fr`. Employer les catégories françaises de la taxonomie, par exemple *Nom* ou *Verbe*.
- La comparaison conserve les accents, normalise les espaces et retire l’article initial des noms. ELELex exige une classe compatible. Les expressions et les formes conjuguées demandent une revue. Les composants d’au moins quatre lettres sont des indices exploratoires. Les pluriels et les conjugaisons ne sont jamais déduits par découpage automatique.
- Le seuil de trois documents est une hypothèse modifiable avec `--min-docs`. La première tranche qui atteint ce seuil est une observation de corpus. Elle ne définit ni une prescription officielle du CECR ni la capacité à produire une phrase. Apera conserve la première forme écrite correspondante par liste, sinon le premier lemme compatible.
- `--review` crée un nouveau fichier JSONL privé hors du dépôt. Sa première ligne donne les sources, les empreintes et les licences. Les suivantes associent chaque carte à des pistes, en conservant les ambiguïtés. Examiner séparément les deux rapports. Ne pas fusionner les licences ni publier les données dans la PWA. Vérifier les sens dans le [dictionnaire du carnet](DICTIONARY.md) et rédiger les échanges pour le contexte visé.
