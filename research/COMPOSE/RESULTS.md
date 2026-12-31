# COMPOSE measurements

The three submissions per intention were written independently of the models. These stress cases are deliberately difficult. They are not a learner distribution.

## Relationship suggestions

| Action pool | Rule | Cards | Useful hits | False hits | Missed useful |
| --- | --- | --- | --- | --- | --- |
| wear | topic | 66 | 50 | 16 | 0 |
| wear | spanish | 66 | 35 | 0 | 15 |
| wear | bilingual | 66 | 27 | 0 | 23 |
| wear | unique | 66 | 16 | 0 | 34 |
| wear | window | 66 | 6 | 0 | 44 |
| wear | union | 66 | 37 | 0 | 13 |
| produce | topic | 15 | 12 | 3 | 0 |
| produce | spanish | 15 | 12 | 0 | 0 |
| produce | bilingual | 15 | 12 | 0 | 0 |
| produce | unique | 15 | 0 | 0 | 12 |
| produce | window | 15 | 3 | 0 | 9 |
| produce | union | 15 | 12 | 0 | 0 |

The union adds the short corpus window to Spanish branch membership. All suggestions and omissions were checked. The action roles and taxonomic roots are supplied.

wear / topic rejected la tienda, el regalo, el vendedor, el dependiente, el probador, el estanco, la talla, la papelería, la tienda de regalos, la tienda de deportes, el bolsillo, la marca, el centro comercial, la tienda de ropa, la tienda de decoración, la tienda de discos. Missed none.

wear / union rejected none. Missed las botas, el bolso, las gafas, la braga, la ropa de vestir, el zapato izquierdo, el pañuelo de seda, la ropa de hombre, la ropa de mujer, las medias de nailon, la pulsera, el collar, el zapato.

produce / topic rejected el precio, el efectivo, la tarjeta. Missed none.

produce / union rejected none. Missed none.

### End-to-end coverage on the 22 intentions requiring a relationship

| Source rule | Delivered after review | Missing IDs |
| --- | --- | --- |
| topic | 22 | — |
| spanish | 19 | p1 p4 p8 |
| bilingual | 18 | p1 p4 p8 c5 |
| unique | 2 | p1 p2 p3 p4 p6 m1 m2 m3 m4 m5 m6 c2 c3 c4 p7 p8 m7 m8 c5 c6 |
| window | 8 | p1 p2 p5 m1 m4 m5 m6 c3 c4 p7 m7 m8 c5 c6 |
| union | 21 | p1 |

## Exercise and answer review

Usable is the number of reviewed exercises retained unchanged over requested intentions. Proposed counts one cue, model and at most one displayed alternative per intention. The linked arm reuses the generated review. It differs only on relationship-dependent rows. Rejected proposals and absent tasks return uncertainty for every response.

Each axis shows **true yes / reference yes · false positives · false rejections · abstentions**. Grammar refers to response well-formedness. The current matcher has no separate grammar diagnosis. A comprehensible message can contain a grammatical error. A true yes in the target column requires demonstration of the requested form in context.

### First pass, 34 intentions

