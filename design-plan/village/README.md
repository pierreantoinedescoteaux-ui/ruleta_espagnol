# Ruleta · Village 7 · Bibliothèque de conception

2 janvier 2027 · Référence Ruleta 1.97.0 sur main `ff1a774`. Conception uniquement. Les données sont fictives. Les réglages généraux restent provisoires et la prononciation dédiée reste à concevoir. Les actions de l’application sont figées dans le lecteur.

[Lecteur intégral](index.html) · [Index des 212 planches](reperes.md) · [Réactions et finale du Sprint](mouvement.html) · [Exigences pour la réalisation](exigences.md)

## Revue ciblée

200 écrans et états de l’application, 3 répertoires d’icônes et 9 fiches de composants. Les trois premières pages de la sélection forment le parcours prioritaire. Dans l’[essai local](essai.html), arrêter l’écoute simulée, modifier « abrigo » puis valider « abrimos ». Le menu du bandeau permet aussi de classer les écarts d’une phrase. Aucune capture réelle.

|Pages de la sélection|Planches|À vérifier|
|---|---|---|
|1 à 3|[74a](index.html#p74a), [74c](index.html#p74c), [74f](index.html#p74f)|Le présent régulier est le but. Une seule étape en cours et une seule action principale. Le mot dicté se corrige directement dans la phrase.|
|4 et 5|[27d](index.html#p27d), [45l](index.html#p45l)|Même liste pour découvrir des mots et des infinitifs. La table est disponible sur la ligne du verbe.|
|6 et 7|[45q](index.html#p45q), [45r](index.html#p45r)|Après plusieurs rappels réussis, proposer une Roulette limitée aux verbes affichés. Le nombre de verbes reste à calibrer.|
|8 à 10|[45f](index.html#p45f), [45n](index.html#p45n), [45o](index.html#p45o)|Même violet pour le statut et les formes irrégulières. Résumé par temps, détail par personne, puis comparaison avec la famille.|
|11|[55g](index.html#p55g)|Chaque sens précède ses exemples. Le pronom suit le sujet.|

### Règles transversales de cette édition

1. **Écran complet ou composant.** Les identifiants numériques montrent l’écran entier dans son contexte. Les seules planches isolées sont I et C. En exercice, montrer retour, format, sourdine, recherche et pause, puis unité ou sélection et position réelle. Garder le contexte au clavier. Le bandeau de séance prend la place de la navigation générale. En fin de journée, 01g et 01h reprennent le village, la cible du cours et la navigation de 01.
2. **Jour gagné.** Un soleil doré avec un éclat marque l’objectif dans le calendrier, sa légende, la célébration et l’accueil. La pratique seule reste menthe. Une sélection gagnée conserve son fond bleu et le bord doré. La date reste lisible. Annoncer date, activité, réussite et sélection séparément.
3. **Information.** L’icône d’information ouvre une définition locale. Son nom accessible précise le sujet. Le distinguer de l’ampoule qui révèle un indice et de l’engrenage qui modifie un réglage. Réutiliser le même tracé dans les menus et le répertoire. La fermeture revient à la commande d’origine.
4. **Parcours guidé.** Cocher toutes les activités admissibles en atténuant les coches automatiques. Une courte explication apparaît dans la feuille sans recouvrir les choix. Les activités cochées représentent les options du moteur. Décocher le parcours rétablit la sélection manuelle. Enregistrer par défaut remplace le réglage mémorisé. La confirmation reste au même endroit.
5. **Corriger dans la phrase.** Présenter la réponse à 22 px. Barrer chaque écart en rouge et placer sa correction en vert immédiatement après. Garder la paire ensemble si elle tient. Placer les lignes de classement sous la phrase à 15–16 px. Un choix par ligne, plusieurs lignes modifiables. La liste active se déplie sur place. Ouvrir une autre ligne replie la précédente. Choisir referme aussitôt le menu et restaure le focus. Le même composant reçoit une liste de longueur variable. Zéro écart masque tout le classement. L’icône d’information donne les définitions sans imposer une étape de plus.
6. **Espace de retour.** Ancrer la réussite dans une zone libre après la réponse. Réserver de la hauteur si nécessaire. Ne masquer ni texte, ni outils, ni action. L’encart de théorie grandit avec ses exemples. Une explication longue défile avec la page et retrouve la forme consultée.
7. **Roulette.** Les trois niveaux de conjugaison ont toujours trois rouleaux. Le premier montre l’infinitif espagnol, le temps et le sujet. Le suivant demande aussi de retrouver le verbe depuis le français. Le troisième attend la phrase entière. C4 documente les autres nombres de rouleaux pour d’autres activités.

## Comment composer un écran

Partir de la tâche, du contenu et de l’état. Choisir une composition ci-dessous et fournir ses données. Quand un besoin manque, transmettre à la conception le point d’entrée, l’exemple de contenu le plus long, le geste attendu et le retour. La conception complète la bibliothèque, montre les variantes et vérifie les autres usages avant intégration. Éviter toute copie locale qui pourrait diverger.

|Référence|Éléments|Placement et variantes|
|---|---|---|
|[C1](index.html#pC1) · structure|`head`, `body`, `foot`, `layer`|Retour à gauche. Titre puis actions à droite. Une seule zone défilante. Action principale au bas de la vue ou dans la carte prioritaire. Feuille basse pour choisir, fenêtre centrale pour une pause. Restaurer la position et le focus à la fermeture.|
|[C2](index.html#pC2) · départ|`defaultAction`, `browse`, `picker`, `config`|Action jaune pour démarrer, grille des formats juste à droite. Liste à côté du sujet pour consulter. Engrenage sur la ligne du format pour déplier ses seuls paramètres. Une deuxième pression les replie.|
|[C3](index.html#pC3) · séance|`practiceHead`, `progress`, `clause`, `inline`, `input`, `dock`|Sous le titre, unité ou sélection, barre et fraction, puis cadence si active. Consigne au-dessus du contenu. Champ unique dans la phrase pour un mot, zone entière pour une phrase. Au pouce, micro ou arrêt au centre, autres entrées de part et d’autre.|
|[C4](index.html#pC4) · tirage|`machine`|Une à quatre valeurs libellées selon l’activité, toujours trois pour conjuguer. Niveau dans le cadre clair. Garder la même barre, la même consigne et la même zone de réponse. Autoriser le retour à la ligne sur petit écran.|
|[C5](index.html#pC5) · théorie|`rule`, `compare`, `matrix`, `sample`|Règle courte sous la forme concernée, exemples au dépliage. Comparaison pour deux notions opposées. Tableau pour un paradigme. Exemples annotés pour une règle contextuelle. Omettre un bloc sans contenu.|
|[C6](index.html#pC6) · états|`status`, `toast`, `nextButton`, `stats`, `corrections`, `grade`|Coche compacte à la fin, ligne de reprise plus haute, icône pour la suite. Réussite décalée dans l’espace libre. Correction dans la phrase, classement compact dessous. Trois totaux sous la progression du bilan.|
|[C7](index.html#pC7) · célébrer|`band`, `celebrate`, `frame`, `coin`|Scène centrée. Dans le bilan, objet et unité dans le tiers supérieur. Le rang obtenu colore l’anneau et le cadre. Garder les chiffres secondaires.|
|[C8](index.html#pC8) et [I1–I3](index.html#pI1) · signes|`icon`, `tool`, `tools`|Un sens par signe. Haut-parleur, traduction, œil dans cet ordre sous le texte. Traduction courte dessous. L’œil masque les deux textes et laisse l’audio. Ampoule pour l’aide, grille pour le verbe, livre coché pour Mes acquis.|
|[C9](index.html#pC9) · découverte et transfert|`discovery`, `lessonProgress`, `editable`, `exceptional`|Données grammaticales facultatives, étape passive, champ éditable et violet réservé à la référence et la découverte.|

### Formats et points d’entrée

- **Unité et carte** · 11 à 17, 74a–b. La portée vient de l’unité. Le parcours guidé choisit les activités utiles. Pour un choix manuel multiple, proposer de mélanger ou conserver l’ordre. La reprise restaure la séance existante. Changer de format prépare un départ distinct sans détruire une reprise.
- **Lexique, sélection, révision** · 18–19, 26a–f, 43a, 56b, 75b. Réutiliser la sélection ou le filtre courant. Le livre coché modifie les acquis par sens. Une liste ouverte puis refermée conserve le contexte.
- **Verbes et grammaire** · 45–45k, 54–55, 57c–d. Modifier choisit ce qui est étudié. Formats choisit la façon de le travailler. L’infinitif écarte temporairement temps et exceptions. Réutiliser les réglages compatibles au retour.
- **Sprint volontaire** · 71–71a. Même feuille et même engrenage. **Contrôle d’unité** · 71b. Page dédiée, valeurs imposées visibles, lancement explicite. Aucune commande de personnalisation du contrôle.

### Dimensions et comportement

Baloo 2 pour les titres de 32 et 24 px, Nunito pour les réponses et consignes de 22 px, le contenu de 16 px et les précisions de 14 px. Marges de 20 px, réduites à 14 px en largeur étroite. Espacements de 8, 12 et 16 px. Rayon courant de 20 px. Zones tactiles d’au moins 44 × 44 px, même pour un petit glyphe. Prévoir l’agrandissement du texte, le clavier, la zone sûre et un défilement vertical en hauteur réduite.

Les couleurs portent un rôle partagé entre thèmes. Associer texte ou signe aux états. Conserver le contraste clair des rouleaux, y compris la nuit. Exposer le nom, la portée et l’état de chaque bouton. Annoncer les résultats sans déplacer le focus. La consultation d’un tableau suspend le délai de passage et rend la saisie intacte.

### Sources de conception

[Point d’entrée](../README.md) · [Contrats des composants](../COMPOSANTS.md) · [Retours et acquis](../PARCOURS.md) · [Écarts avec main](../ECARTS.md).

Le dossier contient sa propre base de styles et ses fragments de maquette. Les seules ressources externes au dossier nécessaires à la lecture sont les images et les polices du dépôt. Pour naviguer sans outil, ouvrir index.html dans une copie locale ou utiliser les PDF. Les flèches du lecteur, sa liste, ses commentaires et le commutateur de thème ne font pas partie de l’application. La navigation de revue utilise les liens #home et #p suivi de l’identifiant.

|Fichier|Rôle|
|---|---|
|lecteur.html, fragments.json, fondations.css|Coquille de revue, fragments statiques nécessaires et styles de base. Ouvrir index.html pour voir le résultat.|
|bibliotheque.cjs, bibliotheque.css, symboles.json|Fonctions de dessin, variantes et répertoire de tracés.|
|planches.cjs, catalogue.cjs|Assemblage des états et des fiches visuelles.|
|revue.cjs, mouvement.cjs|Génération du lecteur, des repères, de l’ordre et de l’étude muette.|
|essai.cjs, essai.html|Étude interactive de la transcription et du classement, composée des mêmes planches et segments synthétiques.|
|inventaire.cjs, references.py|Contrôle des compositions, extraction du registre, des jetons et des mesures.|
|pilote.json|Entrées synthétiques pour la future galerie de composants.|

Depuis ce dossier, pour reproduire les fichiers de conception dans une copie de travail, utiliser les commandes ci-dessous. Le contrôle des images utilise Python, Playwright et Chromium. Les références sont déjà fournies. Leur régénération est réservée à une nouvelle version du dessin, jamais à une modification du candidat pour faire passer une comparaison.

```sh
node revue.cjs
node mouvement.cjs
node essai.cjs
python3 references.py
node inventaire.cjs
```

Ces commandes servent à la conception. L’application et sa future bibliothèque restent en HTML, CSS et JavaScript natifs sans compilation. Les PDF sont des exportations figées de la revue datée.
