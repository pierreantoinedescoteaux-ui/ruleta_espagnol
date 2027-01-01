// What a typed word can be. The data is the app's: its verb list, conjugator,
// dictionary and catalog. Only everyday words missing from them are added here.
// Built once, on first use.
import { VERBS } from '../js/verbs.js';
import { conjugate, regular } from '../js/conjugate.js';
import { extraVerb } from '../js/extra-verbs.js';
import { verbBatches } from '../js/extra-verb-data.js';
import { entries } from '../js/dictionary-data.js';
import { genders } from '../js/dictionary-gender.js';
import { uniqueCards } from '../js/catalog.js';

export const fold = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const own = new Map([...VERBS, { inf: 'llover', sc: 'ue' }, { inf: 'nevar', sc: 'ie' }, { inf: 'acostar', sc: 'ue', fr: 'coucher' }, { inf: 'coger', fr: 'prendre', yo: 'cojo' }, { inf: 'recoger', fr: 'ramasser', yo: 'recojo' }, { inf: 'reportar', fr: 'signaler' }, { inf: 'soler', sc: 'ue', fr: 'avoir l’habitude de' }, { inf: 'arrendar', sc: 'ie', fr: 'louer' }, { inf: 'empacar', fr: 'emballer' }, { inf: 'rodear', fr: 'entourer' }, { inf: 'haber', pres: ['he', 'has', 'ha', 'hemos', 'han'], pretS: 'hub', fut: 'habr' }].map(v => [v.inf, v]));
// Verbs so common that corro, vivo or cuesta is first a verb, then a noun.
export const core = new Set([...own.keys(), ...'correr trotar costar valer faltar cortar entrenar estirar gustar encantar quedar necesitar preparar lavar cocinar desayunar cenar gritar parar tomar coger bajar subir pesar probar cruzar doler sudar calentar durar reservar cancelar imprimir descargar mandar mostrar parecer sonar tocar cargar meter sacar picar pelar mezclar freír hornear desear odiar amar bañar despertar levantar acostar marchar saltar firmar contar rentar alquilar mejorar aumentar respirar brillar pintar decorar invitar celebrar brindar regalar'.split(' ')]);
export const verb = inf => own.get(inf) ?? extraVerb(inf);
const oddPart = { poner: 'puesto', ver: 'visto', hacer: 'hecho', decir: 'dicho', volver: 'vuelto', devolver: 'devuelto', escribir: 'escrito', abrir: 'abierto', romper: 'roto', morir: 'muerto', cubrir: 'cubierto', resolver: 'resuelto', freír: 'frito', suponer: 'supuesto', proponer: 'propuesto', describir: 'descrito', descubrir: 'descubierto' };
const oddGer = { ir: 'yendo', leer: 'leyendo', oír: 'oyendo', traer: 'trayendo', caer: 'cayendo', creer: 'creyendo', construir: 'construyendo', dormir: 'durmiendo', pedir: 'pidiendo', decir: 'diciendo', venir: 'viniendo', servir: 'sirviendo', seguir: 'siguiendo', poder: 'pudiendo', sentir: 'sintiendo', preferir: 'prefiriendo', vestir: 'vistiendo', repetir: 'repitiendo', conseguir: 'consiguiendo', reír: 'riendo', elegir: 'eligiendo', medir: 'midiendo', divertir: 'divirtiendo' };
const oddImp = { decir: 'di', hacer: 'haz', ir: 've', poner: 'pon', salir: 'sal', ser: 'sé', tener: 'ten', venir: 'ven' };
const oddSub = { ser: 'sea', estar: 'esté', ir: 'vaya', dar: 'dé', saber: 'sepa', haber: 'haya' };
const oddPart2 = inf => oddPart[inf] ?? (/[aeo]er$|[aeo]ír$/.test(inf) ? inf.slice(0, -2) + 'ído' : inf.slice(0, -2) + (inf.endsWith('ar') ? 'ado' : 'ido'));

