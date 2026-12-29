// Keep an error attached to the exact form in its original use. Reuse
// complete bilingual models, never replace an arbitrary word in a sentence.
import { uniqueCards } from './catalog.js';
import { lessons } from './rule-data.js';
import { supplemental } from './rule-words.js';
import { sentenceTerms } from './sentence-terms.js';
import { metadata } from './taxonomy.js';
import { timeSpans, nounLink } from './word-parts.js';
import { wordReading } from './sentence-memory.js';
import { keyFor } from './stars.js';
import { slot } from './word-cue.js';
import { resolveVerb } from './verb-roster.js';

const lower=s=>s.normalize().toLowerCase();
const words=s=>lower(s).match(/[\p{L}\p{N}]+/gu) || [];
const plain=s=>words(s).join(' ');
const fold=s=>lower(s).replace(/[áéíóú]/gu,c=>'aeiou'['áéíóú'.indexOf(c)]);
const capitalize=s=>s[0].toUpperCase()+s.slice(1);
const articles=['el','la','los','las','un','una','unos','unas'];

// Use the very same clock agreement and translation as taps and sentence
// grading. Alternate quarter past / to, hours and the singular early.
function clocks(add){
  const hours='cinco una ocho dos seis tres nueve cuatro siete diez once doce'.split(' ');
  for(const meeting of [false,true]){
    for(const [i,hour] of hours.entries()){
      const head=meeting?'a':'son';
      const prefix=hour==='una'?(meeting?'a la':'es la'):head+' las';
      const endings=['y cuarto','menos cuarto','y media','en punto',''];
      if(i%2)endings.reverse();
      for(const ending of endings){
        const phrases=new Set();
        timeSpans([prefix,hour,ending].join(' ').trim(),phrases);
        const [pair]=phrases;
        if(pair?.kind!=='clock')continue;
        if(meeting)add('Nos vemos '+pair.es+'.','On se voit '+pair.fr+'.');
        else add(capitalize(pair.es)+'.',capitalize(pair.fr)+'.');
      }
    }
  }
}

// Only noun classes reviewed for both frames. Copy the entire noun phrase
// in each language so gender, elision and number never need to be guessed.
const frames=new Map();
function nouns(groups,...pairs){
  for(const group of groups)frames.set(group,pairs);
}
nouns(['Oiseaux','Mammifères','Reptiles et amphibiens','Insectes','Autres animaux','Animaux aquatiques','Paysages'],
  ['¿Dónde está @?', 'Où est @ ?'],['Aquí se ve @.', 'Ici, on voit @.']);
nouns(['Meubles et linge','Outils et ustensiles','Accessoires et tenues','Matériel'],
  ['No encuentro @.', 'Je ne trouve pas @.'],['¿Puedo usar @?', 'Je peux utiliser @ ?']);
nouns(['Jambes et pieds','Haut du corps'],
  ['Me duele @.', 'J’ai mal @.'],['¿Te duele @?', 'Tu as mal @ ?']);
nouns(['Styles musicaux','Disciplines sportives','Fruits du quotidien','Légumes du quotidien'],
  ['¿Te gusta @?', 'Tu aimes @ ?'],['Prefiero @.', 'Je préfère @.']);
nouns(['Fruits'],['Quiero @.', 'Je voudrais @.'],['¿Tienes @?', 'Tu as @ ?']);

function expand(card,add){
  const {pos,category}=metadata(card);
  const pairs=frames.get(category);
  if(pos!=='Nom' || !pairs || !/^(?:el|la|las|los|un|una) \p{L}+$/u.test(card.es))return;
  if(/^(?:las|los) /u.test(card.es) && pairs.some(([es])=>/está |se ve |gusta |duele /u.test(es)))return;
  let fr=card.fr.replace(/ \([^)]+\)$/u,'');
  if(category==='Jambes et pieds' || category==='Haut du corps'){
    if(!/^(?:le |la |l’)/u.test(fr))return;
    fr=fr.startsWith('le ')?fr.replace(/^le /,'au '):'à '+fr;
  }
  for(const [a,b] of pairs)add(a.replace('@',card.es),b.replace('@',fr),card);
}

