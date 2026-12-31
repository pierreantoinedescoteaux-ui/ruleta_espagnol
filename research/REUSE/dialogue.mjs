// Copied to the temporary npm project. The learner app imports nothing here.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {Compiler, Story} from 'inkjs/full';
import evaluate from './index.ts';

const app = file => import(pathToFileURL(process.argv[2]+'/js/'+file+'.js'));
const {generateScenario, scenariosFor} = await app('scenario-engine');
const {matchIntent} = await app('exchange-ui');
const {replyForms} = await app('phrase-variants');
const {resolveVerb,catalogVerbs} = await app('verb-roster');
const {conjugate} = await app('conjugate');
const {exactSenses, translatedForms} = await app('dictionary');
const {readingGloss,glossForms} = await app('gloss');
const {places} = await app('catalog');
const {sentenceTerms} = await app('sentence-terms');
const {quantityTopic, spokenNumber} = await app('quantities');
const {wordParts} = await app('word-parts');
const {domains} = await app('dialogue-domains');

const input = JSON.parse(readFileSync(0, 'utf8'));
const unique = values => [...new Set(values)];
const senses = word => [...exactSenses(word), ...translatedForms(word)];
const verbs = unique([...catalogVerbs.map(v=>v.inf), ...places.map(p=>p.verb),
  ...sentenceTerms.filter(c=>c.pos==='Verbe').map(c=>c.es)]);
function glossary(word) {
  const forms = verbs.filter(v=>glossForms(word,v).length);
  return {roots:unique([...senses(word).map(s=>s.es),...forms]),
    hasGloss:readingGloss({word}).lines.length>0};
}
function suffix(word) {
  const match = word.match(/^(.+[aeií]r)(me|te|se|nos|lo|la|los|las|le|les)$/u);
  return match && resolveVerb(match[1]) ? match.slice(1) : null;
}
function localForm([inf, tense, person], split) {
  const reflexive = split && inf.endsWith('se');
  const v = resolveVerb(reflexive ? inf.slice(0,-2) : inf);
  if (!v) return null;
  const prefix = reflexive ? ['me ', 'te ', 'se ', 'nos ', 'se '][person] : '';
  return prefix + conjugate(v, tense)[person];
}

// Give the small local extension exactly the same gender and number inputs as ICU.
function localCount([key, n]) {
  const units = input.units[key];
  if (!units || !Number.isInteger(n) || n<1 || n>999) return null;
  const numerals = quantityTopic.items.filter(c=>c.pos==='Numéral');
  const es = spokenNumber(String(n),numerals.map(c=>c.es));
  const term = numerals.find(c=>c.es===es);
  if (!term) return null;
  return units.map(([gender, one, many],i)=>{
    const masc = gender==='masculine';
    let num = i ? term.fr : term.es;
    if (i && !masc) num=num.replace(/\bun$/u,'une');
    if (!i && n===21) num=masc ? 'veintiún' : 'veintiuna';
    if (!i && n===1) num=masc ? 'un' : 'una';
    return num+' '+(n===1 ? one : many);
  });
}

// The current lookup needs both halves of an existing measure. Check actual coverage
// against the gold pair, separately from producing a new pair without that answer.
function covered([key, n, es, fr]) {
  if (!es) return null;
  if (wordParts({es,fr}).length===2) return [es,fr];
  if (key==='arepa') {
    const terms = domains.find(d=>d[0]===27)[6];
    if (terms.some(([s,f])=>es===s+' arepas' && fr===f+' arepas')) return [es,fr];
  }
  return null;
}

// A co-occurrence baseline assembled for this study, not a production classifier.
function cooccurs([text, action, object]) {
  const words = text.toLowerCase().match(/\p{L}+/gu);
  const verb = resolveVerb(action);
  const forms = verb ? ['pres','pret'].flatMap(t=>conjugate(verb,t)) : [];
  const has = lemma => words.some(w=>w===lemma || senses(w).some(s=>s.es===lemma));
  return (has(action) || words.some(w=>forms.includes(w))) && has(object);
}