const E_AR = ['e', 'es', 'e', 'emos', 'en'], A_ER = ['a', 'as', 'a', 'amos', 'an'];
const spellE = s => s.replace(/c$/, 'qu').replace(/g$/, 'gu').replace(/z$/, 'c');
// [form, tense, person, variety]. imp: tú command. sub: subjunctive, also the
// usted command. vos and vosotros forms are read, never taught.
export function forms(inf) {
  const v = verb(inf), stem = inf.slice(0, -2), ar = inf.endsWith('ar');
  const list = [[inf, 'inf', 0], [oddPart2(inf), 'part', 0], [oddGer[inf] ?? stem + (ar ? 'ando' : /[aeo]$/.test(stem) ? 'yendo' : 'iendo'), 'ger', 0]];
  if (!v) return list;
  for (const t of ['pres', 'pret', 'impf', 'fut', 'cond']) conjugate(v, t).forEach((f, i) => list.push([f, t, i]));
  const pres = conjugate(v, 'pres'), i3 = fold(stem) + (ar ? 'á' : inf.endsWith('er') ? 'é' : 'í');
  const odd = oddSub[inf], boot = odd ? odd.slice(0, -1) : pres[0].slice(0, -1);
  if (inf === 'dar') ['dé', 'des', 'dé', 'demos', 'den'].forEach((f, i) => list.push([f, 'sub', i]));
  else if (odd) (/é$/.test(odd) ? [odd, odd + 's', odd, boot + 'emos', odd + 'n'] : [odd, odd + 's', odd, odd + 'mos', odd + 'n']).forEach((f, i) => list.push([f, 'sub', i]));
  else {
    const nous = v.sc && !v.yo ? (v.sc3 ? pres[3].replace(/[aei]mos$/, '').replace(v.sc3 === 'i' ? /e(?=[^aeiou]*$)/ : /o(?=[^aeiou]*$)/, v.sc3) : stem) : boot;
    (ar ? E_AR : A_ER).forEach((e, i) => { const s = i === 3 ? nous : boot; list.push([(ar ? spellE(s) : s.replace(/g$/, inf.endsWith('ger') || inf.endsWith('gir') ? 'j' : 'g').replace(/c$/, /[^aeiou]cer$/.test(inf) ? 'z' : 'c')) + e, 'sub', i]); });
  }
  list.push([oddImp[inf] ?? pres[2], 'imp', 1]);
  if (inf !== 'ir' && inf !== 'haber' && inf !== 'ser') {
    list.push([i3 + 's', 'pres', 1, 'vos'], [i3, 'imp', 1, 'vos'], [i3.replace(/í$/, 'í') + (inf.endsWith('ir') ? 's' : 'is'), 'pres', 4, 'vosotros'], [stem + (ar ? 'asteis' : 'isteis'), 'pret', 4, 'vosotros'], [fold(inf).slice(0, -1) + 'd', 'imp', 4, 'vosotros']);
  } else if (inf === 'ser') list.push(['sos', 'pres', 1, 'vos'], ['sois', 'pres', 4, 'vosotros']);
  else if (inf === 'ir') list.push(['vais', 'pres', 4, 'vosotros'], ['andá', 'imp', 1, 'vos']);
  else list.push(['habéis', 'pres', 4, 'vosotros'], ['hay', 'pres', 2]);
  // Imperfect subjunctive: viniera, viniese. Vosotros: read, never judged.
  const past = conjugate(v, 'pret')[4]; if (/ron$/.test(past)) for (const m of ['ra', 'se']) { const b = past.slice(0, -3); [b + m, b + m + 's', b + m, b.replace(/a$/, 'á').replace(/e$/, 'é') + m + 'mos', b + m + 'n'].forEach((f, i) => list.push([f, 'sub2', i])); list.push([b.replace(/a$/, 'a') + m + 'is', 'sub2', 4, 'vosotros']); }
  const im = conjugate(v, 'impf')[0], fu = conjugate(v, 'fut')[0], co = conjugate(v, 'cond')[0]; list.push([im.replace(/a$/, 'ais'), 'impf', 4, 'vosotros'], [fu.slice(0, -1) + 'éis', 'fut', 4, 'vosotros'], [co + 'is', 'cond', 4, 'vosotros']);
  const nosSub = list.find(f => f[1] === 'sub' && f[2] === 3)?.[0]; if (nosSub) list.push([fold(nosSub).replace(/amos$/, 'áis').replace(/emos$/, 'éis'), 'sub', 4, 'vosotros']);
  if (!['ir', 'ser', 'haber'].includes(inf)) list.push([fold(inf).slice(0, -1).replace(/i$/, 'í') + 'os', 'imp', 4, 'vosotros']);
  if (inf === 'querer') ['quisiera', 'quisieras', 'quisiera', 'quisiéramos', 'quisieran'].forEach((f, i) => list.push([f, 'cond', i]));
  return list;
}

