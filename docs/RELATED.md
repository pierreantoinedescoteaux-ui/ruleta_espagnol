# Proposer des liens entre thèmes

L’outil local examine les fiches du catalogue ou un brouillon fourni par un éditeur. Il n’ouvre aucune sauvegarde du joueur. Les propositions restent à valider et ne modifient aucune séance.

## À chaque reprise

Appliquer les [contrôles récurrents](CONTENT-CHECKS.md) dès le premier mot ajouté. Pour un thème, vérifier aussi la deuxième section.

1. Exécuter `node scripts/content-review.mjs` pour détecter les thèmes ajoutés, modifiés ou supprimés depuis la dernière revue.
2. Examiner les suggestions par thème. Commencer avec `--summary` puis retirer cette option pour consulter les motifs, les identifiants et les traductions.
3. Vérifier les sens, les variantes colombiennes, le registre, la progression et les liens avec d’autres catégories. Pour chaque mot de soutien, vérifier qu’il peut figurer dans une réplique naturelle. Contrôler le rôle du locuteur, l’accord, les prépositions et la traduction dans les deux langues.
4. Passer les groupes retenus à la [préparation des unités](UNIT-DRAFTS.md). Vérifier les combinaisons et les réponses possibles avant de les intégrer. Une association thématique ne garantit aucune compatibilité grammaticale.
5. Après examen, enregistrer la revue du seul thème concerné avec `node scripts/content-review.mjs --accept ID`. Cette commande actualise le relevé des thèmes examinés. Le choix des suggestions à intégrer reste une décision éditoriale distincte.

```sh
node scripts/related.mjs Gym --summary
node scripts/related.mjs Café
node scripts/related.mjs --all --since data/reviewed-topics.json
node scripts/related.mjs "Sortie entre amis" invitations "course à pied" --summary
```

Un brouillon peut inclure un titre, des mots-clés, des étiquettes et des fiches ES/FR. Utiliser `--input fichier.json` ou l’entrée standard. Ne pas copier de notes personnelles dans le dépôt.

```sh
echo '{"title":"Après la séance","keywords":["Gym"],"items":[{"es":"el agua","fr":"l’eau","tags":["Plein air"]}]}' | node scripts/related.mjs --input - --summary
```

## Lire le rapport

- `senses` expose les fiches de départ, leur clé de sens et leurs métadonnées connues. Les paires ES/FR exactes retrouvent leur clé existante, même pour les identifiants nommés du café. L’outil ignore les identifiants fournis dans le brouillon. Consulter `review` pour les doublons ou les paires inconnues et les autres sens possibles.
- `groups` classe les candidats par famille et catégorie. Les liens directs à une étiquette ou une catégorie demandée valent trois points par mot (`high`). Une correspondance lexicale ou une déduction contextuelle vaut un point (`medium`). La confiance du groupe est celle de son meilleur lien. Examiner chaque `term` et ses `reasons`. Les scores servent à trier les fiches, sans valeur probabiliste.
- Pour proposer une association indirecte, il faut au moins deux sens de départ ou directement associés, couvrant au moins la moitié des fiches portant une étiquette commune. Un candidat doit partager sa famille avec l’un de ces sens. Les associations indirectes ne deviennent jamais les graines d’un nouveau tour.
- Si une activité partage le nom d’un lieu, on peut également proposer ses sous-catégories dont une expression contient un nom du vocabulaire du lieu. Une simple mention dans un exemple ne suffit pas. Une liste vide indique que les indices disponibles ne permettent pas d’établir un lien.
- `--all` produit un rapport pour chaque thème et collection du catalogue. Son empreinte tient compte des fiches, des métadonnées, des alias et des liens proposés. `--since` retient les ajouts et les changements. Pour les suppressions, consulter `content-review.mjs`. Les données de dialogue écrites ailleurs restent à tester séparément.

## Deux essais successifs sur le catalogue Mosaico 1.18

