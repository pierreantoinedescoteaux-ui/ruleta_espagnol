> **Archive historique.** Pour la réalisation, ouvrir [la référence active](../../README.md).

# 02 · Diagnostic du 1 janvier 2027

[Inventaire et arbitrages par fonction](ecrans.md) · [Branchements](entrees.tsv) · [Styles](styles.tsv) · [Boutons mesurés](boutons.tsv)

## Point de départ

La référence de travail est main ff1a7742d276876ad6c9620f217362b0a990a057 (1.97.0). Le premier passage est archivé sur b4c6b81 (1.96.1). La route 4a29e2f y existait déjà. La branche ui/city-relief n’était plus annoncée séparément. La comparaison des deux main confirme six paysages, médaillons et nouveaux contrôles. La branche codex/word-sense-audit a été lue séparément à 03217e0 avant son inclusion dans l’historique du main 1.97. Aucun assemblage local des branches. Carte, unités, Lexique, Mes mots et Dico étaient en mouvement. Les conclusions ci-dessous utilisent le résultat livré dans Git, sans consulter la production.

La section North star de docs/LEARNING-DESIGN.md fixe le critère pédagogique : pouvoir recombiner ce qu’on vient d’apprendre dans une situation nouvelle, en distinguant l’aide de la production autonome. La section Shared palette de docs/DESIGN.md et css/style.css fixent la palette et les polices. La réponse de l’apprenant, sa traduction et la correction méritent plus de place que les consignes répétées. Rien ici ne prouve qu’une fonction est peu utilisée.

## Pourquoi les petites corrections restent locales

1. **Plusieurs réponses à « ensuite ? ».** Dans app.js, renderNext arbitre programme daté, essai de Cali, transfert, thème, règle, lieu, manche, exercice, cours et prochain thème. journey-ui.js maintient sa propre reprise, map.js cherche une autre étape, plan-calendar.js dessine séparément les tâches du jour et le retard. Un même nom peut représenter deux échéances. A40 et B38–39 montrent le coût. Donner la priorité au travail interrompu explicitement, puis au programme, sans effacer les autres signets. Expliquer la différence entre rappel et première séance.
2. **L’entrée change le cadre.** launchStop passe fromMap et linear. topic-view.js et medallion.js ajoutent le cadre illustré et la fermeture hors panneau. Le calendrier passe par goal-ui.js et selectLesson. Le thème libre peut remplir la page. B10 et B30 partagent déjà mountLobby. Unifier l’identité sans supprimer la date, le niveau, la source et le retour. Ne jamais fermer un exercice par un geste prévu pour une fiche.
3. **L’historique n’est pas celui des panneaux.** route traite les fragments, search.js empile certains résultats, le raccourci de reprise Cali installe explicitement un popstate, plusieurs shell() ferment simplement un dialogue. B23–24 revient au Lexique, pas à Parler. Les outils d’aide se greffent aussi après le rendu par observation du DOM. Changer un en-tête ne suffit donc pas à changer Retour et l’aide.
4. **Le catalogue filtre avant d’ordonner.** lexicon.js:39 et 585–635 incluent exemples, indices, thèmes et notes dans la même chaîne. Les sens multiples passent en tête après groupMeanings, sans priorité générale au libellé exact. D’où le progrès pour casa et banco, mais antes de desayunar avant desayunar. Conserver la nouvelle identité par sens, classer l’intitulé exact avant les occurrences et replier les exemples indirects.
5. **Un chiffre et une déclaration cohabitent.** review.js:488–499 peut estimer une expression à partir de ses composants. mark-cycle.js modifie une déclaration et ses rappels. stars.js garde un favori par identité. En B17 et B22 le même 75 % est cohérent, mais ne dit ni la tâche réussie ni le sens du cercle. Distinguer rencontre, choix reconnu, production, aide, estimation et choix de rappel. Ne pas convertir une estimation en réussite, un favori en acquis ou une leçon terminée en médaille.
6. **Des pièces communes existent.** shell, mountLobby, medallion, library-row, correction, filter-menu et quick-settings mutualisent déjà du travail. À côté, app.js, free.js, rules.js, recall.js et contexts.js ont chacun leur enchaînement. 54 appels textuels à showModal dans 37 fichiers (index compris), dont plusieurs chemins pour un même panneau. Les styles par fonction redéfinissent dimensions et états. La dispersion est surtout dans le choix de l’action, les retours et la signification de chaque variante.

## Mesures reproductibles

Chromium 412 × 915, version 1.97.0. Dans chaque feuille externe parcourir récursivement cssRules, y compris les conditions, lire getPropertyValue pour chaque propriété non vide. Colonnes de styles.tsv : feuille, sélecteur, propriété et valeur normalisée. Les raccourcis sont lus si la propriété peut être sérialisée. Valeurs fluides, héritage et variantes de taille compris. 54 feuilles. Ce sont des déclarations et non des tailles toutes visibles simultanément.

|Propriété|Déclarations|Valeurs distinctes|Dont sélecteur contenant le mot button, déclarations / valeurs|
|---|---:|---:|---:|
|font-size|960|110|166 / 31|
|border-radius|491|53|106 / 15|
|row-gap|429|21|42 / 12|
|padding|711|298|145 / 68|
|margin|545|194|45 / 13|
|min-height|359|40|123 / 17|

