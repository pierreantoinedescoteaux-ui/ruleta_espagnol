// Offline editor. No access to browser saves. See docs/UNIT-DRAFTS.md.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { proposeGroups } from './draft-pools.mjs';
import { expandFrame } from '../js/frames.js';
import { packs, inFrench } from '../js/free-data.js';
import { uniqueCards } from '../js/catalog.js';
import { keyFor } from '../js/stars.js';
import { metadata } from '../js/taxonomy.js';
import { VERBS, TENSES } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';

import { classify } from '../js/target-kind.js';
export { classify };
const verbs = new Map(VERBS.map(v => [v.inf, v]));
const norm = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const article = /^(?:el|la|las|los|un|una|unos|unas) /;
const nonempty = s => typeof s === 'string' && !!s.trim();
const distinct = list => [...new Set(list)];

const catalog = new Map();
for (const item of uniqueCards) {
  const es = norm(item.es);
  if (!catalog.has(es)) catalog.set(es, []);
  catalog.get(es).push(item);
}

export function audit(unit) {
  const errors = [], warnings = [], targets = new Map(), skills = new Set();
  const groups = Array.isArray(unit.groups) ? unit.groups.filter(Boolean) : [];
  const supported = new Set(uniqueCards.map(c => metadata(c).pos));
  const variants = [], equivalents = [], byAim = [], prompts = new Set(), translations = new Set();
  const forms = {word: 0, chunk: 0, sentence: 0};
  const classes = new Map();
  function target(es, fr, pos, aim) {
    const id = keyFor({es, fr});
    if (targets.has(id)) {
      const card = targets.get(id);
      if (card.pos !== pos) errors.push('Classe contradictoire · ' + es);
      if (!card.tags.includes(aim)) card.tags.push(aim);
      return;
    }
    const kind = classify(es, pos);
    forms[kind]++;
    classes.set(pos, (classes.get(pos) || 0) + 1);
    const known = catalog.get(norm(es)) || [];
    const exact = known.find(c => c.fr === fr && c.es === es);
    const ref = exact && metadata(exact);
    if (known.length && !exact) warnings.push('Autre sens ou doublon à vérifier · ' + es);
    if (ref && ref.pos !== pos) warnings.push('Classe différente du catalogue · ' + es);
    targets.set(id, { es, fr, pos, kind, key: exact ? keyFor(exact) : id,
      origin: exact ? 'catalog' : 'draft', tags: distinct([unit.title, aim, ...(ref?.tags || [])]) });
  }

  if (!nonempty(unit.title) || !nonempty(unit.id)) errors.push('Identifiant et titre obligatoires');
  if (groups.length < 5) errors.push('Prévoir au moins cinq intentions');
  if (distinct(groups.map(g => g.aim)).length !== groups.length) errors.push('Intentions en double');
  for (const group of groups) {
    const {aim, pos, words, lines} = group;
    const error = msg => errors.push(aim + ' · ' + msg);
    if (!nonempty(aim) || !supported.has(pos)) error('Intention absente ou classe inconnue');
    if (!Array.isArray(words) || !Array.isArray(lines)) { error('Groupes incomplets'); continue; }
    if (lines.some(line => !line || typeof line !== 'object')) { error('Modèle invalide'); continue; }
    if (words.some(w => !Array.isArray(w) || w.length < 2 || w.length > 4 || !w.every(nonempty))) {
      error('Paire de mots incomplète'); continue;
    }
    for (const field of [0,1]) {
      const size = distinct(words.map(w => norm(w[field]))).length;
      if (size < 4 || size !== words.length) error('Quatre choix distincts requis en ' + (field ? 'ES' : 'FR'));
    }
    const shapes = new Set();
    for (const [fr, es, head = es, gloss = fr] of words) {
      target(head, gloss, pos, aim);
      shapes.add(classify(head, pos));
    }
    if (shapes.has('sentence')) warnings.push(aim + ' · isoler les phrases complètes du vocabulaire');
    if (shapes.size > 1) warnings.push(aim + ' · plusieurs formats de réponse');
    if (!lines.length || lines[0].inf) error('Commencer par un modèle sans conjugaison variable');
    const replies = distinct(lines.map(l => l.reply).filter(nonempty));
    if (replies.length < 2) error('Prévoir au moins deux répliques différentes');
    const before = variants.length;
    let frames = 0, conjugation = false;
    for (const line of lines) {
      const {es, fr, reply, replyFr, inf, tense, person} = line;
      if (![es, fr, reply, replyFr].every(nonempty)) { error('Compléter les deux langues'); continue; }
      if (es.split('@').length !== 2 || fr.split('@').length !== 2 ||
          es.split('#').length !== (inf ? 2 : 1) || fr.includes('#') || /[#@]/.test(reply + replyFr)) {
        error('Emplacements invalides · ' + es); continue;
      }
      const alternatives = line.alternatives ?? [];
      if (!Array.isArray(alternatives) || (inf && alternatives.length) ||
          alternatives.some(alt => !nonempty(alt) || alt.split('@').length !== 2 || /[#{}]/.test(alt))) {
        error('Reformulation invalide · ' + es); continue;
      }
      let answer = '';
      if (inf) {
        const verb = verbs.get(inf);
        if (!verb || !Object.hasOwn(TENSES, tense) || !Number.isInteger(person) || person < 0 || person > 4) {
          error('Conjugaison inconnue · ' + es); continue;
        }
        const choices = conjugate(verb, tense);
        if (distinct(choices).length < 4) error('Moins de quatre formes distinctes · ' + inf);
        answer = choices[person];
        skills.add(inf);
        conjugation = true;
        const known = catalog.get(norm(inf))?.find(c => metadata(c).pos === 'Verbe');
        target(inf, known?.fr || verb.fr, 'Verbe', aim);
      }
      frames++;
      for (const [valueFr, valueEs] of words) {
        const prompt = es.replace('@', valueEs).replace('#', answer);
        const translation = inFrench(fr, valueFr);
        if (prompts.has(prompt) || translations.has(translation)) error('Variante en double · ' + prompt);
        if (/[@#]|undefined|  /.test(prompt + translation) || /\b(de le |à le |de [aeiouéèê])/i.test(translation)) {
          error('Assemblage à revoir · ' + translation);
        }
        prompts.add(prompt);
        for (const alt of alternatives) {
          const alternative = alt.replace('@', valueEs);
          if (prompts.has(alternative)) error('Réponse en double · ' + alternative);
          prompts.add(alternative);
          equivalents.push({aim, es:prompt, alternative, fr:translation});
        }
        translations.add(translation);
        variants.push({aim, es: prompt, fr: translation, answer: answer || valueEs, reply, replyFr});
      }
    }
    byAim.push({aim, pos, kinds: [...shapes], slots: words.length, frames,
      replies: replies.length, conjugation, variants: variants.length - before});
  }
  if (byAim.filter(entry => entry.conjugation).length < 2) errors.push('Prévoir une conjugaison dans deux intentions différentes');
  if (skills.size < 2) errors.push('Prévoir au moins deux verbes conjugués distincts');
  if (forms.word < 4) warnings.push('Pas assez de mots isolés pour quatre choix');
  if (!forms.chunk) warnings.push('Aucun groupe de mots à réutiliser');
  const duplicates = new Set();
  for (const c of targets.values()) {
    if (duplicates.has(norm(c.es))) errors.push('Deux sens sous la même clé de livre · ' + c.es);
    duplicates.add(norm(c.es));
  }
  // Validate the same product as the app, against cards from this draft.
  // Retain the original fixtures as a separate list for regression checks.
  const named = [], dimensions = [], items = [...targets.values()];
  if (unit.frames !== undefined && !Array.isArray(unit.frames)) errors.push('Liste de modèles attendue');
  const ids = new Set();
  for (const frame of Array.isArray(unit.frames) ? unit.frames : []) {
    try {
      if (ids.has(frame.id)) throw Error('Identifiant de modèle en double · ' + frame.id);
      ids.add(frame.id);
      const rows = [...expandFrame({groups, items}, frame)];
      const slots = Object.fromEntries(Object.keys(frame.slots).map(name =>
        [name, distinct(rows.map(r => r.slots[name].es)).length]));
      dimensions.push({id:frame.id, role:frame.role, aim:frame.aim, target:frame.target, slots,
        variants:rows.length, targets:distinct(rows.map(r => r.headword)), tenses:distinct(rows.map(r=>r.tense).filter(Boolean))});
      for (const row of rows) {
        for (const es of [row.es, ...row.alternatives || []]) {
          if (prompts.has(es)) errors.push('Réponse en double · ' + es);
          prompts.add(es);
        }
        if (translations.has(row.fr)) errors.push('Traduction en double · ' + row.fr);
        translations.add(row.fr);
        if (/\b(de le |à le |de [aeiouéèê])/i.test(row.fr)) warnings.push('Élision à vérifier · ' + row.fr);
        named.push(row);
      }
    } catch (error) { errors.push(error.message); }
  }
  return { summary: { targets: targets.size, forms, classes: Object.fromEntries(classes),
    aims: groups.length, frames: byAim.reduce((n,g) => n + g.frames, 0), variants: variants.length,
    namedFrames: dimensions.length, namedVariants: named.length,
    simpleAlternatives: equivalents.length, alternatives: named.reduce((n,r)=>n+(r.alternatives?.length || 0),0),
    verbs: [...skills], errors: distinct(errors), warnings: distinct(warnings) },
    byAim, cards: items, variants, equivalents, dimensions, named };
}

// Sparse subjects still get editable placeholders. No inferred compatibility.
function blankGroups(discovery) {
  const pools = new Map();
  for (const card of discovery.cards) {
    const direct = card.direct ?? [card.es, card.fr, card.en, card.family, card.category, ...card.tags].some(field =>
      field && discovery.terms.some(term => (' ' + norm(field) + ' ').includes(' ' + term + ' ')));
    if (!direct) continue;
    const aim = [discovery.subject, card.pos, classify(card.es, card.pos)].join(' · ');
    if (!pools.has(aim)) pools.set(aim, {aim, pos:card.pos, words:[], lines:[]});
    pools.get(aim).words.push([card.fr, card.es]);
  }
  const groups = [...pools.values()];
  if (!groups.length) groups.push({aim:discovery.subject, pos:'', words:[], lines:[]});
  for (const group of groups) {
    group.lines.push({es:'', fr:'', reply:'', replyFr:''},
      {es:'', fr:'', reply:'', replyFr:'', inf:'', tense:'pres', person:0});
  }
  return groups;
}

// New subjects consume the JSON produced by subject.mjs. Keep dictionary
// suggestions separate to preserve provenance and avoid guessing at meanings.
export function draft(id, discovery) {
  const pack = packs.find(p => p.id === id);
  if (pack && discovery) throw Error('Identifiant déjà utilisé');
  if (!pack && !discovery?.subject) throw Error('Sujet inconnu · ' + id);
  const unit = { id, title: pack?.title || discovery.subject, groups: structuredClone(pack?.groups || []),
    frames: structuredClone(pack?.frames || []) };
  if (!pack) {
    const {groups, pools, uncovered} = proposeGroups(discovery.cards);
    unit.groups = groups.length ? groups : blankGroups(discovery);
    discovery.sentenceReview = {reviewRequired:true, pools, uncovered};
    // Keep exact seed matches near the top. One word may have multiple unrelated senses.
    discovery.dictionary.candidates.sort((a, b) =>
      Number(discovery.terms.includes(norm(b.es))) - Number(discovery.terms.includes(norm(a.es))));
    discovery.seedReview = discovery.terms.map(term => ({
      term, catalog: discovery.cards.filter(c => [c.es,c.fr].some(v => norm(v).replace(article,'') === term)).map(c => c.id),
      suggestions: discovery.dictionary.candidates.flatMap((c,i) => norm(c.es) === term ? [i] : []),
    }));
  }
  return {unit, discovery, report:audit(unit)};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, value, ...args] = process.argv.slice(2);
  const summary = args.includes('--summary');
  let result;
  if (mode === '--check' && value) {
    const file = JSON.parse(readFileSync(value,'utf8'));
    result = {report:audit(file.unit || file)};
    if (result.report.summary.errors.length) process.exitCode = 1;
  } else if (mode === '--pack' && value) result = draft(value);
  else if (mode === '--new' && value) result = draft(value, JSON.parse(readFileSync(0,'utf8')));
  else throw Error('Use --pack ID, --new ID < subject.json or --check FILE, optionally --summary');
  console.log(JSON.stringify(summary ? result.report.summary : result, null, 2));
}
