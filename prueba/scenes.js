// Hand-written pilot content. Two scenes, five skills, one new expression each.

export const skills = {
  gustar: { name: 'me gusta(n)', rule: 'Une chose : gusta. Plusieurs : gustan.' },
  ponerse: { name: 'me voy a poner', rule: 'Mettre sur soi : me voy a poner.' },
  quedar: { name: 'me queda(n)', rule: 'Un vêtement : queda. Plusieurs : quedan.' },
  color: { name: 'rojos, rojas', rule: 'La couleur suit le nom : botas rojas.' },
  pasado: { name: 'compré', rule: 'Moi, hier : compré, hablé.' },
  provocar: { name: 'me provoca(n)', rule: 'Une chose : provoca. Plusieurs : provocan.' } };

export const store = {
  day: 1, who: 'Camila', place: 'Medellín', art: 'medellin', title: 'Des bottes pour la pluie',
  intro: 'Camila te parle. Réponds en espagnol.',
  teach: {
    skill: 'quedar', title: 'Nouveau : ça me va bien',
    lines: [['Esta camisa me queda bien.', 'Cette chemise me va bien.'], ['Estos zapatos me quedan bien.', 'Ces chaussures me vont bien.']],
    rule: 'Comme me gusta, me gustan.' },
  turns: [
    { id: 'plan', article: 'las', ask: 'Mañana va a llover. ¿Ya sabes qué ropa vas a llevar?', askFr: 'Demain il va pleuvoir. Tu sais déjà comment tu vas t’habiller ?',
      cue: 'Tu vas mettre les bottes rouges.', model: 'Me voy a poner las botas rojas.', boxes: '{ponerse:Me voy a poner|je vais mettre} las botas {color:rojas|rouges}.', tests: ['ponerse', 'color'],
      other: [[`(?:las )?botas rojas|(?:manana )?(?:con )?(?:las |mis )?botas rojas`, ['ponerse']]] },
    { id: 'why', ask: '¿Las rojas? ¿Y por qué no las negras?', askFr: 'Les rouges ? Et pourquoi pas les noires ?',
      cue: 'Les rouges te plaisent plus.', model: 'Me gustan más las rojas.', boxes: '{gustar:Me gustan|me plaisent} más {:las|les} {color:rojas|rouges}.', tests: ['gustar'],
      other: [['(?:yo )?prefiero (?:las )?(?:botas )?rojas(?: (?:a|que) las negras)?|las prefiero(?: rojas)?|(?:las rojas )?(?:son|me parecen) (?:mas |muy )?(?:lindas|bonitas|chevres|chéveres|cheveres|comodas)(?: que las negras)?', ['gustar']]] },
    { id: 'fit', ask: 'Pues sí, son lindas. ¿Ya te las probaste?', askFr: 'C’est vrai, elles sont jolies. Tu les as déjà essayées ?',
      cue: 'Oui, et elles te vont très bien.', model: 'Sí, y me quedan muy bien.', boxes: 'Sí, y {quedar:me quedan|elles me vont} muy bien.', tests: ['quedar'], taught: ['quedar'],
      other: [['(?:y )?(?:me van|me sientan)(?: muy| super)? bien|(?:y )?son perfectas(?: para mi)?|(?:y )?son de mi talla|(?:y )?me veo (?:muy )?bien', ['quedar']]] },
    { id: 'when', ask: '¡Qué bien! ¿Y cuándo las compraste?', askFr: 'Super ! Et tu les as achetées quand ?',
      cue: 'Tu les as achetées hier.', model: 'Las compré ayer.', boxes: '{:Las|les} {pasado:compré|j’ai achetées} ayer.', tests: ['pasado'], 
      other: [['ayer|fue ayer|apenas ayer', ['pasado']]] },
    { id: 'whole', article: 'las', ask: 'Mi mamá quiere saber qué ropa vas a llevar mañana, y por qué. ¡Cuéntale todo!', askFr: 'Ma mère veut savoir comment tu t’habilles demain, et pourquoi. Raconte-lui tout !',
      cue: 'S’il pleut demain, tu vas mettre les bottes rouges que tu as achetées hier, parce qu’elles te plaisent plus que les noires.',
      model: 'Si mañana llueve, me voy a poner las botas rojas que compré ayer porque me gustan más que las negras.', boxes: 'Si mañana {:llueve|il pleut}, {ponerse:me voy a poner|je vais mettre} las botas {color:rojas|rouges} que {pasado:compré|j’ai achetées} ayer porque {gustar:me gustan|elles me plaisent} más que las {:negras|noires}.',
      whole: true, tests: ['ponerse', 'color', 'pasado', 'gustar'],
      parts: [['cond', 'si mañana llueve', 's’il pleut demain'], ['rel', 'que compré ayer', 'achetées hier'], ['why', 'porque me gustan más', 'la raison']] },
  ] };

