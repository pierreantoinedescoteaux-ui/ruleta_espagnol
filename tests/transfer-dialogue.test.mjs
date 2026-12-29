import test from 'node:test';
import assert from 'node:assert/strict';
import {goals} from '../js/scenario-data.js';
import {generateScenario,scopedTask} from '../js/scenario-engine.js';
import {load,exportData,importData} from '../js/store.js';
import {topicEntry} from '../js/topics.js';
import {progression} from '../js/levels.js';
import {createFlow} from '../js/flow.js';
import {keyFor} from '../js/stars.js';
import {dialogueList,openScenario} from '../js/topic-study.js';
import {matchIntent} from '../js/exchange-ui.js';
import {replyForms} from '../js/phrase-variants.js';
import {conversationShelves,dialogueFinder} from '../js/word-home.js';
import {fold} from '../js/choices.js';
import {slotCards} from '../scripts/slot-cards.mjs';

const defs=goals.flatMap(({pack,scenarios})=>scenarios.filter(d=>d.transfer).map(d=>({...d,pack})));
const byId=new Map(defs.map(d=>[d.id,d]));
test('R242 · every reviewed Bronze meaning opens its own decision with one compatible alternative',()=>{
  assert.equal(byId.size,defs.length);
  const unique=new Set();
  for(const d of defs){
    const st=load(),{topic,authored}=topicEntry(d.pack,st),p=progression(topic,st);
    const available=dialogueList(topic,p).find(x=>x.id===d.id);
    assert.equal(available?.allowed.length,d.slots.x.length,d.id);
    const f=createFlow(d.pack,st,{...p.scope(),social:topic.social},authored?null:topic);
    for(const {source} of d.slots.x){
      const card=p.scope().cards.find(c=>keyFor(c)===keyFor(source));
      assert.ok(card,d.id+' '+source.es);
      unique.add(d.pack+keyFor(card));
      assert.equal(scopedTask(d,c=>keyFor(c)===keyFor(source)),null);
      const plan=f.followUp('recall',[card]);
      assert.equal(plan?.scenario?.id,d.id,card.es);
      const scene=openScenario(st,plan.scenario,0,false,()=>{});
      assert.equal(keyFor(d.slots.x[scene.indices.x].source),keyFor(card));
      assert.deepEqual(scene.choose(0,scene.turn.options[0].es).hits,[card.es],d.id);
    }
  }
  assert.ok(unique.size>=342);
  assert.deepEqual(slotCards({es:'a la una',fr:'à quatre heures'}).filter(x=>x.es==='a la una'),[]);
});
test('R242 · all ordered pairs, follow-up rotations, alternatives, role credit and partner replies',()=>{
  let paths=0;
  for(const d of defs){
    const second=new Map();
    for(const [x,a] of d.slots.x.entries())for(const [x2,b] of d.slots.x.entries())if(x!==x2){
      assert.notEqual(a.cue.fr,b.cue.fr);
      for(let path=0;path<4;path++)for(const wording of [0,1]){
        const scene=generateScenario(d,{indices:{x,x2,wording,q0_0:path}});
        assert.ok([a,b].every(o=>scene.turn.instruction.includes(o.cue.fr)),d.id);
        const item=path%2?b:a;
        for(let i=0;i<2;i++){
          const t=scene.turn,choice=(path>>i)&1;
          if(!i && !path && !wording || i && !x && x2===1 && !path){
            for(const [j,o] of t.options.entries()){
              for(const v of replyForms(o))assert.equal(matchIntent(t,v),j,d.id+' '+v);
              assert.equal(matchIntent(t,o.es,[t.options[1-j].es]),-1);
            }
          }
          const said=t.options[choice].es;
          const r=scene.choose(choice,said);
          if(!i){
            assert.deepEqual(r.hits,[item.es],d.id+' '+said);
            assert.ok(scene.turn.prompt.es.startsWith(item.reply.es),d.id);
          }else{
            assert.ok(r.reply?.es && r.reply?.fr && !scene.turn);
            if(second.has(said))assert.equal(r.reply.es,second.get(said));
            second.set(said,r.reply.es);
          }
        }
        paths++;
      }
    }
    assert.equal(second.size,2,d.id);
  }
  assert.ok(paths>7000);
});
test('R243 · specific word search pins the opening, a saved turn takes precedence and a paired role survives',()=>{
  const st=load(),lookup=dialogueFinder(conversationShelves(st));
  for(const word of ['manzana','lápiz','bicicleta']){
    const results=lookup([fold(word)]).filter(x=>x.def.transfer && x.def.slots.x.some(v=>v.es.includes(word)));
    assert.ok(results.length,word);
    for(const {def,focus} of results){
      assert.ok(def.slots.x[focus].es.includes(word));
      const s=openScenario(st,{...def,forced:{x:focus}},0,false,()=>{},true);
      assert.equal(s.indices.x,focus);
      s.choose(0);s.checkpoint(0,{});
      const fresh=importData(exportData(st)),xp=fresh.xp;
      const resumed=openScenario(fresh,{...def,forced:{x:s.indices.x2}},0,true,()=>{},true);
      assert.deepEqual(resumed.turn,s.turn);
      assert.equal(fresh.xp,xp);
    }
  }
  const {topic}=topicEntry('theme-15',st),p=progression(topic,st);
  const cards=['el paradero','el asiento'].map(es=>p.scope().cards.find(c=>c.es===es));
  const next=createFlow(topic.id,st,{...p.scope(),social:topic.social},topic).followUp('recall',cards);
  assert.equal(next.role?.key,'transit');
  assert.deepEqual(next.batch,cards);
});
// Independent French-cue trial. The last utterance in each row changes a fact.
const trials=[
["theme-26-task-use-ride","a la una","a las cuatro y media","A la una.","Llego a las cuatro y media.","A las dos."],
["theme-27-task-use-table","uno","siete","Uno, por favor.","Siete puestos.","Dos."],
["theme-28-task-use-move","grande","pequeño","Quiero un apartamento grande.","Pequeño.","No quiero un apartamento pequeño."],
["theme-28-task-use-keys","la bicicleta","el carro","Prefiero ir en bicicleta.","En carro.","En autobús."],
["theme-37-task-use-cash","el banco","el cajero automático","Busco un banco.","Un cajero automático.","La casa de cambio."],
["theme-38-task-use-press","el científico","el periodista","Al científico.","Invitemos al periodista.","Al escritor."],
["theme-39-task-use-materials","el cuaderno","el lápiz","Necesito un cuaderno.","El lápiz, por favor.","La regla."],
["theme-56-task-use-schedule","por la mañana","por la tarde","Llego por la mañana.","En la tarde.","Después de cenar."],
["theme-14-task-use-missed","la carta","el jugo","Falta la carta.","El jugo.","El café."],
["theme-14-task-use-bill","la tarjeta","el efectivo","Con tarjeta.","En efectivo, por favor.","No pago con tarjeta."],
["theme-17-task-use-vessel","la taza","el vaso","En una taza.","En un vaso.","Una botella de agua."],
["theme-31-task-use-shopping","la manzana","la naranja","Una manzana.","Busco una naranja.","Una mandarina."],
["theme-36-task-use-rent","el alquiler","el propietario","¿Cuánto cuesta el alquiler?","El nombre del propietario.","La ubicación."],
["theme-41-task-use-bathroom","ducharse","afeitarse","Me falta ducharme.","Afeitarme.","Comer."],
["theme-51-task-use-pause","tengo sed","tengo hambre","Tengo sed.","Tengo hambre.","No tengo hambre."],
["theme-51-task-use-water","con gas","sin gas","Con gas.","Agua sin gas.","Con hielo."],
["theme-19-task-use-leg","la rodilla","la espalda","Me duele la rodilla.","En la espalda.","No me duele la espalda."],
["theme-21-task-use-farm","el perro","el gato","Busco a mi perro.","Mi gato.","Mi caballo."],
["run-task-use-calendar","después del trabajo","los domingos","Después del trabajo.","Los domingos.","El martes."],
["theme-33-task-use-detour","la ruta corta","la ruta larga","La corta.","Prefiero la ruta larga.","No quiero la ruta corta."],
["theme-34-task-use-destination","Colombia","Canadá","Colombia.","Me gustaría visitar Canadá.","Estados Unidos."],
["theme-35-task-use-season","la estación seca","la temporada de lluvias","La estación seca.","La temporada de lluvias.","Durante el invierno."],
["theme-60-task-use-bag","en la sala de espera","en la cafetería","En la sala de espera.","En la cafetería.","En el avión."],
["theme-61-task-use-tour","confirmar","cambiar","Quiero confirmar la visita.","Cambiar la fecha.","Cancelar la reserva."],
];
test('R243 · accept natural replies, decline incompatible facts and preserve exact word credit',()=>{
  assert.equal(trials.length,24);
  for(const [id,first,other,left,right,wrong] of trials){
    const d=byId.get(id),index=es=>d.slots.x.findIndex(s=>s.es===es);
    const s=generateScenario(d,{indices:{x:index(first),x2:index(other)}});
    assert.equal(matchIntent(s.turn,left),0,left);
    assert.equal(matchIntent(s.turn,right),1,right);
    assert.equal(matchIntent(s.turn,wrong),-1,wrong);
  }
  const d=byId.get('theme-39-task-use-materials');
  const pen=generateScenario(d,{indices:{x:d.slots.x.findIndex(s=>s.es==='el bolígrafo')}});
  assert.equal(matchIntent(pen.turn,'Un esfero.'),0);
  assert.equal(pen.choose(0,'Un esfero.').hits,undefined);
  const help=generateScenario(byId.get('theme-37-task-use-drawer'));
  help.choose(0);
  assert.equal(matchIntent(help.turn,'No, necesito ayuda.'),-1);
  assert.ok(matchIntent(help.turn,'No necesito ayuda.')>=0);
});
