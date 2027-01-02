# Parcours à préserver pendant la migration

Ces règles complètent les [exigences](village/exigences.md). Les exemples de données permettent de vérifier la présentation. Conserver les services de l’application comme autorité pour l’attribution d’un jour, la maîtrise et la persistance. Consulter les [écarts de contrat](ECARTS.md) avant tout changement.

## Entrées et retours

|Point de départ|Destination|Retour|
|---|---|---|
|Aujourd’hui, chemin, recherche, calendrier, favori|Fiche de **l’unité choisie**, quel que soit son thème. Le bouton du jour peut reprendre directement le tour dû.|La même porte, au même endroit.|
|Unité → Dialogues|Seulement les dialogues de cette unité. Choisir une scène démarre cette scène.|Scènes de l’unité, puis fiche.|
|Pratiquer → Dialogues|Catalogue transversal, regroupé par unité et filtrable.|Pratiquer et ses filtres.|
|Unité → Lexique|Liste de ses mots et expressions. Flèche au lieu du menu. Nom de l’unité visible.|Fiche de l’unité et position initiale.|
|Exercice → loupe|Consultation locale avec phrase et brouillon suspendus. La fiche d’un sens peut s’ouvrir dedans.|Détail → résultats → même réplique. Aucun changement d’onglet racine.|
|Onglet Lexique|Bibliothèque complète. Mes mots et Favoris restent des filtres.|Une fiche ouverte revient aux résultats.|
|Arrêt de grammaire ou de conjugaison|Même cadre d’unité, rubrique pertinente comme Tableau, Règle ou Séries.|Même arrêt. Conserver les liens directs vers un verbe ou un temps.|
|Programme court → calendrier|Mois entiers en page, défilement vertical.|Programme court au jour sélectionné.|

**Règle de contenu.** Un raccourci nommé « Courir entre amis » ne doit jamais aboutir aux dialogues du café. Afficher seulement les rubriques renseignées. Un changement de source ne change ni l’emblème, ni la preuve, ni la cible de niveau. Le nom de la ville situe le travail. Il ne se substitue pas à son sujet.

## Enchaînement de la séance

1. Résoudre le travail en retard, puis le travail planifié. Si une séance interrompue est précisément ce travail, l’action principale la reprend. Un autre essai reste dans le bandeau de 78. Garder cette ligne compacte visible. La croix la masque sans effacer la reprise. Un abandon explicite ne supprime que le brouillon concerné.
2. Conserver des identifiants distincts pour unité, séance, activité, échange et tentative. Un résultat par activité dans le bilan. Montrer les reprises dans le détail de la même activité. Dans l’exemple, 14 + 4 + 2 = 20. Un écart important restant va dans À revoir, une réponse juste après aide dans Avec aide. Un essai ignoré ou non évalué reste explicitement à faire. Une animation ne décide jamais du crédit.
3. **Revoir mes erreurs** reprend les cibles du bilan. **Continuer l’unité** mêle les reprises dues à des acquisitions nouvelles en préservant la progression. Après obtention du palier, demander à E la prochaine échéance. Si la journée est complète, retour à Aujourd’hui. Une cible de deux unités ne gagne rien à la simple fin d’un dialogue. Une cible en séances suit son propre compteur.
4. L’exercice 42 garde l’identité de l’unité. Le lieu ou la scène restent secondaires. Le format Dialogue peut s’ouvrir depuis une unité ou le catalogue 44 et doit revenir à sa source.

## 01 à 07 · Objectifs, rythme et calendrier

La lecture du produit de référence distingue quatre objectifs. Un seul est actif, le plan sauvegardé survit aux changements. Réutiliser le même éditeur depuis l’accueil, le raccourci, les réglages existants et la dernière diapositive facultative. À l’accueil, afficher le type ou la cible en quelques mots, le terme quand il existe, et l’unité de la barre. Un objectif ignoré au départ n’engendre aucune cible fictive.

|Type|Données et règle de référence|À préserver|
|---|---|---|
|Réponses|1 à 999 réponses par jour, révisions comprises.|Une modification de la cible ne gagne pas une journée.|
|Mots|1 à 999 nouveaux sens par jour, tous les thèmes ou une sélection.|Premier quiz ou rappel réussi sans aide pour ce sens. Ni les déclarations manuelles, ni les répétitions, ni une phrase entière ne créent un nouveau mot acquis. Limiter selon la réserve et proposer son élargissement.|
|Niveau|A1, A2 ou aperçu B1 à une date donnée. Les objectifs autonomes des niveaux précédents comptent aussi.|Compter les acquis du parcours. Pour 48 sur 80, 32 objectifs restent à travailler. Du 6 au 20 janvier inclus, la cible est de 3 aujourd’hui, recalculée le lendemain. Cette mesure ne certifie pas le niveau CECRL.|
|Plan|Sections et date cible. Nombre de séances calculé. Présentations, quotidien, conversation, improvisation, écoute, lecture, écriture.|Conserver les cinq premières sections par défaut, les visites et les vérifications différées portant sur 70 % des objectifs arrondis au supérieur, espacées d’au moins deux jours. Afficher le premier terme réalisable. Séance de 1 à 60 minutes, 5 par défaut, conversation séparée de 0 à 120 minutes par jour.|

