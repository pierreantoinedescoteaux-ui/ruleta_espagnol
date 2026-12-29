# Conversations across the full path · 1.88.0

Open **Parler → Toutes les situations**. Type a situation in French or an opening word in Spanish. Try **estacionamiento** and choose **Choisir un service pour la nuit**. Say *Un parqueadero*. The next question should mention your car. Go back, search for **hébergement** and open the same scene. Answer *Dos noches*. Try **garder une place** for a polite request at a concert or **miedo** for a harder exchange before a show.

Search covers the available subjects, titles, medals and eligible opening vocabulary. It handles accents and French apostrophes. Words that occur only in a later reply may be absent. A manual scene preserves its own place. The normal course can still select a different exchange when you are practising several words.

## What changed

The comparison uses the same fresh learner and existing vocabulary on 1.87.0 (`6731750`) and 1.88.0. A subject is a main topic on the path. A placement is a word meaning within a particular Bronze subject. A meaning can appear in more than one subject.

| Measure | 1.87.0 | 1.88.0 |
| --- | ---: | ---: |
| Main subjects with dialogue | 50 / 63 | 63 / 63 |
| Entries in Bronze, Argent, Or | 115, 110, 107 | 132, 127, 124 |
| Dialogue entries | 332 | 383 |
| Generated scenarios | 290 | 341 |
| Opening role bindings | 420 | 522 |
| Logical decision paths | 5,208 | 5,764 |
| Single Bronze placements that lead directly to dialogue | 313 | 343 |
| Single Bronze placements that use a sentence | 913 | 883 |
| Unsupported Bronze placements | 0 | 0 |
| Narrow category filters with dialogue | 58 / 217 | 77 / 217 |
| Collection hubs with their own dialogues | 0 / 4 | 0 / 4 |

All 63 main subjects now have at least one exchange at **each** medal. The 1,226 Bronze placements represent 1,130 distinct meanings. The 102 new opening roles span three medals. Of their 34 Bronze roles, four already had a direct route. The net gain is 30. A sentence still handles most single-word practice. No new word cards were needed.

## Where to find the 51 new decisions

The three returning subjects are Émotions, Faire connaissance à Cali and À la salle de sport. Each gains a decision at every medal. Décrire une personne gets two per medal. Twelve other subjects get one per medal. Grammar exchanges ask the learner to make a choice with a consequence, such as assigning a driver, clarifying who receives a gift or changing an arrival date.

| Subject | Bronze | Argent | Or |
| --- | --- | --- | --- |
| Les pronoms sujets | Répartir les prises de parole | Désigner qui prend le volant | Coordonner deux équipes et les bénévoles |
| Les adjectifs et les accords | Trouver une table pour le groupe | Organiser les courses avant la fermeture | Choisir un repas avec un budget serré |
| Émotions | Expliquer des larmes devant ses proches | Décider quand se faire corriger | Convenir d’un signal avant le spectacle |
| Faire connaissance à Cali | Trouver une sortie avec quelqu’un du coin | Préciser ses intentions | Accueillir une chanteuse à la répétition |
| Décrire une personne | Repérer le guide dans la foule · Présenter un proche au groupe | Guider un portrait au crayon · Aider un coureur avant le départ | Respecter une demande de discrétion · Choisir qui accueille les nouveaux |
| Les pronoms compléments | Vérifier qui a quoi au départ | Retrouver les billets avant une sortie | Répartir les cadeaux sans les renommer |
| À la salle de sport | Libérer une machine ou finir sa série | Faire vérifier un mouvement | Mettre le groupe à l’abri de la pluie |
| Relier les idées | Situer un ami sur son trajet | Maintenir une sortie sous la pluie | Corriger un trajet mal compris |
| Du français à l’espagnol | Choisir où descendre du bus | Se répartir les tâches du festival | Sauver une sortie universitaire |
| Les faux amis | Récupérer un objet au comptoir | Trouver une lecture publique | Préparer la prochaine rencontre littéraire |
| Qui, quoi ou quel lieu ? | Orienter une livraison au marché | Préparer une entrevue au marché | Retrouver le groupe après une visite |
| Vivre ensemble | Inviter un intervenant dans le quartier | Financer un jardin de quartier | Décider du sort d’un terrain partagé |
| Would, could et should | Faire garder une place | Conseiller un ami qui hésite | Sauver une réservation à deux |
| Quel temps choisir ? | Choisir un abonnement de voyage | Prévenir la personne qui vient te chercher | Négocier une date à prix réduit |
| Du verbe au nom | Choisir un service pour la nuit | Synchroniser deux arrivées | Retrouver une réservation introuvable |
| De l’adjectif à l’adverbe | Adapter la marche à un ami | Proposer une sortie qui convient à un habitué | Prévoir une marche avec un enfant |

## Evidence and limits

- **Route check.** All 102 opening meanings reach the intended scene from individual recall at their assigned medal. Independent comparison against 1.87.0 retained the existing 990 single-card and 1,370 adjacent-pair routes. Across the three returning subjects, all 124 existing drills that used both words still use both. This caught an early version that favoured a new single-word scene over an existing pair.
- **Meaning check.** An independent agent proposed responses to French prompts and changed one material fact for negative controls. Early failures included alternate wording and an ambiguous negative. After revision, the app accepted 124 of 124 valid replies and declined all 62 changed facts. Three valid replies mapped to a different option expressing the same fact. The examples now form a regression suite. They are a small, reviewed sample, with no estimate of unseen learner accuracy.
- **Credit.** A familiar regional reply like *Un parqueadero* can continue the interaction without pretending you recalled *el estacionamiento*. Contractions such as *al repartidor* and *del aterrizaje* now count for the corresponding noun in these scenes. A missing comma that changes the meaning of *No, estará lista a las dos* should send the learner to comparison. Open improvisation can also need comparison.
- **Language help.** The vocabulary audit resolved 7,620 distinct tokens. The dialogue sample contained 33,660 turns and 1,898 distinct tokens with no lookup gaps. A successful lookup alone cannot establish contextual accuracy. The metadata rebuild connected 35 existing senses to dialogue roles. Personal progress, rewards, speech, artwork and backups retain the existing infrastructure.
- **Mobile and recovery.** The search, reply, Back and resume journey ran in Chromium at 320, 390 and 412 px and in Linux WebKit at 375 px. A separate 320 px pass opened all 51 new scenes by title and returned to each original search with no horizontal overflow or browser error. An isolated installed 1.87.0 profile retained medals, XP, a three-day streak, daily goal, flag and recall dates after updating and reopening offline. Physical iPhone keyboard behaviour and delayed retention remain unverified.

## Repeat the checks

Run these commands at the repository root. The first test exercises both opening orders, branching, glossary, resume, alternative answers and incompatible facts. The broader audits count different things, so a generated path is never counted as an additional scene.

```sh
node --test tests/city-practice.test.mjs
node scripts/audit-dialogues.mjs
node scripts/check-pilots.mjs
node scripts/audit-replay.mjs
node scripts/audit-gloss.mjs
python3 -B scripts/offline_integrity.py --check
python3 -B scripts/acceptance.py check
```

For the [full results](TEST-STATUS.md), follow R239–241 in the [review log](REVIEW.md). If an update loses a learner record, sends an answer to the wrong meaning or drops a previously working pair, block release and reproduce on disposable progress. For a production rollback, restore the 1.87.0 application from `6731750` in a new commit, rebuild the offline manifest at a fresh version and repeat the upgrade checks. Preserve local data and manual exports.
