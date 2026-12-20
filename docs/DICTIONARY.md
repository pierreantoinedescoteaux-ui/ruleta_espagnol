# Dictionnaire de suggestions hors ligne

Le carnet propose jusqu’à huit pistes à partir d’un mot espagnol ou français. La copie locale contient 29 887 sens pour 23 487 entrées espagnoles distinctes, dont 2 224 entrées de plusieurs mots. 92 sens portent la mention « Colombie ». Le fichier pèse 1 135 486 octets avant compression.

Le sens, le registre et la région restent à vérifier avant de garder une suggestion. Ainsi, *tinto* peut désigner un café noir en Colombie ou qualifier la couleur d’un vin. L’absence d’un sens ou d’une indication régionale ne permet pas de conclure à son inexistence. Les exercices rédigés pour les leçons restent indépendants de ces suggestions.

## Crédits et licence des données

Les textes de [dictionary-data.js](../js/dictionary-data.js) proviennent des [contributeurs du Wiktionnaire francophone](https://fr.wiktionary.org/wiki/Wiktionnaire:Licence), via [Kaikki et Wiktextract](https://kaikki.org/frwiktionary/Espagnol/index.html). Ce fichier de données adapté est diffusé sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr). Les modifications décrites ci-dessous sont propres à Ruleta. La licence indiquée ici porte sur les données du dictionnaire, conservées séparément du code.

Pour chaque entrée, [dictionary.js](../js/dictionary.js) fournit le lien vers la page espagnole du mot dans le Wiktionnaire et son historique, qui identifie les contributeurs. Exemples pour [tinto](https://fr.wiktionary.org/wiki/tinto#es) et [son historique](https://fr.wiktionary.org/w/index.php?title=tinto&action=history). Le fichier Kaikki utilisé ne précise pas l’identifiant de révision de chaque article. Les pages actuelles peuvent avoir changé.

En cas de redistribution des suggestions, conserver les crédits, les liens de source et d’historique du mot d’origine, le lien vers la licence et la mention des adaptations. Partager les adaptations des données sous la même licence. Aucun exemple cité, enregistrement, média ni texte d’étymologie n’est importé.

## Reproduction

Télécharger le [JSONL espagnol du Wiktionnaire français](https://kaikki.org/frwiktionary/Espagnol/kaikki.org-dictionary-Espagnol.jsonl) hors du dépôt. L’empreinte SHA-256 du fichier source est `cd23cac0784b03b4424b73b410bfae37e0b16d0fdaa42b4e59a957836c86b4bc`. Cette ancienne extraction est dépréciée. Lors d’un changement de source, vérifier le schéma de [l’export maintenu](https://kaikki.org/dictionary/rawdata.html), les droits, les volumes et les sens usuels avant de remplacer le fichier.

```sh
python3 scripts/import-dictionary.py /tmp/ruleta-research/dict
python3 scripts/import-dictionary.py /tmp/ruleta-research/dict --check
node --test tests/dictionary.test.mjs
```

Le script parcourt les lignes, filtre les formes fléchies, les variantes, les graphies suspectes et plusieurs usages rares, offensants ou spécifiques à d’autres régions. Il abrège certaines définitions, normalise la ponctuation, regroupe les expressions et ajoute la mention « Colombie » à partir des étiquettes régionales. Il conserve jusqu’à trois sens par entrée et catégorie, en privilégiant les sens colombiens et les définitions courtes. La recherche tolère les accents omis et distingue *ñ* de *n*. Chaque résultat est une copie modifiable.