**Nouvelle hypothèse 01d** — pour un objectif de mots à une date, compter les premiers succès autonomes depuis le départ de l’objectif, dédupliqués par sens. Cette option est à valider avant activation. Le nombre total de mots maîtrisés est un autre indicateur. Une saisie libre du nombre de séances à une date dans les anciennes planches ne remplace pas le plan calculé.

**Calendrier** — garder deux faits pour une même activité. La pratique du lundi colore le lundi. Si elle remplit l’affectation du mardi, le soleil doré appartient au mardi. Le bleu désigne la date sélectionnée. Le petit trait situe aujourd’hui. Annoncer à la lecture vocale la date et tous les états indépendants. En mode Plan, la série suit la pratique réelle. Pour les autres objectifs, elle suit les jours d’objectif atteints.

Le retard se calcule contre le cumul prévu à la fin d’hier, l’avance contre le cumul attendu ce soir. Entre les deux, afficher « Dans le rythme ». Ne pas effacer les acquis antérieurs. Les séances en retard se lancent directement depuis le volet, dans l’ordre des échéances. Une séance anticipée déjà créditée ouvre son détail et réduit la charge future. En l’absence de plan par séances, exprimer le reste dans l’unité de la cible active, sans inventer de séances. Le calendrier illustré et l’exemple d’objectif A2 représentent deux configurations.

**Repères de réalisation** — `js/goal-ui.js`, `js/goal-calendar.js`, `js/goal-words.js`, `js/independent.js`, `js/trip-ui.js`, `js/trip-sections.js`, `js/trip-plan.js`, `js/plan-days.js`. L’assiduité à une étape éligible du plan et la maîtrise pédagogique sont deux décisions distinctes. Les propositions de fin d’unité par Sprint de 07 restent à arbitrer. Ne pas changer le crédit actuel sur leur seule base. La signature du volet est paramétrable. Le nom reste réservé à la copie privée et la version provient de l’application réellement chargée.

## 09 à 29 · Se situer et choisir une portée

- Laisser un intervalle sans unité au changement de ville. Garder le lacet, la transition entre décors et l’objet de la carte. Aucune nouvelle illustration n’est requise.
- Distinguer **Ton évaluation**, **Selon Ruleta** et l’exclusion **∞**. Accepter la suggestion change la valeur utilisée pour programmer le rappel. Garder son niveau refuse cette suggestion. Fermer la laisse en attente et autorise de nouvelles observations. Éviter de répéter la même alerte sans nouvel essai. Conserver historique et estimation indépendants.
- Le Lexique s’ouvre pour lire et chercher. Pratiquer et Mes acquis ont la même importance secondaire et reçoivent la même portée. Indexer les noms français et espagnols, les alias, les branches, les unités et les sens. Regrouper les résultats par nature. Afficher le chemin de la branche et ses enfants. Trois niveaux visibles dans l’exemple, avec un fil de localisation si l’arbre est plus profond. Dédupliquer les sens communs à plusieurs branches avant d’annoncer le total.
- Partager les filtres dépliables de 75 avec les résultats et l’édition. Combiner les critères, accepter plusieurs valeurs dans une même famille. Replier conserve la recherche et le nombre de critères actifs. Effacer les filtres conserve la requête. Revenir d’une fiche ou d’une séance retrouve la liste.
- Figer les identifiants avant d’appliquer une sélection totale, y compris si certaines lignes ne sont pas encore chargées. Rendre le nombre explicite et signaler un changement de périmètre avant confirmation. Permettre soit d’appliquer un niveau de 1 à 4, soit d’exclure, réintégrer ou laisser le ciblage inchangé. Un lot mixte commence sans modification implicite. Annuler restaure chaque valeur précédente. Aucun crédit de réussite n’est créé par l’édition.
- **∞ concerne la cible du travail.** Un sens exclu peut rester dans une phrase. Préserver sa jauge, son historique et la décision personnelle malgré les erreurs. Cela vaut pour les propositions automatiques, les tirages, le Sprint et les lots.
- Pour les nombres, privilégier des repères finis et des règles de composition. Couvrir d’abord 0 à 10, les exceptions et graphies utiles de 11 à 29, les dizaines et les autres formes irrégulières. Vérifier accords et apocopes. Ne pas peupler le Lexique de tous les entiers. Les effectifs affichés sont illustratifs.

