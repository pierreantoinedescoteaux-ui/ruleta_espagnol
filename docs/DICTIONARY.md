# Dictionnaire de suggestions hors ligne

Le carnet propose jusqu’à huit pistes à partir d’un mot espagnol ou français. La copie locale contient 29 887 sens pour 23 487 entrées espagnoles distinctes, dont 2 224 entrées de plusieurs mots. 92 sens portent la mention « Colombie ». Le fichier pèse 1 135 486 octets avant compression. Le [fichier des genres](../js/dictionary-gender.js) ajoute environ 30 ko. Il suit exactement l’ordre des sens du dictionnaire. Le script régénère et vérifie les deux fichiers ensemble.

Le sens, le registre et la région restent à vérifier avant de garder une suggestion. Ainsi, *tinto* peut désigner un café noir en Colombie ou qualifier la couleur d’un vin. L’absence d’un sens ou d’une indication régionale ne permet pas de conclure à son inexistence. Les exercices rédigés pour les leçons restent indépendants de ces suggestions.

Le traitement de la version d’essai 1.48 corrige le genre de *mandarina* pour le sens « mandarine ». On dit *una mandarina*. Le contrôle à l’importation vérifie l’article du fruit par rapport au genre de ce sens.

## Crédits et licence des données

Les textes de [dictionary-data.js](../js/dictionary-data.js) et les genres de [dictionary-gender.js](../js/dictionary-gender.js) proviennent des [contributeurs du Wiktionnaire francophone](https://fr.wiktionary.org/wiki/Wiktionnaire:Licence), via [Kaikki et Wiktextract](https://kaikki.org/frwiktionary/Espagnol/index.html). Ce fichier de données adapté est diffusé sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr). Les modifications décrites ci-dessous sont propres à Ruleta. La licence indiquée ici porte sur les données du dictionnaire, conservées séparément du code.

Pour la version d’essai 1.55, [les 162 sens retenus](../data/category-wave.psv) reprennent les définitions sources sous la même licence CC BY-SA 4.0. Ruleta ajoute les consignes, les articles, les exemples bilingues et les regroupements. Les [critères de sélection](CATEGORY-WAVE.md) distinguent la suggestion de l’emploi validé.

Pour la version d’essai 1.53, les 32 entrées des listes `fromStudy` de [Visite guidée et Dépannage Internet](../data/visits-support.json) reprennent une sélection du même dictionnaire sous CC BY-SA 4.0. [Le script](../scripts/lesson-source.mjs) vérifie le sens, récupère la classe du mot et ajoute le genre et l’article des noms. Les indices français ont été adaptés au contexte. Les exemples bilingues ont été écrits pour ces deux situations.

Pour chaque entrée, [dictionary.js](../js/dictionary.js) fournit le lien vers la page espagnole du mot dans le Wiktionnaire et son historique, qui identifie les contributeurs. Exemples pour [tinto](https://fr.wiktionary.org/wiki/tinto#es) et [son historique](https://fr.wiktionary.org/w/index.php?title=tinto&action=history). Le fichier Kaikki utilisé ne précise pas l’identifiant de révision de chaque article. Les pages actuelles peuvent avoir changé.

En cas de redistribution des suggestions, conserver les crédits, les liens de source et d’historique du mot d’origine, le lien vers la licence et la mention des adaptations. Partager les adaptations des données sous la même licence. Aucun exemple cité, enregistrement, média ni texte d’étymologie n’est importé.

Les adaptations [dictionary-forms.js](../js/dictionary-forms.js) et [metadata-enrichment.js](../js/metadata-enrichment.js) reprennent les formes et les domaines du même extrait, sous la même licence CC BY-SA 4.0. Le premier regroupe les désinences attestées par entrée, sans créer de formes par analogie. Le second classe les sens par domaine et ajoute des liens vérifiés avec les activités. Voir [la procédure de classement](METADATA.md).

Pour vérifier les 175 783 formes distinctes, lancer `python3 scripts/import-forms.py chemin/vers/extrait.jsonl --check` sur le même extrait. Le script contrôle son empreinte et celle du dictionnaire. Retirer `--check` pour reconstruire l’index.

## Reproduction

Télécharger le [JSONL espagnol du Wiktionnaire français](https://kaikki.org/frwiktionary/Espagnol/kaikki.org-dictionary-Espagnol.jsonl) hors du dépôt. L’empreinte SHA-256 du fichier source est `cd23cac0784b03b4424b73b410bfae37e0b16d0fdaa42b4e59a957836c86b4bc`. Cette ancienne extraction est dépréciée. Lors d’un changement de source, vérifier le schéma de [l’export maintenu](https://kaikki.org/dictionary/rawdata.html), les droits, les volumes et les sens usuels avant de remplacer le fichier.

```sh
python3 scripts/import-dictionary.py /tmp/ruleta-research/dict
python3 scripts/import-dictionary.py /tmp/ruleta-research/dict --check
node --test tests/dictionary.test.mjs tests/word-hints.test.mjs
```

Le script parcourt les lignes, filtre les formes fléchies, les variantes, les graphies suspectes et plusieurs usages rares, offensants ou spécifiques à d’autres régions. Il abrège certaines définitions, normalise la ponctuation, regroupe les expressions et ajoute la mention « Colombie » à partir des étiquettes régionales. Il conserve jusqu’à trois sens par entrée et catégorie, en privilégiant les sens colombiens et les définitions courtes. La recherche tolère les accents omis et distingue *ñ* de *n*. Chaque résultat est une copie modifiable.


## Genre et familles de mots

Pour 16 762 des 17 868 sens nominaux, une seule marque de genre explicite est disponible. Chaque ligne du dictionnaire correspond à un caractère dans le fichier des genres. Les codes sont `m`, `f` et `-` en cas d’absence, de conflit ou de catégorie différente. La recherche tient compte du sens pour distinguer par exemple *la capital* (la capitale) et *el capital* (le capital). Une fiche avec article peut aussi préciser le genre, par exemple *el guía* ou *la guía*. Le genre reste féminin dans *el agua*.

Les [indices de formation](WORD-BUILDING.md) affichés réutilisent les exercices relus et des exemples vérifiés. Lancer `node scripts/audit-word-building.mjs` sur le catalogue ou ajouter `--dictionary` pour explorer le dictionnaire et `--json` pour examiner toutes les pistes. Le script compare les graphies à des verbes et noms existants et relève des groupes prépositionnels. Vérifier chaque piste en contexte avant de l’afficher. Une ressemblance entre *cascada* (cascade) et *cascar* (casser) ne suffit pas à en faire un indice utile.
