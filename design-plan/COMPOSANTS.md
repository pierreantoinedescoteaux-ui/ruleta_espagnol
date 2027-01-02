# Contrats pour la bibliothèque d’interface

Les noms d’entrées et d’événements ci-dessous servent à construire la galerie. Les modules du dépôt sont des points de raccordement à examiner avant la migration. Les noms des exemples n’imposent aucun format de stockage.

## Ce qui est fourni

- [Registre](village/registre.json) · identifiant, page, domaine, état de revue, lien, familles détectées par classe et images directes pour 212 planches. Les arrière-plans CSS et les polices figurent dans la liste globale. Une feuille peut aussi contenir la composition atténuée de son écran d’origine. L’inventaire décrit la maquette et ne tient pas lieu de liste exhaustive des appelants de production.
- [Jetons de conception](village/jetons.json) · rôles communs, tailles et thèmes. [Mesures](references/mesures.json) · valeurs calculées dans les cinq compositions. Les titres de barre, de carte et de page peuvent avoir des tailles différentes. Se référer au contexte mesuré. Garder le texte redimensionnable.
- [Vecteurs](village/symboles.json) · tracés SVG sur un cadre de 24 × 24. Les noms historiques fire et streak4 partagent un dessin, comme stamp et done4. Préférer une entrée unique par sens. Utiliser info pour l’explication, hint pour l’indice, formats pour choisir, gear pour régler, browse pour consulter. Comparer I1–I3 et C8 avant tout ajout. Conserver les licences du dépôt pour les ressources réellement utilisées.
- [Données du pilote](village/pilote.json) · cinq objets fictifs et leurs cas limites. Aucune conversion du profil réel. Le moteur de la galerie peut retourner des états prédéfinis et enregistrer les seules intentions en mémoire.
- [Compositions](village/planches.cjs) et [fonctions de dessin](village/bibliotheque.cjs) · indications de structure. Les boutons sont inertes et certaines vues restent des fragments statiques. Implémenter les événements, le focus, les textes accessibles et les états d’attente dans la bibliothèque native.

## Pièces et responsabilités

