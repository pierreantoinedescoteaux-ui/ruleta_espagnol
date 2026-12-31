// Node authoring only. The demonstration consumes finite reviewed strings.
import {conjugate} from '../../js/conjugate.js';
import {VERBS} from '../../js/verbs.js';
import {topics} from '../../js/catalog.js';
import {nouns} from './nouns.mjs';
import {fits} from './relations.mjs';

const people={
  je:{index:0,subject:['','yo'],pronoun:'me',strong:'a mí',go:'je vais',want:'j’ai'},
  tu:{index:1,subject:['','tú'],pronoun:'te',strong:'a ti',go:'tu vas',want:'tu as'},
  nous:{index:3,subject:['','nosotros','nosotras'],pronoun:'nos',strong:'a nosotros',go:'nous allons',want:'nous avons'}
};
const times={'-':'',ahora:'maintenant',mañana:'demain',hoy:'aujourd’hui',después:'ensuite',
  'esta noche':'ce soir','si llueve':'s’il pleut','si hace frío':'s’il fait froid'};
const pluralGloss={'los libros':'les livres','los conciertos':'les concerts','las arepas':'les arepas'};
const gloss=es=>pluralGloss[es]??topics.flatMap(t=>t.items).find(c=>c.es===es)?.fr;
const regular=new Set(['gustar','encantar','probar','quitar','correr','entrenar','viajar','caminar','bailar','nadar','cocinar','descansar']);
export function inflect(inf,tense,index) {
  const verb=VERBS.find(v=>v.inf===inf)??(regular.has(inf)?{inf}:null);
  if(!verb)throw Error('Unverified verb '+inf);
  return conjugate(verb,tense)[index];
}
const shades={negro:'noir',rojo:'rouge',blanco:'blanc'};
const plural=es=>/^(las|los) /.test(es);
function describe(es,color) {
  const fr=gloss(es);
  if(!fr)return;
  if(color==='-')return {es,fr};
  if(!shades[color])return;
  const feminine=/^(la|las|una) /.test(es);
  const femFr=/^(la|une) /.test(fr)||['les chaussures','les bottes'].includes(fr);
  const esColor=(feminine?color.slice(0,-1)+'a':color)+(plural(es)?'s':'');
  const adj=shades[color];
  const frColor=(femFr&&!adj.endsWith('e')?adj==='blanc'?'blanche':adj+'e':adj)+(fr.startsWith('les ')?'s':'');
  return {es:es+' '+esColor,fr:fr+' '+frColor};
}

const words=(...xs)=>xs.filter(Boolean).join(' ');
const distinct=xs=>[...new Set(xs)];
function timed(row,person,phrases) {
  const time=row.time==='-'?'':row.time;
  return distinct(phrases.flatMap(phrase=>person.subject.flatMap(s=>[
    words(time,s,phrase),words(s,phrase,time)
  ])));
}
function cue(time,text) {
  return times[time]?times[time]+', '+text:text;
}
function plan(row,p) {
  const {verb,argument,modifier,time}=row;
  const action={ponerse:'mettre',quitarse:'enlever',probarse:'essayer',comprar:'acheter',comer:'manger'}[verb];
  if(!action||!(time in times))return;
  const item=describe(argument,modifier);
  if(!item)return;
  const personal=verb.endsWith('se');
  const base=personal?verb.slice(0,-2):verb;
  const go=inflect(base,'irA',p.index);
  const segments=personal?[p.pronoun+' '+go,go+p.pronoun]:[go];
  const future=words(personal?p.pronoun:'',inflect(base,'fut',p.index));
  const reason=row.id.startsWith('c');
  const es=reason?words('porque',p.pronoun,plural(argument)?'gustan':'gusta'):'';
  const fr=reason?'parce que '+(row.person==='je'?'j’aime':row.person+' '+(row.person==='tu'?'aimes':'aimons'))+' ça':'';
  const forms=phrases=>timed(row,p,phrases.map(v=>words(v,item.es,es)));
  return {skill:personal?'reflexive':'future',
    fr:cue(time,words(p.go,action,item.fr,fr)),models:forms(segments),bypass:forms([future]),
    // A perfectly possible transitive use of poner is not a proved grammar mistake.
    clarify:personal?forms([go]):[],badAgreement:[],
    contrast:personal?{gap:words('___',go,item.es,es),answer:p.pronoun,options:['me','te','nos']}:null};
}
function preference(row,p) {
  const {verb,argument,time}=row, item=gloss(argument);
  if(!item||!['gustar','encantar'].includes(verb)||!['ayer','present'].includes(time))return;
  const past=time==='ayer', many=plural(argument);
  const form=number=>inflect(verb,past?'pret':'pres',number?4:2);
  const render=v=>{
    const clause=words(p.pronoun,v,argument);
    const parts=[clause,words(p.strong,clause),words(argument,p.pronoun,v)];
    return past?parts.flatMap(a=>['ayer '+a,a+' ayer']):parts;
  };
  const love=verb==='encantar';
  const french={je:love?'j’adore':'j’aime',tu:love?'tu adores':'tu aimes',nous:love?'nous adorons':'nous aimons'};
  const auxiliary={je:'j’ai',tu:'tu as',nous:'nous avons'};
  const start=past?words('hier,',auxiliary[row.person],love?'adoré':'aimé'):french[row.person];
  return {skill:love?'encantar':past?'gustar-past':'gustar-number',fr:words(start,item),
    models:render(form(many)),bypass:[],clarify:[],badAgreement:render(form(!many)),
    contrast:{gap:words(past?'ayer':'',p.pronoun,'___',argument),answer:form(many),
      options:['pres','pret'].flatMap(t=>[2,4].map(i=>inflect(verb,t,i)))}};
}
function desire(row,p) {
  const {argument,time}=row;
  if(!(time in times)||!gloss(argument))return;
  const activity=argument==='descansar'?{je:'me reposer',tu:'te reposer',nous:'nous reposer'}[row.person]:gloss(argument);
  const core=words(inflect('tener','pres',p.index),'ganas de',argument);
  return {skill:'desire',fr:cue(time,words(p.want,'envie de',activity)),
    models:timed(row,p,[core]),bypass:timed(row,p,[words(p.pronoun,'dan ganas de',argument)]),
    clarify:[],badAgreement:[]};
}
export function realize(row,extension) {
  const person=people[row.person];
  if(!person)return;
  if(row.time==='ongoing')return extension?.(row,person);
  if(['gustar','encantar'].includes(row.verb))return preference(row,person);
  if(row.verb==='tener ganas de')return desire(row,person);
  const role=row.verb.endsWith('se')?'wear':'produce';
  const noun=nouns.find(n=>n.es===row.argument);
  if(noun?.role!==role||!fits(noun))return;
  return plan(row,person);
}