| Family | Method | Usable | Proposed | Rejected | Trials | Message | Target | Grammar |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Clothing | Authored | 6/6 | 6 | 0 | 18 | 3/14 · 0 · 11 · 0 | 3/8 · 0 · 5 · 0 | 0/14 · 0 · 0 · 18 |
| Clothing | Retrieval | 0/6 | 6 | 6 | 18 | 0/14 · 0 · 0 · 18 | 0/8 · 0 · 0 · 18 | 0/14 · 0 · 0 · 18 |
| Clothing | Verified generation | 6/6 | 6 | 0 | 18 | 5/14 · 0 · 0 · 13 | 4/8 · 0 · 0 · 13 | 5/14 · 0 · 0 · 13 |
| Clothing | With source gate | 5/6 | 5 | 0 | 18 | 4/14 · 0 · 0 · 14 | 3/8 · 0 · 0 · 14 | 4/14 · 0 · 0 · 14 |
| Market | Authored | 6/6 | 6 | 0 | 18 | 2/15 · 0 · 13 · 0 | 2/11 · 0 · 9 · 0 | 0/13 · 0 · 0 · 18 |
| Market | Retrieval | 0/6 | 6 | 6 | 18 | 0/15 · 0 · 0 · 18 | 0/11 · 0 · 0 · 18 | 0/13 · 0 · 0 · 18 |
| Market | Verified generation | 6/6 | 6 | 0 | 18 | 2/15 · 0 · 0 · 15 | 2/11 · 0 · 0 · 15 | 3/13 · 0 · 0 · 15 |
| Market | With source gate | 6/6 | 6 | 0 | 18 | 2/15 · 0 · 0 · 15 | 2/11 · 0 · 0 · 15 | 3/13 · 0 · 0 · 15 |
| Preferences | Authored | 6/6 | 6 | 0 | 18 | 2/13 · 0 · 11 · 0 | 2/7 · 0 · 5 · 0 | 0/12 · 0 · 0 · 18 |
| Preferences | Retrieval | 2/6 | 6 | 4 | 18 | 0/13 · 0 · 4 · 12 | 0/7 · 0 · 3 · 12 | 0/12 · 0 · 0 · 18 |
| Preferences | Verified generation | 6/6 | 6 | 0 | 18 | 3/13 · 0 · 0 · 15 | 3/7 · 0 · 0 · 11 | 3/12 · 0 · 0 · 11 |
| Preferences | With source gate | 6/6 | 6 | 0 | 18 | 3/13 · 0 · 0 · 15 | 3/7 · 0 · 0 · 11 | 3/12 · 0 · 0 · 11 |
| Desire | Authored | 6/6 | 6 | 0 | 18 | 2/13 · 0 · 11 · 0 | 2/6 · 0 · 4 · 0 | 0/12 · 0 · 0 · 18 |
| Desire | Retrieval | 1/6 | 6 | 5 | 18 | 0/13 · 0 · 2 · 15 | 0/6 · 0 · 1 · 15 | 0/12 · 0 · 0 · 18 |
| Desire | Verified generation | 5/6 | 6 | 1 | 18 | 1/13 · 0 · 0 · 17 | 1/6 · 0 · 0 · 17 | 1/12 · 0 · 0 · 17 |
| Desire | With source gate | 5/6 | 6 | 1 | 18 | 1/13 · 0 · 0 · 17 | 1/6 · 0 · 0 · 17 | 1/12 · 0 · 0 · 17 |
| Duration | Authored | 6/6 | 6 | 0 | 18 | 3/14 · 0 · 11 · 0 | 2/9 · 1 · 7 · 0 | 0/14 · 0 · 0 · 18 |
| Duration | Retrieval | 1/6 | 6 | 5 | 18 | 0/14 · 0 · 3 · 15 | 0/9 · 0 · 1 · 15 | 0/14 · 0 · 0 · 18 |
| Duration | Verified generation | 6/6 | 6 | 0 | 18 | 4/14 · 0 · 0 · 14 | 3/9 · 0 · 0 · 14 | 4/14 · 0 · 0 · 14 |
| Duration | With source gate | 6/6 | 6 | 0 | 18 | 4/14 · 0 · 0 · 14 | 3/9 · 0 · 0 · 14 | 4/14 · 0 · 0 · 14 |
| Plan + reason | Authored | 4/4 | 4 | 0 | 12 | 0/8 · 0 · 8 · 0 | 0/5 · 0 · 5 · 0 | 0/10 · 0 · 0 · 12 |
| Plan + reason | Retrieval | 0/4 | 4 | 4 | 12 | 0/8 · 0 · 0 · 12 | 0/5 · 0 · 0 · 12 | 0/10 · 0 · 0 · 12 |
| Plan + reason | Verified generation | 1/4 | 4 | 3 | 12 | 0/8 · 0 · 0 · 12 | 0/5 · 0 · 0 · 12 | 0/10 · 0 · 0 · 12 |
| Plan + reason | With source gate | 1/4 | 4 | 3 | 12 | 0/8 · 0 · 0 · 12 | 0/5 · 0 · 0 · 12 | 0/10 · 0 · 0 · 12 |
| All | Authored | 34/34 | 34 | 0 | 102 | 12/77 · 0 · 65 · 0 | 11/46 · 1 · 35 · 0 | 0/75 · 0 · 0 · 102 |
| All | Retrieval | 4/34 | 34 | 30 | 102 | 0/77 · 0 · 9 · 90 | 0/46 · 0 · 5 · 90 | 0/75 · 0 · 0 · 102 |
| All | Verified generation | 30/34 | 34 | 4 | 102 | 15/77 · 0 · 0 · 86 | 13/46 · 0 · 0 · 82 | 16/75 · 0 · 0 · 82 |
| All | With source gate | 29/34 | 33 | 4 | 102 | 14/77 · 0 · 0 · 87 | 12/46 · 0 · 0 · 83 | 15/75 · 0 · 0 · 83 |