// Everyday words the app's lists lack. Gender mf: both are said.
const more = {
  m: 'combustible:carburant inquilino:locataire recibo:reçu enojo:colère email:e-mail mail:e-mail web:web bombillo:ampoule filme:film lapicero:stylo esfero:stylo pocillo:tasse tapete:tapis consultorio:cabinet pulóver:pull terno:costume champiñón:champignon estofado:ragoût casamiento:mariage ticket:billet odontólogo:dentiste almuerzo:déjeuner bus:bus autobús:autobus colectivo:bus tiquete:billet embotellamiento:embouteillage taco:embouteillage trancón:embouteillage morral:sac|à dos kilo:kilo kilogramo:kilo lulo:lulo fríjol:haricot frijol:haricot estiramiento:étirement tenis:tennis paradero:arrêt|de bus celular:téléphone|portable móvil:téléphone|portable jitomate:tomate durazno:pêche chile:piment ají:piment pimentón:poivron pimiento:poivron choclo:maïs elote:maïs banano:banane guineo:banane ananá:ananas camión:camion andén:trottoir maní:cacahuète cacahuate:cacahuète zumo:jus jugo:jus chofer:chauffeur conductor:conducteur entrenador:entraîneur corredor:coureur reloj:montre cronómetro:chronomètre kilómetro:kilomètre calentamiento:échauffement calambre:crampe tobillo:cheville pantalón:pantalon short:short cambio:monnaie efectivo:espèces descuento:réduction puesto:stand vendedor:vendeur cliente:client billete:billet boleto:billet pasaje:billet asiento:siège puente:pont semáforo:feu retraso:retard atraso:retard horario:horaire vagón:wagon tren:train metro:métro tranvía:tramway barco:bateau mapa:carte plano:plan día:jour problema:problème idioma:langue tema:sujet programa:programme sistema:système clima:climat domingo:dimanche lunes:lundi martes:mardi miércoles:mercredi jueves:jeudi viernes:vendredi sábado:samedi paraguas:parapluie cilantro:coriandre ajo:ail gramo:gramme litro:litre peso:poids pie:pied abrigo:manteau suéter:pull saco:pull',
  f: 'gasolina:essence oferta:promotion bombilla:ampoule cobija:couverture moqueta:moquette caneca:poubelle recámara:chambre pileta:piscine rotonda:rond-point sandalia:sandale remolacha:betterave ración:portion gripa:grippe falla:erreur demora:retard reservación:réservation app:application buseta:minibus guagua:bus micro:minibus chiva:chiva zapatilla:basket zapatillas:baskets deportiva:basket playera:t-shirt remera:t-shirt camiseta:t-shirt franela:t-shirt pantaloneta:short media:chaussette medias:chaussettes esquina:coin parada:arrêt estación:gare vereda:trottoir banqueta:trottoir acera:trottoir valija:valise maleta:valise mochila:sac|à dos vendedora:vendeuse conductora:conductrice entrenadora:entraîneuse corredora:coureuse palta:avocat patata:pomme|de terre papa:pomme|de terre frutilla:fraise fresa:fraise piña:ananas banana:banane ahuyama:citrouille calabaza:citrouille libra:livre docena:douzaine bolsa:sac rebaja:réduction ficha:jeton tarjeta:carte foto:photo mano:main moto:moto bici:vélo radio:radio agua:eau pista:piste meta:arrivée carrera:course rodilla:genou lesión:blessure ampolla:ampoule aguapanela:aguapanela hora:heure semana:semaine noche:nuit tarde:après-midi mañana:matin gente:gens clase:classe calle:rue llave:clé nube:nuage sal:sel leche:lait carne:viande miel:miel lluvia:pluie bufanda:écharpe chaqueta:veste casaca:veste chamarra:veste campera:veste plata:argent',
  mf: 'maratón:marathon azúcar:sucre calor:chaleur mar:mer sartén:poêle computador:ordinateur internet:internet',
};
const moreAdj = 'último:dernier inquieto:inquiet enfadado:fâché antipático:antipathique grosero:grossier desocupado:libre idéntico:identique confortable:confortable picante:piquant puntual:ponctuel jugoso:juteux delicioso:délicieux grande:grand cansado:fatigué lleno:plein vacío:vide maduro:mûr barato:bon|marché caro:cher ligero:léger liviano:léger pesado:lourd listo:prêt cómodo:confortable incómodo:inconfortable fuerte:fort suave:doux agrio:acide ácido:acide dulce:sucré sabroso:savoureux podrido:pourri verde:vert rojo:rouge amarillo:jaune negro:noir blanco:blanc azul:bleu gris:gris morado:violet rosado:rose café:marron marrón:marron mojado:mouillé seco:sec sudado:en|sueur retrasado:en|retard atrasado:en|retard demorado:en|retard adelantado:en|avance corto:court largo:long lento:lent rápido:rapide próximo:prochain último:dernier primero:premier segundo:deuxième mismo:même otro:autre alto:haut bajo:bas sentado:assis parado:debout apurado:pressé disponible:disponible gratis:gratuit gratuito:gratuit actual:actuel real:réel verdadero:vrai mejor:meilleur peor:pire lindo:joli bonito:joli feo:laid bueno:bon malo:mauvais rico:bon chévere:super fresco:frais nuevo:nouveau viejo:vieux importante:important diferente:différent';
const moreAdv = 'usualmente:habituellement progresivamente:progressivement lamentablemente:malheureusement temprano:tôt tarde:tard despacio:lentement rápido:vite deprisa:vite aprisa:vite lejos:loin cerca:près atrás:derrière adelante:devant afuera:dehors adentro:dedans arriba:en|haut abajo:en|bas anteayer:avant-hier antier:avant-hier antenoche:avant-hier|soir anoche:hier|soir hoy:aujourd’hui ayer:hier enseguida:tout|de suite pronto:bientôt luego:ensuite después:après antes:avant ahorita:maintenant';
// Genders the dictionary has wrong, or has as one where both are said.
const genderFix = new Map([['m', 'afiche agobio aluvión aroma banano bombón brote cachete calabacín ciberataque clamor corchete culmen diácono gofre grosor guardarropa hervor lema limpiaparabrisas linaje oeste pescozón préstamo quitanieves rasguño redentor regaliz renglón sudor tizne énfasis carné carnet'], ['f', 'adivinanza archidiócesis arteterapia bata ceiba cúpula cúrcuma damisela defunción desazón estrangulación garrocha lombriz momia mojarra pelvis picazón rencilla semifinal tibia vejación mexicana'], ['mf', 'guía terminal estilista corte vocal autómata tilde agente adolescente acompañante ayudante paciente estudiante cantante gerente dirigente presidente residente habitante representante comerciante asistente vigilante votante militar policía testigo juez fiscal chef atleta colega pirata canciller cómplice joven menor rehén intérprete portavoz piloto modelo radio lente margen arte pijama piyama interrogante médico cliente soldado azúcar calor mar sartén maratón internet computadora doble final frente orden cometa capital cólera cura parte editorial pendiente coma mañana']].flatMap(([g, l]) => l.split(' ').map(x => [x, g])));
const femaleA = new Set('agua aguila alma arma hambre area aula ala hacha arpa ama asa ave'.split(' '));   // el agua fría

