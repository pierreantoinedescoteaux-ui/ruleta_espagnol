# 24 mots en contexte · essai 1.49.0

[Plan de progression](INTERMEDIATE.md) · [Liste des thèmes](CONTENT-QUEUE.md) · [Données de l’essai](../data/foundation-trial.json)

Les 24 fiches sont jouables dans l’essai 1.49.0. Les deux listes passent de 8 à 20 notions. Dans la recherche, tape *poignet* ou *puente*, puis ouvre le livre du thème. La version installée reste inchangée.

**Un mot, plusieurs sens.** Dans la première liste, *la muñeca* désigne le poignet. Le sens « poupée » reste séparé. Dans la seconde, *el puente* et *el camino* gardent l’identité qu’ils ont déjà dans les phrases. *Puente* peut servir à la fois en ville et en randonnée.

## C03 · Le corps en mouvement

| Espagnol | Français | En contexte | Traduction |
|---|---|---|---|
| [el cuello](https://fr.wiktionary.org/wiki/cuello#es) | le cou | Me duele el cuello. | J’ai mal au cou. |
| [el codo](https://fr.wiktionary.org/wiki/codo#es) | le coude | No puedo doblar el codo. | Je n’arrive pas à plier le coude. |
| [la muñeca](https://fr.wiktionary.org/wiki/muñeca#es) | le poignet | Me torcí la muñeca. | Je me suis foulé le poignet. |
| [el pecho](https://fr.wiktionary.org/wiki/pecho#es) | la poitrine | Tengo la mano en el pecho. | J’ai la main sur la poitrine. |
| [la garganta](https://fr.wiktionary.org/wiki/garganta#es) | la gorge | Tengo la garganta seca. | J’ai la gorge sèche. |
| [la nariz](https://fr.wiktionary.org/wiki/nariz#es) | le nez | Respiro por la nariz. | Je respire par le nez. |
| [el muslo](https://fr.wiktionary.org/wiki/muslo#es) | la cuisse | Me duele el muslo después de correr. | J’ai mal à la cuisse après avoir couru. |
| [la pantorrilla](https://fr.wiktionary.org/wiki/pantorrilla#es) | le mollet | Me dio un calambre en la pantorrilla. | J’ai eu une crampe au mollet. |
| [el talón](https://fr.wiktionary.org/wiki/talón#es) | le talon | Me duele el talón al caminar. | J’ai mal au talon quand je marche. |
| [la cadera](https://fr.wiktionary.org/wiki/cadera#es) | la hanche | Mueve la cadera despacio. | Bouge lentement la hanche. |
| [el músculo](https://fr.wiktionary.org/wiki/músculo#es) | le muscle | ¿Qué músculo estamos trabajando? | Quel muscle est-ce qu’on travaille ? |
| [la piel](https://fr.wiktionary.org/wiki/piel#es) | la peau | El sol me irrita la piel. | Le soleil m’irrite la peau. |

## C08 · Paysages et sentiers

| Espagnol | Français | En contexte | Traduction |
|---|---|---|---|
| [el camino](https://fr.wiktionary.org/wiki/camino#es) | le chemin | ¿Es este el camino al río? | C’est bien le chemin qui mène à la rivière ? |
| [el puente](https://fr.wiktionary.org/wiki/puente#es) | le pont | Nos vemos cerca del puente. | On se retrouve près du pont. |
| [la sombra](https://fr.wiktionary.org/wiki/sombra#es) | l’ombre | Descansemos a la sombra. | Reposons-nous à l’ombre. |
| [el árbol](https://fr.wiktionary.org/wiki/árbol#es) | l’arbre | Te espero junto al árbol. | Je t’attends à côté de l’arbre. |
| [el lago](https://fr.wiktionary.org/wiki/lago#es) | le lac | Hay un sendero junto al lago. | Il y a un sentier au bord du lac. |
| [la colina](https://fr.wiktionary.org/wiki/colina#es) | la colline | La casa está en esa colina. | La maison est sur cette colline. |
| [la cumbre](https://fr.wiktionary.org/wiki/cumbre#es) | le sommet de la montagne | Llegamos a la cumbre antes de las ocho. | On est arrivés au sommet de la montagne avant huit heures. |
| [el volcán](https://fr.wiktionary.org/wiki/volcán#es) | le volcan | Desde aquí se ve el volcán. | D’ici, on voit le volcan. |
| [la playa](https://fr.wiktionary.org/wiki/playa#es) | la plage | Bajamos a la playa. | On descend à la plage. |
| [la isla](https://fr.wiktionary.org/wiki/isla#es) | l’île | ¿Cómo llegamos a la isla? | Comment on fait pour aller sur l’île ? |
| [el cielo](https://fr.wiktionary.org/wiki/cielo#es) | le ciel | El cielo está azul. | Le ciel est bleu. |
| [la nube](https://fr.wiktionary.org/wiki/nube#es) | le nuage | Mira esa nube sobre el valle. | Regarde ce nuage au-dessus de la vallée. |

## Ce que l’essai vérifie

- **Choisir le sens.** Les [paires retenues](../data/content-batches.json) reprennent les exemples ci-dessus. Chaque fiche ajoute un indice, un équivalent anglais et une rubrique. Les six sens de traduction restent disponibles. *Sommet de montagne* dans le dictionnaire donne « le sommet de la montagne » dans l’exercice.
- **Retrouver le mot.** C03 passe de 8 à 20 phrases, C08 de 11 à 23. Chaque cible a une phrase traduite, y compris dans son filtre. Essaie *Haut du corps* pour *la muñeca*, puis *Ciel et météo* pour *la nube*. Le livre du gym reste lié aux parties du corps. La présence du poignet dans ce livre ne l’ajoute pas aux dialogues du gym. Les répliques de rendez-vous gardent *el puente*.
- **Reprendre une série.** Les [tests de sauvegarde](../tests/content-batch.test.mjs) restaurent deux fois les trois niveaux. Les listes commencées et les médailles gagnées restent intactes. Les nouveaux mots arrivent au prochain niveau disponible ou en Libre si les trois listes sont figées. Une nouvelle partie conserve le calcul existant, avec 18, 19 puis 20 mots cumulés. La reconnaissance seule ne débloque pas le Sprint.
- **Essayer sur téléphone.** Les deux thèmes gardent leurs vignettes, la lecture en espagnol et les récompenses communes. Les quatre fichiers de vocabulaire et de classement ajoutent 7 576 octets avant compression. Aucune nouvelle voix ou scène. Vérifie sur téléphone la reprise hors ligne, le son et la traduction de *seca* dans *Tengo la garganta seca* (« J’ai la gorge sèche »).

**Pour la prochaine série.** Vérifier les articles dans la phrase entière, comme *del puente* → *du pont* et *el cuello* → *au cou*. Dédupliquer les anciennes entrées de phrase avec la clé bilingue. Pour les suggestions éditoriales, un livre déjà lié peut grandir sans perdre son lien si deux mots au moins le justifient. Une suggestion seule ne permet aucune nouvelle réplique.

## Sources

Les 24 sens proviennent du [dictionnaire du projet](DICTIONARY.md), extrait du Wiktionnaire français via Kaikki. Les liens renvoient aux entrées et à leur historique. Les paires ont été sélectionnées, complétées par des articles et adaptées au français courant. Les phrases ont été rédigées ou adaptées pour l’exercice. Aucun classement externe de niveau n’est intégré aux fiches.

Crédit pour les données lexicales, y compris les paires adaptées de cet essai — Wiktionnaire et ses contributeurs, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr).
