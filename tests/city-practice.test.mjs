import test from 'node:test';
import assert from 'node:assert/strict';
import {topics} from '../js/catalog.js';
import {progression} from '../js/levels.js';
import {topicEntry} from '../js/topics.js';
import {conversationShelves,dialogueFinder} from '../js/word-home.js';
import {generateScenario,scopedTask} from '../js/scenario-engine.js';
import {load,exportData,importData} from '../js/store.js';
import {createFlow} from '../js/flow.js';
import {keyFor} from '../js/stars.js';
import {matchIntent} from '../js/exchange-ui.js';
import {openScenario,dialogueList} from '../js/topic-study.js';
import {replyForms} from '../js/phrase-variants.js';
import {fold} from '../js/choices.js';
import {localGloss,dictionaryGloss} from '../js/gloss.js';
import {cityDecisions} from '../js/city-decisions.js';
import {socialDecisions} from '../js/social-decisions.js';
import {grammarDecisions} from '../js/grammar-decisions.js';

const books=[...cityDecisions,...grammarDecisions,...socialDecisions];
const scenes=books.flatMap(({pack,scenarios})=>scenarios.map(def=>({...def,pack})));
const byId=new Map(scenes.map(def=>[def.id.replace(/^theme-/,'').replace('-task-','-'),def]));
function first(def,wording=0,x=0,prompt=0){
  return generateScenario(def,{indices:{x,x2:1-x,wording,q0_0:prompt,a0_0:0}});
}
function current(id,path=''){
  const s=first(byId.get(id));
  for(const bit of path)s.choose(Number(bit));
  return s;
}

test('R239 · the complete curriculum is playable from Parler and the book at every medal',()=>{
  const st=load(),rows=conversationShelves(st);
  assert.equal(new Set(rows.map(r=>r.id)).size,topics.length);
  assert.equal(books.length,16);
  assert.equal(byId.size,51);
  for(const row of rows){
    for(const level of [1,2,3]){
      const defs=row.defs.filter(d=>d.level===level);
      assert.ok(defs.length,row.title+' '+level);
      if(['feel','theme-18','theme-30','theme-50'].includes(row.id))assert.ok(defs.length>=2,row.id);
    }
  }
});
test('R239 · single recalled cards reach their exact opening in regular, authored and grammar topics',()=>{
  for(const def of scenes){
    const st=load(),{topic,authored}=topicEntry(def.pack,st),p=progression(topic,st);
    assert.ok(dialogueList(topic,p).some(x=>x.id===def.id),def.id);
    p.explore(def.level);
    const pool=def.slots.x;
    assert.equal(scopedTask(def,c=>keyFor(c)===keyFor(pool[0].source)),null);
    for(const {source} of pool){
      const flow=createFlow(topic.id,st,{...p.scope(),social:topic.social},authored?null:topic);
      const card=topic.items.find(c=>keyFor(c)===keyFor(source));
      const plan=flow.followUp('recall',[card]);
      assert.equal(plan?.scenario?.id,def.id,def.id+' '+card.es);
      const s=openScenario(st,plan.scenario,0,false,()=>{});
      assert.equal(keyFor(pool[s.indices.x].source),keyFor(card));
      assert.deepEqual(s.choose(0,s.turn.options[0].es).hits,[card.es],def.id);
    }
  }
  for(const [id,answer,hit] of [
    ['9-delivery','Al repartidor.','el repartidor'],
    ['9-delivery','El repartidor.','el repartidor'],
    ['8-flight','Es la hora del aterrizaje.','el aterrizaje'],
    ['8-flight','Aterrizamos a esa hora.'],
    ['8-hotel','Un parqueadero.'],
    ['2-stop','En la U.']
  ]){
    const scene=current(id),i=matchIntent(scene.turn,answer);
    assert.ok(i>=0,answer);
    assert.deepEqual(scene.choose(i,answer).hits||[],hit?[hit]:[],answer);
  }
});

test('R239 · both source orders, all settings, learner branches, local lookups and alternate replies',async()=>{
  const tokens=new Set(),seen=new Set();
  function check(o){
    assert.ok(o.es.trim() && o.fr.trim());
    assert.doesNotMatch(o.es+o.fr,/undefined|[{}]/);
    for(const text of [o.es,...o.alternatives||[]]){
      for(const word of text.toLowerCase().match(/\p{L}+/gu)||[])tokens.add(word);
    }
  }
  for(const def of scenes){
    for(let w=0;w<def.wordings.length;w++)for(let x=0;x<2;x++)
      for(let path=0;path<2**def.steps.length;path++){
        const scene=first(def,w,x,path%def.steps[0].prompts.length);
        for(let j=0;j<def.steps.length;j++){
          const t=scene.turn;
          check(t.prompt);
          const key=JSON.stringify(t.options);
          if(!seen.has(key)){
            seen.add(key);
            t.options.forEach((o,i)=>{
              check(o);
              for(const reply of replyForms(o))assert.equal(matchIntent(t,reply),i,def.id+' '+reply);
            });
            assert.equal(matchIntent(t,t.options[0].es,[t.options[1].es]),-1);
          }
          const i=path>>j&1;
          const result=scene.choose(i,t.options[i].es);
          if(j===0)assert.deepEqual(result.hits,[def.slots.x[i?1-x:x].source.es],def.id);
          if(j===def.steps.length-1)check(result.reply);
        }
        assert.equal(scene.turn,null);
      }
  }
  const gaps=[];
  for(const word of tokens)if(!localGloss(word).length && !(await dictionaryGloss(word)))gaps.push(word);
  assert.deepEqual(gaps,[]);
});