## 32 à 40 · Répondre et recevoir de l’aide

**Deux portées du micro.** Après permission, l’écoute automatique reste le choix initial. La commande près du pouce arrête ou relance le tour. La commande globale du bandeau coupe immédiatement la capture, annule les redémarrages et conserve la préférence entre exercices, y compris en Roulette ou en Sprint. Le mode écrit ou les choix prennent le relais sans perte de réponse. Distinguer l’état global du silence temporaire. Une permission absente ou refusée ne doit jamais bloquer une activité compatible avec le clavier. Conserver les réglages provisoires existants.

**Clavier.** Réserver la zone visible entre l’en-tête et le clavier pour la consigne, le brouillon et la validation. Le clavier dessiné sur 39a et 39b est un repère de place, jamais un clavier à développer. Sur petit écran, réduire d’abord l’illustration et les outils secondaires. Garder la cible de saisie accessible au défilement. Vérifier sur téléphones réels la rotation, le texte agrandi, le clavier espagnol, les suggestions, les notes longues, la recherche, les filtres, les nombres et les dates. Restaurer le focus, le curseur et la sélection au retour d’un volet.

**Indice de mot.** Calculer la longueur en graphèmes, accents compris. À la demande numéro k parmi trois, révéler le plafond de k × longueur / 5. Pour rápidamente, montrer ráp, rápid et rápidam. Omettre les préfixes identiques et ne jamais compléter le mot par accident. Pour un mot très court, passer plus tôt au modèle sur demande explicite. Aucun tiret par lettre. **Indice de phrase.** Conserver les coupures préparées de 35a–c. Demander le modèle après la dernière piste classe le tour à reprendre, en rose. Garder l’essai initial. Ne pas imputer une faute à chaque mot non essayé.

|Action avant validation|Conséquence attendue|
|---|---|
|Toucher un mot français ou espagnol et révéler sa traduction|Enregistrer l’aide sur le sens ou le groupe révélé. Aucun gain autonome sur cet élément.|
|Demander une amorce ou la table du verbe|Neutraliser seulement les cibles exposées. La table s’ouvre dans la phrase, conserve la personne et revient au brouillon.|
|Ouvrir la loupe et chercher librement|Aucun changement de niveau et aucune déduction d’aide à partir du texte recherché.|
|Consulter après validation|Ne jamais retirer rétroactivement les acquis du tour terminé.|

**Exemple de contrôle.** L’indice donne como, puis la traduction de pomme donne manzana. Les deux mots restent sans gain, le pronom yo produit seul reste évaluable. Garder la trace par décision, même si plusieurs aides désignent la même cible. Dans une nouvelle situation, vérifier séparément si la personne peut produire « Ella come una pera » sans aide. Cet exemple illustre la règle et ne prouve aucun apprentissage réel.

Privilégier l’alignement contextualisé et le sens connu. Une traduction locale assistée par modèle reste une piste à comparer pour les cas non résolus, selon fiabilité, confidentialité, taille, disponibilité hors connexion et temps de réponse. En cas de doute, proposer plusieurs sens sans affirmer un résultat. Ne pas envoyer de texte privé ni inventer de notation. Pour une omission, placer les points de suspension puis le mot ajouté en vert dans la phrase, comme en 40a.

## Entrées polysémiques

**Autres sens.** La fiche est celle du sens choisi. Dès le deuxième sens, une seule ligne « Autres sens · n » mène à tous les autres sens répertoriés de ce mot, même si le filtre initial ne les montrait pas. Le compteur exclut la fiche courante. Ne rien montrer s’il est seul. Pour deux sens, la ligne peut déjà nommer l’autre. Pour plusieurs, présenter traduction courte et exemple dans une liste défilante. Au-delà de six, proposer une recherche interne. Les familles de sens et les locutions peuvent former des sections. Ne pas fabriquer des sens pour remplir une liste.

Choisir un autre sens ouvre sa propre fiche. Retour retrouve la liste, sa position et la fiche d’origine. Conserver le périmètre d’unité pour le retour, signaler un sens extérieur au chapitre et ne jamais l’ajouter au lot en silence. Exemple de revue, _pasar_ possède huit entrées dans le jeu illustratif. _el banco_ permet de comparer les deux cas connus.

## Fiches, filtres et vie privée