export const cafe = {
  day: 8, who: 'Andrés', place: 'Un café à Salento', art: 'cafe', title: 'Une semaine plus tard',
  intro: 'Andrés te parle. Réponds en espagnol.',
  turns: [
    { id: 'juice', ask: '¡Hola! Tú vienes mucho a este café, ¿no? ¿Por qué?', askFr: 'Salut ! Tu viens souvent dans ce café, non ? Pourquoi ?',
      cue: 'Les jus de mangue te plaisent beaucoup.', model: 'Me gustan mucho los jugos de mango.', boxes: '{gustar:Me gustan|me plaisent} mucho {:los|les} jugos de mango.', tests: ['gustar'],
      other: [['me (?:gusta|encanta)(?: mucho)? (?:el|su) (?:jugo|zumo) de mango|(?:amo|adoro) los jugos de mango|(?:por )?los jugos de mango|(?:(?:los|sus) jugos de mango )?son (?:muy )?(?:buenos|ricos|deliciosos)', ['gustar']]] },
    { id: 'jacket', ask: 'Tienes razón. Oye, qué bonita esa chaqueta. ¿Es nueva?', askFr: 'Tu as raison. Dis, jolie, cette veste. Elle est neuve ?',
      cue: 'Oui, tu l’as achetée hier. Et elle te va très bien.', model: 'Sí, la compré ayer y me queda muy bien.', boxes: 'Sí, {:la|l’} {pasado:compré|j’ai achetée} ayer y {quedar:me queda|elle me va} muy bien.', tests: ['pasado', 'quedar'], parts: [['and', 'y me queda muy bien', 'elle te va bien']] },
    { id: 'gloves', article: 'los', ask: 'Pues sí. Uy, afuera está haciendo mucho frío. ¿Qué vas a hacer?', askFr: 'C’est vrai. Oh, il fait très froid dehors. Tu vas faire quoi ?',
      cue: 'Tu vas mettre les gants noirs.', model: 'Me voy a poner los guantes negros.', boxes: '{ponerse:Me voy a poner|je vais mettre} los guantes {color:negros|noirs}.', tests: ['ponerse', 'color'] },
  ],
  // One of these comes back only if the shop left that skill unproven.
  extra: {
    gustar: { id: 'x-gustar', ask: '¿Y te gusta la música de aquí?', askFr: 'Et la musique d’ici, elle te plaît ?', cue: 'Oui, ces chansons te plaisent beaucoup.', model: 'Sí, me gustan mucho estas canciones.', boxes: 'Sí, {gustar:me gustan|me plaisent} mucho {:estas|ces} canciones.', tests: ['gustar'],
      other: [['me (?:gusta|encanta)(?: mucho)?(?: la musica| esta musica)?', ['gustar']]] },
    ponerse: { id: 'x-ponerse', ask: 'Mira, ahora está saliendo el sol.', askFr: 'Regarde, le soleil sort maintenant.', cue: 'Alors tu vas mettre tes lunettes.', model: 'Entonces me voy a poner las gafas.', boxes: 'Entonces {ponerse:me voy a poner|je vais mettre} las gafas.', tests: ['ponerse'] },
    quedar: { id: 'x-quedar', ask: '¿Y esos guantes también son nuevos?', askFr: 'Et ces gants, ils sont neufs aussi ?', cue: 'Oui. Eux aussi te vont bien.', model: 'Sí, y también me quedan bien.', boxes: 'Sí, y también {quedar:me quedan|ils me vont} bien.', tests: ['quedar'] },
    color: { id: 'x-color', ask: 'Mañana es el cumpleaños de Camila. ¿Qué flores le compramos?', askFr: 'Demain, c’est l’anniversaire de Camila. On lui achète quelles fleurs ?', cue: 'Des fleurs blanches.', model: 'Unas flores blancas.', boxes: 'Unas flores {color:blancas|blanches}.', tests: ['color'] },
    pasado: { id: 'x-pasado', ask: '¿Y Camila? ¿Cómo está?', askFr: 'Et Camila ? Elle va comment ?', cue: 'Bien. Tu as parlé avec elle hier.', model: 'Bien. Hablé con ella ayer.', boxes: 'Bien. {pasado:Hablé|j’ai parlé} con ella ayer.', tests: ['pasado'] } },
  // Offered when the shop went well: everything at once, with one garment.
  whole: { id: 'x-whole', article: 'la', ask: 'Mañana voy a la montaña. ¿Vienes conmigo? ¿Tienes ropa para el frío?', askFr: 'Demain je vais à la montagne. Tu viens ? Tu as de quoi t’habiller s’il fait froid ?',
    cue: 'Oui. S’il fait froid, tu vas mettre la veste noire que tu as achetée hier, parce qu’elle te plaît plus que la bleue.',
    model: 'Sí. Si hace frío, me voy a poner la chaqueta negra que compré ayer porque me gusta más que la azul.', boxes: 'Sí. Si {:hace|il fait} frío, {ponerse:me voy a poner|je vais mettre} la chaqueta {color:negra|noire} que {pasado:compré|j’ai achetée} ayer porque {gustar:me gusta|elle me plaît} más que {:la|la} azul.', whole: true, tests: ['ponerse', 'color', 'pasado', 'gustar'],
    parts: [['cond', 'si hace frío', 's’il fait froid'], ['rel', 'que compré ayer', 'achetée hier'], ['why', 'porque me gusta más', 'la raison']] },
  teach: {
    skill: 'provocar', title: 'Nouveau : j’ai envie de…',
    lines: [['Me provoca un tinto.', 'J’ai envie d’un café noir.'], ['Me provocan unas frutas.', 'J’ai envie de fruits.']],
    rule: 'Comme me gusta, me gustan.' },
  last: { id: 'crave', ask: 'Bueno, yo invito. ¿Qué te provoca?', askFr: 'Allez, c’est moi qui offre. Tu as envie de quoi ?', cue: 'Tu as envie de deux empanadas.', model: 'Me provocan dos empanadas.', boxes: '{provocar:Me provocan|j’ai envie de} dos empanadas.', tests: ['provocar'], taught: ['provocar'],
    other: [['(?:yo )?(?:quiero|quisiera|me gustaria|tengo ganas de)(?: comer)? (?:dos|unas) empanadas(?: por favor)?|se me antojan dos empanadas|dos empanadas(?: por favor)?|me provoca comer (?:dos|unas) empanadas', ['provocar']]] } };