|Pièce et repères|Entrées nécessaires|Intentions et limites|Points d’appui de main|
|---|---|---|---|
|Gabarit, barre, onglets · 01, 18, 43|titre, contexte, origine, onglet actif, actions possibles|Retour, changer d’onglet, ouvrir la recherche. Restaurer la pile et la position. Ne calculer ni date ni priorité.|[app](../js/app.js), [recherche](../js/search.js), [navigation](../index.html#L656)|
|Bouton, lien, icône, état · C1, C8, I1–I3|libellé français, pictogramme, rôle, disponible, occupé, sélectionné|Une activation par geste. Omettre le doublon décoratif pour le lecteur d’écran. Préserver le focus à la mise à jour.|[commandes](../js/flow-controls.js), [lignes](../js/library-row.js)|
|Feuille, dialogue, ligne extensible · 15, 41e, 51|titre, contenu, élément déclencheur, brouillon, règle de fermeture|Fermer la feuille restaure son déclencheur. Une liste de catégorie se déplie dans le flux. Une pause reste explicite.|[exercices](../js/free.js), [filtres](../js/filter-menu.js)|
|Objectif, journée, recommandation · 01–07, 78|type, progression, jour local, affectation, crédit confirmé, séance due, reprise|Ouvrir le plan, reprendre, cacher la reprise, ouvrir la tâche. Demander la priorité à E et D. Aucun gain par navigation.|[objectif](../js/goal-ui.js), [calendrier](../js/plan-calendar.js), [plan](../js/practice-plan.js)|
|Unité, ville, palier, médaille · 08–14, 41, 74, 76|identité, ressource, palier consulté, meilleur rang, progression vérifiée|Choisir un palier, ouvrir la fiche ou reprendre. Changer de filtre laisse le rang intact.|[carte](../js/map.js), [unité](../js/topic-lobby.js), [médaille](../js/medallion.js), [art](../js/topic-art.js)|
|Départ et formats · 15–17, 26f, 43a, 45d, 56b, 57d, 71, 74b|portée stable, éligibilité, choix guidé ou manuel, réglages validés et locaux|Démarrer, parcourir, sélectionner, enregistrer, annuler. Ne pas écraser un signet par simple consultation. Masquer le sélecteur sans alternative.|[départ](../js/topic-lobby.js), [contrôles](../js/flow-controls.js), [options](../js/quick-settings.js)|
|Recherche, sens et lot · 18–29, 59–60, 75, 79–80|requête, facettes, identifiants de sens, total, résultats chargés, estimation et exclusion|Parcourir, filtrer, ajouter, ouvrir, modifier le lot, confirmer, annuler. Distinguer absence de résultat, chargement et échec. Garder la note privée hors exercices.|[lexique](../js/lexicon.js), [sens](../js/word-senses.js), [états](../js/mark-cycle.js), [notes](../js/notebook-ui.js)|
|Découverte · 27d, 45l, C9|sens ordonnés, traduction, audio, famille et table facultatives|Consulter la table puis retrouver la ligne. Aucun crédit de rappel.|[sens](../js/word-senses.js), [verbes](../js/verb-sheet.js)|
|Étape · 74a, C9|temps, objectif, rang, total, action de reprise|Barre passive avec valeur accessible. Continuer reprend la seule étape active.|[cours](../js/course.js)|
|Tour, micro, champ et outils · 30–40, 42, 46–53, 74c, 74f|identifiant du tour, position, consigne, entrée autorisée, brouillon, disponibilité, écoute, aide|Démarrer ou arrêter le tour vocal, couper globalement, changer de mode, aider et soumettre. Préserver la saisie. Dès la prise en main du champ, invalider les retours vocaux en attente et arrêter l’avance automatique.|[voix](../js/voice-input.js), [micro](../js/mic.js), [indices](../js/word-hints.js), [dialogue](../js/dialogue.js)|
|Correction et passage · 40–41i, 47, 50–50a|tentative, segments, formes proposées, catégorie par écart, délai, blocages|Une ligne par occurrence. Choisir referme et restaure le focus. Valider l’ensemble une seule fois. Une interruption annule le délai. Le composant n’attribue aucun point.|[correction](../js/correction.js), [retour](../js/flow-feedback.js), [preuves](../js/word-evidence.js)|
|Règle, comparaison, tableau · 45f, 45n–o, 55–58|verbe, temps, personne, groupes explication et exemples, famille, variantes, éléments irréguliers|Déplier, tourner la page, cibler l’exception et revenir à la même ligne. Distinguer référence libre et aide en séance.|[verbes](../js/verb-sheet.js), [familles](../js/verb-wall.js), [grammaire](../js/rules.js)|
|Roulette · 45q–r, 46–51a, C4|identifiants du lot, niveau, rouleaux nommés, valeurs valides, verrous, couverture|Tirer, verrouiller et mettre en pause. Les trois rouleaux verbaux restent stables. La présentation n’invente pas de tirage.|[tirage](../js/verb-round.js), [données](../js/verbs.js)|
|Sprint et célébrations · 71–72g, 41b–c|lot, format, temps restant, réponse, artistes actifs, résultat, rang et jour confirmés|Passer, répondre, suspendre, reprendre, passer la célébration. Distinguer pratique et contrôle. Respecter silence et mouvement réduit.|[Sprint](../js/sprint.js), [groupe](../js/sprint-plan.js), [son](../js/audio.js), [rangs](../js/levels.js)|
|Accueil initial, réglages, copie · 61–70, 77|étape, disponibilité locale, préférences, état de sauvegarde et conflit|Passer, rejouer, régler, réessayer, arbitrer une copie explicitement. La galerie ne touche ni au compte ni au profil.|[accueil](../js/welcome.js), [préférences](../js/learning-settings.js), [copie](../js/cloud-backup.js), [stockage](../js/store.js)|

## États communs à montrer

|Situation|Comportement attendu|
|---|---|
|Aucun contenu, aucun résultat, données retardées|Distinguer les trois états. Donner une seule issue utile. Ne pas afficher zéro pour une valeur inconnue. Préserver le dernier résultat valide.|
|Action en cours, échec, reprise|Garder la place de l’action et sa largeur. Annoncer le résultat, prévenir le double envoi, réessayer avec le même identifiant et garder les choix.|
|Texte long, clavier, écran court|Laisser la zone centrale défiler. Réduire l’art décoratif avant de masquer une commande. Garder la saisie et la validation accessibles. Une disposition agrandie peut défiler verticalement.|
|Désactivation, sélection, erreur|Utiliser un état sémantique et un signe en plus de la couleur. Respecter les contrastes WCAG AA. Fournir une solution au clavier et sans geste de glissement.|
|Voix impossible, hors connexion|Proposer une entrée compatible avec l’exercice. Ne pas fabriquer de transcription ni transformer une incapacité matérielle en faute. Autorisation réelle uniquement dans le produit.|
|Dialogue modal, liste dépliée|Dans une modale, donner le focus, borner la navigation et restaurer le focus à la fermeture. Pour 41e, utiliser une liste de choix unique par ligne, sans piéger le focus.|
|Série, animation, minuterie|Un composant retiré libère ses écouteurs et minuteries. Signaler le résultat une seule fois. Éviter une annonce à chaque seconde ou à chaque image. Respecter le choix de mouvement réduit.|

**Ressources.** Réutiliser [le guide artistique](../docs/IMAGES.md), le catalogue des sujets et les polices de `vendor/`. Le boîtier modulaire de Roulette et les éventuels nouveaux artistes restent des propositions de travail Blender. Les sprites du dépôt suffisent à la première bibliothèque. Aucun besoin de créer de nouveaux médias pour ces cinq compositions.


## Classement réutilisable · C6, 40, 41d–g, 50–50a

Le composant reçoit les segments dans l’ordre de lecture. Le texte inchangé alterne avec les corrections. Chaque correction porte un identifiant stable dans la tentative, la forme entendue ou saisie, la forme attendue et une catégorie. La phrase annotée, le nombre et les lignes dérivent de cette même liste. La clé est l’occurrence, jamais le mot affiché ou le rang de la ligne.

- Aucun écart masque le compteur et les sélecteurs. Un, trois et six écarts illustrent une longueur variable. Laisser défiler la page sans tronquer la liste. Un seul menu ouvert à la fois.
- Erreur, Coquille ou Ne pas compter met à jour uniquement la catégorie de cette occurrence. Replier aussitôt, annoncer la valeur, rétablir le focus sur le bouton de la ligne et conserver la position. Échap ferme sans mutation. Revenir sur une autre correction reste possible avant confirmation globale.
- [Essai local](village/essai.html) et [exemples](village/pilote.json) · dans le cas long, neutraliser le second « fue » et vérifier que le premier reste classé Erreur. Au passage à la tentative suivante, ne transférer aucun classement précédent. Les valeurs privées ne figurent pas dans les traces de diagnostic.
