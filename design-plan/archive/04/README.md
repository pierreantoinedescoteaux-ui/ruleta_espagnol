> **Archive historique.** Pour la réalisation, ouvrir [la référence active](../../README.md).

# 04 · Le système du village

**Mise à jour du 2 janvier 2027** · [Système Village 2](../05/README.md) et [planches de revue](../05/index.html). Ces décisions priment sur les variantes précédentes.

1er janvier 2027 · Ruleta 1.97.0 · ff1a774 · Étude de conception

[Parcours interactifs](index.html) · [Galerie](index.html#gallery) · [36 vues en deux thèmes et 80 entrées actuelles](gabarits.md) · [Mise en œuvre](realisation.md) · [Tests et limites](verification.md)

## La décision qui structure l’application

À l’ouverture, quelle activité reçoit le grand bouton ? L’accueil, le programme et la carte ne donnaient pas toujours la même réponse, notamment lors du [contrôle des retards](../01b/README.md). Deux structures gardent le même village.

|[A · Changement minimal](vues/old.png)|[B · Quatre destinations](vues/home.png)|
|---|---|
|![Cinq entrées](vues/old.png)|![Quatre entrées](vues/home.png)|
|Garder Accueil, Carte, Lexique, Erreurs, Réglages. Partager la décision du jour entre les cartes existantes. Verbes et Parler restent au village. La pratique libre se trouve par ses raccourcis.|Aujourd’hui, Carte, Pratiquer, Lexique. Toutes les activités choisies ont une adresse commune. Réviser reste accessible dès l’accueil. Réglages passe en haut.|
|Peu de routes à déplacer. La liste d’activités continue de croître sur la première page. À 412 px, il faut déjà défiler pour voir toute la proposition.|Une étape de plus pour choisir un verbe depuis le village. Réapprendre où sont les erreurs et les réglages. Reprendre les anciens liens, les retours et l’ordre du focus.|

**Choix B dans le style Village.** Le déplacement coûte une migration de navigation. Il permet d’ajouter des tâches sans reprendre l’accueil. Conserver les favoris, recherches et liens directs vers un verbe, un temps, une règle, une situation ou une unité. Mesurer combien de personnes retrouvent les révisions et commencent une pratique libre sans aide. Si elles se perdent, essayer A avec le même calcul des priorités.

## 1 · Cinq règles de décision

|Règle|À faire|À écarter|
|---|---|---|
|Le programme décide.|Reprendre la présentation en retard à Cali, proposer ensuite le café du jour.|Mettre hier soir en tête parce qu’un jeu libre était ouvert.|
|Un geste garde sa forme.|Sous chaque phrase, la traduction ouvre une ligne discrète.|Changer de pictogramme ou ouvrir une nouvelle page pour traduire une réplique.|
|Une unité garde son identité.|Même médaillon, nom, niveau et signet depuis le plan et la carte.|Afficher deux progressions pour la même leçon selon la porte.|
|Le lieu aide à se situer.|La ville encadre la réplique, l’illustration se retire quand le clavier monte.|Animer une mascotte ou afficher un visage générique à côté de la réponse.|
|Une réussite dit ce qui a été fait.|« Retrouvé avec aide », puis un autre essai sans modèle.|Accorder une médaille après une coche, une estimation ou un choix unique.|

## 2 · Fondations

Rôles repris de [la palette de Ruleta](../../../css/style.css) et appliqués dans [village.css](village.css). Chaque rôle se lit avec son fond. Les deux thèmes gardent le jaune d’action et les couleurs des illustrations.

|Rôle|Jour|Nuit|
|---|---|---|
|Page, carte, séparation décorative|#fff8e9, #ffffff, #eadfce|#281724, #392039, #68425a|
|Texte, précision|#392039, #695160|#fff8e9, #e3cfc6|
|Étape prioritaire, texte, précision|#392039, #fff8e9, #a7f1de|#4a3045, #fff8e9, #a7f1de|
|Action et racine active|#ffcb42 et texte #392039|Identique|
|Outil, phrase, confirmation|#00695c sur #d2f1eb|#80ead5 sur #194541|
|Écart, risque|#ae1646 sur #fbdce3|#ff98ac sur #58283d|
|Indice, famille secondaire|#ffebbc, #ede2fc|#513721, #403353|
|Focus sur page|#00695c|#ffcb42|

- **Type.** Baloo 2 gras 800 pour la silhouette des titres 32, sections 24, commandes principales 21. Nunito 16 pour lire, 17–19 pour saisir, 22 pour l’intention, 14 pour préciser, 13 pour les petits repères. Phrase espagnole 27 en Baloo. Interligne 1,14 à 1,22 pour les titres, 1,4 pour le texte. Tailles relatives à la préférence du navigateur. Chiffres et noms restent du texte.
- **Espace.** Trame de 4 px. 4–8 entre icône et mot, 12 entre éléments associés, 16 dans une carte, 20–24 entre sections. Gouttière 20, ramenée à 14 jusqu’à 360 px. Une colonne centrée, maximum 540, hauteur libre. Deux colonnes réservées aux familles de pratique. Bas protégé par la zone sûre. Une seule page défile, la barre de navigation quitte la séance. Clavier ouvert, la scène se réduit et les commandes suivent la réponse.
- **Forme.** Champ 16, bouton 18, carte 22–24, feuille 30 en haut, médaillon rond. Un filet décoratif de 1 sépare les lignes. Champ et case dépendent d’un trait contrasté. Relief de 2–4 uniquement pour la prise ou la carte. Fond obscurci derrière une feuille, sans interaction avec la page dessous. Aucun texte directement sur la végétation.
- **Icônes.** Tracé arrondi 1,9 sur grille 24, taille usuelle 23. Le haut-parleur lit, les langues traduisent, l’œil change la visibilité, l’ampoule aide. Crayon pour produire, blocs pour composer, carte pour voir le modèle. Le carré coché avec lignes désigne partout le lot. Le signet enregistre, l’étoile marque un favori. Nom accessible toujours présent. Garder un nom visible aux destinations et aux engagements.
- **Art.** Quatre emplacements stables. Village panoramique en tête de page, carte avec points d’ancrage par ville, emblème d’unité de 42 à 88, célébration centrale de 104 à 156. Réutiliser les rendus approuvés. Pour les sentiments, essayer les fleurs illustrées à la place du visage aux yeux en cœur. Réserver les images pleines aux cartes postales et aux décors. Prévoir une couleur de fond et un nom lorsque le fichier manque.
- **Mouvement.** Pression de 120 ms, feuille de 180 ms, une impulsion de 440 ms à la célébration. Aucun mouvement requis pour comprendre ou continuer. Respecter le système ou la réduction locale. Sans mouvement, un changement de fond et un signe fixe suffisent.
- **Son.** Voix espagnole sur demande, pause et reprise explicites. Couper la lecture précédente avant une autre. Lecture automatique et signaux facultatifs, indépendants du micro. Suspendre le fond pendant dictée ou prononciation. Aucun signal sonore seul, aucune activation du micro au chargement. Toute tâche doit pouvoir se faire en silence. Le prototype ne produit aucun son de récompense.
- **Limites pour la suite.** La colonne, les masques fixes et les ancrages en deux dimensions limiteraient une caméra libre, la profondeur et les interactions entre lieux. Garder les couches d’art remplaçables sous le contenu, avec une liste de lieux et une image fixe de secours. L’étude du monde immersif reste à venir.

## 3 · Pièces

La [galerie](index.html#gallery) est la fiche de référence de chaque pièce. Elle décrit usage, contre-indication, dimensions minimales, écrans, variantes et états avec les mêmes constructeurs que les pages. Le soleil permet de comparer les thèmes. [Source lisible des fiches](pieces.js).

|Famille|Pièces et conventions|
|---|---|
|Actions|Principale, secondaire, bouton icône. Repos, survol, focus, appui et indisponibilité s’appliquent à toutes les commandes. Pendant une écriture, bloquer le double envoi et nommer l’attente.|
|Navigation|En-tête, Retour, onglets, recherche. La racine active est nommée. L’onglet de filtre garde son contexte.|
|Conteneurs|Ligne, tuile, feuille, dialogue. Une seule feuille active. Une confirmation sensible peut utiliser une feuille modale.|
|Choix|Filtre, interrupteur, sélecteur, sélection multiple. L’effet immédiat est réservé aux choix réversibles.|
|Entrée|Champ, microphone, zone de réponse. Mode et degré d’aide sont des données séparées.|
|Messages|Indice, correction, avis, chargement, vide, erreur. Un incident de stockage reste visible jusqu’à résolution.|
|Ruleta|Unité, mot, progression, médaille, arrêt. Toute représentation compacte porte la même identité que son détail.|

Aucune famille de l’index n’est superflue. Écarter un second système de fenêtres, les bulles réservées au survol et la pagination numérotée de bureau. Le doigt ne survole pas et les listes gagnent à conserver leur place.

## 4 · Parcours réutilisables

### Commencer ou reprendre

1. Construire les tâches à partir de l’échéance, du type de travail et de l’identifiant de leçon. Écarter les tâches déjà créditées. Deux titres égaux peuvent désigner un rappel et une nouvelle leçon.
2. Proposer d’abord le retard le plus ancien, puis les tâches du jour dans l’ordre du programme. En cas d’égalité, conserver l’ordre pédagogique. Si cette tâche a un brouillon, le bouton dit **Reprendre**. Sinon il dit **Commencer**. Après validation, recalculer l’accueil et le bilan avec la même fonction.
3. Conserver les travaux libres dans le programme sous « En cours ». À l’ouverture, essayer au plus un rappel non bloquant sous la priorité, avec Reprendre et Plus tard. Fermer garde le signet. Recommandation initiale, ne pas ouvrir de fenêtre automatique. Quand tout est fait, afficher la prochaine date et proposer de pratiquer librement.
4. En avance, nommer la date du crédit avant de commencer. À la relecture, garder la progression et ne pas créditer deux fois. Un rappel reste distinct de la première présentation.

### Revenir, quitter, recharger

Empiler origine, filtre, défilement, élément actif et identifiant du travail. Sauver au fil de la frappe et à chaque transition, même avant une consultation. Conserver tour, ordre, réponse, blocs, aides, état de correction et crédit déjà émis. Retour ferme d’abord la couche active puis restaure l’origine. Échap suit le même chemin. Après rechargement, retrouver le tour par son identifiant. Si l’origine manque, ouvrir sa racine. Un nouvel accès au même travail retrouve son brouillon. Deux intentions différentes gardent deux signets. Pour effacer, proposer une action distincte et explicite.

### Trouver, filtrer, modifier

La loupe globale mène aux pages, le dictionnaire en séance garde la réponse. Chercher par intitulé exact, puis début ou partie de mot, puis exemples et notes regroupés. Expliquer la source d’un ajout extérieur. Afficher chaque sens, son exemple et sa preuve séparément. Dans le Lexique, Tous, Mes mots et Favoris interrogent la même collection. Carnet ajoute un filtre d’unité visible et révocable. Rétablir recherche et place en revenant d’une fiche.

### Pratiquer, se corriger, finir

Une séance peut passer du choix au rappel, à la phrase puis au dialogue. Choisir la plus courte suite qui vérifie le besoin. Un temps isolé peut commencer directement par une forme. Réserver le mot « séance » à une suite de tâches et le nom du lieu au contexte.

|Entrée proposée|Travail distinct|Preuve et limite|
|---|---|---|
|Reconnaître|Choisir le bon sens dans une situation.|Reconnaissance dans cette direction seulement.|
|De mémoire|Retrouver le mot ou la forme demandée.|Rappel de cet élément si aucun modèle ne l’a fourni.|
|Construire une phrase|Ordonner des blocs ou écrire.|Séparer assemblage, copie et production libre.|
|Dialoguer|Répondre à un interlocuteur et adapter l’intention au tour suivant.|Noter l’intention et la forme séparément. Accepter les formulations valides.|
|Roulette|Produire une forme pour un verbe, une personne et un temps tirés.|Distinguer tirage libre et série imposée. Les anciennes Rondes deviennent des séries dans Verbes.|
|Sprint, en essai|Retrouver rapidement des éléments déjà réussis sans modèle.|Chrono facultatif, erreurs revues hors chrono. Suspendre sa promotion si seule la vitesse change.|
|Prononciation|Écouter, comparer et répéter à son rythme.|Une transcription ne prouve pas la qualité de l’accent. Proposer l’écoute seule.|

**Ajouter un mode.** Décrire son identifiant stable, la compétence observable, les prérequis, le stimulus, les réponses recevables, les aides, la preuve, le passage suivant, la reprise et l’alternative silencieuse. Réutiliser les mêmes emplacements de phrase, réponse, correction et bilan. Un thème, une durée ou un changement de source devient un paramètre. Tester une réponse recevable, une variante, un refus, une reprise et une réponse aidée avant de proposer le mode.

**Outils communs.** La traduction se déplie en petit sous la phrase. L’œil cache original et traduction, conserve la lecture et propose de réafficher. Si aucune voix n’est disponible, garder le texte et expliquer pourquoi. L’ampoule fournit un indice près de la réponse. Changer d’outil conserve la frappe. Une aide révélatrice marque le tour, même repliée. Pour une tâche de compréhension, une traduction peut révéler la réponse. Ne pas pénaliser le simple fait de réécouter une consigne.

**Correction.** Conserver essai et intention, signaler un écart utile, offrir un modèle, puis Réessayer. Si la réponse est ambiguë, inviter à comparer. Au bilan, dire ce qui a été réussi, avec quelle aide, et proposer une variation ultérieure. Un choix, un modèle lu ou une autoévaluation ne font jamais monter la preuve autonome. Conserver les critères réels des médailles. Retour à l’origine et accès à la suite restent distincts.

### Déclarer plusieurs mots et annuler

Même commande au Lexique, sur la fiche, dans l’unité, au départ et dans Réglages. Pour une nouvelle leçon ou unité, présenter automatiquement une fois le sous-ensemble inédit. Si l’unité vient de couvrir les mêmes mots, éviter une deuxième demande. Passer est immédiat. Ne rien ouvrir si le lot est vide ou lors d’une reprise.

Afficher le périmètre et le nombre. Tout sélectionne les **résultats filtrés**, même au-delà de la première tranche affichée. À zéro, désactiver la validation. Figer les identifiants par sens pendant la vérification. Indiquer le délai ou le retrait choisi et l’effet exact. Le prototype illustre 3 jours, 30 jours et sans rappel. L’implémentation doit relire les valeurs de la politique existante. Garder dates, notes, provenance, marques, état antérieur et vrais résultats. L’action Annuler restaure le lot en une fois et reste accessible après le message. En cas de conflit entre appareils, comparer avant d’écraser une modification postérieure.

### Première visite, hors ligne et synchronisation

Essai au café avant tout engagement. Trois étapes facultatives pour se situer, choisir un rythme et indiquer les mots connus. Autoriser le retour, Plus tard et la reprise depuis Réglages. Une autoévaluation oriente le point de départ. Un test séparé peut établir une preuve.

Afficher séparément cours local, dictée, voix et dernière copie vérifiée. Si le cache manque, garder le contenu déjà présent et proposer une nouvelle tentative. En échec de stockage, protéger la réponse en mémoire et offrir un export. Avant import, valider le format, conserver un instantané récupérable et afficher les différences. En cas de conflit, garder les deux copies et laisser reporter. Réconcilier par identifiant de tâche, de sens et d’événement, avec contrôle de révision. Aucun crédit répété au retour du réseau.

## 5 · Pages

[Catalogue complet, rendus clairs et sombres, correspondance de chaque destination](gabarits.md). Les états vides, incidents, autorisations et confirmations ont leurs propres exemples. L’outil de secours update.html doit rester indépendant du chargement principal.

## 6 · Les mots

- Tutoyer, garder le ton d’un partenaire de conversation. Action à l’infinitif, idéalement un à trois mots. **Reprendre** restaure un état, **Rejouer** recommence hors crédit, **Vérifier** évalue, **Appliquer** écrit, **Annuler** revient sur une modification. **Plus tard** conserve le travail. Éviter « OK » lorsqu’il existe une conséquence précise.
- Un titre sur deux lignes au plus en taille courante, une précision quand il faut distinguer deux entrées, un écart utile par correction. À grande taille autoriser la croissance. Expliquer une conséquence, une permission, un risque ou une distinction pédagogique. Supprimer la phrase qui décrit simplement le bouton voisin.
- Français pour le cadre, espagnol dans les exemples. Apostrophe typographique et espaces insécables dans « les guillemets », fine insécable avant ? et ! en français. En espagnol, doubles signes sans espace interne, comme dans « ¿De dónde eres? ». Conserver ñ, accents et noms propres. Une recherche tolérante ne change ni le libellé ni la correction. Identifier la langue des passages avec lang.
- Exemple utile après « Soy Ana de Lima » quand Cali est demandée : « Précise la ville demandée, Cali. » Éviter de déclarer toute la phrase agrammaticale. Aucune explication automatique répétée sous le micro après accord.

## 7 · Accessibilité

- Cibles de 44 × 44 px CSS au minimum et 52 pour valider. Utiliser toute la ligne pour la sélection. Proposer l’équivalent d’un glissement et une liste de lieux ordonnée. Aucune action essentielle au seul chronomètre.
- Objectifs de contraste WCAG AA, 4,5 pour le texte courant, 3 pour le grand texte et les repères fonctionnels. Associer au statut un mot, une forme ou un rang. Focus visible de 3 px, dégagé des barres. Utiliser un liseré contrasté supplémentaire sur les paysages.
- Titre de page puis contenu dans l’ordre de lecture. À l’ouverture d’une feuille modale, nommer le dialogue, neutraliser l’arrière-plan, contenir le focus et le rendre au déclencheur. Pour les icônes, « Écouter la phrase », « Traduction » avec état, « Masquer le texte » puis « Afficher le texte ». Le sens accompagne le nom de la case. Annoncer le compteur, l’erreur et le résultat une fois. Les décorations restent muettes.
- À 200 %, empiler les choix, dérouler le contenu, transformer la carte en liste si nécessaire. Autoriser le zoom. La touche Entrée valide hors composition en cours. Sous clavier, priorité au champ, puis à la commande. Désactiver les animations non essentielles dès que le système ou la personne le demande. La dictée reste facultative.

## 8 · Entretien

[Emplacements, règles d’admission, détection des copies, retrait et déploiement par étapes](realisation.md). [Résultats observés et limites des essais](verification.md).
