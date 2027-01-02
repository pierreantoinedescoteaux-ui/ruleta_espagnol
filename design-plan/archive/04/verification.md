# Ce qui a été vérifié

1er janvier 2027 · Chromium local, profils fictifs. Les constats du [produit 1.97.0](../01b/README.md) et les essais du prototype ont des portées différentes.

## Rejouer les trois parcours

Ouvrir [l’atelier](index.html) dans un navigateur. Le menu du haut installe un exemple neuf. Pour vérifier la reprise, rester dans le parcours et utiliser Retour ou les onglets de l’application.

|Départ|Gestes|Résultat constaté aux deux tailles|
|---|---|---|
|La séance du jour|Reprendre. Déplier puis replier la traduction. Ouvrir l’indice. Écrire « Soy Ana de Lima ». Recharger, vérifier, réessayer avec « Me llamo Ana y soy de Cali. »|Brouillon conservé, correction de la ville, bilan avec aide. L’exemple commence à la dernière réplique.|
|Les deux sens|Chercher banco, ouvrir le banc, ouvrir le lot, vérifier le seul sens proposé, choisir 30 jours, appliquer, annuler et revenir.|Un seul sens modifié. Annulation vérifiée, filtre banco retrouvé.|
|Un autre départ|Carte → Cali → Se présenter. Commencer, passer le lot, écrire « Me llamo Ana ». Passer aux blocs puis au crayon, recharger, revenir jusqu’à la carte. Ouvrir Aujourd’hui et reprendre.|Même frappe. Un autre passage applique un lot depuis l’unité, annule dans l’exercice et revient à l’unité.|

## Contrôles effectués

- [Script de vérification](verification.py) indépendant de l’application. Dans une copie de la branche avec Python, Playwright et Chromium, lancer `python design-plan/archive/04/verification.py`. Le paramètre facultatif `export` régénère les 72 PNG. Le serveur temporaire écoute uniquement la boucle locale. Aucun outil de compilation requis pour consulter l’atelier.
- 36 modèles, dont une alternative structurelle, plus la galerie et son sommaire. 29 pièces, 185 exemples d’états et variantes. Vues 320 × 660 et 412 × 915, clair et sombre, taille de base 16 et 32 px, réduction de mouvement activée. Aucun débordement horizontal détecté au dernier passage. Cette mesure ne garantit pas à elle seule la lisibilité de chaque retour à la ligne.
- États de départ, reprise, fin, retard, vide, conflit et hors connexion affichés. Listes synthétiques de 1 et 201 sens, dont un intitulé français long, puis une recherche sans résultat. Test de saisie sur des hauteurs disponibles de 300 et 555 px pour **simuler** un clavier de 360 px, champ remis en vue et validation par Entrée aux deux tailles de texte.
- Contrôle du basculement de l’œil avec une voix locale déclarée par un double de test, et de la disponibilité de l’alternative textuelle. Les trois parcours et le chargement des illustrations ont aussi été rejoués à 320 px dans le fichier autonome livré à Chromium avec le réseau coupé et le document fourni directement par le banc d’essai. L’ouverture directe par adresse file était bloquée dans le navigateur de test.
- Contrastes calculés en luminance relative sRGB, sur fonds unis. Texte sur page 13,79 et 16,04, précision sur crème ou carte de nuit 6,74 et 9,73, commande verte sur menthe 5,52 et 7,44, correction sur rose 5,48 et 5,79, prune sur jaune 9,64. Ceci échantillonne la palette, sans audit exhaustif des superpositions.

## Observer, corriger, retirer

**Faiblesse principale à 412 px.** L’accueil mettait en concurrence deux accès à « Se présenter » et atteignait 925 px. Suppression de la ligne en double. La première carte porte maintenant la progression réelle de la scène et le temps restant, la ligne suivante montre la tâche du jour. Le [résultat à 915 px](vues/home.png) conserve le village et l’action entière. L’[option minimale](vues/old.png) conserve davantage de raccourcis et dépasse le premier écran.

Au premier rendu de l’exercice, seule la commande finale apparaissait à cause d’une erreur d’assemblage. Une fois la phrase revenue, son point d’interrogation traduit restait seul sur une ligne et les segments de progression avaient disparu. Réserver une largeur à la progression, resserrer la traduction, protéger la ponctuation, puis raccourcir la consigne en « À toi ». [Nouvel examen à taille téléphone](vues/exercise-nuit.png), y compris à 320 px. À cette taille avec traduction ouverte, il faut encore défiler pour atteindre Vérifier. Le champ reste accessible et Entrée valide.

La pastille « Vu » prenait une demi-ligne. Elle tient désormais sur son libellé. À 200 %, un champ isolé de la galerie sortait de la page. Après limitation à la largeur disponible, la même matrice de tests est passée. Une notification d’annulation survivait aussi au changement de scénario. Elle est retirée lors de la réinitialisation.

## Limites et prochain essai humain

Prototype de conception. Les parcours scénarisés emploient une mémoire de session dans l’onglet si elle est disponible. Les autres commandes peuvent ouvrir un exemple, simuler une action ou signaler la limite du parcours. Le calendrier, les algorithmes d’évaluation, la sauvegarde des données réelles, le microphone, la synchronisation, les migrations et le cache de l’application ne sont pas implémentés dans la maquette. La correction est volontairement limitée aux réponses de l’exemple.

Aucun essai du prototype sur téléphone physique, clavier natif, Safari, VoiceOver ou TalkBack. Ni dictée, ni qualité de la voix espagnole, ni restauration réelle d’un compte, ni reprise après fermeture de l’onglet vérifiées. Aucun appel à la production. Le test de mise en page ne reproduit pas le placement variable des claviers mobiles.

**Incertitude principale.** Une fenêtre de mots connus même facile à passer peut décourager une séance de deux minutes. Faire essayer sans consigne l’ouverture d’une unité nouvelle puis la reprise. Observer le temps avant la première réponse, les passages involontaires et la confusion entre déclaration et preuve. Demander ensuite de retrouver une erreur et de travailler un verbe précis. Comparer avec une invitation intégrée si les personnes s’arrêtent avant la première phrase. Aucun verdict d’apprenant à ce stade.