### After revision, same 34 intentions

| Family | Method | Usable | Proposed | Rejected | Trials | Message | Target | Grammar |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Clothing | Authored | 6/6 | 6 | 0 | 18 | 3/14 · 0 · 11 · 0 | 3/8 · 0 · 5 · 0 | 0/14 · 0 · 0 · 18 |
| Clothing | Retrieval | 0/6 | 6 | 6 | 18 | 0/14 · 0 · 0 · 18 | 0/8 · 0 · 0 · 18 | 0/14 · 0 · 0 · 18 |
| Clothing | Verified generation | 6/6 | 6 | 0 | 18 | 6/14 · 0 · 0 · 12 | 5/8 · 0 · 0 · 12 | 6/14 · 0 · 0 · 12 |
| Clothing | With source gate | 5/6 | 5 | 0 | 18 | 5/14 · 0 · 0 · 13 | 4/8 · 0 · 0 · 13 | 5/14 · 0 · 0 · 13 |
| Market | Authored | 6/6 | 6 | 0 | 18 | 2/15 · 0 · 13 · 0 | 2/11 · 0 · 9 · 0 | 0/13 · 0 · 0 · 18 |
| Market | Retrieval | 0/6 | 6 | 6 | 18 | 0/15 · 0 · 0 · 18 | 0/11 · 0 · 0 · 18 | 0/13 · 0 · 0 · 18 |
| Market | Verified generation | 6/6 | 6 | 0 | 18 | 5/15 · 0 · 0 · 12 | 5/11 · 0 · 0 · 12 | 6/13 · 0 · 0 · 12 |
| Market | With source gate | 6/6 | 6 | 0 | 18 | 5/15 · 0 · 0 · 12 | 5/11 · 0 · 0 · 12 | 6/13 · 0 · 0 · 12 |
| Preferences | Authored | 6/6 | 6 | 0 | 18 | 2/13 · 0 · 11 · 0 | 2/7 · 0 · 5 · 0 | 0/12 · 0 · 0 · 18 |
| Preferences | Retrieval | 2/6 | 6 | 4 | 18 | 0/13 · 0 · 4 · 12 | 0/7 · 0 · 3 · 12 | 0/12 · 0 · 0 · 18 |
| Preferences | Verified generation | 6/6 | 6 | 0 | 18 | 5/13 · 0 · 0 · 13 | 5/7 · 0 · 0 · 9 | 5/12 · 0 · 0 · 9 |
| Preferences | With source gate | 6/6 | 6 | 0 | 18 | 5/13 · 0 · 0 · 13 | 5/7 · 0 · 0 · 9 | 5/12 · 0 · 0 · 9 |
| Desire | Authored | 6/6 | 6 | 0 | 18 | 2/13 · 0 · 11 · 0 | 2/6 · 0 · 4 · 0 | 0/12 · 0 · 0 · 18 |
| Desire | Retrieval | 1/6 | 6 | 5 | 18 | 0/13 · 0 · 2 · 15 | 0/6 · 0 · 1 · 15 | 0/12 · 0 · 0 · 18 |
| Desire | Verified generation | 6/6 | 6 | 0 | 18 | 3/13 · 0 · 0 · 15 | 3/6 · 0 · 0 · 15 | 3/12 · 0 · 0 · 15 |
| Desire | With source gate | 6/6 | 6 | 0 | 18 | 3/13 · 0 · 0 · 15 | 3/6 · 0 · 0 · 15 | 3/12 · 0 · 0 · 15 |
| Duration | Authored | 6/6 | 6 | 0 | 18 | 3/14 · 0 · 11 · 0 | 2/9 · 1 · 7 · 0 | 0/14 · 0 · 0 · 18 |
| Duration | Retrieval | 1/6 | 6 | 5 | 18 | 0/14 · 0 · 3 · 15 | 0/9 · 0 · 1 · 15 | 0/14 · 0 · 0 · 18 |
| Duration | Verified generation | 6/6 | 6 | 0 | 18 | 6/14 · 0 · 0 · 12 | 5/9 · 0 · 0 · 12 | 6/14 · 0 · 0 · 12 |
| Duration | With source gate | 6/6 | 6 | 0 | 18 | 6/14 · 0 · 0 · 12 | 5/9 · 0 · 0 · 12 | 6/14 · 0 · 0 · 12 |
| Plan + reason | Authored | 4/4 | 4 | 0 | 12 | 0/8 · 0 · 8 · 0 | 0/5 · 0 · 5 · 0 | 0/10 · 0 · 0 · 12 |
| Plan + reason | Retrieval | 0/4 | 4 | 4 | 12 | 0/8 · 0 · 0 · 12 | 0/5 · 0 · 0 · 12 | 0/10 · 0 · 0 · 12 |
| Plan + reason | Verified generation | 4/4 | 4 | 0 | 12 | 2/8 · 0 · 0 · 10 | 2/5 · 0 · 0 · 10 | 2/10 · 0 · 0 · 10 |
| Plan + reason | With source gate | 4/4 | 4 | 0 | 12 | 2/8 · 0 · 0 · 10 | 2/5 · 0 · 0 · 10 | 2/10 · 0 · 0 · 10 |
| All | Authored | 34/34 | 34 | 0 | 102 | 12/77 · 0 · 65 · 0 | 11/46 · 1 · 35 · 0 | 0/75 · 0 · 0 · 102 |
| All | Retrieval | 4/34 | 34 | 30 | 102 | 0/77 · 0 · 9 · 90 | 0/46 · 0 · 5 · 90 | 0/75 · 0 · 0 · 102 |
| All | Verified generation | 34/34 | 34 | 0 | 102 | 27/77 · 0 · 0 · 74 | 25/46 · 0 · 0 · 70 | 28/75 · 0 · 0 · 70 |
| All | With source gate | 33/34 | 33 | 0 | 102 | 26/77 · 0 · 0 · 75 | 24/46 · 0 · 0 · 71 | 27/75 · 0 · 0 · 71 |

