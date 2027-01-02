# 08 · Réalisation et entretien

[Retour au système](README.md) · [États à vérifier](verification.md)

Proposition pour de futurs travaux en HTML, CSS et modules JavaScript natifs. Les fichiers de l’application restent intacts à cette étape. Les chemins de la troisième colonne sont des attributions proposées, y compris des fichiers à créer. Les modules de l’atelier sont des démonstrateurs sans dépendance de production.

## Un responsable par règle

|Décision ou pièce|Appuis dans la version 1.97|Destination proposée|
|---|---|---|
|Priorité du jour, date de crédit, reprise|js/app.js, js/journey-ui.js, js/plan-calendar.js, js/map.js|js/practice-plan.js calcule la liste. Une même fonction pure alimente accueil, plan, bilan et carte.|
|Origine, Retour, brouillon, conservation|js/app.js, js/store.js, js/search.js|js/ui/navigation.js pour la pile et js/store.js pour les révisions et signets. Reprise par identifiant de tâche.|
|Rôles, type, espace, trait, élévation, focus, thèmes, mouvement|css/style.css, polices vendor|css/style.css définit les valeurs. css/ui.css applique les états et tailles. Aucun thème local réinventé.|
|Principale, secondaire, icône, symboles, ligne, tuile|js/free.js, js/library-row.js|js/ui/controls.js et css/ui.css. Texte français et nom accessible dans js/ui/labels.js.|
|En-tête, Retour, onglets, recherche|js/app.js, js/search.js, js/lookup.js|js/ui/navigation.js monte les contrôles. Le classement reste dans la recherche. Le dictionnaire garde son contexte.|
|Feuille et dialogue|shell dans js/free.js et appels à showModal|js/ui/overlay.js possède ouverture, focus, fermeture et retour. Une voie de secours minimale dans update.html reste indépendante.|
|Filtre, sélecteur, interrupteur, sélection de lot|js/filter-menu.js, js/quick-settings.js, js/mark-cycle.js|js/ui/choices.js rend le choix. js/mark-cycle.js applique et annule les déclarations.|
|Champ, micro, réponse, indice, correction|js/voice-input.js, js/audio.js, js/mic.js, js/word-hints.js, js/correction.js|js/ui/answer.js possède les commandes et l’ordre. Garder les services vocaux, les corrections et les règles d’évaluation par compétence.|
|Avis, attente, vide, incident|js/feedback.js, js/flow-feedback.js, js/cloud-backup.js|js/ui/messages.js rend les quatre états et annonces. js/store.js et les services de sauvegarde décident de la disponibilité réelle.|
|Unité, progression, médaille, arrêt, art|js/topic-lobby.js, js/topic-view.js, js/medallion.js, js/topic-art.js, js/map.js|js/topic-lobby.js reçoit la même identité et l’origine. js/medallion.js dessine les rangs. js/ui/progress.js dessine les quantités. js/map.js positionne les arrêts. js/topic-art.js résout les images et le secours.|
|Mot, sens, choix de rappel, preuve|js/word-senses.js, js/library-row.js, js/lexicon.js, js/memory-ui.js, js/word-evidence.js|js/library-row.js rend chaque sens. Garder la clé de sens et l’identité des fiches privées. js/word-evidence.js reste distinct des marques et favoris.|
|Forme d’exercice, statut d’aide, bilan|js/quiz.js, js/recall.js, js/rules.js, js/dialogue.js, js/learning-policy.js|js/ui/practice.js compose les emplacements. js/practice-modes.js décrit les modalités. Chaque moteur valide ses réponses. La politique décide du crédit.|

La règle de langage s’applique aux libellés partagés. Les contenus pédagogiques gardent leurs identifiants et leur langue. Chaque gabarit appartient au module métier de sa ligne, qui assemble les pièces sans recréer de contrôle. Les contraintes d’accessibilité font partie des contrôles, de chaque fiche de galerie et des tests de parcours.

## Admission et retrait

1. Chercher par tâche et effet dans la galerie. Une couleur, une longueur ou un changement d’entrée justifient au plus un paramètre. Une nouvelle pièce exige une interaction ou une sémantique qu’aucune pièce ne sait rendre. Décrire la limite et les alternatives examinées.
2. Ajouter en même temps le nom, les usages à exclure, états, tailles, utilisateurs, comportements clavier, noms accessibles et rendus aux deux largeurs et thèmes. Pour un exercice, fournir le contrat de preuve du [chapitre 4](README.md).
3. Pour remplacer, relever tous les appelants et anciennes adresses dans la table des écrans. Fournir une adaptation en lecture des anciens paramètres, conserver l’ancien rendu derrière un commutateur et migrer un appelant à la fois. Comparer identifiants et effets avant et après.
4. Interdire les nouveaux appels à l’ancienne pièce. Retirer son rendu lorsque les appels actifs sont à zéro et les tests de retour et de restauration passent. Garder la lecture des anciennes sauvegardes. Une suppression de contenu nécessite un arbitrage produit distinct.

## Détection automatique à prévoir

Ces garde-fous sont à installer avec le premier lot technique. Ils ne sont pas actifs dans la version livrée.