Reprendre `js/notebook-ui.js` et `js/notebook.js` pour l’espagnol, le français, la nature, la catégorie, le genre, l’exemple bilingue, l’anglais, les étiquettes, le moyen mnémotechnique et la note privée multiligne de 2 000 caractères. Préserver les suggestions modifiables, les doublons et les homographes, la provenance d’import, les brouillons et les identifiants. Ne jamais injecter le texte privé dans une question. Le panneau d’information dépend des capacités effectivement disponibles. Une traduction manquante laisse un brouillon, un verbe sans table reste du vocabulaire.

Le panneau 75 reste dans le Lexique. Une valeur parmi plusieurs dans un critère suffit, les critères différents se cumulent. Compter les critères et afficher le total filtré avant toute modification de groupe. Préserver recherche, ordre et page au retour. Les nouveaux critères décrivent leur libellé, leurs valeurs, leur état vide et la façon de les effacer. Garder les règles de sélection, d’annulation et de portée par sens des écrans 26a–d.

## Première visite et collection

- Les cinq diapositives constituent un exemple de structure réordonnable. Les étapes facultatives se passent en un geste. Ne jamais déduire une preuve de maîtrise de l’autoévaluation. Vérifier l’éditeur des acquis partagé avec le Lexique et l’unité. Une cible passée peut être ajoutée plus tard depuis Aujourd’hui.
- Aucun niveau CECRL chiffré sans méthode étalonnée. Sinon, afficher uniquement les compétences observées. Compter les sens distincts, expliciter « vu » et « maîtrisé » et séparer production et reconnaissance. Le meilleur palier attribué reste sur le cadre de la fiche et le cercle de la collection, indépendamment du filtre de pratique.
- Jeu de recherche en ville et nouvelle sculpture des récompenses restent exploratoires. Les planches 64b et 64c illustrent seulement la cible et son retour visuel. Avant réalisation, vérifier la taille des objets, les cibles tactiles, l’alternative sans recherche visuelle et l’absence de crédit pédagogique fictif.

## Des infinitifs à la Roulette

1. **Repérer le lot.** 45l partage la découverte de 27d. Après les rappels, D détermine quels infinitifs récents ont été retrouvés plusieurs fois de mémoire, sans indice. Dédupliquer par identifiant de verbe en conservant le lien au sens appris. Une simple découverte, un choix assisté, une traduction affichée ou une répétition technique du même essai ne comptent pas. Pour la galerie, simuler deux rappels réussis par infinitif et dix verbes distincts. Le seuil envisagé de dix à vingt et la notion de récence restent à calibrer.
2. **Proposer.** Montrer 45q à une transition naturelle après l’exercice ou lors d’une visite suivante. Garder la priorité des tâches dues ou en retard et la reprise en cours. Afficher les verbes exacts, le temps proposé et le choix Lancer la Roulette ou Plus tard. Ne jamais lancer un exercice automatiquement, réafficher la même demande en boucle ou modifier le filtre habituel.
3. **Reporter.** La proposition doit survivre à la fin du bilan. G et D vérifient d’abord si les agrégats de rappel existants permettent de reconstituer le lot. Sinon, prévoir un état minimal par profil, avec identifiants stables du lot proposé, repère de qualification et état du report. Conserver le même lot pendant le report. Ne pas stocker de transcription, d’audio ni de copie du journal de séance pour cette fonction. Définir disparition, restauration et synchronisation avant migration.
4. **Vérifier puis lancer.** C contrôle exclusions, retraits, disponibilité des formes et prérequis à l’ouverture. En cas de changement, montrer la liste ajustée avant accord. Ne jamais ajouter un autre verbe pour atteindre le compte. Sans candidat valide, retirer la proposition. Une fois acceptée, conserver cette portée temporaire en pause et à la reprise. Le tirage de 45r reprend les trois rouleaux ordinaires et couvre les verbes admissibles avant répétition ordinaire.
5. **Tester.** Reporter les dix verbes de 45q, quitter le bilan, ajouter un onzième et revenir. Le nouveau reste hors du lot. En exclure un, confirmer les neuf restants et vérifier chaque tirage. Douze questions peuvent utiliser neuf verbes. Retrouver un infinitif ne valide aucune forme conjuguée. En sortie, la prochaine Roulette libre retrouve ses réglages.

## Transfert et preuves

Dans la galerie, changer une seule dimension à la fois. Après le modèle de vivir, fournir ouvrir et abrir, puis demander nosotros abrimos. Changer ensuite la situation et le sujet. Un indice sur une terminaison affecte cette cible. Le sens fourni ne démontre aucune récupération autonome. Le passage au contexte suivant est un essai de conception. Aucune performance d’apprentissage n’a été mesurée avec ces planches.