### Fresh adversarial check, 12 more intentions

| Family | Method | Usable | Proposed | Rejected | Trials | Message | Target | Grammar |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Clothing | Authored | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 4 · 0 | 0/3 · 0 · 3 · 0 | 0/5 · 0 · 0 · 6 |
| Clothing | Retrieval | 0/2 | 2 | 2 | 6 | 0/4 · 0 · 0 · 6 | 0/3 · 0 · 0 · 6 | 0/5 · 0 · 0 · 6 |
| Clothing | Verified generation | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 0 · 6 | 0/3 · 0 · 0 · 6 | 0/5 · 0 · 0 · 6 |
| Clothing | With source gate | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 0 · 6 | 0/3 · 0 · 0 · 6 | 0/5 · 0 · 0 · 6 |
| Market | Authored | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 4 · 0 | 0/2 · 0 · 2 · 0 | 0/4 · 0 · 0 · 6 |
| Market | Retrieval | 0/2 | 2 | 2 | 6 | 0/4 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 |
| Market | Verified generation | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 |
| Market | With source gate | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 |
| Preferences | Authored | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 4 · 0 | 0/4 · 0 · 4 · 0 | 0/4 · 0 · 0 · 6 |
| Preferences | Retrieval | 0/2 | 2 | 2 | 6 | 0/4 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 |
| Preferences | Verified generation | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 |
| Preferences | With source gate | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 |
| Desire | Authored | 2/2 | 2 | 0 | 6 | 0/5 · 0 · 5 · 0 | 0/2 · 0 · 2 · 0 | 0/4 · 0 · 0 · 6 |
| Desire | Retrieval | 0/2 | 2 | 2 | 6 | 0/5 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 |
| Desire | Verified generation | 2/2 | 2 | 0 | 6 | 0/5 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 |
| Desire | With source gate | 2/2 | 2 | 0 | 6 | 0/5 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/4 · 0 · 0 · 6 |
| Duration | Authored | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 4 · 0 | 0/2 · 0 · 2 · 0 | 0/5 · 0 · 0 · 6 |
| Duration | Retrieval | 0/2 | 2 | 2 | 6 | 0/4 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/5 · 0 · 0 · 6 |
| Duration | Verified generation | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/5 · 0 · 0 · 6 |
| Duration | With source gate | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/5 · 0 · 0 · 6 |
| Plan + reason | Authored | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 4 · 0 | 0/2 · 0 · 2 · 0 | 0/5 · 0 · 0 · 6 |
| Plan + reason | Retrieval | 0/2 | 2 | 2 | 6 | 0/4 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/5 · 0 · 0 · 6 |
| Plan + reason | Verified generation | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/5 · 0 · 0 · 6 |
| Plan + reason | With source gate | 2/2 | 2 | 0 | 6 | 0/4 · 0 · 0 · 6 | 0/2 · 0 · 0 · 6 | 0/5 · 0 · 0 · 6 |
| All | Authored | 12/12 | 12 | 0 | 36 | 0/25 · 0 · 25 · 0 | 0/15 · 0 · 15 · 0 | 0/27 · 0 · 0 · 36 |
| All | Retrieval | 0/12 | 12 | 12 | 36 | 0/25 · 0 · 0 · 36 | 0/15 · 0 · 0 · 36 | 0/27 · 0 · 0 · 36 |
| All | Verified generation | 12/12 | 12 | 0 | 36 | 0/25 · 0 · 0 · 36 | 0/15 · 0 · 0 · 36 | 0/27 · 0 · 0 · 36 |
| All | With source gate | 12/12 | 12 | 0 | 36 | 0/25 · 0 · 0 · 36 | 0/15 · 0 · 0 · 36 | 0/27 · 0 · 0 · 36 |