- Dans les tests de dépôt, inventorier couleurs, tailles, rayons et ombres hors fichiers centraux. Figer le stock historique des écarts de [l’audit](../02/styles.tsv). Refuser tout ajout hors rôle ou exception nommée. Surveiller également les nouveaux appels directs à showModal, la création de boutons hors contrôles et les symboles sans nom.
- Sur les rendus de référence, obtenir une signature par contrôle à partir du rôle, de l’action logique, des enfants sémantiques, de la taille de cible, de la police, du rayon, de l’icône et des états accessibles. Neutraliser le texte variable, les identifiants et les classes locales. Pour une même action, signaler les signatures différentes. Pour deux constructeurs différents, signaler la même structure et au moins quatre propriétés visuelles communes sur cinq. Exemple, une deuxième ligne de mot avec un rayon différent doit échouer au contrôle tant que la variante n’est pas documentée.
- Comparer les captures locales des deux thèmes sans animation. Toute différence demande une justification liée à une fiche. Conserver des exceptions précises par pièce, propriété, motif et condition de retrait, notamment la page autonome de secours. Un signalement de ressemblance demande une revue, jamais une fusion automatique de capacités.
- Rejouer date dépassée, relecture, reprise, refus micro, deux homographes, traduction, lot annulé, import invalide et conflit local. Comparer signets, preuves, crédits, favoris, mots personnels et dates. Un changement de présentation ne peut modifier ces valeurs.

## Ordre de construction

Chaque ligne peut être livrée et désactivée seule après contrôle. Conserver le moteur de données existant et écrire les évolutions dans des champs additionnels versionnés. Avant toute migration, essayer la restauration sur une copie synthétique remontant à la version précédente. En cas de retour arrière, désactiver le nouvel affichage sans remplacer les données plus récentes par un instantané ancien.

|Étape utile seule|Risque principal|Contrôle avant élargissement|Retour possible|
|---|---|---|---|
|1 · Unifier couleurs, boutons et focus sur Réglages. Ajouter la galerie et les contrôles de copie.|Régression sur un ancien thème.|Clair, sombre, réduction, texte 200 %, revue des différences historiques.|Enlever l’adaptation de cette page.|
|2 · Partager la priorité sur accueil et programme avec l’ancienne navigation.|Une tâche disparaît ou reçoit deux crédits.|Comparer à blanc le tri des deux calculs. Simuler retard, séance du même nom, rappel, avance, changement de jour, relecture.|Rebrancher l’ancien choix et conserver les événements.|
|3 · Sécuriser Retour entre Lexique, dictionnaire et exercice.|Signet écrasé, brouillon perdu.|Retour, rechargement, autre entrée et deux tâches parallèles. Tester refus de stockage et export.|Relire le signet historique via l’adaptateur, garder le nouveau brouillon récupérable.|
|4 · Une unité depuis carte, recherche et plan.|Confondre niveau voulu, acquis et reprise.|Comparer même clé, image, cible et rang par trois portes. Vérifier aussi une ancienne adresse.|Restaurer les enveloppes de page, garder la clé.|
|5 · Phrase et réponse communes dans un dialogue, puis mémoire, règles, verbes et jeux.|Aide comptée comme réponse autonome, micro intempestif.|Essais silencieux, écoute impossible, modèle, variante correcte, correction et rechargement au milieu d’un tour.|Commutateur par moteur avec conservation du tour et de l’aide.|
|6 · Un seul Lexique, recherche et édition par sens.|Fusion indue de deux mots ou d’une note privée.|Comparer banco, desayunar et une fiche privée avant et après, vérifier favoris et portée du carnet.|Rétablir les vues historiques sur les mêmes identifiants.|
|7 · Lot réversible au Lexique, puis unité, Réglages et départ.|Mauvais lot, fatigue avant la leçon.|Contrôler sélection filtrée, annulation après retour, copie concurrente, lot vide, passage et reprise sans deuxième invitation.|Désactiver l’invitation, puis la commande de lot. Garder l’annulation disponible.|
|8 · Quatre destinations, parcours d’entrée et accès aux modes.|Perte de repères et de liens directs.|Demander à des francophones de retrouver une erreur, un verbe, un temps et le programme. Tester liens et favoris historiques.|Réactiver les cinq destinations de A sur les pièces partagées.|
|9 · Harmoniser bilans, sauvegarde, accès hors ligne et variantes restantes. Retirer les doubles entrées approuvées.|Confondre réussite, copie et synchronisation. Rendre une ancienne séance inaccessible.|Comparer les 80 lignes, restaurer un export, travailler hors ligne, simuler deux fenêtres et vérifier les archives.|Rétablir les anciennes commandes et vues sans rejouer les écritures.|

**Décisions restant à éprouver.** Essayer d’abord le retard le plus ancien face à la séance du jour. Mesurer les abandons du lot avant leçon et vérifier qu’une personne sait le passer. Conserver l’accès à Sprint pendant l’essai sur vocabulaire déjà connu. Réserver Tri express et Histoires uniquement après vérification de leur usage et d’une reprise historique. Aucune suppression n’est engagée par ce document.
