// Hand-written pilot content. Two scenes, five skills, one new expression each.
import { piece } from './reader.js';
const { PUT, putOK, putOther, LIKE, FIT, WELL, BUY, art, color } = piece;

export const skills = {
  gustar: { name: 'gusta ou gustan', rule: 'Ce qui plaît commande le verbe. Une chose : gusta. Plusieurs : gustan.' },
  ponerse: { name: 'me voy a poner', rule: 'Mettre un vêtement sur soi demande me : me voy a poner, ou voy a ponerme.' },
  quedar: { name: 'me queda bien', rule: 'Comme gustar. Un vêtement : me queda. Plusieurs : me quedan.' },
  color: { name: 'la couleur s’accorde', rule: 'La couleur suit le nom : las botas rojas, los guantes negros.' },
  pasado: { name: 'compré, hablé', rule: 'Hier, pour moi, un verbe en -ar finit par -é : compré, hablé.' },
  provocar: { name: 'me provoca', rule: 'Comme gustar. Une envie : me provoca. Plusieurs : me provocan.' },
};

const RAIN = '(?<cond>(?:si|cuando) (?:manana )?(?:llueve|llueva|lloviera|llovera|va a llover|hay lluvia)(?: manana)?|manana si llueve)';
const COLD = '(?<cond>(?:si|cuando) (?:manana )?(?:hace|hay|haga|hara|hiciera) (?:mucho )?frio(?: manana)?|manana si hace frio)';
const boots = n => `(?:${art} )?(?:botas )?${color(n, 'roj')}`;
const plural = ['gustar', 'like', /^me (gustan|encantan)$/, 'me gustan'];
const single = ['gustar', 'like', /^me (gusta|encanta)$/, 'me gusta'];
const put = ['ponerse', 'put', putOK, 'me voy a poner', putOther];
const buy = ['pasado', 'buy', /^compre$/, 'compré'];
const las = ['art', /^(las|mis|unas)$/, 'On dit las botas.'];