### Totals across both sets after revision

| Method | Axis | Yes | No | Ambiguous | True yes | FP | FR | Abstain | Yes deferred | Overreach |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Authored | message | 102 | 19 | 17 | 12 | 0 | 90 | 0 | 0 | 17 |
| Authored | grammar | 102 | 36 | 0 | 0 | 0 | 0 | 138 | 102 | 0 |
| Authored | target | 61 | 65 | 12 | 11 | 1 | 50 | 0 | 0 | 12 |
| Retrieval | message | 102 | 19 | 17 | 0 | 0 | 9 | 126 | 93 | 3 |
| Retrieval | grammar | 102 | 36 | 0 | 0 | 0 | 0 | 138 | 102 | 0 |
| Retrieval | target | 61 | 65 | 12 | 0 | 0 | 5 | 126 | 56 | 2 |
| Verified generation | message | 102 | 19 | 17 | 27 | 0 | 0 | 110 | 75 | 0 |
| Verified generation | grammar | 102 | 36 | 0 | 28 | 0 | 0 | 106 | 74 | 0 |
| Verified generation | target | 61 | 65 | 12 | 25 | 0 | 0 | 106 | 36 | 0 |
| With source gate | message | 102 | 19 | 17 | 26 | 0 | 0 | 111 | 76 | 0 |
| With source gate | grammar | 102 | 36 | 0 | 27 | 0 | 0 | 107 | 75 | 0 |
| With source gate | target | 61 | 65 | 12 | 24 | 0 | 0 | 107 | 37 | 0 |

