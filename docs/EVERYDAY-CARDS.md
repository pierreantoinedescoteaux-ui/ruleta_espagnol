# Sept thèmes du quotidien

**Suite · 1.50.4.** Les [nouveaux exemples](A1-A2.md) s’ajoutent au premier lot décrit ici. Les fiches partagées gardent le même suivi. Avec *crecer*, Mon quartier et mes proches passe à 119 fiches, dont 56 dans Famille et amis. Le tableau ci-dessous décrit le premier lot.

[Plan A1 et A2](A1-A2.md) · [Objectifs par thème](CONTENT-QUEUE.md) · [Fiches et exemples](../data/everyday-topics.json)

**Essai local du 23 décembre 2026.** Cherche le titre du thème puis ouvre son livre. Les sept thèmes gagnent **163 sens** et **200 exemples traduits**. Les 21 réutilisations donnent accès à des fiches existantes avec le même historique. Chaque total compte les fiches du thème entier, tous niveaux confondus. Une même fiche peut figurer dans plusieurs thèmes.

| Repère et titre à chercher | Avant | Ajouts | Réutilisations | Total | À essayer |
|---|---:|---:|---:|---:|---|
| C04 · Mon quartier et mes proches | 81 | 37 | 0 | 118 | Dans *Famille et amis* (55 fiches), dire où habite un proche et donner son âge. |
| C05 · Pays et langues | 0 | 27 | 4 | 31 | Dire où on a grandi, sa nationalité et les langues parlées à la maison. |
| C09 · Animaux de Colombie | 8 | 16 | 0 | 24 | Reconnaître un animal au parc ou à la ferme. Chercher *la araña* dans *Autres animaux*. |
| C10 · Une soirée salsa à Cali | 10 | 16 | 7 | 33 | Demander le nom du chanteur et donner sa préférence musicale. |
| C11 · Dans les transports | 10 | 24 | 0 | 34 | Demander l’horaire des bus ou le prix du stationnement. |
| C12 · Au quotidien en Colombie | 10 | 21 | 6 | 37 | Saluer selon l’heure, faire répéter puis prendre congé. |
| C13 · La météo | 0 | 22 | 4 | 26 | Parler du temps et proposer une sortie au parc s’il fait beau. |

## Choix à conserver

- **Famille.** *El niño* donne « le garçon », *el chico* « le jeune homme ». Le lien de parenté distingue *la nieta* de *la niña* à l’oral. Les 37 nouveaux sens ont chacun deux exemples. Les anciennes listes de départ restent stables après la première réponse.
- **Origines.** Le premier niveau associe dès le départ *Colombia* à *colombiano*, *Canadá* à *canadiense* et *México* à *mexicano*. *El francés* désigne la langue. Un homonyme dans le dictionnaire, tel *brasil* pour le bois, exige une vérification du sens avant tout rapprochement.
- **Animaux et musique.** *El pez* nage, *el pescado* se mange. *El flamenco* se chante et se danse dans cet exemple. Les quatre styles de danse réutilisés gardent leur catégorie d’origine *Parler de musique* même si la soirée salsa arrive plus tôt dans le catalogue.
- **Transports et salutations.** Les exemples rapprochent *el autobús*, *el coche* et *el aparcamiento* de *el bus*, *el carro* et *el parqueadero* en Colombie. Le moment de la journée distingue *buenos días* de *buenas tardes*.
- **Météo.** *Hace frío* décrit le temps. Les deux exemples déjà associés à *frío* décrivent une boisson et restent dans leur thème. *Llover* et *nevar* se pratiquent en contexte. Les tableaux à cinq personnes seraient trompeurs pour leur emploi météorologique.

## Vérification et limites

Les sept titres arrivent en tête de leur recherche et apparaissent sur la carte. Les 200 exemples fournissent la réponse attendue dans la phrase à trous. Les 21 fiches partagées gardent leur clé. Les groupes *Oiseaux* et *Insectes* ont respectivement sept et quatre fiches. Les petits groupes ont une portée précise.

Quatre thèmes réutilisent leurs échanges guidés sur les présentations, les animaux, les pas de danse et les places dans les transports. Ces échanges gardent les mots compatibles avec chaque réplique. Pour les trois autres thèmes, les phrases traduites assurent la pratique. Une suggestion de rencontre pour C12 reste à évaluer. Les illustrations hors ligne, les récompenses et la lecture vocale sont communes à l’application. Il reste à vérifier le rendu, la lecture et le micro sur téléphone.

Les données reprennent **124 rapprochements explicites** avec le [dictionnaire et ses crédits](DICTIONARY.md#crédits-et-licence-des-données) des contributeurs du Wiktionnaire francophone via Kaikki, sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr). Les libellés ont été adaptés au sens retenu. Les exemples sont originaux. Les 39 autres fiches ont un libellé rédigé sans correspondance de dictionnaire retenue.

Avec la [méthode de comparaison](MEANING-COUNTS.md) de l’inventaire de l’Instituto Cervantes, ces ajouts couvrent 95 graphies manquantes dans la version 1.49.1, soit 54 en A1 et 41 en A2. Onze figuraient parmi les 26 pistes prioritaires. Ce comptage vérifie la présence de formes écrites. Pour vérifier la capacité à s’exprimer, il faut encore essayer les tâches dans des situations nouvelles.

```sh
node scripts/foundations.mjs --check
node scripts/topic-brief.mjs 'La météo' --kind category --goal 'Adapter une sortie au temps.'
node scripts/preview-subject.mjs 'Une soirée salsa à Cali' --summary
node --test tests/{catalog,daily,group-practice,topic-brief,venue-flow,venue-lines}.test.mjs
```