const sole = xs => xs.length===1 ? xs[0] : null;
function interpret(variantLists, text, strict) {
  const decisions = variantLists.map(validAnswers=>evaluate({validAnswers,answer:text}));
  return sole(decisions.flatMap(({correct,suggestion},i)=>
    correct && !(strict && suggestion) ? [i] : []));
}
function dialogue([theme, attempts]) {
  const def = scenariosFor('theme-'+theme).find(d=>d.task==='compromise');
  const draw = () => generateScenario(def,{indices:{x:0,x2:1},random:()=>0});
  const {turn} = draw();
  const forms = turn.options.map(replyForms);
  const rows = attempts.map(([text, expected, other=[]])=>{
    const app = matchIntent(turn,text,other);
    const strict = interpret(forms,text,true);
    const conflict = other.some(t=>{
      const hit=interpret(forms,t,true);
      return hit!==null && hit!==strict;
    });
    return {text,expected,other,ruleta:app<0?null:app,
      libre:interpret(forms,text,false),strict:conflict?null:strict};
  });

  // Ink receives the same two-turn content, no Spanish matching or scoring rules.
  // Compile the first two decisions of a compromise scenario, then check whether
  // the retained plan agrees with the app's third turn after a counteroffer.
  const follow = forms.map((_,i)=>{
    const scene=draw();
    scene.choose(i);
    return scene.turn;
  });
  assert.notEqual(follow[0].prompt.es,follow[1].prompt.es);
  const choices = (t,fn)=>t.options.map((o,i)=>'* ['+o.es+']\n    '+fn(i)).join('\n');
  const source = ['VAR fact = -1',turn.prompt.es,
    choices(turn,i=>'~ fact = '+i+'\n    -> next'+i),
    ...follow.map((t,i)=>'=== next'+i+' ===\n'+t.prompt.es+'\n'+choices(t,j=>j?'~ fact = 1 - fact\n    -> END':'-> END'))].join('\n');
  const story = new Compiler(source).Compile();
  story.state.storySeed = 42; // A clock-derived seed otherwise changes the saved byte count.
  const program = story.ToJson();
  const advance = s=>s.ContinueMaximally().trim();
  assert.equal(advance(story),turn.prompt.es);
  assert.deepEqual(story.currentChoices.map(c=>c.text),turn.options.map(o=>o.es));
  const initial = story.state.ToJson();
  const load = saved=>{
    const s=new Story(program);
    s.state.LoadJson(saved);
    return s;
  };
  const replay = [];
  for (const [i,t] of follow.entries()) {
    const first=load(initial);
    first.ChooseChoiceIndex(i);
    const saved=first.state.ToJson();
    const resumed=load(saved);
    assert.equal(advance(resumed),t.prompt.es);
    assert.equal(resumed.variablesState.$('fact'),i);
    assert.deepEqual(resumed.currentChoices.map(c=>c.text),t.options.map(o=>o.es));
    const terminal = resumed.state.ToJson();
    const retained=[];
    for (const j of [0,1]) {
      const end=load(terminal);
      end.ChooseChoiceIndex(j);
      advance(end);
      assert.equal(end.currentChoices.length,0);
      const app=draw();
      app.choose(i);
      app.choose(j);
      const fact=end.variablesState.$('fact');
      assert.equal(fact,j ? 1-i : i);
      const action=turn.options[fact].es.replace(/^Prefiero /,'').replace(/\.$/,'');
      assert.equal(app.turn.options[0].es,'No, quiero '+action+'.');
      retained.push({swap:Boolean(j),fact,confirmation:app.turn.options[0].es});
    }
    replay.push({choice:i,prompt:t.prompt.es,retained,bytes:Buffer.byteLength(saved)});
  }
  // Retry from a saved first turn. Only unambiguous decisions can advance.
  for (const r of rows) {
    const s=load(initial);
    if (r.ruleta!==null) s.ChooseChoiceIndex(r.ruleta);
    advance(s);
    assert.equal(s.variablesState.$('fact'),r.ruleta??-1);
  }
  return {id:def.id,prompt:turn.prompt.es,forms,rows,replay,compiledBytes:Buffer.byteLength(program)};
}

const output={};
for (const [name,group] of Object.entries(input.cases)) {
  output[name]={
    verbs:group.verbs.map(v=>[localForm(v,false),localForm(v,true)]),
    lemmas:group.lemmas.map(([w])=>unique(senses(w).map(s=>s.es))),
    lookup:group.lemmas.map(([word])=>({...glossary(word),split:suffix(word)})),
    pairs:group.pairs.map(p=>[covered(p),localCount(p)]),
    relations:group.relations.map(cooccurs),
    dialogue:dialogue(group.turn),
  };
}
if (input.challenge) {
  const {choices,parts,links} = input.challenge;
  output.challenge = {
    parts:parts.map(([word])=>({...glossary(word),split:suffix(word)})),
    links:links.map(cooccurs),
    choices:choices.map(([theme,text,expected])=>dialogue([theme,[[text,expected]]]).rows[0]),
  };
}
if (input.confirm) {
  output.author=input.author.map(p=>[covered(p),localCount(p)]);
  output.confirm = {
    parts:input.confirm.parts.map(([word])=>({...glossary(word),split:suffix(word)})),
    pairs:input.confirm.pairs.map(p=>[covered(p),localCount(p)]),
  };
}
console.log(JSON.stringify(output));
