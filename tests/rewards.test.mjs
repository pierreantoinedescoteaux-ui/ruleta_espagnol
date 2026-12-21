import test from 'node:test';
import assert from 'node:assert/strict';

test('free-practice successes carry into the next round, never into nested Sprint or a new topic',async t=>{
  const mount=kind=>({
    classList:{contains:value=>value===kind},
    querySelector:()=>null,
    append(node){this.last=node;},
  });
  const browser=new EventTarget();
  const doc=new EventTarget();
  let host=mount('free-round'), frame;
  doc.querySelectorAll=()=>[host];
  doc.createElement=()=>({
    dataset:{}, firstChild:{}, lastChild:{}, setAttribute(){}, remove(){},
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
