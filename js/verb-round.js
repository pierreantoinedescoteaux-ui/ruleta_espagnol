// Keep the unfinished round with the Home shortcut. Store form identifiers,
// evidence and draw order only, never a learner's text or speech.
import { SUBJECTS, TENSES } from './verbs.js';
import { roster } from './verb-roster.js';
import { family } from './conjugate.js';
import { resumeDeck } from './drill.js';
import { makeSession } from './store.js';
import { attemptsForm } from './roulette-recall.js';

const helpers=['hint','table'];
export function gradeFor(turn,grade){
  if(turn.wordOnly || turn.otherVerb)return 0;
  return turn.hinted || turn.amber || turn.support ? Math.min(2,grade) : grade;
}
export function repeatedMiss(attempts,turn,result={}){
  if(!attemptsForm(turn) || turn.feedback?.ask)return false;
  // A wrong vowel in the ending can look like a typo. Repeat the rule
  // when that person keeps failing, even for a one-letter substitution.
  if(result.close){
    const actual=result.typed || '', form=turn.form;
    if(actual.length!==form.length || ![...form].some((c,i)=>i>=form.length-5 &&
      /[aeiouáéíóú]/.test(c) && /[aeiouáéíóú]/.test(actual[i]) &&
      c.normalize('NFD')[0]!==actual[i].normalize('NFD')[0]))return false;
  }
  const same=a=>attemptsForm(a) && a.person && a.key.split('|')[2]===String(turn.subject.f) &&
    (a.key===turn.key || (turn.skill && a.skill===turn.skill));
  // The latest automatic result has already been recorded at reveal.
  const previous=attempts.slice(0,turn.graded?-1:undefined).filter(same);
  let count=1;
  for(const a of previous.reverse()){
    if(a.grade!==0)break;
    count++;
  }
  return count%2===0;
}
function pack(turn){
  const row={key:turn.key,person:turn.subject.s};
  if(turn.skill)row.skill=turn.skill;
  if(turn.contrast)row.exception=turn.exception.s;
  if(turn.prompt?.french)row.french=true;
  if(turn.supplied)row.supplied=true;
  if(turn.wordOnly)row.wordOnly=true;
  if(turn.otherVerb)row.otherVerb=true;
  if(turn.alternative)row.alternative=true;
  if(turn.support)row.support=turn.support;
  if(turn.hinted)row.hinted=true;
  if(turn.feedback)row.feedback=turn.feedback;
  return row;
}
export function keepRound(st,game,current=null){
  const {trip,course,review,infinitives,drill,session,res,len}=game;
  if(trip || course || review || infinitives || drill?.resume)return;
  const goal=drill ? {kind:'drill',...drill,ending:drill.ending || 'all'} : {kind:'roulette'};
  delete goal.round;
  if(res.length<len){
    goal.round={len,attempts:game.attempts.slice(),xp:game.xp,
      ...(current ? {current:pack(current)} : {}),
      ...(drill ? {pending:session.pending().map(pack)} : {draw:session.snapshot()})};
  }
  st.settings.lastGoal=goal;
}
export function logAttempt(game,turn,grade){
  game.attempts.push({...pack(turn),grade});
}

export function readRound(st,goal){
  const r=goal?.round;
  if(!r || !['drill','roulette'].includes(goal.kind) || !Number.isInteger(r.len) || r.len<1 || r.len>30 ||
      !Array.isArray(r.attempts) || r.attempts.length>=r.len ||
      !Number.isSafeInteger(r.xp) || r.xp<0 || r.xp>50*r.attempts.length)return;
  const {all}=roster(st);
  function unpack(row){
    if(typeof row?.key!=='string')return;
    const [inf,tense,f,...rest]=row.key.split('|'), v=all.get(inf);
    const subject=SUBJECTS.find(p=>p.s===row.person && String(p.f)===f);
    if(!v || !subject || rest.length || !Object.hasOwn(TENSES,tense))return;
    const turn={key:row.key,v,tense,subject,skill:row.skill,hinted:row.hinted===true,
      prompt:{french:row.french===true},grade:row.grade,correct:row.grade===3};
    if(helpers.includes(row.support))turn.support=row.support;
    if(row.supplied===true)turn.supplied=true;
    if(row.otherVerb===true && row.grade===0)turn.otherVerb=true;
    if(row.french && row.wordOnly===true && row.grade===0)turn.wordOnly=true;
    if(row.french && row.alternative===true && row.grade===3)turn.alternative=true;
    if(row.feedback && (goal.kind==='roulette' || row.feedback.manual===true || row.feedback.ask===true)){
      const {ok,amber,attempted,manual}=row.feedback;
      turn.feedback={ok:!!ok,amber:!!amber,attempted:!!attempted,manual:!!manual};
      if(row.feedback.ask===true)turn.feedback.ask=true;
    }
    if(row.exception){
      const exception=SUBJECTS.find(p=>p.s===row.exception);
      if(!exception)return;
      Object.assign(turn,{contrast:true,exception,ending:family(v)});
    }
    return turn;
  }
  const attempts=r.attempts.map(unpack);
  if(attempts.some(t=>!t || ![0,1,2,3].includes(t.grade)))return;
  const current=r.current && unpack(r.current);
  if(r.current && !current)return;
  const n=attempts.length;
  let session,drill=null;
  if(goal.kind==='drill'){
    if(goal.resume || (!goal.reviewAll && !Object.hasOwn(TENSES,goal.tense)) ||
      !['all','ar','er','ir'].includes(goal.ending) ||
      goal.title!=null && typeof goal.title!=='string' ||
      goal.focusInf && !all.has(goal.focusInf) ||
      !Array.isArray(r.pending) || r.pending.length+n+Number(!!current)!==r.len ||
      goal.skills && (!Array.isArray(goal.skills)||goal.skills.length>1000 || goal.skills.some(id=>typeof id!=='string')) ||
      goal.assessment && r.len!==15)return;
    const pending=r.pending.map(unpack);
    if(pending.some(t=>!t))return;
    const {tense,ending,irregular,title,skills,focusInf,assessment,reviewAll}=goal;
    drill={tense,ending,irregular,title,skills,focusInf,assessment,reviewAll};
    session=resumeDeck(st,drill,pending,attempts);
    if(!session)return;
  }else{
    if(r.draw?.n!==n+Number(!!current) || typeof r.draw.last!=='string')return;
    session=makeSession(st,{carry:r.draw});
  }
  let combo=0,best=0;
  const focusKeys=new Set();
  for(const turn of attempts){
    const {key,grade,support}=turn;
    if(attemptsForm(turn)){
      if(grade===0)focusKeys.add(key);
      else focusKeys.delete(key);
    }
    if(grade===0)combo=0;
    else if(grade>=2 && !support)combo++;
    best=Math.max(best,combo);
  }
  return {current,session,drill,n,combo,best,focusKeys,len:r.len,xp:r.xp,attempts:r.attempts.slice(),
    res:attempts.map(t=>t.grade),targetGrades:attempts.filter(t=>!t.contrast && attemptsForm(t)).map(t=>t.grade)};
}