test('R240 · direct search respects accents, bilingual openings, medal filters and missing terms',()=>{
  const st=load(),rows=conversationShelves(st),query=dialogueFinder(rows);
  const results=text=>query(fold(text).trim().split(/\s+/)).map(r=>r.def.id);
  for(const term of ['estacionamiento',"l'hébergement",'l’hébergement','hébergement','hebergement bronze' ,'choisir un service']){
    assert.ok(results(term).includes('theme-8-task-hotel'),term);
  }
  for(const text of ['zzzz','', 'de','estacionamiento argent'])assert.deepEqual(results(text),[],text);
  for(const def of scenes)assert.ok(results(def.title).includes(def.id),def.title);
  assert.equal(st.settings.scenarioProgress,undefined);
  assert.equal(st.settings.manualScenes,undefined);
});

test('R241 · corrections, honest uncertainty and no free credit for a dropped negative',()=>{
  const examples=[
    ['8-booking','00','No, estará lista a las dos.','No estará lista a las dos.'],
    ['8-booking','00','¿No era a las dos?','No era a las dos.'],
    ['2-outing','00','No, quedamos para el viernes.','No quedamos para el viernes.'],
    ['2-outing','00','No, el viernes.','No el viernes.'],
    ['5-detour','','No, vamos en bici.','No vamos en bici.']
  ];
  for(const [id,path,yes,no] of examples){
    const t=current(id,path).turn;
    assert.ok(matchIntent(t,yes)>=0,yes);
    assert.equal(matchIntent(t,no),-1,no);
    assert.equal(matchIntent(t,yes,[no]),-1,no);
  }
  const t=current('5-weather').turn;
  assert.equal(matchIntent(t,'No voy porque está lloviendo.'),0);
});

test('R239 · a partial conversation restores its own facts and no new score across export',()=>{
  for(const def of scenes){
    const st=load(),s=openScenario(st,def,0,false,()=>{},true);
    for(let i=0;i<def.steps.length-1;i++){
      s.choose(i%2);
      s.checkpoint(i%2,{});
    }
    const copy=importData(exportData(st)),xp=copy.xp;
    const resumed=openScenario(copy,def,0,true,()=>{},true);
    assert.deepEqual(resumed.turn,s.turn,def.id);
    assert.equal(resumed.earlier.length,def.steps.length-1);
    assert.equal(copy.xp,xp);
    assert.equal(JSON.stringify(copy.settings.manualScenes).includes(s.turn.prompt.es),false);
  }
});