// Check contrasts in complete constructions. The place and its French
// preposition stay together. A movement verb can require a contraction
// even when the corresponding location uses the full article.
function structures(add){
  for(const [place,fr] of [
    ['la escuela','à l’école'],['la biblioteca','à la bibliothèque'],['la farmacia','à la pharmacie'],
    ['el parque','au parc'],['el cine','au cinéma'],['el gimnasio','à la salle de sport']
  ]){
    add('Voy '+('a '+place).replace(/^a el /,'al ')+'.','Je vais '+fr+'.');
    add('Estoy en '+place+'.','Je suis '+fr+'.');
  }
  for(const [es,fr] of [['hielo','glaçons'],['azúcar','sucre']]){
    add('Quiero un jugo sin '+es+'.','Je voudrais un jus sans '+fr+'.');
    add('Quiero un jugo con '+es+'.','Je voudrais un jus avec '+(es==='hielo'?'des ':'du ')+fr+'.');
  }
  for(const [es,fr] of [['unos zapatos','des chaussures'],['unos libros','des livres'],
    ['unas galletas','des biscuits'],['unas flores','des fleurs']]){
    add('Quiero comprar '+es+'.','Je voudrais acheter '+fr+'.');
    add('Busco '+es+'.','Je cherche '+fr+'.');
  }
  add('No encuentro las llaves.', 'Je ne trouve pas les clés.');
  add('¿Dónde están las llaves?', 'Où sont les clés ?');
  add('Compré los pasajes ayer.', 'J’ai acheté les billets hier.');
  add('Tengo los pasajes.', 'J’ai les billets.');
  add('No salimos por la lluvia.', 'On ne sort pas à cause de la pluie.');
  add('No voy por el frío.', 'Je n’y vais pas à cause du froid.');
  add('Corro con el club.', 'Je cours avec le club.');
  add('Entreno con el club los sábados.', 'Je m’entraîne avec le club le samedi.');
}

