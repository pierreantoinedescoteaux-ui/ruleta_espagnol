# Ruleta · Village 7

**Point d’entrée pour la bibliothèque d’interface** · 2 janvier 2027 · [Ruleta 1.97.0, référence du dépôt](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/commit/ff1a7742d276876ad6c9620f217362b0a990a057).

Village 7 est la référence visuelle de cette branche. Le premier travail consiste à rendre cinq écrans avec les mêmes composants dans une galerie isolée. [Commencer par la mission](FRONTEND.md) · [Voir les écarts avec l’application](ECARTS.md) · [État de la transmission](STATE.md).

|Je cherche…|Ouvrir|
|---|---|
|Les visuels|[212 planches](livraison/Village-7-Complet.pdf) · [11 changements](livraison/Village-7-Changements.pdf) · [3 vues de la leçon](livraison/Priorites-7.pdf)|
|Les composants|[12 fiches visuelles](livraison/Bibliotheque-7.pdf) · [Bibliothèque](village/README.md) · [Contrats et états](COMPOSANTS.md)|
|Une vue particulière|[Index numéroté](village/reperes.md) · [Registre des compositions et ressources](village/registre.json)|
|Les règles de parcours|[Comportements et dépendances](village/exigences.md) · [Retours, acquis et aides](PARCOURS.md)|
|Les matériaux|[Jetons](village/jetons.json) · [Symboles](village/symboles.json) · [Mesures du rendu](references/mesures.json) · [Comparaisons](references/README.md)|
|L’essai interactif|[Essai local](village/essai.html) · modifier une transcription simulée, puis classer un, trois ou six écarts. Les commandes décrites dans le bandeau sont actives. Aucune capture ni sauvegarde.|
|La revue hors ligne|Ouvrir localement [index.html](village/index.html) ou [mouvement.html](village/mouvement.html) dans une copie de la branche. Les chemins vers `assets/` et `vendor/` doivent rester intacts. Sur GitHub, utiliser les PDF.|

**Portée.** 200 écrans ou états de conception et 12 références. Les planches numériques décrivent le résultat visuel. Les fiches C et I décrivent les pièces. Les boutons du téléphone dans le lecteur statique sont inertes. Les contrôles du lecteur et les études de mouvement sont indépendants de l’application.

**Autorité.** Pour l’apparence et le placement, consulter Village 7. Pour les effets d’une action, la migration des données et les conditions d’attribution, conserver la logique livrée tant que le changement correspondant n’est pas validé. Les exigences futures sont à transmettre aux propriétaires concernés. Ne jamais déduire un seuil métier d’un exemple visuel. En cas d’écart, consulter [le registre des décisions](ECARTS.md).

Les [anciennes éditions](archive/README.md) restent consultables à titre historique. Le lecteur actuel, les composants et les règles nécessaires au premier chantier fonctionnent indépendamment de ces dossiers. Cette branche ne modifie aucun fichier de l’application.