let index, nouns, adjs, advs, over;
const put = (map, k, x) => { if (!map.has(k)) map.set(k, []); const l = map.get(k); if (!l.some(y => y.lemma === x.lemma && y.g === x.g && (y.fr === x.fr || !x.fr))) l.push(x); };
export const short = fr => fr.replace(/\s*\([^)]*\)/g, '').split(/[,;/]/).slice(0, 2).map(x => x.trim()).filter(Boolean).join(', ').toLowerCase();
function build() {
  index = new Map(); nouns = new Map(); adjs = new Map(); advs = new Map(); over = new Map();
  for (const [g, list] of Object.entries(more)) for (const x of list.split(/ (?=[^:|]+:)/)) { const [es, fr] = x.replace(/\|/g, ' ').split(':'); put(nouns, fold(es), { lemma: es, g, fr }); }
  for (const x of moreAdj.split(/ (?=[^:|]+:)/)) { const [es, fr] = x.replace(/\|/g, ' ').split(':'); put(adjs, fold(es), { lemma: es, fr }); }
  for (const x of moreAdv.split(/ (?=[^:|]+:)/)) { const [es, fr] = x.replace(/\|/g, ' ').split(':'); put(advs, fold(es), { lemma: es, fr }); }
  for (const c of uniqueCards) {
    const m = /^(el|la|los|las|un|una)(?:\/(la))? ([\p{L}-]+)$/u.exec(c.es.toLowerCase());
    if (m && !/comment dire/i.test(c.fr)) { const k = fold(m[3]); put(nouns, k, { lemma: m[3], g: m[2] ? 'mf' : femaleA.has(k) ? 'f' : /^(?:la|las|una)$/.test(m[1]) ? 'f' : 'm', fr: short(c.fr.replace(/^(?:les? |la |l[’']|des |une? |du )/i, '')) }); }
  }
  const verbs = new Set(own.keys());
  entries.forEach(([es, fr, kind], i) => {
    if (/[ -]/.test(es)) return; const k = fold(es), x = { lemma: es, fr: short(fr) };
    if (kind === 'n') { const g = genderFix.get(es) ?? (/ista$/.test(es) && !/^(?:vista|lista|pista|conquista|revista|entrevista|arista|autopista|cresta|amatista|avispista)$/.test(es) ? 'mf' : genders[i]); if (nouns.has(k) && Object.values(more).some(l => l.startsWith(es + ':') || l.includes(' ' + es + ':'))) return; put(nouns, k, { ...x, g: femaleA.has(k) ? 'f' : g === '-' ? undefined : g }); }
    else if (kind === 'a') put(adjs, k, x); else if (kind === 'd') put(advs, k, x); else if (kind === 'v') { verbs.add(es); put(over, 'gloss:' + k, x); }
  });
  for (const v of own.values()) if (v.fr) put(over, 'gloss:' + fold(v.inf), { lemma: v.inf, fr: short(v.fr) });
  for (const inf of new Set([...verbs, ...verbBatches.flatMap(b => b[0].split(' ')).filter(x => over.has('gloss:' + fold(x)))])) {
    if (!verb(inf)) continue;
    for (const [form, tense, person, variety] of forms(inf)) { const k = fold(form); if (!index.has(k)) index.set(k, []); index.get(k).push({ inf, tense, person, form, ...(variety ? { variety } : {}) }); }
  }
}
const ready = () => { if (!index) build(); };

const clitics = 'me|te|se|nos|os|las|los|la|lo|les|le';
// Every verb a word can be. Pronouns may be stuck to an infinitive, a gerund
// or a command: guardarlo, comprándolas, démelo.
export function readings(raw) {
  ready();
  const w = fold(raw), list = index.get(w) ?? [], out = list.map(r => ({ ...r, stuck: [] }));
  const m = new RegExp(`^(.+?)((?:${clitics}){1,2})$`).exec(w);
  for (let i = w.length - 2; m && i > 1; i--) {
    const tail = w.slice(i); if (!new RegExp(`^(?:${clitics}){1,2}$`).test(tail)) continue;
    const base = index.get(w.slice(0, i)) ?? [];
    for (const r of base) if (r.tense === 'inf' || r.tense === 'ger' || r.tense === 'imp' || r.tense === 'sub' && [2, 4].includes(r.person)) {
      if (['imp', 'sub', 'pres'].includes(r.tense) && !/[áéíóú]/.test(raw.toLowerCase()) && w.slice(0, i).length > 3 && list.length) continue;
      out.push({ ...r, stuck: tail.match(new RegExp(clitics, 'g')), cut: tail.length });
    }
  }
  return out;
}
const base = w => { // [singular, plural?]
  const out = [[w, false]];
  if (/s$/.test(w)) { out.push([w.slice(0, -1), true]); if (/es$/.test(w)) out.push([w.slice(0, -2), true]); if (/ces$/.test(w)) out.push([w.slice(0, -3) + 'z', true]); }
  return out;
};
const small = w => /^.{2,}[^aeiou](?:it|ic)[oa]s?$/.test(w) ? [w.replace(/(?:it|ic)([oa]s?)$/, '$1'), w.replace(/quit([oa]s?)$/, 'c$1'), w.replace(/c?it[oa](s?)$/, '$1'), w.replace(/it[oa](s?)$/, 'e$1')] : /cit[oa]s?$/.test(w) ? [w.replace(/cit[oa](s?)$/, '$1')] : [];
export function nounsOf(word) {
  ready(); const w = fold(word), out = [];
  const look = (x, tiny) => { for (const [s, pl] of base(x)) for (const n of nouns.get(s) ?? []) out.push({ ...n, plural: pl || /[^aeiou]?s$/.test(s) && s.length > 4 && s === x && !/[áéíóú]s$/.test(n.lemma) && !/(?:is|us|guas|ues)$/.test(s), fixed: s === x && (/(?:is|us|guas|[^aeiou]s)$/.test(s) || /^(?:lava|abre|saca|cumple|micro|para|porta|corta|guarda|rompe|cuenta|salva|toca|espanta|quita|pasa|mata|limpia|cubre|traba|rasca|busca|agua|trota|marca|gira|posa|porta|sujeta|pinta|cascanue|telesc|viru|cascarr|metomen|ciem|mil)\p{L}+s$/u.test(s) && fold(n.lemma) === s || /^(?:lejos|virus|crisis|caos|viernes|jueves|martes|lunes|miercoles)$/.test(s)) && !/[áéíóú]s$/.test(n.lemma) || undefined, tiny }); };
  look(w); if (!out.length) for (const s of small(w)) look(s, true);
  if (!out.length && /as?$/.test(w)) for (const [s, pl] of base(w)) for (const n of [...nouns.get(s.replace(/a$/, 'o')) ?? [], ...nouns.get(s.replace(/a$/, '')) ?? []]) if (/(?:or|dor|ero|ico|ado|ino|ano|igo|ano|ijo|ño|elo)$/.test(fold(n.lemma))) out.push({ ...n, lemma: n.lemma.replace(/o?$/, 'a'), g: 'f', plural: pl });
  return out;
}
export function adjsOf(word) {
  ready(); const w = fold(word), out = [];
  const look = (x, tiny) => {
    for (const [s, pl] of base(x)) {
      for (const a of adjs.get(s) ?? []) out.push({ ...a, g: /o$/.test(s) || /(?:[aeo]dor|tor|on|an|in|es)$/.test(s) && !/(?:erior|eterior)$/.test(s) && /[oó]r$|[óáí]n$|[é]s$/.test(a.lemma) && !['marrón', 'cortés'].includes(a.lemma) ? 'm' : undefined, plural: pl || s === 'gratis' ? pl || undefined : false, tiny });
      if (/a$/.test(s)) for (const t of [s.slice(0, -1) + 'o', s.slice(0, -1)]) for (const a of adjs.get(t) ?? []) if (t.endsWith('o') || /(?:or|es|on|an|in|ol)$/.test(t)) out.push({ ...a, g: 'f', plural: pl, tiny });
    }
  };
  look(w); if (!out.length) for (const s of small(w)) look(s, true);
  if (/^(?:buen|gran|mal|primer|tercer)$/.test(w)) out.push({ lemma: { buen: 'bueno', gran: 'grande', mal: 'malo', primer: 'primero', tercer: 'tercero' }[w], g: w === 'gran' ? undefined : 'm', plural: false, fr: { buen: 'bon', gran: 'grand', mal: 'mauvais', primer: 'premier', tercer: 'troisième' }[w] });
  const very = !out.length && /^(.{2,})isim([oa])(s?)$/.exec(w); if (very) { const b = very[1].replace(/qu$/, 'c').replace(/gu$/, 'g').replace(/c$/, 'z'); for (const t of [very[1] + 'o', very[1].replace(/qu$/, 'c') + 'o', very[1].replace(/gu$/, 'g') + 'o', very[1] + 'e', very[1], b]) for (const a of adjs.get(t) ?? []) out.push({ ...a, g: very[2] === 'a' ? 'f' : 'm', plural: !!very[3] }); }
  const part = /[^aeiou]?(?:ad|id|t|ch)[oa]s?$/.test(w) && !out.length ? (index.get(w.replace(/a?s?$/, m => m.includes('a') ? 'o' : '').replace(/o?$/, 'o')) ?? []).filter(r => r.tense === 'part') : [];
  for (const r of part) out.push({ lemma: r.form, g: /as?$/.test(w) ? 'f' : 'm', plural: /s$/.test(w), fr: gloss(r.inf), part: r.inf });
  return out;
}
export const advsOf = word => { ready(); const w = fold(word); if (advs.has(w)) return advs.get(w); if (!/mente$/.test(w)) return []; const a = adjsOf(w.slice(0, -5)).find(x => x.g !== 'm'); return a ? [{ lemma: word, fr: 'de façon ' + a.fr }] : []; };
export function gloss(inf) { ready(); return (over.get('gloss:' + fold(inf)) ?? []).map(x => x.fr).sort((a, b) => a.split(' ').length - b.split(' ').length)[0]; }
export const glosses = inf => { ready(); return (over.get('gloss:' + fold(inf)) ?? []).map(x => x.fr); };

// Forms a learner invents by applying the regular rule: poní, sabo, volvo.
export function invented(inf) {
  const v = verb(inf); if (!v) return [];
  return ['pres', 'pret', 'impf', 'fut', 'cond'].flatMap(t => regular(v, t).map((f, i) => [f, t, i]));
}

// Letters changed, added, dropped or swapped.
export function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Same sound in Latin America: votas/botas, boy/voy, conosco/conozco.
export const sound = w => fold(w).replace(/h/g, '').replace(/v/g, 'b').replace(/ll/g, 'y').replace(/z|c(?=[ei])/g, 's').replace(/ss/g, 's').replace(/qu(?=[ei])|k/g, 'c').replace(/n(?=[pb])/g, 'm').replace(/g(?=[ei])/g, 'j').replace(/y$/, 'i');
export const near = (a, b) => { a = fold(a); b = fold(b); const n = Math.min(a.length, b.length); return n > 3 && distance(a, b) <= (n > 6 ? 2 : 1) || n > 2 && sound(a) === sound(b); };

// Is this exactly how some Spanish word is written, accents included?
export function written(raw) {
  const w = String(raw).toLowerCase(); if (readings(w).some(r => r.stuck.length || r.form === w)) return true;
  const bare = x => x.replace(/(?:es|s)$/, '').replace(/[oa]$/, ''), marks = x => /[áéíóú]/.test(x);
  return [...nounsOf(w), ...adjsOf(w), ...advsOf(w)].some(x => bare(x.lemma.toLowerCase()) === bare(w) || !marks(w) && marks(x.lemma) && /(?:ones|anes|enes|eses|ines|ona|onas)$/.test(w) || marks(w) && !marks(x.lemma) && /enes$/.test(w));
}
