import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uniqueCards } from '../js/catalog.js';
import { promptHints } from '../js/prompt-gloss.js';
import { promptHelp } from '../js/known.js';
import { readingGloss } from '../js/gloss.js';
import { observeSentence, sentenceCards } from '../js/sentence-memory.js';
import { keyFor } from '../js/stars.js';
import { evidenceFor } from '../js/review.js';
import { exportData, importData, load } from '../js/store.js';

const card=es=>uniqueCards.find(c=>c.es===es);
function tap(sentence,word,last=false,cards=[]){
  const index=last?sentence.lastIndexOf(word):sentence.indexOf(word);
  assert.ok(index>=0,word);
  return readingGloss({word,before:sentence.slice(0,index),after:sentence.slice(index+word.length)},cards);
}

test('Colombian footwear, sports and isolated tenis remain separate on tap and in evidence',()=>{
  const sport=card('el tenis'),running=card('los tenis de correr');
  const st=load();
  for(const text of [running.example,'Llevo los tenis de correr rojos.']){
    const hit=tap(text,'tenis');
    assert.equal(hit.card,running);
    assert.deepEqual(hit.lines,[running.fr]);
    observeSentence(st,text,{kind:'context'});
  }
  for(const text of ['Llevo los tenis blancos.','Compré estos tenis en la tienda de deportes.',
    'Necesito un par de tenis.','¿Dónde están mis tenis?']){
    const hit=tap(text,'tenis');
    assert.deepEqual(hit.lines,['les chaussures de sport']);
    assert.equal(hit.card,undefined);
    observeSentence(st,text,{kind:'context'});
  }
  assert.equal(evidenceFor(st,running).context,2);
  assert.deepEqual(evidenceFor(st,sport),{});
  for(const text of ['Juego al tenis.','Quiero jugar tenis.',sport.example,'Traigo la pelota de tenis.']){
    assert.equal(tap(text,'tenis').card,sport);
    assert.ok(sentenceCards(st,text).includes(sport));
  }
  assert.equal(tap('Juego al tenis de mesa.','tenis').card,undefined);
  assert.deepEqual(tap('Mira, tenis.','tenis').lines,['les chaussures de sport','le tennis']);
  assert.ok(!sentenceCards(st,'Mira, tenis.').includes(sport));
});

test('repeated tenis and private sneakers keep their own meanings on both sides of a clause',()=>{
  const shoes={id:'mine-sneakers',es:'los tenis',fr:'les baskets',pos:'Nom'};
  const text='Llevo mis tenis para jugar al tenis.';
  assert.equal(tap(text,'tenis',false,[shoes]).card,shoes);
  assert.equal(tap(text,'tenis',true,[shoes]).card,card('el tenis'));
  const st=load();
  st.notebook.cards.push(shoes);
  assert.ok(sentenceCards(st,text).includes(shoes));
  assert.ok(!sentenceCards(st,'Me gusta el tenis.').includes(shoes));
  assert.ok(!sentenceCards(st,'Mis tenis.').includes(card('el tenis')));
});

test('a French tap links to the model form and lemma for both question styles',()=>{
  const when=card('cuándo'),verb=card('volver');
  for(const fr of [when.translation,'Quand est-ce que tu reviens à Cali ?']){
    const hits=promptHints(fr,when.example,{card:when});
    const hit=hits.find(h=>h.word==='reviens');
    assert.equal(fr.slice(hit.start,hit.end),'reviens');
    assert.equal(hit.es,'vuelves');
    assert.equal(hit.inf,'volver');
    assert.deepEqual(hit.form,{inf:'volver',person:1,tense:'pres'});
    assert.equal(hit.card,verb);
    assert.match(hit.reading.lines[0],/volver.*revenir.*présent.*tú/);
    assert.equal(hits.find(h=>h.word==='Quand').card,when);
  }
  const first=promptHints('Je reviens à Cali.','Vuelvo a Cali.')[0];
  assert.equal(first.es,'vuelvo');
  assert.equal(first.form.person,0);
  assert.equal(promptHints('Quand reviens-tu ?','¿Cuándo llegas?').some(t=>t.word==='reviens'),false);
  assert.equal(promptHints('Quand reviens-tu ?',['¿Cuándo vuelves?','¿Cuándo regresas?']).some(t=>t.word==='reviens'),false);
  assert.equal(promptHints('Tu reviens, je reviens.','Tú vuelves, yo vuelvo.').some(t=>t.word==='reviens'),false);
});

