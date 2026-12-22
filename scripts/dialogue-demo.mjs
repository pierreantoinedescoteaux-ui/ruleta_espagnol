// Run from the checkout with node scripts/dialogue-demo.mjs > conversations.html.
// Nothing from the learner profile goes into this standalone comparison.
import { createMeeting, outingScenario, levels } from '../js/meeting-engine.js';
import { training } from './outing-sample.mjs';

const seed=n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
const banks=[createMeeting,outingScenario(training)];
const samples=banks.map(start=>{
  let previous;
  return Array.from({length:6},(_,n)=>{
    const rows=levels.map((_,level)=>{
      const scene=start({level,length:5,previous,random:seed(99+n*1379)});
      const dialogue=[];
      while(scene.turn){
        const {prompt,options}=scene.turn;
        const index=level===3 && !dialogue.length ? 2 : [1,1,0,1,0][dialogue.length];
        const {reply}=scene.choose(index);
        dialogue.push([prompt,options[index]]);
        if(!scene.turn)dialogue.push([reply]);
      }
      return {dialogue,indices:scene.indices};
    });
    previous=rows[0].indices;
    return rows.map(r=>r.dialogue);
  });
});
console.log(`<!doctype html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ruleta • Se revoir</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#29192a;color:#fff8e8;font:1rem/1.4 system-ui,sans-serif}
main{max-width:660px;margin:auto;padding:22px 14px}h1{font-size:2rem;margin:0 0 8px;letter-spacing:-.04em}
small{color:#f6bbd3}nav{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
button,select{appearance:none;font:inherit;font-weight:650;border:0;padding:10px;border-radius:13px;cursor:pointer;color:#29192a;background:#fff8e8;min-height:44px}
button[aria-pressed=true]{background:#7ee0cb}select{flex:1;min-width:130px}#roll{background:#ffcd4a}article{padding:13px;border-radius:20px;background:#fff8e8}
p{margin:0 0 10px}div{color:#29192a;border-radius:15px 15px 15px 4px;max-width:93%;width:fit-content;margin:6px 0;padding:10px 14px;background:#cef1e9}
.mine{border-radius:15px 15px 4px 15px;margin:6px 0 15px auto;background:#ffe59f}b{display:block}span{display:block;font-size:.89rem}
footer{margin:13px 3px;font-size:.84rem;color:#ffdbec}
</style><main><small>RULETA &nbsp; / &nbsp; COMPARAISON</small><h1>Se revoir</h1>
<nav id="topic"><button>Sortie</button><button>Course à pied</button></nav>
<nav><select aria-label="Niveau">${levels.map((v,i)=>'<option>'+(i+1)+' · '+v+'</option>').join('')}</select>
<button id="roll">Autre variante ↻</button></nav>
<p id="status" role="status"></p><article></article>
<footer>Six tirages par thème, avec le même moteur de dialogue que dans Ruleta. Change de niveau pour comparer les étapes d’un même rendez-vous. En jaune, les répliques de l’élève.</footer></main>
<script>
const bank=${JSON.stringify(samples).replaceAll('<','\\u003c')};
const topics=[...document.querySelectorAll('#topic button')], level=document.querySelector('select');
let t=0,v=0;
function show(){
 const box=document.querySelector('article');box.replaceChildren();
 topics.forEach((button,i)=>button.setAttribute('aria-pressed',t===i));
 document.querySelector('#status').textContent=(v+1)+' / 6 · '+['Confirmer un plan','Proposer et négocier','Corriger un malentendu','Changer le programme'][level.selectedIndex];
 for(const pair of bank[t][v][level.selectedIndex])pair.forEach((turn,i)=>{
 const row=document.createElement('div'), es=document.createElement('b'),fr=document.createElement('span');
 if(i)row.className='mine';es.lang='es';es.textContent=turn.es;fr.textContent=turn.fr;row.append(es,fr);box.append(row);
 });
}
topics.forEach((button,i)=>button.onclick=()=>{t=i;show()});level.onchange=show;
document.querySelector('#roll').onclick=()=>{v=(v+1)%6;show()};show();
</script></html>`);