// One short detour per missed skill, on another subject. [shop, café]
export const drills = {
  gustar: [{ fr: 'Ces livres me plaisent.', es: 'Me ___ estos libros.', answer: 'gustan' }, { fr: 'Ces photos me plaisent.', es: 'Me ___ estas fotos.', answer: 'gustan' }],
  ponerse: [{ fr: 'Je vais mettre un chapeau.', es: '___ voy a poner un sombrero.', answer: 'me' }, { fr: 'Je vais mettre une cravate.', es: 'Voy a ___ una corbata.', answer: 'ponerme' }],
  quedar: [{ fr: 'Ces pantalons me vont bien.', es: 'Estos pantalones me ___ bien.', answer: 'quedan' }, { fr: 'Ce chapeau me va bien.', es: 'Este sombrero me ___ bien.', answer: 'queda' }],
  color: [{ fr: 'les maisons blanches', es: 'las casas ___', answer: 'blancas' }, { fr: 'les chemises jaunes', es: 'las camisas ___', answer: 'amarillas' }],
  pasado: [{ fr: 'Hier, j’ai parlé avec Ana.', es: 'Ayer ___ con Ana.', answer: 'hablé' }, { fr: 'Hier, j’ai beaucoup marché.', es: 'Ayer ___ mucho.', answer: 'caminé' }],
  provocar: [null, { fr: 'J’ai envie de fraises.', es: 'Me ___ unas fresas.', answer: 'provocan' }] };
