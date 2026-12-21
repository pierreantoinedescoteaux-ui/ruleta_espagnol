import test from 'node:test';
import assert from 'node:assert/strict';

const browser = new EventTarget();

test('free-practice successes carry into the next round, never into nested Sprint or a new topic',async t=>{
  const mount=kind=>({
    classList:{contains:value=>value===kind},
    querySelector:()=>null,
    append(node){this.last=node;},
  });
  const doc=new EventTarget();
  let host=mount('free-round'), frame;
  doc.querySelectorAll=()=>[host];
  doc.createElement=()=>({
    style:{}, dataset:{}, firstChild:{}, lastChild:{}, setAttribute(){}, remove(){},
  });
  globalThis.window=browser;
  globalThis.document=doc;
  globalThis.requestAnimationFrame=fn=>{frame=fn;};
  t.mock.method(globalThis,'setTimeout',()=>{});
  t.after(()=>{
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.requestAnimationFrame;
  });
  await import('../js/rewards.js');
  function feedback(right=true) {
    frame=null;
    browser.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right}}));
    return frame;
  }
  const right=()=>{feedback()(); return host.last.dataset.dance;};
  for(let i=0;i<4;i++)assert.equal(right(),undefined);
  assert.equal(feedback(false),null);
  const first=host;
  host=mount('sprint');
  for(let i=0;i<5;i++)assert.equal(right(),undefined);
  host=first;
  for (const expected of ['solo','duet','turn','duet']){
    assert.equal(right(),expected);
    assert.match(host.last.firstChild.textContent,/^¡.+!$/);
    assert.ok(host.last.lastChild.textContent);
    for(let i=0;i<4;i++)assert.equal(right(),undefined);
  }
  const old=feedback();
  host=mount('free-round');
  old();
  assert.equal(host.last,undefined);
  doc.hidden=true;
  assert.equal(feedback(),null);
  doc.hidden=false;
  for(let i=0;i<4;i++)assert.equal(right(),undefined);
  assert.equal(right(),'solo');
});

test('the spoken cheer and bilingual caption wait for the model answer and never follow the learner to a new turn',async t=>{
  const doc = new EventTarget();
  const speech = {speaking:true,pending:false,getVoices:()=>[]};
  browser.speechSynthesis=speech;
  const host={
    classList:{contains:()=>false},querySelector:()=>null,
    append(node){this.last=node;},
  };
  doc.querySelectorAll=()=>[host];
  doc.createElement=()=>({
    style:{}, dataset:{}, firstChild:{}, lastChild:{}, setAttribute(){}, remove(){},
  });
  let next;
  globalThis.window=browser;
  globalThis.document=doc;
  globalThis.requestAnimationFrame=fn=>fn(16000);
  t.mock.method(globalThis,'setTimeout',(fn,delay)=>{if(delay===75)next=fn;});
  t.after(()=>{
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.requestAnimationFrame;
  });
  const {sfx,rewardBusy,configureAudio,spokenCheers}=await import('../js/audio.js');
  configureAudio({});
  assert.equal(spokenCheers(),false);
  configureAudio({spokenCheers:true});
  const played=[];
  t.mock.method(sfx,'praise',name=>played.push(name));
  const {cheer}=await import('../js/rewards.js?timing');
  cheer();
  assert.equal(host.last,undefined);
  assert.equal(rewardBusy(),true);
  assert.deepEqual(played,[]);
  speech.speaking=false;
  next();
  assert.deepEqual(played,['great']);
  assert.equal(host.last.firstChild.textContent,'¡Genial!');
  assert.equal(host.last.lastChild.textContent,'Génial !');
  for(let i=0;i<4;i++)cheer();
  assert.deepEqual(played,['great','good','super']);
  assert.equal(host.last.firstChild.textContent,'¡Bravo!');
  speech.speaking=true;
  next=null;
  const previous=host.last;
  cheer();
  browser.dispatchEvent(new Event('click'));
  speech.speaking=false;
  next();
  assert.equal(host.last,previous);
  // Voice triggers auto-advance on an exact short answer. Only milestones
  // must hold that path until the model and recorded reward have finished.
  host.querySelector=selector=>selector.includes('data-advance') ? {} : null;
  for(let i=0;i<3;i++)cheer();
  assert.equal(rewardBusy(),false);
  speech.speaking=true;
  next=null;
  cheer();
  assert.equal(rewardBusy(),true);
  assert.ok(next);
  speech.speaking=false;
  next();
  assert.equal(host.last.firstChild.textContent,'¡Perfecto!');
  assert.equal(played.at(-1),'perfect');
  assert.equal(host.last.style.animationDuration,'1.8s');
  for(let i=0;i<5;i++)cheer();
  assert.equal(played.at(-1),'congratulation');
  assert.equal(host.last.firstChild.textContent,'¡Felicidades!');
  for(let i=0;i<5;i++)cheer();
  assert.equal(played.at(-1),'awesome');
  assert.equal(host.last.firstChild.textContent,'¡Maravilloso!');
  assert.equal(rewardBusy(),false);
});