export const store = {
  day: 1, who: 'Camila', place: 'Medellín', art: 'medellin', title: 'Des bottes pour la pluie',
  intro: 'Camila t’accompagne en ville. Demain, il va pleuvoir.',
  teach: {
    skill: 'quedar', title: 'Nouveau : ça me va bien',
    lines: [['Esta camisa me queda bien.', 'Cette chemise me va bien.'], ['Estos zapatos me quedan bien.', 'Ces chaussures me vont bien.']],
    rule: 'Même logique que me gusta, me gustan : c’est le vêtement qui commande.',
  },
  turns: [
    { id: 'plan', ask: 'Mañana va a llover. ¿Ya sabes qué ropa vas a llevar?', askFr: 'Demain il va pleuvoir. Tu sais déjà comment tu vas t’habiller ?',
      cue: 'Tu vas mettre les bottes rouges.', model: 'Me voy a poner las botas rojas.', tests: ['ponerse', 'color'],
      forms: [`(?:manana )?(?:${RAIN} )?${PUT} (?:${art} )?botas ${color(1, 'roj')}(?: manana)?(?: si llueve| (?:para|por) la lluvia)?`],
      rules: [put, ['color', 'col', /^rojas$/, 'rojas']], notes: [las],
      other: [[`(?:las )?botas rojas|(?:manana )?(?:con )?(?:las |mis )?botas rojas`, ['ponerse']]] },
    { id: 'why', ask: '¿Las rojas? ¿Y por qué no las negras?', askFr: 'Les rouges ? Et pourquoi pas les noires ?',
      cue: 'Les rouges te plaisent plus.', model: 'Me gustan más las rojas.', tests: ['gustar'],
      forms: [
        `${LIKE(1)}(?: mucho)?(?: mas)?(?: ${boots(1)})?(?: mas)?(?: que ${art.replace('art', 'art2')} negr(?:as|os|a|o))?`,
        `${boots(1)} ${LIKE(1)}(?: mucho)?(?: mas)?(?: que las negras)?`, `mas ${LIKE(1)} las rojas`],
      rules: [plural, ['color', 'col', /^rojas$/, 'rojas']], notes: [['art', /^(las|mis)$/, 'Pour les bottes : las rojas.']],
      other: [['(?:yo )?prefiero (?:las )?(?:botas )?rojas(?: (?:a|que) las negras)?|las prefiero(?: rojas)?|(?:las rojas )?(?:son|me parecen) (?:mas |muy )?(?:lindas|bonitas|chevres|chéveres|cheveres|comodas)(?: que las negras)?', ['gustar']]] },
    { id: 'fit', ask: 'Pues sí, son lindas. ¿Ya te las probaste?', askFr: 'C’est vrai, elles sont jolies. Tu les as déjà essayées ?',
      cue: 'Oui, et elles te vont très bien.', model: 'Sí, y me quedan muy bien.', tests: ['quedar'], taught: ['quedar'],
      forms: [`(?:y )?(?:las botas |las rojas |ellas )?${FIT}${WELL}`],
      rules: [['quedar', 'fit', /^me quedan$/, 'me quedan']],
      other: [['(?:y )?(?:me van|me sientan)(?: muy| super)? bien|(?:y )?son perfectas(?: para mi)?|(?:y )?son de mi talla|(?:y )?me veo (?:muy )?bien', ['quedar']]] },
    { id: 'when', ask: '¡Qué bien! ¿Y cuándo las compraste?', askFr: 'Super ! Et tu les as achetées quand ?',
      cue: 'Tu les as achetées hier.', model: 'Las compré ayer.', tests: ['pasado'],
      forms: [`(?:ayer )?(?:me )?(?:(?<obj>las|los|la|lo|les) )?${BUY(1)}(?: (?<obj2>las) botas(?: rojas)?)?(?: ayer)?(?: por la (?:tarde|manana|noche))?(?: en (?:el centro|el centro comercial|el mercado|la tienda|una tienda|medellin))?`],
      rules: [buy], notes: [['obj', /^las$/, 'Pour les bottes : las compré.']], parts: [['obj', 'les → las']],
      other: [['ayer|fue ayer|apenas ayer', ['pasado']]] },
    { id: 'whole', ask: 'Mi mamá quiere saber qué ropa vas a llevar mañana, y por qué. ¡Cuéntale todo!', askFr: 'Ma mère veut savoir comment tu t’habilles demain, et pourquoi. Raconte-lui tout !',
      cue: 'S’il pleut demain, tu vas mettre les bottes rouges que tu as achetées hier, parce qu’elles te plaisent plus que les noires.',
      model: 'Si mañana llueve, me voy a poner las botas rojas que compré ayer porque me gustan más que las negras.',
      whole: true, tests: ['ponerse', 'color', 'pasado', 'gustar'],
      forms: [`(?:${RAIN} )?(?:manana )?(?:yo )?${PUT} (?:${art} )?botas ${color(1, 'roj')}(?<rel> que (?:yo )?(?:ayer )?(?:me )?(?:las )?${BUY(1)}(?: ayer)?)?(?: manana)?(?: ${RAIN.replace('cond', 'cond2')})?(?<why> (?:porque|ya que|pues|es que|por que) (?:(?:yo |a mi |ellas )?${LIKE(1)}(?: mucho)?(?: mas)?(?: (?:las rojas )?(?:que|de) (?:las )?(?:botas )?(?<col2>negr(?:as|os|a|o)))?|(?:las )?prefiero(?: las rojas)?(?: (?:a|que) las negras)?|son mas (?:lindas|bonitas|comodas)(?: que las negras)?))?(?: ${RAIN.replace('cond', 'cond3')})?`],
      rules: [put, ['color', 'col', /^(rojas|negras)$/, 'rojas'], buy, plural], notes: [las, ['cond', /(llueve|va a llover|hay lluvia)|^cuando .*llueva/, 'Après si : si llueve.']],
      parts: [['cond', 's’il pleut'], ['rel', 'achetées hier'], ['why', 'la raison']] },
  ],
};