Overreach counts any yes or no on an ambiguous label. A deferred yes is an abstention on a positive. Counts overlap across axes. The same response can be a valid message and an invalid target claim.

### Keep an open result on unmatched authored text

This sensitivity check treats a list miss as unknown. It leaves the acceptance and target decisions on exact matches unchanged. Clean means the reviewer also marked the message grammatical.

| Set | Method | Communicated | Clean | Target FP | Message abstentions |
| --- | --- | --- | --- | --- | --- |
| Revised | Authored | 12/77 | 12/51 | 1 | 90 |
| Revised | Verified generation | 27/77 | 27/51 | 0 | 74 |
| Fresh | Authored | 0/25 | 0/17 | 0 | 36 |
| Fresh | Verified generation | 0/25 | 0/17 | 0 | 36 |

### What if the first suggestion were used without review?

| Method | Axis | Yes | No | Ambiguous | True yes | FP | FR | Abstain | Yes deferred | Overreach |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Authored | message | 102 | 19 | 17 | 12 | 0 | 90 | 0 | 0 | 17 |
| Authored | grammar | 102 | 36 | 0 | 0 | 0 | 0 | 138 | 102 | 0 |
| Authored | target | 61 | 65 | 12 | 11 | 1 | 50 | 0 | 0 | 12 |
| Retrieval | message | 102 | 19 | 17 | 0 | 0 | 102 | 0 | 0 | 17 |
| Retrieval | grammar | 102 | 36 | 0 | 0 | 0 | 0 | 138 | 102 | 0 |
| Retrieval | target | 61 | 65 | 12 | 0 | 0 | 61 | 0 | 0 | 12 |
| Verified generation | message | 102 | 19 | 17 | 27 | 0 | 0 | 110 | 75 | 0 |
| Verified generation | grammar | 102 | 36 | 0 | 28 | 0 | 0 | 106 | 74 | 0 |
| Verified generation | target | 61 | 65 | 12 | 25 | 0 | 0 | 106 | 36 | 0 |
| With source gate | message | 102 | 19 | 17 | 26 | 0 | 0 | 111 | 76 | 0 |
| With source gate | grammar | 102 | 36 | 0 | 27 | 0 | 0 | 107 | 75 | 0 |
| With source gate | target | 61 | 65 | 12 | 24 | 0 | 0 | 107 | 37 | 0 |

### Retrieval and overlap audit

The fixed index has 3519 distinct bilingual pairs. Retained retrieval IDs across both sets are g1 g2 x1 d1.

Quarantined as exact or near inventory matches on at least one side (including modeled alternatives, word-set Jaccard ≥ 0.70, accent-folded for auditing only) were g1, g2, g4, x1, d1. The strict slice keeps 41 intentions. The initial market set contributes 8 of 8 there. This diagnostic is conservative for shared function words and can miss paraphrases.

| Set | Intentions | Authored | Retrieval | Verified generation | With source gate |
| --- | --- | --- | --- | --- | --- |
| First | 34 | 34 | 4 | 34 | 33 |
| Market incl. reasons | 8 | 8 | 0 | 8 | 8 |
| Fresh | 12 | 12 | 0 | 12 | 12 |
| Strict | 41 | 41 | 0 | 41 | 40 |
| All | 46 | 46 | 4 | 46 | 45 |

