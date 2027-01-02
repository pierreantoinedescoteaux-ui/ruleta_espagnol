# État de la transmission · 2 janvier 2027

[Accueil de la conception](README.md) · [Mission à transmettre](FRONTEND.md) · [Écarts et nettoyage](ECARTS.md)

**Prochaine étape.** F peut construire la galerie isolée. Le premier examen porte sur les cinq vues 01, 15, 26a, 32a et 41e. Confier à X la revue des règles de main dans un fil séparé. Les deux travaux peuvent avancer avec les mêmes références, sans partager de fichiers d’application en écriture.

**État vérifié.** Main ff1a774, version 1.97.0. Sur la branche de conception, les revues Village 5 et 6 ont un instantané antérieur au rangement, [8930aae](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/commit/8930aae). Les publications de revue contiennent des exemples fictifs. Les sources actives sont dans village, les PDF dans livraison, les mesures et images dans references.

|Vérification de conception|Résultat|
|---|---|
|Régénération des maquettes sans l’archive|212 planches, dont 12 références. 32 chemins de ressources dans la maquette et ses feuilles de style.|
|Identifiants et légendes|Revue intégrale 212 pages. Extraits de 11, 12 et 3 pages. Ordre et signets vérifiés.|
|Comparaison avec Village 6|20 rendus des cinq vues identiques pixel par pixel, à 320 et 412 px dans les deux thèmes.|
|Largeur et chargement|Les deux largeurs et les deux thèmes ont été contrôlés dans Chromium. Aucune image manquante ni débordement horizontal de la page principale détecté.|
|Essai local|Transcription simulée et classement à une, trois et six lignes testés à 320 et 412 px. Génération contrôlée pour 0, 1, 2, 3, 6 et 30 écarts.|
|Dépôt de référence|Point de contrôle réussi, dont 191 fichiers de tests Node. Le contrôle porte sur le dépôt existant.|

**Limites.** La bibliothèque de production, les adaptateurs, les tests d’interaction et la migration des écrans restent à réaliser. Le clavier physique, la reconnaissance vocale, les lecteurs d’écran et les sauvegardes réelles ne sont pas évalués par ces maquettes. La séquence des personnages est une étude muette. Aucune nouvelle ressource Blender. Aucun changement de navigation, gamification, apprentissage ou persistance en production.

**Points ouverts.** Valider avec C, D et G la sélection et le report des infinitifs de 45q. Calibrer les paramètres du contrôle Sprint et sa relation aux critères réels des médailles. Valider la mesure du transfert entre verbes, la compatibilité des acquis et le traitement de l’exclusion. Confirmer les réglages 65–70 et 77. Les idées 51a et 64b–c restent exploratoires. Le mode de prononciation dédié reste hors de cette livraison. Les images de l’application et les fonctions existantes absentes des maquettes restent disponibles dans le dépôt.