const jugos = '(?:(?<art>los|las|el|la) )?(?:jugos|zumos)(?: de mango)?(?: de aqui)?';
export const cafe = {
  day: 8, who: 'Andrés', place: 'Un café à Salento', art: 'cafe', title: 'Une semaine plus tard',
  intro: 'Andrés t’attend au café. Il ne sait rien de tes bottes. Aucun rappel cette fois.',
  turns: [
    { id: 'juice', ask: '¡Hola! Tú vienes mucho a este café, ¿no? ¿Por qué?', askFr: 'Salut ! Tu viens souvent dans ce café, non ? Pourquoi ?',
      cue: 'Les jus de mangue te plaisent beaucoup.', model: 'Me gustan mucho los jugos de mango.', tests: ['gustar'],
      forms: [`${LIKE(1)}(?: muchos?| muchisimo| bastante)?(?: mas)? ${jugos}(?: mucho)?`, `${jugos} ${LIKE(1)}(?: mucho| muchisimo)?`],
      rules: [plural], notes: [['art', /^los$/, 'On dit los jugos.']],
      other: [['me (?:gusta|encanta)(?: mucho)? (?:el|su) (?:jugo|zumo) de mango|(?:amo|adoro) los jugos de mango|(?:por )?los jugos de mango|(?:(?:los|sus) jugos de mango )?son (?:muy )?(?:buenos|ricos|deliciosos)', ['gustar']]] },
    { id: 'jacket', ask: 'Tienes razón. Oye, qué bonita esa chaqueta. ¿Es nueva?', askFr: 'Tu as raison. Dis, jolie, cette veste. Elle est neuve ?',
      cue: 'Oui, tu l’as achetée hier. Et elle te va très bien.', model: 'Sí, la compré ayer y me queda muy bien.', tests: ['pasado', 'quedar'],
      forms: [`(?:es nueva )?(?:ayer )?(?:me )?(?:(?<obj>las|los|la|lo|le) )?${BUY(1)}(?: la chaqueta)?(?: ayer)?(?<and> (?:y )?(?:la chaqueta |ella )?(?:${FIT}${WELL}|me (?:va|sienta)(?: muy)? bien|es perfecta))?`],
      rules: [buy, ['quedar', 'fit', /^me queda$/, 'me queda']], notes: [['obj', /^la$/, 'Pour la veste : la compré.']], parts: [['obj', 'l’ → la'], ['and', 'elle te va bien']] },
    { id: 'gloves', ask: 'Pues sí. Uy, afuera está haciendo mucho frío. ¿Qué vas a hacer?', askFr: 'C’est vrai. Oh, il fait très froid dehors. Tu vas faire quoi ?',
      cue: 'Tu vas mettre les gants noirs.', model: 'Me voy a poner los guantes negros.', tests: ['ponerse', 'color'],
      forms: [`${PUT} (?:${art} )?guantes ${color(1, 'negr')}`],
      rules: [put, ['color', 'col', /^negros$/, 'negros']], notes: [['art', /^(los|mis|unos)$/, 'On dit los guantes.']] },
  ],
  // One of these comes back only if the shop left that skill unproven.
  extra: {
    gustar: { id: 'x-gustar', ask: '¿Y te gusta la música de aquí?', askFr: 'Et la musique d’ici, elle te plaît ?', cue: 'Oui, ces chansons te plaisent beaucoup.', model: 'Sí, me gustan mucho estas canciones.', tests: ['gustar'],
      forms: [`${LIKE(1)}(?: mucho| muchisimo)? (?:estas|esas|las) canciones(?: mucho)?`, `(?:estas|esas|las) canciones ${LIKE(1)}(?: mucho)?`], rules: [plural],
      other: [['me (?:gusta|encanta)(?: mucho)?(?: la musica| esta musica)?', ['gustar']]] },
    ponerse: { id: 'x-ponerse', ask: 'Mira, ahora está saliendo el sol.', askFr: 'Regarde, le soleil sort maintenant.', cue: 'Alors tu vas mettre tes lunettes.', model: 'Entonces me voy a poner las gafas.', tests: ['ponerse'],
      forms: [`${PUT} (?:(?:las|mis|los|unas) )?(?:gafas|lentes|anteojos)(?: de sol)?`], rules: [put] },
    quedar: { id: 'x-quedar', ask: '¿Y esos guantes también son nuevos?', askFr: 'Et ces gants, ils sont neufs aussi ?', cue: 'Oui. Eux aussi te vont bien.', model: 'Sí, y también me quedan bien.', tests: ['quedar'],
      forms: [`(?:y )?(?:(?:ellos )?tambien )?${FIT}(?: tambien)?${WELL}(?: tambien)?`], rules: [['quedar', 'fit', /^me quedan$/, 'me quedan']] },
    color: { id: 'x-color', ask: 'Mañana es el cumpleaños de Camila. ¿Qué flores le compramos?', askFr: 'Demain, c’est l’anniversaire de Camila. On lui achète quelles fleurs ?', cue: 'Des fleurs blanches.', model: 'Unas flores blancas.', tests: ['color'],
      forms: [`(?:(?:podemos comprar|compremos|le compramos|quiero) )?(?:(?:unas|las|unos) )?flores ${color(1, 'blanc')}`], rules: [['color', 'col', /^blancas$/, 'blancas']] },
    pasado: { id: 'x-pasado', ask: '¿Y Camila? ¿Cómo está?', askFr: 'Et Camila ? Elle va comment ?', cue: 'Bien. Tu as parlé avec elle hier.', model: 'Bien. Hablé con ella ayer.', tests: ['pasado'],
      forms: ['(?:esta )?(?:muy )?(?:bien )?(?:ayer )?(?:yo )?(?<talk>hable|hablo|hablaba|hablaste|he hablado|hablar)(?: ayer)? con (?:ella|camila)(?: ayer)?'], rules: [['pasado', 'talk', /^hable$/, 'hablé']] },
  },
  // Offered when the shop went well: everything at once, with one garment.
  whole: { id: 'x-whole', ask: 'Mañana voy a la montaña. ¿Vienes conmigo? ¿Tienes ropa para el frío?', askFr: 'Demain je vais à la montagne. Tu viens ? Tu as de quoi t’habiller s’il fait froid ?',
    cue: 'Oui. S’il fait froid, tu vas mettre la veste noire que tu as achetée hier, parce qu’elle te plaît plus que la bleue.',
    model: 'Sí. Si hace frío, me voy a poner la chaqueta negra que compré ayer porque me gusta más que la azul.', whole: true, tests: ['ponerse', 'color', 'pasado', 'gustar'],
    forms: [`(?:${COLD} )?(?:manana )?(?:yo )?${PUT} (?:${art} )?chaqueta ${color(1, 'negr')}(?<rel> que (?:yo )?(?:ayer )?(?:me )?(?:la )?${BUY(1)}(?: ayer)?)?(?: ${COLD.replace('cond', 'cond2')})?(?<why> (?:porque|ya que|pues|es que|por que) (?:(?:yo |a mi |ella )?${LIKE(1)}(?: mucho)?(?: mas)?(?: que (?:la )?(?:chaqueta )?azul)?|(?:la )?prefiero(?: a la azul)?|es mas (?:linda|bonita|calida)(?: que la azul)?))?`],
    rules: [put, ['color', 'col', /^negra$/, 'negra'], buy, single], notes: [['art', /^(la|mi|una)$/, 'On dit la chaqueta.'], ['cond', /(hace|hay)|^cuando .*haga/, 'Après si : si hace frío.']],
    parts: [['cond', 's’il fait froid'], ['rel', 'achetée hier'], ['why', 'la raison']] },
  teach: {
    skill: 'provocar', title: 'Nouveau : j’ai envie de…',
    lines: [['Me provoca un tinto.', 'J’ai envie d’un café noir.'], ['Me provocan unas frutas.', 'J’ai envie de fruits.']],
    rule: 'Très colombien, et tu connais déjà la logique : c’est comme me gusta, me gustan.',
  },
  last: { id: 'crave', ask: 'Bueno, yo invito. ¿Qué te provoca?', askFr: 'Allez, c’est moi qui offre. Tu as envie de quoi ?', cue: 'Tu as envie de deux empanadas.', model: 'Me provocan dos empanadas.', tests: ['provocar'], taught: ['provocar'],
    forms: ['(?<crave>(?:me |yo )?provoc(?:an|a|o)) (?:comer )?(?:dos|unas|las) empanadas(?: por favor)?'], rules: [['provocar', 'crave', /^me provocan$/, 'me provocan']],
    other: [['(?:yo )?(?:quiero|quisiera|me gustaria|tengo ganas de)(?: comer)? (?:dos|unas) empanadas(?: por favor)?|se me antojan dos empanadas|dos empanadas(?: por favor)?|me provoca comer (?:dos|unas) empanadas', ['provocar']]] },
};