// French-cue review. Each row contains two usable answers and one changed
// fact. Some questions and statements elicit the same confirmation.
const samples=[
['2-stop','','Me bajo en la universidad.','Bajo en la panadería.','No me bajo en la universidad.'],
['2-festival','','Me ocupo de la música.','Yo preparo la información.','No tengo la información.'],
['2-outing','00','No, era el viernes.','¿No habíamos dicho el viernes?','El sábado.'],
['3-desk','','Dejé mi carpeta.','Un vaso.','Una copa de vino.'],
['3-reading','','Estoy buscando la librería.','Quiero asistir a la lectura.','Voy a la biblioteca.'],
['3-report','','Fue todo un éxito.','Me pareció muy largo.','No fue largo.'],
['8-hotel','','Busco alojamiento.','Necesito un parqueadero.','No necesito alojamiento.'],
['8-flight','','Es la hora del aterrizaje.','Llegamos al hotel a esa hora.','La hora de salida.'],
['8-booking','00','No, a las dos.','¿No era a las dos?','No estará lista a las dos.'],
['9-delivery','','Al repartidor.','Busco a la vendedora.','No busco a la vendedora.'],
['9-equipment','','Me falta el cargador.','La grabadora.','Una grabación.'],
['9-guide','','En el mirador.','En el comedor.','Ya salí del comedor.'],
['10-pace','','Lentamente.','Rápidamente.','Muy lejos.'],
['10-weekly','','Normalmente corro aquí.','Empecé hace poco.','Antes corría aquí.'],
['10-pacechange','','Puede subir fácilmente.','Prefiero ir con calma.','No puede subir.'],
['48-invite','','Viene el vecino.','El alcalde.','La alcaldía.'],
['48-fund','','Nos puede ayudar la comunidad.','La alcaldía.','El alcalde.'],
['48-voice','','Que voten los vecinos.','Que decida la ONG.','Que decida el alcalde.'],
['1-seat','','Me gustaría sentarme adelante.','¿Me guardas un puesto atrás?','No me gustaría sentarme adelante.'],
['1-advice','','Deberías tomar un taxi.','Yo iría a pie.','Yo no tomaría un taxi.'],
['1-fare','','Podríamos salir hoy.','Si hay cupo, saldríamos mañana.','No podemos ir hoy.'],
['5-station','','Voy a la estación.','Ya estoy en la estación.','Ya salí de la estación.'],
['5-weather','','No voy porque está lloviendo.','Voy aunque llueva.','Si llueve no sé.'],
['5-detour','','Sí, hasta el puente.','No, mejor vamos en bici.','En taxi hasta el puente.'],
['6-pass','','Viajo todos los meses.','Antes viajaba cada mes.','Nunca he viajado a Cali.'],
['6-pickup','','Todavía estoy viajando.','Viajé ayer.','Viajo mañana.'],
['6-deal','','Voy a viajar este mes.','Viajaría si fuera más barato.','Viajé este mes.'],
['11-first','','Yo empiezo.','Tú.','Ellos.'],
['11-driver','','Él.','Ella.','Nosotros.'],
['11-teams','','La traemos nosotros.','Ustedes traen el agua.','Ellos la traen.'],
['12-carry','','Lo tengo.','La tengo.','Los tengo.'],
['12-tickets','','Los encontré.','Las encontré.','Les encontré.'],
['12-gifts','','Se lo doy.','Se las doy.','Se la doy.'],
['13-seat','','Está lleno.','Hay una mesa libre.','No hay una mesa libre.'],
['13-hours','','Los mercados están abiertos.','Las tiendas están cerradas.','Los mercados están abiertas.'],
['13-menu','','El menú es barato.','La sopa está cara.','La sopa es caro.'],
['1-fare','000','Antes del viernes.','¿Antes del viernes, cierto?','El viernes.'],
['5-detour','000','Ana nos espera cerca de la plaza.','¿Era cerca de la plaza?','Cerca de la iglesia.'],
['6-deal','000','El lunes.','Sí, salgo el martes.','El lunes no hay descuento.'],
['11-teams','000','Ellas traen las sillas.','¿Traen las sillas?','Ellas traen agua.'],
['12-gifts','000','Para Ana.','¿Es para Ana?','Para Sara.'],
['13-menu','000','Los buñuelos.','Los buñuelos son muy ricos.','Las empanadas.'],
['30-local','','Soy de acá.','Es la primera vez que vengo.','Yo vivía acá.'],
['30-local','0','Podemos caminar por el río.','¿Vamos a bailar salsa?','Prefiero descansar.'],
['30-date','','Sí, me encantaría.','Prefiero que seamos amigos.','No quiero que seamos amigos.'],
['30-rehearsal','','¿Vienes aquí a menudo?','¿Qué te gusta hacer?','¿A qué te dedicas?'],
['30-rehearsal','000','¡Hola, Laura!','¿Te llamas Laura?','¡Hola, Luisa!'],
['50-height','','Es alto.','Es bajito.','Es mediano.'],
['50-friend','','El de la gorra.','El que tiene gafas.','El que no lleva gafas.'],
['50-portrait','','Tiene el pelo liso.','Tiene el pelo rizado.','Tiene el pelo ondulado.'],
['50-runner','','Está cansado.','Está nervioso.','Es un niño.'],
['50-privacy','0','Mándasela por privado.','Envíala por correo.','Mándasela a los demás.'],
['50-privacy','000','La quiere solo para él.','Pregúntale primero.','Sí, publícala.'],
['50-reception','000','No, llega a las ocho.','¿No llega a las ocho?','Llega a las nueve.'],
['18-turn','','Estoy usando las pesas.','La caminadora.','No uso las pesas.'],
['18-coach','','Las sentadillas.','Las flexiones.','El press de banca.'],
['18-booking','','Estamos en el gimnasio.','En la entrada del parque.','Estamos en la salida del parque.'],
['feel-tears','','Lloro de alegría.','De tristeza.','De dolor.'],
['feel-mistakes','','La vergüenza.','Me frustra.','No me da vergüenza.'],
['feel-stage','','Tengo miedo de equivocarme.','La presión.','Me gusta bailar.'],
['feel-stage','000','Azul.','¿Era azul?','Rojo.'],
['18-booking','000','No, son cuatro personas.','¿No eran cuatro?','Seis personas.'],
];
test('R241 · replay the reviewer’s 124 conversational answers and 62 incompatible facts',()=>{
  for(const [id,path,left,right,wrong] of samples){
    const t=current(id,path).turn;
    assert.equal(matchIntent(t,left),['2-outing','50-reception'].includes(id)&&path?1:0,left);
    assert.equal(matchIntent(t,right),id==='11-teams'&&path?0:1,right);
    assert.equal(matchIntent(t,wrong),-1,wrong);
  }
});
