# Mission de la première réalisation

**Objectif** · Construire une bibliothèque d’interface réutilisable et démontrer sa fidélité sur cinq compositions. Pour démarrer dans un nouveau fil, transmettre le paragraphe suivant et le lien de cette branche.

> Tu prends le chantier F de Ruleta. Lis design-plan/README.md, FRONTEND.md, ECARTS.md et COMPOSANTS.md sur design/plan. Utilise Village 7 comme référence visuelle. Travaille dans ta propre branche depuis la dernière version de main. Construis d’abord une galerie isolée en HTML, CSS et modules JavaScript natifs avec des données fictives. Fais fonctionner 01, 15, 26a, 32a et 41e à partir des mêmes composants. Compare les deux thèmes et les deux largeurs. Montre les écarts restants avant la migration. Conserve les parcours, les preuves d’apprentissage, les récompenses, les sauvegardes et le fonctionnement hors connexion. Aucun changement de production ni déploiement à cette étape.

## 1 · Séparer la référence et le travail

Conserver la référence dans un autre dossier. Vérifier le nom des branches et la disponibilité des dossiers avant ces commandes d’exemple. Si le dépôt contient déjà une copie de la référence, la réutiliser. Inscrire les deux identifiants de commit dans le compte rendu. Le point de départ de la revue est `ff1a774`.

```sh
git fetch origin refs/heads/main:refs/remotes/origin/main refs/heads/design/plan:refs/remotes/origin/design/plan
git rev-parse origin/main origin/design/plan
git worktree add --detach ../ruleta-reference origin/design/plan
git worktree add -b ui/village-library ../ruleta-library origin/main
```

Dans la copie de travail, consulter [les règles du dépôt](../AGENTS.md), [F](../docs/areas/F.md), [X](../docs/areas/X.md) et les guides correspondant aux composants touchés. Comparer les fichiers live avec les points d’entrée de [COMPOSANTS](COMPOSANTS.md). Si main a avancé, documenter les écarts et garder ses nouvelles fonctions. Éviter de fusionner la branche de conception dans le travail de réalisation simplement pour consulter les maquettes.

## 2 · Préparer la galerie isolée

- Respecter l’architecture statique du dépôt. Proposer un emplacement de démonstration isolé, par exemple dans les outils de test, avec ses propres données et son point d’entrée. Hors du routage principal, du service worker et du manifeste de production. Ne pas charger de vrai profil, sauvegarde, réseau, compte ou micro pour cette preuve.
- Définir des propriétés CSS à portée limitée pour les rôles de [jetons.json](village/jetons.json). Utiliser le thème effectif, y compris le choix système. Reprendre les polices locales, leur licence et les miniatures existantes. Les styles du lecteur contiennent des sélecteurs globaux de maquette. Ne pas les importer dans la page de l’application.
- Construire d’abord texte, espacements, couleur, icône nommée, bouton et focus. Ensuite composer en-tête, ligne, barre, feuille, formulaire et navigation. Enfin assembler les exercices. Garder le texte personnel en nœuds texte. Les chaînes HTML des maquettes ne sont adaptées qu’aux exemples fermés.
- Le composant reçoit des valeurs et émet une intention. Un adaptateur du parcours décide de la cible, persiste l’action et renvoie le nouvel état. La galerie emploie des adaptateurs fictifs. Rendre une page, changer de thème, ouvrir une information et fermer une feuille ne doivent jamais créer de crédit.
- Prévoir une entrée directe par identifiant de planche. Inclure des commandes de galerie distinctes du téléphone pour simuler contenu long, erreur, absence de données, perte de connexion et refus micro. Le lecteur de référence reste en lecture seule.

## 3 · Les cinq compositions de comparaison

|Vue|À démontrer dans la galerie|Interaction et preuve de réutilisation|
|---|---|---|
|[01](village/index.html#home) · Accueil|Village, barre A2 à 48/80, reprise de Courir entre amis, quatre onglets|Passer aux données de 01g, garder le même en-tête, la même barre et la même navigation. La proposition change sans ajouter de jour.|
|[15](village/index.html#p15) · Formats|Ouvrir depuis 11, parcourir les formats compatibles et l’information sur le guidage|Retrouver le même composant en 43a et 45d, avec une portée différente. Annuler conserve le choix précédent. Enregistrer confirme sans démarrage.|
|[26a](village/index.html#p26a) · Lexique|Recherche « animal », branche et deux sens, même portée pour les actions|Ouvrir une fiche et revenir au filtre et au défilement. Utiliser une autre portée en 18. Aucun changement d’estimation à la consultation.|
|[32a](village/index.html#p32a) · Réponse|Troisième question sur quatre, mot dans la phrase, micro simulé en écoute|Arrêter, passer au clavier et conserver le texte. Réutiliser les commandes avec une phrase entière et en Roulette 46. Tester le refus sans demander d’autorisation réelle.|
|[41e](village/index.html#p41e) · Correction|Trois écarts, liste ouverte pour botela, deux autres lignes visibles|Passer directement à la troisième ligne, ignorer un écart et soumettre une fois. Le choix replie immédiatement la liste et restaure le focus. Vérifier zéro, un, trois et six écarts avec le même composant, y compris un mot répété. Ne produire aucun historique réel.|

[Références côte à côte](references/README.md) · [Données synthétiques des essais](village/pilote.json) · [Essai interactif local](village/essai.html). Comparer aussi la reprise de saisie de 32a au champ de 74c–f, sans autorisation micro. Les nouveaux cas étendent les composants du pilote. Garder les cinq vues de référence.

## 4 · Vérifier avant propagation

1. Comparer chaque composition avec les références à 320 × 660 et 412 × 915 en clair et en sombre. Vérifier marges, texte, contraste, position des outils, zone d’action et absence de chevauchement. Montrer référence et candidat côte à côte. Distinguer les écarts intentionnels, les régressions et les variations de rendu des polices.
2. Vérifier le texte agrandi à 200 %, le retour clavier, Tab et Maj + Tab, Échap, les noms et états accessibles, la saisie silencieuse et le mouvement réduit. Tester ouverture, fermeture, annulation et second point d’entrée. La simulation ne remplace pas le contrôle du clavier physique ou de la voix sur téléphone.
3. Fournir la liste des composants, leurs consommateurs et les variantes manquantes. Rendre visibles les défauts qui restent. Une pièce sans variante appropriée revient à la conception avec un exemple réel anonymisé, l’action et le retour attendus. Pas de copie spécifique à une page.
4. Livrer le lien de la galerie, les captures, les scénarios vérifiés, la liste des écarts et les limites. Faire examiner le lot avant de reproduire un problème sur le reste de l’application.

## 5 · Suite proposée après validation de la bibliothèque

Migrer par trajet complet. Commencer par le départ d’une unité depuis Aujourd’hui et Carte, puis Lexique et acquis, réponse et correction, verbes et règles, bilan et Sprint, première visite et réglages. À chaque étape, conserver les anciennes destinations, vérifier deux entrées, Retour et les effets sauvegardés. Une préférence ou un document de test ne doit jamais piloter une attribution réelle.

Isoler les changements de rendu pour pouvoir revenir à l’ancienne présentation sans restaurer ni convertir le profil. Retirer un ancien bloc seulement après inventaire de ses consommateurs et validation de leurs remplacements. Vérifier alors le cache hors ligne et les tests du dépôt. Le prochain chantier applicatif dépend d’une décision distincte de mise en œuvre.
