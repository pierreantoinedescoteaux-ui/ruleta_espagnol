> **Archive historique.** Pour la réalisation, ouvrir [la référence active](../../README.md).

# Ruleta · Village 5 · Bibliothèque de conception

2 janvier 2027 · Référence Ruleta 1.97.0 sur main `ff1a774`. Conception uniquement. Les données sont fictives. Les réglages généraux restent provisoires et la prononciation dédiée reste à concevoir. Les actions de l’application sont figées dans le lecteur.

[Lecteur intégral](index.html) · [Index des 193 planches](reperes.md) · [Étude muette de la finale](mouvement.html) · [Exigences pour la réalisation](exigences.md)

## Revue ciblée

182 écrans et états, 3 planches d’icônes et 8 fiches de composants. Le lecteur identifie les 30 exemples de changement par ◆ ou ★. Une étoile signale les cinq choix suivants. Les numéros sont des identifiants stables.

|Planche|Page de la sélection|Choix proposé à examiner|
|---|---:|---|
|[01g](index.html#p01g)|1|Après l’objectif, proposer l’unité suivante. Déterminer quand le volume de rappels doit la remplacer.|
|[41e](index.html#p41e)|7|Distinguer la coquille reconnue de l’écart entièrement ignoré, notamment après une transcription inexacte.|
|[45d](index.html#p45d)|13|Proposer la progression au premier départ. Le mode fixe reste disponible et le dernier choix est conservé.|
|[71b](index.html#p71b)|24|Essayer trois minutes et 24 bonnes réponses sur 30 pour le choix rapide. Valider ces deux valeurs à l’usage.|
|[74a](index.html#p74a)|28|Organiser les verbes par petites situations au même temps. Décider comment introduire le temps suivant.|

## Comment composer un écran

Partir de la tâche, du contenu et de l’état. Choisir une composition ci-dessous et fournir ses données. Quand un besoin manque, transmettre à la conception le point d’entrée, l’exemple de contenu le plus long, le geste attendu et le retour. La conception complète la bibliothèque, montre les variantes et vérifie les autres usages avant intégration. Éviter toute copie locale qui pourrait diverger.

|Référence|Éléments|Placement et variantes|
|---|---|---|
|[C1](index.html#pC1) · structure|`head`, `body`, `foot`, `layer`|Retour à gauche. Titre puis actions à droite. Une seule zone défilante. Action principale au bas de la vue ou dans la carte prioritaire. Feuille basse pour choisir, fenêtre centrale pour une pause. Restaurer la position et le focus à la fermeture.|
|[C2](index.html#pC2) · départ|`defaultAction`, `browse`, `picker`, `config`|Action jaune pour démarrer, grille des formats juste à droite. Liste à côté du sujet pour consulter. Engrenage sur la ligne du format pour déplier ses seuls paramètres. Une deuxième pression les replie.|
|[C3](index.html#pC3) · séance|`practiceHead`, `progress`, `clause`, `inline`, `input`, `dock`|Sous le titre, barre et fraction, puis cadence si active. Consigne au-dessus du contenu. Champ unique dans la phrase pour un mot, zone entière pour une phrase. Au pouce, micro ou arrêt au centre, autres entrées de part et d’autre.|
|[C4](index.html#pC4) · tirage|`machine`|Une à quatre valeurs libellées. Niveau dans le cadre clair. Garder la même barre, la même consigne et la même zone de réponse. Autoriser le retour à la ligne sur petit écran.|
|[C5](index.html#pC5) · théorie|`rule`, `compare`, `matrix`, `sample`|Règle courte sous la forme concernée, exemples au dépliage. Comparaison pour deux notions opposées. Tableau pour un paradigme. Exemples annotés pour une règle contextuelle. Omettre un bloc sans contenu.|
|[C6](index.html#pC6) · états|`status`, `toast`, `nextButton`, `stats`, `grade`|Coche compacte à la fin, ligne de reprise plus haute, icône pour la suite. Réussite décalée en bord de réponse. Correction en grand, classement secondaire à droite. Trois totaux sous la progression du bilan.|
|[C7](index.html#pC7) · célébrer|`band`, `celebrate`, `frame`, `coin`|Scène centrée. Dans le bilan, objet et unité dans le tiers supérieur. Le rang obtenu colore l’anneau et le cadre. Garder les chiffres secondaires.|
|[C8](index.html#pC8) et [I1–I3](index.html#pI1) · signes|`icon`, `tool`, `tools`|Un sens par signe. Haut-parleur, traduction, œil dans cet ordre sous le texte. Traduction courte dessous. L’œil masque les deux textes et laisse l’audio. Ampoule pour l’aide, grille pour le verbe, livre coché pour Mes acquis.|

### Formats et points d’entrée

- **Unité et carte** · 11 à 17, 74a–b. La portée vient de l’unité. Le parcours guidé choisit les activités utiles. Pour un choix manuel multiple, proposer de mélanger ou conserver l’ordre. La reprise restaure la séance existante. Changer de format prépare un départ distinct sans détruire une reprise.
- **Lexique, sélection, révision** · 18–19, 26a–f, 43a, 56b, 75b. Réutiliser la sélection ou le filtre courant. Le livre coché modifie les acquis par sens. Une liste ouverte puis refermée conserve le contexte.
- **Verbes et grammaire** · 45–45k, 54–55, 57c–d. Modifier choisit ce qui est étudié. Formats choisit la façon de le travailler. L’infinitif écarte temporairement temps et exceptions. Réutiliser les réglages compatibles au retour.
- **Sprint volontaire** · 71–71a. Même feuille et même engrenage. **Contrôle d’unité** · 71b. Page dédiée, valeurs imposées visibles, lancement explicite. Aucune commande de personnalisation du contrôle.

### Dimensions et comportement

Baloo 2 pour les titres de 32 et 24 px, Nunito pour les réponses et consignes de 22 px, le contenu de 16 px et les précisions de 14 px. Marges de 20 px, réduites à 14 px en largeur étroite. Espacements de 8, 12 et 16 px. Rayon courant de 20 px. Zones tactiles d’au moins 44 × 44 px, même pour un petit glyphe. Prévoir l’agrandissement du texte, le clavier, la zone sûre et un défilement vertical en hauteur réduite.

Les couleurs portent un rôle partagé entre thèmes. Associer texte ou signe aux états. Conserver le contraste clair des rouleaux, y compris la nuit. Exposer le nom, la portée et l’état de chaque bouton. Annoncer les résultats sans déplacer le focus. La consultation d’un tableau suspend le délai de passage et rend la saisie intacte.

### Sources de conception

Le lecteur se régénère depuis ce dossier avec `node revue.cjs`, puis l’étude avec `node mouvement.cjs`. Les deux réemploient les ressources du dépôt. `bibliotheque.cjs`, `bibliotheque.css` et `symboles.json` portent les éléments communs. `planches.cjs` reprend les vues de 08 et applique les nouvelles compositions. `catalogue.cjs` utilise ces mêmes éléments pour les fiches. `ordre.json` fournit la sélection et les repères. Les composants décrivent le rendu des maquettes. Les interactions métier sont spécifiées dans la transmission.

Pour une décision portant sur le même sujet, lire 09 en premier, puis [08](../08/README.md), [07](../07/transmission.md), [06](../06/README.md) et [05](../05/README.md). Les versions antérieures documentent notamment le parcours initial, la carte, les acquis, les filtres, les objectifs et la gestion des contenus.