Le sous-ensemble button est un indice lexical, exclut des classes seules et peut inclure des descendants. Mesure complémentaire : boutons entièrement dans la hauteur de la fenêtre dont le centre touche le bouton ou un enfant, getComputedStyle, sans dédoublonner entre vues. Colonnes de boutons.tsv : état, nom, hauteur, rayon, corps, remplissage, bord bas, ombre. 224 occurrences dans 18 états, 26 hauteurs, 17 rayons, 17 corps (icônes comprises), 42 remplissages. 130 à 44 px de haut, aucun sous 44 dans cet échantillon. Cela ne valide ni la largeur ni tous les liens. En révision, Vérifier mesure 46 px de haut, rayon 14, corps 17. Micro mesure 50, 16, 16. Indice 44, 12, 15. Clavier est déjà sélectionné. Le micro attire davantage que l’envoi même sans dictée. Dans l’unité, Pratiquer est un bouton scindé de 54 px, corps 20, arrondi 16 à gauche. Dans Mes mots, même verbe, 44 px, corps 16, arrondi 16 partout.

Décompte manuel minimal par présentation et contexte (pas par exemplaire ni par couleur) :

- Unité, huit : tuile avec anneau, reprise de l’accueil, arrêt du chemin, ligne datée, résultat global, lien dans Lexique, fiche illustrée sur carte et fiche hors carte. Deux fiches partagent déjà le corps.
- Mot, sept : résultat du Lexique, enfant d’un groupe de sens, ligne Mes mots, ligne carnet, résultat Dico, carte d’introduction, détail de correction. Les deux premiers et Mes mots partagent une partie du rendu.
- Progression, sept : barre du jour, anneau, fraction de séance, médaille, tableau Vus/Solides, force en pourcentage, coche de rappel. Ces mesures ne sont pas interchangeables.
- Retour, quatre signaux : croix, chevron seul souvent nommé Fermer, flèche avec texte, retour navigateur. Certaines divergences reflètent des tâches différentes.

## Actions semblables, effets différents

|Entrées|Contenu et effet sauvegardé|Retour et décision|
|---|---|---|
|Lexique → Révision et Erreurs → Rappels|app.js startDue, mêmes dueWords et même branche rappel ou révision, pas de crédit au clic. La première question peut varier.|Retour à la vue appelante. Même commande, garder les deux portes.|
|Mots et Lexique → Apprendre|app.js learnwords et memory-play ouvrent openWordHome. Aucun résultat attribué à l’ouverture.|Panneau sur l’origine. Même sélecteur réutilisable.|
|Mes mots et Bilan et modes|memory-ui.js openWords, le second passe bilan:true. Même inventaire, progression développée, pas de nouvel acquis.|Garder un état déplié dans la même liste et le chemin de retour filtré.|
|Séances et Parler → Séances guidées|talk-sessions déclenche session-pick. Même sélection et curseur de scène, différents du crédit daté selectLesson.|Même commande. Le panneau appelant et le retour diffèrent du calendrier, conserver ces accès.|
|Pratiquer, Réviser et séance sur mesure|topic-view.js start peut reprendre un signet guidé, prévisualiser un autre niveau, ouvrir un mix manuel de révision ou forcer des formats. Les brouillons manuels et guidés sont distincts.|Même unité au retour, choix et focus différents. Garder les intentions et les sauvegardes.|
|Dialogue de lieu, Cali, thème, Se revoir|dialogue.js évalue un choix d’intention, path-ui suit les tours, topic-study conserve le scénario et meeting mémorise sa configuration.|Retour au lieu, à l’étape, à l’unité ou au sélecteur. Partager la présentation sans fusionner les preuves.|
|Loupe, ?, Partout et gloses|lookup.js ouvre le même dictionnaire avec ou sans guide, peut signaler studyhelp. search.js choisit une destination. gloss.js explique dans la phrase.|Le Dico garde la saisie, Partout change de page. Réunir seulement les deux accès Dico du même exercice en conservant l’aide.|
|Coche, difficile, étoile, +|Niveau déclaré, rappel ciblé, favori enregistré ou fiche personnelle distincte. Le + du Dico propose l’éditeur avant écriture.|La ligne reste ou l’éditeur se ferme. Actions distinctes, expliciter les verbes.|
|Tri, placement groupé, modifier les niveaux et tester|memory-ui, word-start-ui et placement. Tri individuel, brouillon de groupes, lot filtré figé et production testée. Annulations différentes.|Revenir au périmètre initial. Réunir la déclaration, garder le test. Tri à arbitrer.|
|Verbes → Sens, tableau, exercices, Rondes|Signification lexicale, référence pouvant compter comme aide, score de forme et progression de cours séparés.|Retour à la fiche, à la sélection ou au chemin. Ne pas fusionner les crédits.|
|Réglages et curseurs de séance|quick-settings déplace les mêmes nœuds, ajoute les options de l’exercice et les remet en place. Un même choix global persiste.|Garder les deux accès, indiquer ce qui vaut seulement ici.|
|Café initial, Au café et Commande guidée|Essai sans note, situation à objectifs et série consacrée à tomar.|Retour au guide, au lieu ou à la place. Conserver les trois contenus.|

L’index TSV recense les lignes de déclaration, de navigation, d’ouverture et de branchement repérées dans index.html, update.html et les modules d’interface. Il contient aussi des appels et fragments répétés. Il permet de remonter au code, sans assimiler 781 lignes à 781 écrans. Les états conditionnels regroupés dans l’inventaire n’ont pas tous été déclenchés. Aucun usage réel ni taux d’abandon déduit.
