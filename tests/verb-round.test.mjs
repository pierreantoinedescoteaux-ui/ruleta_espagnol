import test from 'node:test';
import assert from 'node:assert/strict';
import {load,grade,makeSession} from '../js/store.js';
import {drillDeck,regularPlan,verbPlan,reviewPlan} from '../js/drill.js';
import {verbProgress} from '../js/verb-progress.js';
import {gradeFor,keepRound,readRound,logAttempt} from '../js/verb-round.js';
import {roster,catalogVerbs} from '../js/verb-roster.js';
import {listWords} from '../js/memory.js';

function game(st,drill) {
  const session=drill ? drillDeck(st,drill) : makeSession(st);
  return {session,drill,len:drill ? session.len : st.settings.spins,attempts:[],res:[],xp:0};
}
function answer(st,run,g){
  const turn=run.session.next();
  turn.correct=g===3;
  grade(st,turn.key,g);
  run.res.push(g);
  logAttempt(run,turn,g);
  run.session.requeue(turn.key,g,turn);
  run.xp+=g*2;
  return turn;
}
const reload=st=>readRound(st,JSON.parse(JSON.stringify(st.settings.lastGoal)));
const identity=t=>[t.key,t.subject.s,t.skill,t.exception?.s];

test('a short start follows the selected skill, including a new specific verb, and respects smaller limits',()=>{
  const st=load();
  const size=plan=>drillDeck(st,plan).len;
  const plan=regularPlan('pres');
  const old={tense:'pres',ending:'ar',irregular:false};
  for(const limit of [5,10,15,20,30]){
    st.settings.spins=limit;
    assert.equal(size(plan),Math.min(10,limit));
    assert.equal(size(old),Math.min(10,limit));
    assert.equal(size(regularPlan(['pres','pret'])),limit);
    assert.equal(size(regularPlan('pret',true)),15);
    assert.equal(st.settings.spins,limit);
  }
  st.settings.spins=15;
  grade(st,'hablar|pres|0',3);
  assert.equal(size(plan),15);
  assert.equal(size(old),15);
  assert.equal(size(verbPlan(st,'hablar','pres')),15);
  assert.equal(size(verbPlan(st,'hablar','pret')),10);
  assert.equal(size(verbPlan(st,'bailar','pres')),10);
  assert.equal(size(verbPlan(st,'tener','pres')),10);
  st.settings.shortFirst=false;
  assert.equal(size(verbPlan(st,'tener','pres')),15);
});

test('using the table cannot create recall, erase a miss, or displace prior independent evidence',()=>{
  const st=load(), key='hablar|pres|0', other='bailar|pres|0';
  const assisted=()=>grade(st,key,gradeFor({support:'table'},3),{assisted:true});
  const person=()=>verbProgress(st)('hablar','pres').people[0];
  assisted();assisted();
  assert.equal(person().score,10);
  assert.equal(st.items[key].recallDays,undefined);
  grade(st,key,0);
  assisted();
  assert.equal(person().state,'weak');
  grade(st,key,3);
  const days=st.items[key].recallDays.slice();
  assisted();
  grade(st,other,2,{assisted:true});
  assert.equal(person().state,'recalled');
  assert.deepEqual(st.items[key].recallDays,days);
  assert.equal(st.items[key].g,3);
  assert.equal(gradeFor({support:'hint'},0),0);
  assert.equal(gradeFor({hinted:true},3),2);
  assert.equal(gradeFor({},3),3);
});

test('a mixed round, a placement test, an exception and a review retain their exact unplayed forms',()=>{
  const st=load();
  for(let f=0;f<5;f++)grade(st,'hablar|pres|'+f,3);
  for(const plan of [regularPlan(['pres','pret']),regularPlan('pret',true),verbPlan(st,'conocer','pres'),reviewPlan(st)]){
    const run=game(st,plan);
    answer(st,run,3);
    answer(st,run,0);
    const cur=run.session.next();
    Object.assign(cur,{hinted:true,support:'table',typed:'raw text',spoken:'private speech'});
    keepRound(st,run,cur);
    const before=JSON.stringify(st);
    assert.doesNotMatch(before,/raw text|private speech/);
    const saved=reload(st);
    assert.equal(saved.n,2);
    assert.deepEqual(saved.res,[3,0]);
    assert.equal(saved.xp,run.xp);
    assert.equal(saved.current.support,'table');
    assert.deepEqual(identity(saved.current),identity(cur));
    assert.deepEqual(saved.session.pending().map(identity),run.session.pending().map(identity));
    assert.equal(JSON.stringify(st),before);
    assert.deepEqual([...saved.focusKeys],[run.attempts[1].key]);
  }
});

test('a resumed family round retries the same weak person and a completed round clears recovery',()=>{
  const st=load(),run=game(st,regularPlan('pres',false,'ar'));
  const miss=answer(st,run,0);
  for(let i=1;i<5;i++)answer(st,run,3);
  keepRound(st,run);
  const saved=reload(st);
  assert.deepEqual(identity(saved.session.next()),identity(miss));
  while(run.res.length<run.len)answer(st,run,3);
  keepRound(st,run);
  assert.equal(reload(st),undefined);
});

test('manual Roulette holds the ungraded result, and an invalid bookmark cannot break Home',()=>{
  const st=load(),run=game(st);
  const cur=run.session.next();
  cur.feedback={manual:true,attempted:true,ok:false,amber:false};
  keepRound(st,run,cur);
  assert.deepEqual(reload(st).current.feedback,cur.feedback);
  assert.equal(reload(st).n,0);
  st.settings.lastGoal.round.current.key='removed|pres|0';
  assert.equal(reload(st),undefined);
  const focused=game(st,regularPlan('pret'));
  answer(st,focused,2);
  keepRound(st,focused);
  const shown=focused.session.next();
  shown.feedback={manual:true,attempted:false,ok:false,amber:false};
  keepRound(st,focused,shown);
  assert.deepEqual(reload(st).current.feedback,shown.feedback);
  const goal=st.settings.lastGoal;
  assert.equal(readRound(st,{...goal,tense:'missing'}),undefined);
  assert.equal(readRound(st,{...goal,skills:[null]}),undefined);
  goal.round.pending.shift();
  assert.equal(reload(st),undefined);
});

test('collection filters union within a dimension and intersect across them without duplicates',()=>{
  const word=(es,pos,theme,fields)=>({card:{es},pos,themes:new Set([theme]),...fields});
  const a=word('agua','nom','café',{personal:true,favorite:true,band:1});
  const b=word('beber','verbe','course',{favorite:true,band:2});
  const c=word('casa','nom','maison',{favorite:true,band:1});
  const d=word('claro','adjectif','café',{personal:true,band:1});
  assert.deepEqual(listWords([d,b,c,a],['personal','favorite'],'',[1,2],
    {pos:['nom','verbe'],theme:['course','café']}),[a,b]);
  const st=load();
  st.settings.pool=20;
  st.settings.poolAddMine=true;
  st.notebook.cards=[catalogVerbs[0],catalogVerbs[42],catalogVerbs[42]].map(v=>({pos:'Verbe',es:v.inf,fr:v.fr}));
  const active=roster(st).active;
  assert.equal(active.length,21);
  assert.equal(new Set(active.map(v=>v.inf)).size,21);
});