test('the supporting verb is helped once, while an independently supplied question word keeps its context',()=>{
  const when=card('cuándo'),verb=card('volver');
  const st=load(),task={card:when,row:{answer:when.es}};
  const hit=promptHints(when.translation,when.example).find(h=>h.inf==='volver');
  let writes=0;
  for(let i=0;i<2;i++)assert.equal(promptHelp(st,()=>writes++,task,hit),false);
  assert.equal(writes,1);
  observeSentence(st,when.example,{kind:'context',helped:task.helped});
  const saved=importData(exportData(st));
  assert.equal(evidenceFor(saved,when).context,1);
  assert.equal(evidenceFor(saved,verb).context,undefined);
  assert.ok(evidenceFor(saved,verb).assisted);
  assert.ok(saved.wordReview[keyFor(verb)].missed);
  assert.equal(saved.wordReview[keyFor(when)],undefined);
});

test('a direct word prompt and a phrase reveal the reviewed sense, never a competing private meaning',()=>{
  const c=card('volver');
  assert.equal(promptHints(c.fr,c.es,{card:c})[0].card,c);
  const privateCard={id:'mine-1',es:'la mochila',fr:'le sac artisanal',pos:'Nom'};
  assert.equal(promptHints(privateCard.fr,privateCard.es,{card:privateCard,cards:[privateCard]})[0].card,privateCard);
  const word=card('los tenis de correr');
  const hit=promptHints(word.translation,word.example).find(t=>t.word.includes('chaussures'));
  assert.equal(hit.card,word);
  const clothing=promptHints('Je porte les chaussures blanches.','Llevo los tenis blancos.');
  assert.equal(clothing.find(h=>h.word==='porte').inf,'llevar');
  assert.equal(clothing.find(h=>h.word==='chaussures').card,undefined);
  assert.equal(promptHints('J’arrive à Cali.','Llego a Cali.')[0].inf,'llegar');
  for(const c of uniqueCards.filter(c=>c.example?.startsWith('Llevo los tenis '))){
    const target=promptHints(c.translation,c.example,{card:c}).find(h=>h.card===c);
    assert.equal(target.es,c.example.split(' ').at(-1).slice(0,-1));
    assert.equal(target.word,c.translation.split(' ').at(-1).slice(0,-1));
  }
});

test('questions and compound pronouns explain the construction instead of a literal component',()=>{
  for(const es of ['para qué','para quién','para cuándo','por dónde','de quién','en qué','de qué','a quién',
    'qué tipo de','qué tan','a cómo','se lo','me lo','se las','te la','nos las']){
    const c=card(es);
    for(const text of [c.example,...c.moreExamples.map(row=>row[0])]){
      for(const word of es.split(' ')){
        const i=text.toLowerCase().indexOf(es)+es.indexOf(word);
        const result=readingGloss({word,before:text.slice(0,i),after:text.slice(i+word.length)});
        assert.equal(result.card,c,text+' · '+word);
        assert.deepEqual(result.lines,[c.fr],text);
      }
      assert.ok(sentenceCards({},text).includes(c),text);
    }
  }
  const query='¿Para qué sirve este botón?';
  assert.match(tap(query,'este').lines[0],/ce/);
  assert.ok(!sentenceCards({},query).includes(card('el este')));
  assert.equal(tap('Al este de Cali.','este').card,card('el este'));
  assert.ok(!sentenceCards({},'¿De qué color es?').includes(card('de qué')));
  assert.ok(!sentenceCards({},'¿En qué calle vives?').includes(card('en qué')));
  assert.ok(!sentenceCards({},'¿De quién hablas?').includes(card('de quién')));
  const other=tap('¿El regalo? Se lo doy hoy.','lo',true);
  assert.equal(other.card,undefined);
  assert.doesNotMatch(other.lines.join(' '),/livre|passeport/);
  assert.match(tap('Ella para aquí.','para').lines[0],/parar/);
});