// One short detour per missed skill, on another subject. [shop, café]
export const drills = {
  gustar: [{ fr: 'Ces livres me plaisent.', es: 'Me ___ estos libros.', answer: 'gustan' }, { fr: 'Ces photos me plaisent.', es: 'Me ___ estas fotos.', answer: 'gustan' }],
  ponerse: [{ fr: 'Je vais mettre un chapeau.', es: '___ voy a poner un sombrero.', answer: 'me' }, { fr: 'Je vais mettre une cravate.', es: 'Voy a ___ una corbata.', answer: 'ponerme' }],
  quedar: [{ fr: 'Ces pantalons me vont bien.', es: 'Estos pantalones me ___ bien.', answer: 'quedan' }, { fr: 'Ce chapeau me va bien.', es: 'Este sombrero me ___ bien.', answer: 'queda' }],
  color: [{ fr: 'les maisons blanches', es: 'las casas ___', answer: 'blancas' }, { fr: 'les chemises jaunes', es: 'las camisas ___', answer: 'amarillas' }],
  pasado: [{ fr: 'Hier, j’ai parlé avec Ana.', es: 'Ayer ___ con Ana.', answer: 'hablé' }, { fr: 'Hier, j’ai beaucoup marché.', es: 'Ayer ___ mucho.', answer: 'caminé' }],
  provocar: [null, { fr: 'J’ai envie de fraises.', es: 'Me ___ unas fresas.', answer: 'provocan' }],
};
