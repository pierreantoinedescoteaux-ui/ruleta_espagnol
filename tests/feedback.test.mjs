import test from 'node:test';
import assert from 'node:assert/strict';
import {saveReport,readReports,reportText,reference} from '../js/feedback.js';

test('the report log survives partial data and excludes progress, unrelated fields and invalid entries',()=>{
  const data=new Map([['ruleta.v1','{"private":"answer"}'], ['ruleta.feedback.v1:bad','{']]);
  const storage={
    get length(){return data.size;},key:i=>[...data.keys()][i],
    setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)
  };
  const report={id:'first',rating:'down',screen:'Course à pied',prompt:'¿Vamos?',version:'1.45.0',
    date:'2026-10-01T12:00:00.000Z',note:''};
  saveReport(storage,report);
  saveReport(storage,{...report,id:'second',rating:'up',date:'2026-10-01T13:00:00.000Z',extra:'private'});
  saveReport(storage,{...report,note:'détail\n<texte>'});
  saveReport(storage,{...report,id:'invalid',rating:'other'});
  const entries=readReports(storage);
  assert.deepEqual(entries.map(r=>r.id),['second','first']);
  const text=reportText(entries);
  assert.match(text,/Utile · Course à pied/);
  assert.match(text,/Problème · Course à pied/);
  assert.match(text,/¿Vamos\?\ndétail\n<texte>/);
  assert.doesNotMatch(text,/private|answer|invalid/);
  assert.equal(data.get('ruleta.v1'),'{"private":"answer"}');
});

test('search references retain zero and verb identifiers without serializing private objects or free text',()=>{
  const ref=reference({page:'v-play',form:'comer|pret|0',turn:0,word:undefined,
    topic:'mine:abc',subject:'a personal sentence',object:{note:'private'},level:1});
  assert.equal(ref,'page=v-play form=comer|pret|0 turn=0 level=1');
  assert.match(reportText([{rating:'up',screen:'Roulette',ref}]),/form=comer\|pret\|0/);
});
