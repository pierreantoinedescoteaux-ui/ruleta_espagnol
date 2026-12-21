// Named slots describe one compatible set per frame. Keep French and Spanish
// values together so changing an independent detail never changes its meaning.
import { VERBS, TENSES } from './verbs.js';
import { conjugate } from './conjugate.js';

const verbs = new Map(VERBS.map(v => [v.inf, v]));
const marker = /\{([a-z]+)\}/g;
const names = pattern => Array.from(pattern.matchAll(marker), m => m[1]);
const text = s => typeof s === 'string' && !!s.trim() && !/[@#]|undefined|  /.test(s);
const unique = list => new Set(list).size === list.length;
const capitalize = s => s.replace(/^[¿¡]?\p{Ll}/u, first => first.toUpperCase());

// Elide only at a slot boundary. A word ending in “de” (e.g. “demande”)
// and the supplied phrases themselves must stay intact.
export function frenchSlots(pattern, resolve) {
  return pattern.replace(/(\bde )?(@|\{([a-z]+)\})/gu, (_, de, slot, key) => {
    const value = resolve(key);
    return (de && /^[aeéèêiou]/i.test(value) ? 'd’' : de || '') + value;
  });
}

function* combine(fields, row = {}, i = 0) {
  if (i === fields.length) { yield row; return; }
  const [name, choices] = fields[i];
  for (const choice of choices) yield* combine(fields, {...row, [name]:choice}, i+1);
}

// Used by both the runtime and the editor. Inputs are JSON-compatible.
export function* expandFrame(unit, frame) {
  const {id, aim, role, target, slots, es, fr, reply, replyFr, alternatives = []} = frame;
  const check = (ok, detail) => {
    if (!ok) throw new Error((id || 'Modèle') + ' · ' + detail);
  };
  check(text(id) && text(aim) && ['ask','invite','answer','tell'].includes(role), 'identité ou rôle invalide');
  check(slots && typeof slots === 'object' && !Array.isArray(slots) &&
    Array.isArray(alternatives), 'emplacements ou alternatives invalides');
  const keys = Object.keys(slots);
  check(keys.length >= 2 && keys.includes(target), 'cible ou emplacements manquants');
  check((target === 'verb') === keys.includes('verb'), 'le verbe variable doit être la cible');
  check(target !== 'verb' || !alternatives.length, 'ne pas remplacer la conjugaison demandée');
  for (const pattern of [es, fr, ...alternatives]) {
    check(text(pattern) && unique(names(pattern)) && names(pattern).length === keys.length &&
      names(pattern).every(name => keys.includes(name)), 'emplacements bilingues incompatibles');
  }
  check(text(reply) && text(replyFr) && !/[{}]/.test(reply + replyFr), 'réponse bilingue manquante');
  const cards = new Set(unit.items.map(item => item.es));
  const support = [];
  const fields = Object.entries(slots).map(([name, source]) => {
    if (Array.isArray(source?.support)) {
      check(name !== target && source.support.length >= 2, 'appui incompatible · ' + name);
      support.push(name);
      return [name,source.support];
    }
    const rows = typeof source === 'string' ? unit.groups.find(g => g.aim === source)?.words : source;
    check(Array.isArray(rows) && rows.length >= 2, 'choix insuffisants · ' + name);
    const choices = rows.map(row => {
      check(Array.isArray(row) && row.length >= 2 && row.length <= 4, 'entrée invalide · ' + name);
      if (name === 'verb') {
        const [inf, tense, person, gloss] = row;
        check(verbs.has(inf) && cards.has(inf) && Object.hasOwn(TENSES, tense) &&
          Number.isInteger(person) && person >= 0 && person < 5 && text(gloss), 'conjugaison invalide');
        return {es:conjugate(verbs.get(inf), tense)[person], fr:gloss, headword:inf, inf, tense, person};
      }
      const [fr, es, label = es] = row;
      check(text(fr) && text(es) && text(label), 'paire incomplète · ' + name);
      const headword = cards.has(label) ? label : undefined;
      check(name !== target || headword, 'cible absente du livre · ' + label);
      return {es, fr, ...(headword ? {headword} : {})};
    });
    check(unique(choices.map(c=>c.es)) && unique(choices.map(c=>c.fr)), 'choix ambigus · ' + name);
    return [name, choices];
  });
  const pool = fields.find(([key]) => key === target)[1].map(choice => choice.es);
  check(target === 'verb' || pool.length >= 4, 'quatre choix requis');
  check(fields.reduce((count, [,values])=>count * values.length, 1) <= 4096, 'réduire le produit des variantes');
  // Resolve dependent surfaces only once per headword. Agreement is bilingual
  // and must be explicit for every noun when the form varies with the target.
  const formsByTarget = new Map();
  for (const raw of combine(fields)) {
    const {headword, es:answer, inf, tense, person} = raw[target];
    const values = {...raw};
    const linked = support.map(name=>{
      const choices = slots[name].support;
      const key = name+'|'+headword;
      if (!formsByTarget.has(key)) {
        const surfaces = choices.map(({es,fr,card,forms=[],byTarget})=>{
          const [label,surface] = byTarget ? byTarget[headword] || [] : [fr,es];
          check(text(label) && text(surface) && text(card?.es) && text(card?.fr) &&
            Array.isArray(forms) && forms.every(text) && (!forms.length || forms.includes(surface)),
            'forme d’appui invalide · '+name+' · '+headword);
          return {es:surface,fr:label,card,forms:forms.filter(form=>form!==surface)};
        });
        check(unique(surfaces.map(v=>v.es)) && unique(surfaces.map(v=>v.fr)), 'appui ambigu · '+name);
        formsByTarget.set(key,surfaces);
      }
      const surfaces = formsByTarget.get(key);
      const {es:surface,fr,card,forms} = surfaces[choices.indexOf(raw[name])];
      values[name] = {es:surface,fr,headword:card.es};
      return {surface,card,forms,contrasts:surfaces.map(v=>v.es).filter(es=>es!==surface)};
    });
    const render = (pattern, lang) => {
      const line = capitalize(lang==='fr' ? frenchSlots(pattern, key=>values[key].fr)
        : pattern.replace(marker, (_, key) => values[key].es));
      check(!/[{}]/.test(line), 'accolades non résolues');
      return line;
    };
    const [before, after] = render(es.replace('{' + target + '}', '#'), 'es').split('#');
    check(before.trim() && before + answer + after === render(es, 'es'), 'placer la cible après une amorce');
    const choices = inf ? conjugate(verbs.get(inf), tense) : pool;
    const options = [...new Set(choices)].filter(v=>v !== answer).slice(0,3);
    check(options.length === 3, 'distracteurs insuffisants');
    const sentence = before + answer + after;
    const rank = Array.from(sentence).reduce((hash, c) => (hash * 31 + c.charCodeAt(0)) >>> 0, 0);
    options.splice(rank % 4, 0, answer);
    const other = alternatives.map(pattern => render(pattern, 'es'));
    check(unique([sentence, ...other]), 'réponse alternative en double');
    yield {
      es:sentence, fr:render(fr,'fr'), before, after, answer, options, headword, aim, role,
      frame:es, frameId:id, slots:values, target, reply, replyFr,
      ...(linked.length ? {support:linked} : {}),
      ...(inf ? {inf, tense, person} : {}), ...(other.length ? {alternatives:other} : {}),
    };
  }
}