// Index by surface on first use. Only inspect local readings for the
// requested words. Neither learner answers nor private cards enter the bank.
let bank;
function models(){
  if(bank)return bank;
  const pairs=new Map(),byWord=new Map(),heads=new Set();
  const cards=[...uniqueCards,...sentenceTerms,...supplemental];
  function add(es,fr,card,index=0){
    if(!es || !fr || /[_@#]|calabacín/u.test(es) || /[_@#]/u.test(fr))return;
    const key=lower(es)+'|'+lower(fr);
    if(pairs.has(key))return;
    const row={es,fr,card,index};
    pairs.set(key,row);
    for(const word of new Set(words(es))){
      if(!byWord.has(word))byWord.set(word,[]);
      byWord.get(word).push(row);
    }
  }
  clocks(add);
  structures(add);
  for(const card of cards){
    if(metadata(card).pos==='Nom' && !card.es.includes('calabacín')){
      const [article,head]=words(card.es);
      const i=articles.indexOf(article);
      if(i>=0 && head)heads.add((i%4)+' '+head);
    }
    add(card.example,card.translation,card);
    card.moreExamples?.forEach(([es,fr],i)=>add(es,fr,card,i+1));
    expand(card,add);
  }
  for(const lesson of lessons)for(const item of lesson.items)add(item.es,item.fr);
  for(const head of ['los libros','las flores','el club','las llaves','los pasajes']){
    const [article,noun]=words(head);
    heads.add(articles.indexOf(article)+' '+noun);
  }
  bank={pairs,byWord,heads};
  return bank;
}

function preposition(word,before,after,reading,fr){
  if(word==='a' || word==='al'){
    if(reading?.es==='a')return 'destination';
    if(reading?.es==='ir a')return 'future';
    if(/(?:^| )(?:frente|junto)$/u.test(before))return before.split(' ').at(-1);
    if(after.startsWith('qué hora'))return 'question';
  }
  if(word==='en'){
    if(/(?:^| )(?:estoy|estás|está|estamos|están|estar|vivo|vive|vives|vivimos|viven|nos vemos|te espero)$/u.test(before)
       && /^(?:(?:el|la|los|las|un|una|mi|su|tu) |(?:bogotá|cali|medellín|cartagena|colombia|canadá|casa|clase)(?: |$))/u.test(after))return 'location';
    if(/^(?:bus|metro|taxi|tren|carro|avión|bicicleta|moto)(?: |$)/u.test(after))return 'transport';
    if(/(?:^| )(?:pienso|piensas|piensa|pensamos|piensan|pensar)$/u.test(before))return 'pensar';
  }
  if(word==='con' || word==='sin'){
    if(/^(?:hielo|leche|azúcar|gas|carne|queso|pollo|tomate|limón|sal|alcohol|cebolla)(?: |$)/u.test(after))return 'ingredient';
    if(/^(?:(?:mi|mis|tu|tus|su|sus|el|la|los|las|un|una) )?(?:amig[oa]s?|familia|club|grupo|mamá|papá|herman[oa]s?|padres|compañer[oa]s?|ella|él|ellos|ellas|nosotros|ustedes|ana|sara|juan)(?: |$)/u.test(after))return 'company';
  }
  if(word==='de' || word==='del'){
    const fixed=before.match(/(?:^| )(cerca|lejos|antes|después|detrás|al lado|delante|dentro)$/u);
    if(fixed)return fixed[1];
    if(nounLink(before,after,word))return 'nounLink';
    if(/(?:^| )(?:soy|eres|somos|son|vengo|vienes|venimos)$/u.test(before) &&
      /^(?:cali|bogotá|medellín|colombia|canadá|méxico|cartagena)(?: |$)/u.test(after))return 'origin';
  }
  if(word==='por'){
    if(before.endsWith('gracias'))return 'thanks';
    if(/^(?:el tráfico|la lluvia|el frío)(?: |$)/u.test(after) && (!fr || /à cause d/iu.test(fr)))return 'cause';
    if(after.startsWith('favor'))return 'polite';
    if(/^la (?:mañana|tarde|noche)(?: |$)/u.test(after))return 'time';
    if(reading?.fr==='par / dans (trajet)')return 'route';
  }
  if(word==='para'){
    if(resolveVerb(after.split(' ')[0]))return 'purpose';
    if(/^(?:mí|ti|ella|él|usted|ellos|nosotros)(?: |$)/u.test(after))return 'recipient';
  }
  if(word==='desde'){
    if(/^(?:enero|marzo|ayer|anoche|entonces|niño|esta mañana|mi infancia|el martes)(?: |$)/u.test(after))return 'since';
    if(/^(?:aquí|el mirador|el barco|el puerto|el hotel|el puente|el muelle|cartagena)(?: |$)/u.test(after))return 'from';
  }
  if(word==='hasta' && /^(?:la|el) (?:plaza|aeropuerto|parque|cascada|pueblo|frontera|hotel|estadio|costa|centro|meta)(?: |$)/u.test(after))return 'endpoint';
  if(word==='hacia' && /^(?:la|el) /u.test(after))return 'direction';
  if(word==='entre' && /(?:^| )queda$/u.test(before))return 'between';
  if(word==='entre' && after==='series')return 'interval';
  if(word==='durante' && /^(?:la|el) /u.test(after))return 'during';
  if(word==='según' && after.startsWith('mi '))return 'according';
}

// Require a reviewed slot or the exact contextual sense and a matching
// French cue. A spelling alone cannot link a bank to a bench or a ticket
// to an entrance. The same form of a verb can belong to different tenses.
function lexical(source,token,reading,fr){
  const word=lower(token.word),before=plain(token.before),after=plain(token.after);
  // A literal French match can still hide a second sense in both languages.
  if(word==='café'){
    if(!fr || !/\bcafé(?!\p{L})/iu.test(fr))return;
    if(/(?:^| )(?:trabajo en|ir a|cita con \p{L}+ en|conversación en) (?:un|el)$/u.test(before) || /^(?:sigue abierto|nuevo en)/u.test(after))return 'venue';
    if(/(?:^| )(?:tomo|tomamos|quiero|quieres|pido|servir|gusta|prefiero|probar)(?: un| el)?$/u.test(before) ||
       /^(?:con leche|sin azúcar|frío|está muy (?:caliente|dulce|amargo|fuerte|suave))(?: |$)/u.test(after))return 'drink';
    return;
  }
  if(word==='máquina' && after.startsWith('para lavar'))return;
  if(word==='mano' && (before.endsWith('una') || before.endsWith(' a')))return;
  if(word==='club' && /(?:^| )con el$/u.test(before) && /\bclub\b/iu.test(fr))return 'club';
  if(source?.card){
    const {card,index,es,fr:translation}=source;
    const focus=slot({...card,example:es,translation},index);
    if(focus && ['Nom','Adjectif','Adverbe','Numéral','Verbe','Conjonction'].includes(focus.pos) &&
       words(focus.answer).includes(lower(token.word)))return keyFor(card);
  }
  const card=reading.card || reading.hint;
  if(!card?.fr || !fr)return;
  const pos=card.pos || metadata(card).pos;
  if(!['Nom','Adjectif','Adverbe','Numéral','Conjonction'].includes(pos))return;
  const gloss=plain(card.fr.replace(/ \(.+$/u,'').replace(/^(?:(?:le|la|les|des|une?) |l’)/u,''));
  if(gloss && (' '+plain(fr)+' ').includes(' '+gloss+' '))return keyFor(card);
}

function classify({es,fr},index,target){
  const word=lower(target),before=es.slice(0,index),after=es.slice(index+target.length);
  const token={word:target,before,after};
  const phrases=new Set();
  const time=timeSpans(es,phrases).get(index);
  if(time){
    for(const pair of phrases)if(pair.components.includes(time.card)){
      if(pair.kind==='clock'){
        const quarter=(word==='y' || word==='menos') && /^\s+cuarto\b/iu.test(after);
        return 'clock:'+pair.components[0].es+(quarter?':quarter':'');
      }
      return 'word:'+pair.kind+':'+time.card.es;
    }
  }
  const left=plain(before),right=plain(after);
  const i=articles.indexOf(word);
  if(i>=0){
    // « Él la firma » and « la firma del cliente » have different roles.
    if(['la','las','los'].includes(word) && /(?:^| )(?:se|me|te|nos|yo|tú|él|ella|usted|ellos|ellas|ustedes)$/u.test(left))return;
    if(models().heads.has((i%4)+' '+right.split(' ')[0]) && /^\s+\p{L}/u.test(after))return 'article:'+(i<4?'definite':'indefinite');
    return;
  }
  const reading=wordReading(token);
  if(/^(?:a|al|en|de|del|con|sin|por|para|desde|hasta|hacia|entre|durante|según)$/u.test(word)){
    const role=preposition(word,left,right,reading.hint || reading.card,fr);
    return role && 'preposition:'+role;
  }
  const source=fr && models().pairs.get(lower(es)+'|'+lower(fr));
  const sense=lexical(source,token,reading,fr);
  if(sense)return 'word:'+sense;
}

function identify(row){
  if(typeof row?.cue!=='string' || typeof row.target!=='string' || !/^\p{L}+$/u.test(row.target) ||
     row.cue.split('___').length!==2 || row.fr!=null && typeof row.fr!=='string')return;
  const [before,after]=row.cue.split('___');
  if(/[\p{L}\p{N}_]$/u.test(before) || /^[\p{L}\p{N}_]/u.test(after))return;
  const es=before+row.target+after;
  const role=classify({es,fr:row.fr},before.length,row.target);
  if(role)return {role,es,word:lower(row.target)};
}

// A few homonyms have identical Spanish articles but different objects.
function articleNoun(row){
  const head=words(row.cue.split('___')[1])[0];
  const fr=plain(row.fr || '');
  if(head==='entrada')return head+(/billet|ticket/u.test(fr)?' ticket':fr.includes('entrée')?' door':'');
  if(head==='banco')return head+(fr.includes('banque')?' bank':fr.includes('banc')?' bench':'');
  return head;
}

const byRole=new Map();
function candidates(word,role){
  if(!byRole.has(word)){
    const groups=new Map();
    for(const source of models().byWord.get(word) || []){
      const {es,fr}=source;
      const hits=[...es.matchAll(/[\p{L}\p{N}]+/gu)].filter(m=>fold(m[0])===fold(word));
      if(hits.length!==1 || lower(hits[0][0])!==word)continue;
      const [{index,0:target}]=hits;
      const kind=classify(source,index,target);
      if(!kind)continue;
      const cue=es.slice(0,index)+'___'+es.slice(index+target.length);
      if(!groups.has(kind))groups.set(kind,[]);
      const item={cue,target,fr};
      groups.get(kind).push(item);
      if(kind.startsWith('article:')){
        const noun=kind+':'+articleNoun(item);
        if(!groups.has(noun))groups.set(noun,[]);
        groups.get(noun).push(item);
      }
    }
    for(const [key,list] of groups){
      if(!key.startsWith('clock:'))list.sort((a,b)=>a.cue.length-b.cue.length);
    }
    if(groups.size)byRole.set(word,groups);
    else return [];
  }
  return byRole.get(word).get(role) || [];
}

export const repairRole=row=>identify(row)?.role;

export function repairFamily(row){
  return identify(row)?.role.split(':')[0];
}

export function repairVariants(row){
  const origin=identify(row);
  if(!origin)return [];
  const {word,role,es}=origin;
  const seen=new Set([plain(es)]);
  const result=[];
  // Gender belongs to this noun. A different noun is only a contrast.
  const options=candidates(word,role.startsWith('article:')?role+':'+articleNoun(row):role);
  for(const candidate of options){
    const key=plain(candidate.cue.replace('___',candidate.target));
    if(seen.has(key))continue;
    seen.add(key);
    result.push({...candidate});
    if(result.length===12)break;
  }
  return result;
}

// A contrast is a separate practice question, never evidence for the
// original missing form. Keep clock and meeting articles in their frames.
export function repairContrasts(row){
  const origin=identify(row);
  if(!origin)return [];
  const {role,word}=origin;
  let alternatives=[];
  if(role.startsWith('clock:') && ['la','las'].includes(word))alternatives=['la','las'];
  if(role.endsWith(':quarter'))alternatives=['y','menos'];
  if(role.startsWith('article:')){
    const i=articles.indexOf(word);
    // Vary number first, then gender, within the same article series.
    const series=articles.slice(i<4?0:4);
    const k=i%4;
    alternatives=[series[(k+2)%4],series[k%2?k-1:k+1],series[3-k]];
  }
  if(role==='preposition:ingredient')alternatives=['con','sin'];
  if(['preposition:cause','preposition:purpose'].includes(role))alternatives=['por','para'];
  if(['preposition:destination','preposition:location'].includes(role))
    alternatives=['a','al','en'];
  return alternatives.filter(w=>w!==word).flatMap(w=>{
    const preps={a:'destination',al:'destination',en:'location',por:'cause',para:'purpose'};
    const kind=preps[w]?'preposition:'+preps[w]:role;
    return candidates(w,kind).slice(0,2).map(c=>({...c}));
  });
}
