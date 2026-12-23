// Optional portable review, rendered from course cards and actual scene draws.
// No service worker, network, answer collection or progress store.
import {usageNotes} from '../js/meaning-map.js';
import {conceptCards} from '../js/connections.js';
import {wordLinks} from '../js/word-links.js';
import {generateScenario,scenariosFor} from '../js/scenario-engine.js';
import {load} from '../js/store.js';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const version=readFileSync(new URL('../sw.js',import.meta.url),'utf8').match(/ruleta-v([\d.]+)/)[1];
const state=load();
const term=({es,fr})=>({es,fr});
const pairs=Object.entries(usageNotes).map(([key,note])=>{
  const cards=conceptCards(key);
  assert.equal(cards.length,2,key);
  return {key,note,cards:cards.map(c=>{
    const {label,related}=wordLinks(c,state);
    return {...term(c),label,related:related.slice(0,3).map(term)};
  })};
});
function capture(id,indices,answers){
  const [def]=scenariosFor(id);
  const scene=generateScenario(def,{indices:{q0_0:0,...indices},random:()=>0});
  const turns=[];
  for(const i of answers){
    turns.push(term(scene.turn.prompt),term(scene.turn.options[i]));
    const result=scene.choose(i);
    if(result.reply)turns.push(term(result.reply));
  }
  assert.equal(turns.length,2*answers.length+1);
  assert.ok(turns.every(t=>t.es && t.fr && !/[{}]/.test(t.es+t.fr)));
  return turns;
}
const scenes={};
for(const kind of ['backpack','wallet','password'])for(const variant of [0,1]){
  for(const theft of [0,1]){
    const lost=kind!=='password';
    const lines=lost ?
      capture('theme-60',{item:0,item2:1,wording:variant?1:2},[theft,kind==='wallet'?1:0,1,0]):
      capture('theme-62',{wording:variant},[0,0,0,0]);
    scenes[[kind,variant,theft]]=lines;
  }
}
const payload=JSON.stringify({pairs,scenes}).replaceAll('<','\\u003c');
console.log(`<!doctype html>
<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ruleta · Un sens, plusieurs mots</title>
<style>
*{box-sizing:border-box}html{background:#fff8eb;color:#382139;font:16px/1.45 system-ui,sans-serif}body{max-width:740px;margin:0 auto;padding:18px 16px 30px}
header,.bar,.pair,label,.step{display:flex;align-items:center;justify-content:space-between;gap:8px}
header{padding-bottom:12px;border-bottom:1px solid #e2d0c6}header b{font-size:21px;letter-spacing:-1px}header small{font-size:13px}
h1{font-size:clamp(25px,6.5vw,34px);line-height:1.15;letter-spacing:-1px;margin:24px 0 8px}h2{margin:4px 0 10px;font-size:18px}
p{margin:5px 0 14px}button,select{cursor:pointer;border:1px solid #dfd1c3;border-radius:14px;background:white;font:inherit;font-size:15px;font-weight:680;color:inherit;min-height:46px;padding:8px 12px}
select{width:100%;max-width:100%;padding-left:14px}button:focus-visible,select:focus-visible{outline:3px solid #bf4165;outline-offset:2px}
.bar button{flex:1;min-width:0}.bar{margin:16px 0}.bar [aria-pressed=true]{background:#00685e;color:white;border-color:#00685e}
.card{background:#fff;border:1px solid #edddca;border-radius:20px;box-shadow:0 3px #efdfca;padding:16px;margin:14px 0}
.tag{display:block;font-size:12px;font-weight:800;color:#00685e;text-transform:uppercase;letter-spacing:1.4px;margin-bottom:6px}
.term{font-weight:800;font-size:clamp(24px,5vw,31px);line-height:1.2}#prompt{margin:12px 0;color:#382139}
#toggle{width:100%;border-color:#fec945;background:#ffcf4d}#solution{margin-top:16px}#solution strong{color:#00685e}
.step button{min-width:48px}.step{margin-top:14px}.word{padding:10px 0;border-top:1px solid #efe4d6}.word b,.msg b{display:block}
.msg{width:90%;max-width:455px;background:white;border:1px solid #ebdecf;padding:12px 14px;border-radius:18px 18px 18px 4px;margin:9px 0}
.msg.you{margin-left:auto;background:#d7f1eb;border-color:#b4ded6;border-radius:18px 18px 4px}.msg small{display:block;color:#5d4a54;margin-top:4px;font-size:14px}
mark{background:#ffe38d;color:#39223b;padding:0 1px}.muted,footer{color:#685665;font-size:14px}footer{margin-top:24px;text-align:center}label{justify-content:flex-start;min-height:42px}input{width:22px;height:22px;accent-color:#00685e}
#objects{margin-top:10px}.bar button{padding:8px 4px}.step strong{font-size:14px}#note{margin-top:12px;margin-bottom:2px}#talk .bar{margin:8px 0}
</style>
<header><b>Ruleta</b><small>Version ${version} · Aperçu</small></header>
<h1>Un sens, plusieurs mots</h1>
<p id="intro"></p>
<nav class="bar" aria-label="Exemples"><button id="words" aria-pressed="true">Vocabulaire</button><button id="chat" aria-pressed="false">Dialogues</button></nav>
<section id="book">
<select id="pick" aria-label="Choisir le mot"></select>
<div class="card"><span class="tag">À toi de jouer</span><span>Comment le dire autrement ?</span>
<div id="prompt"></div><button id="toggle" aria-expanded="false">Voir la réponse</button>
<div id="solution" hidden aria-live="polite"><div id="alt"></div><p id="note"></p></div>
<div class="step"><button id="prev" aria-label="Précédent">←</button><strong id="count"></strong><button id="next" aria-label="Suivant">→</button></div></div>
<section id="neighbors" class="card"><span class="tag">À découvrir</span><h2 id="category"></h2><div id="list"></div></section>
</section>
<section id="talk" hidden>
<select id="objects" aria-label="Situation"><option value="backpack">Objets perdus · Sac à dos</option><option value="wallet">Objets perdus · Portefeuille</option><option value="password">Internet · Mot de passe</option></select>
<div class="bar" id="incident"><button id="a">Perte</button><button id="b">Vol</button></div>
<div class="bar"><button id="left"></button><button id="right"></button></div>
<label><input type="checkbox" id="french">Afficher le français</label><div id="lines" aria-live="polite"></div></section>
<footer>Exemples tirés du jeu · Ta progression reste inchangée.</footer>
<script>
const {pairs,scenes}=${payload};
const el=id=>document.getElementById(id);
let ix=0,variant=0,theft=0;
const add=(box,tag,text,cls)=>{
  const child=document.createElement(tag);
  child.textContent=text;
  if(cls)child.className=cls;
  box.append(child);return child;
};
function display(box,c){
  box.replaceChildren();
  add(box,'strong',c.es,'term').lang='es';add(box,'div',c.fr,'muted');
}
function reveal(on){
  el('solution').hidden=!on;el('toggle').setAttribute('aria-expanded',on);
  el('toggle').textContent=on?'Masquer':'Voir la réponse';
}
for(const [i,pair] of pairs.entries())
  el('pick').add(new Option(pair.cards[0].es+' · '+pair.cards[0].fr,i));
function show(i){
  ix=(i+pairs.length)%pairs.length;el('pick').value=ix;
  const {cards:[c,alt],note}=pairs[ix];
  display(el('prompt'),c);display(el('alt'),alt);reveal(false);
  el('note').textContent=note;el('count').textContent=(ix+1)+' / '+pairs.length;
  el('neighbors').hidden=!c.related.length;el('category').textContent=c.label;
  el('list').replaceChildren();
  for(const w of c.related){
    const line=add(el('list'),'div','','word');
    add(line,'b',w.es).lang='es';add(line,'span',w.fr);
  }
}
function select(a,b,v){
  el(a).setAttribute('aria-pressed',!v);el(b).setAttribute('aria-pressed',!!v);
}
function dialogue(){
  const kind=el('objects').value;
  el('incident').hidden=kind==='password';
  el('incident').style.display=kind==='password'?'none':'flex';
  const choices={backpack:['el morral','la mochila'],wallet:['la billetera','la cartera'],password:['la contraseña','la clave']}[kind];
  el('left').textContent=choices[0];el('right').textContent=choices[1];
  select('a','b',theft);select('left','right',variant);
  el('lines').replaceChildren();
  for(const [i,line] of scenes[[kind,variant,theft]].entries()){
    const msg=add(el('lines'),'div','',i%2?'msg you':'msg');
    const sentence=add(msg,'b','');sentence.lang='es';
    const target=choices[variant]+(kind==='password'?'':variant||kind==='wallet'?' negra':' negro');
    const parts=line.es.split(target);
    sentence.append(parts[0]);
    for(const part of parts.slice(1)){add(sentence,'mark',target);sentence.append(part)}
    if(el('french').checked)add(msg,'small',line.fr);
  }
}
function tab(chat){
  el('intro').textContent=chat?'Change de mot et suis les répliques surlignées.':'Trouve une autre expression en espagnol, puis compare les usages.';
  select('words','chat',chat);el('book').hidden=chat;el('talk').hidden=!chat;if(chat)dialogue();
}
el('words').onclick=()=>tab(false);el('chat').onclick=()=>tab(true);
el('toggle').onclick=()=>reveal(el('solution').hidden);el('pick').onchange=e=>show(+e.target.value);
el('prev').onclick=()=>show(ix-1);el('next').onclick=()=>show(ix+1);
el('a').onclick=()=>{theft=0;dialogue()};el('b').onclick=()=>{theft=1;dialogue()};
el('left').onclick=()=>{variant=0;dialogue()};el('right').onclick=()=>{variant=1;dialogue()};
el('objects').onchange=el('french').onchange=dialogue;
show(0);tab(false);
</script></html>`);