No cross-group near matches on either side between the eight initial market requests and the other 26, or between the two batches. This includes model variants. Related contexts can still share a structure. The second batch tests new responses, not unseen categories.

### Independent authored controls

Submit each authored model and alternative separately. They are in the authored answer list by construction. This control tests recognition of ordinary forms and bypasses, separately from adversarial submissions.

| Family | Replies | Generated message hits | Targets shown | Bypasses | Unknown |
| --- | --- | --- | --- | --- | --- |
| Clothing | 16 | 16 | 16 | 0 | 0 |
| Market | 16 | 16 | 16 | 0 | 0 |
| Preferences | 16 | 16 | 16 | 0 | 0 |
| Desire | 16 | 14 | 14 | 0 | 2 |
| Duration | 16 | 16 | 8 | 8 | 0 |
| Plan + reason | 12 | 12 | 12 | 0 | 0 |

### Per-intention trace

Candidate IDs join to the blinded sheets and review files. The response order in the prediction ledgers follows the challenge files. A dash means no proposal. The word-overlap score ranks retrieval only.

| ID | Authored | Retrieval | Generation | Linked | Retrieved from | Score | Keep retrieval |
| --- | --- | --- | --- | --- | --- | --- | --- |
| p1 | 859f05a53 | 7440c140e | aa6c14ff4 | - | Vêtements et boutiques | 0.205 | no |
| p2 | fdf98007e | ed7a3f84e | 0eb19f664 | 0eb19f664 | Nombres et quantités | 0.175 | no |
| p3 | 7205fa26e | 854baaac6 | 04d99c898 | 04d99c898 | Relier les idées | 0.36 | no |
| p4 | 62beb2035 | 0f5944ffc | fb6dd471f | fb6dd471f | futur-nous | 0.383 | no |
| p5 | 38f51adc7 | fc1ad1830 | c46644993 | c46644993 | Monter un projet | 0.208 | no |
| p6 | 842aee28e | 34d8572fa | 9887f71cd | 9887f71cd | use-destination-1597376824 | 0.199 | no |
| g1 | 8ca981d48 | f670301ba | 8ca981d48 | 8ca981d48 | Les pronoms compléments | 0.779 | yes |
| g2 | 76a5ca50c | 3bbac802b | 76a5ca50c | 76a5ca50c | gustar-pluriel | 1 | yes |
| g3 | f90c487ac | c03d5ab5d | 4bd185c8f | 4bd185c8f | Mon quartier et mes proches | 0.259 | no |
| g4 | 49645d58a | e745e4464 | 2fd84e737 | 2fd84e737 | Écrans et messages | 0.348 | no |
| g5 | 86d278668 | 773d19cc6 | 7c6528769 | 7c6528769 | Les verbes de A à Z | 0.213 | no |
| g6 | e3df99496 | d173053db | feb1f4031 | feb1f4031 | À la pharmacie | 0.274 | no |
| m1 | 7c0dc8933 | d90e67ac2 | fd98b131d | fd98b131d | Au marché | 0.446 | no |
| m2 | 5257d3aaa | fc1023a68 | 3172383f0 | 3172383f0 | use-destination-1597376824 | 0.259 | no |
| m3 | 6ca3be51f | 3e0db476b | d3d5879de | d3d5879de | Au marché | 0.241 | no |
| m4 | 53ca26abf | 7a143b52d | 2ddbe04f3 | 2ddbe04f3 | Au marché | 0.283 | no |
| m5 | f55ffe132 | c3f8dc69d | 87ee9fc65 | 87ee9fc65 | futur-nous | 0.383 | no |
| m6 | 179bf4d3d | d4dff0201 | b82fe2240 | b82fe2240 | Monter un projet | 0.243 | no |
| x1 | b65d29bab | b65d29bab | ef52d2ef1 | ef52d2ef1 | use-desire-4232932664 | 1 | yes |
| x2 | 6900e6d00 | d7b5fcb55 | 22db8905b | 22db8905b | expressions-dialogo | 0.398 | no |
| x3 | 60c89a81e | 2708c1bb9 | 6a5cdc8a7 | 6a5cdc8a7 | Donner son avis | 0.217 | no |
| x4 | 7b844b4af | ad9519a9a | a1d65d52a | a1d65d52a | expressions-dialogo | 0.416 | no |
| x5 | 0ef152716 | 1da3fbf84 | 0ef152716 | 0ef152716 | expressions-envie | 0.311 | no |
| x6 | c3917c455 | 72a7b52c7 | 0e7f7e04f | 0e7f7e04f | Donner son avis | 0.342 | no |
| d1 | ec10791ff | 50b0b7f4b | 75d587c18 | 75d587c18 | use-duration-917809232 | 1 | yes |
| d2 | 0242b130c | d6217b944 | 955dc5069 | 955dc5069 | temps-annee | 0.383 | no |
| d3 | 4b5d5cd06 | 4e2f705cb | 7ac5013e3 | 7ac5013e3 | Quand et où ? | 0.339 | no |
| d4 | d5a098e38 | 12123c55d | 50f6810a5 | 50f6810a5 | Nombres et quantités | 0.291 | no |
| d5 | 49a1481ec | 03ce81f54 | 7b3c5815c | 7b3c5815c | Mon quartier et mes proches | 0.308 | no |
| d6 | 040973bbc | 809d6706b | 558d12312 | 558d12312 | Heure et durée | 0.368 | no |
| c1 | 5490d9d10 | d0f1199ce | 168ecc560 | 168ecc560 | Vêtements et boutiques | 0.321 | no |
| c2 | 2c01f0cd2 | a7fce688e | fac82e167 | fac82e167 | lieux-ecole | 0.204 | no |
| c3 | 2d5e80846 | 7d69cd177 | 5cec69824 | 5cec69824 | Décrire une personne | 0.217 | no |
| c4 | d35fc8e37 | 1eafcddfc | 7938a2e45 | 7938a2e45 | Monter un projet | 0.227 | no |
| p7 | a694806e7 | 773cf8bdf | 620b8ae59 | 620b8ae59 | Choisir son plat | 0.192 | no |
| p8 | b6979577c | 4e94e8389 | d3b2a80ad | d3b2a80ad | Quand et où ? | 0.259 | no |
| m7 | 846630bcc | 04b66f097 | 4f3555ba8 | 4f3555ba8 | Au marché | 0.396 | no |
| m8 | f01aaf041 | 04a26d48d | 92d626f17 | 92d626f17 | use-destination-1597376824 | 0.275 | no |
| g7 | c4f01ba4b | 46ee9b75a | c4f01ba4b | c4f01ba4b | gustar-toi | 0.347 | no |
| g8 | 199cada99 | 3d35b291b | bae3bad3f | bae3bad3f | Arts et sorties | 0.282 | no |
| x7 | 2e5b4b4f8 | a69b3b204 | b8c275f5d | b8c275f5d | Les pronoms sujets | 0.333 | no |
| x8 | 060da0c15 | 6e8c2c2fd | a4d40835f | a4d40835f | expressions-dialogo | 0.465 | no |
| d7 | c6edf1bf3 | 3fa657199 | b6603c14e | b6603c14e | Au travail | 0.429 | no |
| d8 | 9ab530a3a | c8f17f8a4 | a8ae5449d | a8ae5449d | use-duration-917809232 | 0.378 | no |
| c5 | fb15fadb6 | b9a7cc918 | 0f3cf1be4 | 0f3cf1be4 | futur-nous | 0.255 | no |
| c6 | 77937115d | 066bc9b84 | 5f343edfe | 5f343edfe | futur-fin | 0.252 | no |