| Étape | Premier essai | Ajustement et résultat |
|---|---|---|
| Gym | En prenant les sens de toutes les catégories trouvées par `discover('Gym')`, hors des 20 fiches de départ, on obtient 33 possibilités. L’eau suffit à proposer un café noir, la fatigue à proposer *embarazada*. | Le seuil de recoupement conserve 11 propositions dans cinq catégories. Quatre parties du corps sont déjà liées à Gym. Leur groupe commun en compte huit, ce qui permet de suggérer les quatre autres. S’ajoutent l’eau, le repos et la fatigue. |
| Café | Les deux étiquettes « Café » et « Au café » réunies proposent 43 fiches hors des 16 fiches du lieu, dont la bachata et une visite au musée. | En séparant les étiquettes du lieu et celles de la conversation, on conserve 14 propositions dans sept catégories. Le lait et le jus motivent « Commander ensemble », le pain motive « Partager ». La musique peut encore servir de détour dans un scénario choisi. |

Pendant le deuxième essai, 13 fiches du café perdaient leur identifiant nommé lorsqu’on reconstruisait leur clé depuis le texte seul. La correspondance par paire bilingue rétablit notamment `cafe.agua` pour Gym. Exécuter `node tests/related.test.mjs` pour vérifier ces deux cas, les brouillons et le suivi des changements.

## Essayer les scénarios avant de publier

```sh
node scripts/preview-subject.mjs Gym --summary
node scripts/preview-subject.mjs Café > /tmp/cafe-review.json
node scripts/preview-subject.mjs Oiseaux --summary
node scripts/preview-subject.mjs --input /tmp/sujet.json
```

Le format d’entrée est celui de `related.mjs`. Le résultat comprend les liens justifiés, les sens sans rôle, les phrases, quatre simulations par rôle et les correspondances à vérifier. Le rapport complet reste un brouillon. Les 33 propositions du [carnet de contenu](CONTENT-QUEUE.md) servent de file d’essais.

1. Choisir une catégorie, un sujet ou une situation. Examiner les liens proposés et les faux positifs. Si la liste de départ est vide, seules les suggestions fortes peuvent proposer un rôle. Ne pas transformer un mot de soutien en objectif du thème à son insu.
2. Vérifier le sens, les deux langues et les prépositions de chaque paire. Pour une nouvelle combinaison, contrôler les formes de surface, par exemple *el agua* → *un vaso de agua*. Les noms compatibles partagent un rôle dans `js/social-data.js`. Vérifier le détour thématique séparément. Un lien indépendant exige une justification, par exemple observer les oiseaux en forêt.
3. Tester les parcours avec une réponse différente, un changement d’heure ou de lieu, un contresens puis une sortie anticipée. Protéger les objectifs et l’historique des autres groupes. Relever une amélioration avant de passer au sujet suivant.
4. Après validation, lier le rôle à la clé stable du groupe dans `bindings`. Vérifier les niveaux, la recherche, les modes, la lisibilité sur mobile et le fonctionnement hors ligne. Un groupe sans rôle compatible garde ses exercices existants. Le bilan des empreintes vérifie les changements du catalogue. Contrôler aussi les dialogues avec les tests dédiés.

**Essai de transfert.** Le titre *Oiseaux* a permis de proposer quatre sens du catalogue et seize phrases sans modifier le moteur. Le restaurant reste sans rôle suffisant. Ce résultat signale une lacune utile à la relecture. Aucun de ces essais ne publie un nouveau thème.

## Essai C02 • Brújula

Les 22 fiches de temps n’indiquaient aucun itinéraire au premier essai. Une durée ne suffit pas à déduire un lieu pertinent. Le champ facultatif `relatedCategories` donne désormais une piste précise à l’outil de revue. Avec *Choisir un itinéraire*, les trois paires bilingues de la bifurcation ont été retrouvées. Le rôle retient six durées compatibles avec marcher et courir. Les heures et les dates restent hors de cette case. Les partenaires peuvent préciser leur trajet habituel puis changer le lieu du rendez-vous.

Une durée se combine avec une activité. Le verbe *pasar*, également proposé par l’outil, ne peut pas remplacer une durée. Garder la vérification du rôle et des prépositions avant de retenir un nouveau lien. Les traductions anglaises des fiches de la salle partagées avec *Courir ensemble* et *Goûts et émotions* ont aussi été vérifiées.
