import { recordPractice } from './plan-days.js';
import { pairLimit } from './word-evidence.js';
import { restoreTour } from './tour.js';
import { validAlbum } from './souvenirs.js';
import { today, rollDay, earnDay, validPlan, validActivity } from './goal-calendar.js';
export { today, rollDay };

import { defaultLength, roundLength } from './rounds.js';
import { validExampleHistory } from './example-rotation.js';
import { validSprintHistory } from './sprint-plan.js';
import { validRules } from './rule-engine.js';
import { validProgress } from './levels.js';
import { validSkills } from './flow.js';
import { validRepairs } from './repairs.js';
import { restoreNotebook } from './notebook.js';
// Progress, spaced repetition and session picking. Saved in localStorage on the device.
// No account, no server: export/import a backup file from Réglages.
import { learningSettings } from './learning-policy.js';
import { validReviews, validEvidence } from './review.js';
import { roster } from './verb-roster.js';
import { VERBS, SUBJECTS, TENSES } from './verbs.js';

const KEY = 'ruleta.v1';
const PREVIEW_SEEDS = [];

// Only private previews opt in. A newer visit that changed settings alone
// should not hide an older study history. Never merge or rewrite source saves.
export function previewSeed(keys,storage){
  let first=null;
  for(const key of keys){
    let raw, data;
    try{
      raw=storage.getItem(key);
      const source=JSON.parse(raw);
      if(!record(source))continue;
      data=profile(source);
    }catch{continue}
    first??=raw;
    if(data.xp || data.total || data.dayCount || data.lastGoalDay || data.course || data.coursePassed?.length || data.cafeBest!=null ||
      Object.values(data.settings.objectives || {}).some(row=>count(row?.last) && row.last>0) ||
      data.notebook?.cards?.length || data.notebook?.drafts?.length || Object.keys(data.notebook?.notes || {}).length ||
      ['items','ruleProgress','evidence','wordReview','saved','flowSkills','badges','repairs'].some(k=>Object.keys(data[k] || {}).length) ||
      Object.values(data.topicProgress || {}).some(topic=>Object.keys(topic?.records || {}).length))return raw;
  }
  return first;
}
const DAY = 86400000;

export const DEFAULT_SETTINGS = {
  ...learningSettings(),
  shortFirst:true, contrastEvery: 3, advanceSeconds: 3, autoMic: true, worldMusic: false, worldTheme: 'calm',
  sprintGuitar: false, sessionMusic: false, musicVolume: 60,
  spins: defaultLength, goal: 20, mode: 'voice', autoplay: true, spokenCheers: false, rate: 'normal', sound: true,
  tenses: { pres: true, pret: true, irA: true, fut: true, cond: false, impf: false }, pool: VERBS.length,
};

const validBadges = (badges) => Array.isArray(badges) && badges.every((id) => typeof id === 'string');
const record = value => !!value && typeof value==='object' && !Array.isArray(value);
const count = n => Number.isSafeInteger(n) && n>=0;
const counters = ['xp','streak','dayCount','bestCombo','total'];
const validDay = day => typeof day==='string' && /^\d{4}-\d{2}-\d{2}$/.test(day);

// Keep sparse grades and retired/private verbs without requiring them to
// belong to today's active pool. Fractional intervals and due times are valid.
function validForm([key,row]) {
  return /^[^|]+\|[^|]+\|[0-4]$/.test(key) && record(row) && [0,1,2,3].includes(row.g) &&
    ['n','l','s'].every(k=>row[k]===undefined || count(row[k])) &&
    ['i','e','d'].every(k=>row[k]===undefined || Number.isFinite(row[k]) && row[k]>=0) &&
    ['supported','isolatedMiss'].every(k=>row[k]===undefined || typeof row[k]==='boolean') &&
    (row.lastLapseDay===undefined || validDay(row.lastLapseDay)) &&
    (row.recallDays===undefined || Array.isArray(row.recallDays) && row.recallDays.every(validDay));
}

const validBest = n => Number.isInteger(n) && n >= 0 && n <= 5;
const courseLength = 24;
const validStep = n => Number.isInteger(n) && n >= 0 && n < courseLength;
export const passedRound = (st, step) => validStep(step) && (step < st.course || !!st.coursePassed?.includes(step));

// Old saves contain just the consecutive prefix. Keep only additional wins
// beyond its first gap. The optional resume position never counts as a win.
function readCourse({course = 0, coursePassed = [], courseStep = null}, strict = false) {
  if (!validStep(course) && course !== courseLength) {
    if (strict) throw new Error('Fichier invalide');
    course = 0;
  }
  const extras = Array.isArray(coursePassed) ? coursePassed.filter(n => validStep(n) && n > course) : [];
  const wins = [...new Set(extras)].sort((a,b) => a-b);
  const resume = validStep(courseStep) && courseStep >= course && !wins.includes(courseStep) ? courseStep : null;
  if (strict && (!Array.isArray(coursePassed) || wins.length !== coursePassed.length || resume !== courseStep)) {
    throw new Error('Fichier invalide');
  }
  return {course, coursePassed:wins, courseStep:resume};
}

export function advanceCourse(st, i, j, score) {
  if (!Number.isInteger(i) || i < 0 || i >= courseLength/4 || !Number.isInteger(j) || j < 0 || j > 3) return false;
  const step = i * 4 + j;
  if (passedRound(st,step) || (score !== 4 && score !== 5)) return false;
  const wins = new Set(st.coursePassed);
  wins.add(step);
  while (wins.delete(st.course)) st.course++;
  st.coursePassed = [...wins].sort((a,b) => a-b);
  // Continue from the selected lesson. At the end, return to the first gap.
  let next = step + 1;
  while (next < courseLength && passedRound(st,next)) next++;
  st.courseStep = next < courseLength ? next : null;
  return true;
}

// 20 and 40 are the two fixed subsets. Older versions saved the current
// catalog size (originally 67) for “Tous”, which must grow with the catalog.
function settingsWithCurrentPool(settings) {
  if(!record(settings))settings={};
  if(settings.practiceDays!==undefined && !validActivity(settings.practiceDays)){
    settings={...settings};
    delete settings.practiceDays;
  }
  if(settings.savedTrip!==undefined && (settings.savedTrip?.type!=='trip' || !validPlan(settings.savedTrip))){
    settings={...settings};
    delete settings.savedTrip;
  }
  if(settings.learningGoal!==undefined && !validPlan(settings.learningGoal)){
    settings={...settings};
    delete settings.learningGoal;
  }
  const pool = settings.pool;
  const goal = typeof settings.goal==='string' ? Number(settings.goal) : settings.goal;
  const tenses={...DEFAULT_SETTINGS.tenses};
  for(const key of Object.keys(tenses)){
    if(typeof settings.tenses?.[key]==='boolean')tenses[key]=settings.tenses[key];
  }
  return {...DEFAULT_SETTINGS, ...settings, ...learningSettings(settings), spins:roundLength(settings),
    goal: Number.isSafeInteger(goal) && goal > 0 ? goal : DEFAULT_SETTINGS.goal,
    pool: pool===20 || pool===40 || pool==='mine' ? pool : VERBS.length,
    tenses};
}

// Only the live app owns the write baseline. Read-only lookups also call load()
// and must never silently rebase an older tab onto another tab's progress.
let session,afterSave;
export function onProgressSaved(listener){afterSave=listener}
export function savedProfile(){
  try{
    if(session && !session.problem && session.raw===localStorage.getItem(KEY))return session.raw;
  }catch{}
  return null;
}
export const newProfile=()=>session?.newProfile===true;
export function load(onStatus) {
  let raw, s, problem='';
  try {
    raw=localStorage.getItem(KEY);
    const text=raw ?? previewSeed(PREVIEW_SEEDS,localStorage);
    if(text!=null){
      try{s=JSON.parse(text);}catch{}
      if(!record(s))problem='damaged';
    }
  }catch{problem='blocked';}
  if(onStatus){
    session={raw,problem,onStatus,newProfile:raw===null && !problem && !s};
    if(problem)onStatus(problem);
  }
  return profile(record(s) ? s : {});
}

// Reject a malformed backup as a whole, but salvage independent records
// on the device. Only pay for individual checks if the map is damaged.
function localRecords(rows, valid) {
  if(!record(rows))return {};
  if(valid(rows))return rows;
  return Object.fromEntries(Object.entries(rows).filter(([k,row])=>valid({[k]:row})));
}

// Keep optional suggestions outside the scored evidence objects. An older
// app can then ignore the list and still read every vocabulary record.
function validPairs(rows){
  return Array.isArray(rows) && rows.length<=pairLimit && rows.every(pair=>
    Array.isArray(pair) && pair.length===2 && pair[0]!==pair[1] &&
    pair.every(id=>typeof id==='string' && id.length>0 && id.length<=512));
}

function profile(s) {
  return {
    ...Object.fromEntries(counters.map(k=>[k,count(s[k]) ? s[k] : 0])),
    lastGoalDay: validDay(s.lastGoalDay) ? s.lastGoalDay : '', day: validDay(s.day) ? s.day : today(),
    settings: settingsWithCurrentPool(s.settings),
    tour: restoreTour(s.tour,s.xp),
    album: validAlbum(s.album) ? s.album : null,
    notebook: restoreNotebook(s.notebook) || {cards:[],notes:{}},
    topicProgress: localRecords(s.topicProgress,validProgress),
    ruleProgress: localRecords(s.ruleProgress,validRules),
    flowSkills: localRecords(s.flowSkills,validSkills),
    repairs: validRepairs(s.repairs) ? s.repairs : [],
    exampleHistory: validExampleHistory(s.exampleHistory) ? s.exampleHistory : [],
    sprintRecent: validSprintHistory(s.sprintRecent) ? s.sprintRecent : [],
    // 1.57 adds optional counters and placement flags. Absent keys in
    // earlier saves mean zero attempts and no explicit mastery.
    confusions: validPairs(s.confusions) ? s.confusions : [],
    evidence: localRecords(s.evidence,validEvidence),
    wordReview: localRecords(s.wordReview,validReviews),
    saved: validBadges(s.saved) ? [...new Set(s.saved)] : [],
    cafeBest: validBest(s.cafeBest) ? s.cafeBest : null,
    items: record(s.items) ? Object.fromEntries(Object.entries(s.items).filter(validForm)) : {},
    badges: validBadges(s.badges) ? s.badges : [],
    ...readCourse(s),
  };
}

// Two tabs can read the same baseline in the instant before either writes.
// Recheck on cross-window notifications so the displaced session can export.
export function checkSession(event){
  if(!session?.written || (event.key!==KEY && event.key!==null))return;
  try{
    if(localStorage.getItem(KEY)!==session.raw)session.onStatus('conflict');
  }catch{session.onStatus('full');}
}

export function save(st,{restore=false,staged=false}={}) {
  let reason='';
  try {
    const text=JSON.stringify(st);
    if(session?.problem==='blocked')reason='blocked';
    else if(session && localStorage.getItem(KEY)!==session.raw)reason='conflict';
    else if(session?.problem==='damaged' && !restore)reason='damaged';
    else {
      localStorage.setItem(KEY,text);
      if(session){session.raw=text;session.problem='';session.written=true;}
    }
  }catch{reason='full';}
  // Draft editors roll back and keep their own retry button. A global retry
  // would save the original state instead of those edits. Never hide conflicts.
  if(reason!=='full' || !(restore || staged))session?.onStatus(reason);
  if(!reason && afterSave)queueMicrotask(afterSave);
  return !reason;
}

// Call once at the point of submission. One answer may update several
// word records and a verb grade, or give no independent recall credit.
export function countPractice(st, now = new Date()) {
  rollDay(st,now);
  st.dayCount++;
  recordPractice(st,st.day);
  return !st.settings.learningGoal && st.dayCount>=st.settings.goal && earnDay(st,now);
}

export const itemKey = (inf, tense, f) => `${inf}|${tense}|${f}`;

// Grades: 0 Raté, 1 Hésitant, 2 Ok à revoir, 3 Facile
export function grade(st, key, g, {count = true, assisted = false} = {}) {
  const now = Date.now();
  const it = st.items[key] || {};
  it.i ??= 0;
  it.e ??= 2.5;
  it.n ??= 0;
  it.l ??= 0;
  // Supported production is useful practice, but it cannot promote an
  // earlier miss or replace independent evidence with a weaker grade.
  if(assisted && g>=2){
    if(it.g===undefined || it.supported){
      it.g=2;
      it.supported=true;
      it.s=now;
      it.d=now+10*60000;
    }
    it.n++;
    st.items[key]=it;
    st.total++;
    if(count)countPractice(st,new Date(now));
    return it;
  }
  delete it.supported;
  const retained=it.g===3 && Array.isArray(it.recallDays) && it.recallDays.length>=2;
  if(retained && g<=1)it.isolatedMiss=true;
  else delete it.isolatedMiss;
  if(g===3){
    const prior=Array.isArray(it.recallDays) ? it.recallDays :
      it.g===3 && Number.isSafeInteger(it.s) ? [today(new Date(it.s))] : [];
    it.recallDays=[...new Set([...prior,today(new Date(now))])].slice(-2);
  }
  if(g===0 && !it.isolatedMiss){
    it.lastLapseDay=today(new Date(now));
    it.recallDays=[];
  }
  it.n++; it.g = g; it.s = now;
  if (g === 0) { it.l++; it.i = 0; it.e = Math.max(1.3, it.e - 0.2); it.d = now + 10 * 60000; }
  else if (g === 1) { it.i = 1; it.e = Math.max(1.3, it.e - 0.15); it.d = now + DAY; }
  else if (g === 2) { it.i = Math.min(Math.max(it.i, 1) * 1.5, 2); it.d = now + 2 * DAY; }
  else { it.i = it.i ? Math.min(it.i * it.e, 120) : 4; it.e = Math.min(3, it.e + 0.05); it.d = now + it.i * DAY; }
  st.items[key] = it;
  st.total++;
  if (count) countPractice(st, new Date(now));
  return it;
}

// Weak list for "Mes erreurs": missed at least once and not yet solid again.
function activeKey(all,key) {
  const parts=key.split('|');
  return parts.length===3 && all.has(parts[0]) && Object.hasOwn(TENSES,parts[1]) && /^[0-4]$/.test(parts[2]);
}

export function weakItems(st, selection=true) {
  const {all}=roster(st);
  return Object.entries(st.items)
    .filter(([key, it]) => (selection===true || key===selection || (selection instanceof Set && selection.has(key))) && activeKey(all,key) && it.l > 0 && (it.g <= 1 || it.i < 4))
    .sort((a, b) => (b[1].l - a[1].l) || (a[1].g - b[1].g))
    .map(([k, it]) => { const [inf, tense, f] = k.split('|'); return { key: k, inf, tense, f: +f, ...it }; });
}

export function dueCount(st) {
  const now = Date.now();
  const {all}=roster(st);
  return Object.entries(st.items).filter(([key,it]) => activeKey(all,key) && it.d <= now).length;
}

function wpick(list) {
  const sum = list.reduce((a, x) => a + x.w, 0);
  let r = Math.random() * sum;
  for (const x of list) { if ((r -= x.w) <= 0) return x; }
  return list[list.length - 1];
}
const subjectFor = (f) => wpick(SUBJECTS.filter((s) => s.f === f));

// A session = a queue picker. Missed items come back 3 spins later, "Hésitant" ones 6 spins later.
export function makeSession(st, { review = false, infinitives, carry } = {}) {
  const S = st.settings;
  const tenses = Object.keys(S.tenses).filter((t) => S.tenses[t]);
  if (!tenses.length) tenses.push('pres');
  const {active,all,mine}=roster(st);
  const verbs=infinitives ? [...new Set(infinitives)].map(inf=>all.get(inf)).filter(Boolean) : active;
  if(!verbs.length)throw new RangeError('Aucun verbe disponible');
  // Reserve one early spin for an untried notebook verb, including
  // after a pool upgrade. Do not displace any scheduled retry or review.
  const seen=new Set(Object.keys(st.items).map(k=>k.split('|')[0]));
  const fresh=verbs.filter(v=>mine.has(v.inf) && !seen.has(v.inf)).at(-1);
  const okVerb = (inf) => verbs.some((v) => v.inf === inf);
  // Snapshot the errors so grading a form never turns review into free play.
  const reviewKeys = review ? weakItems(st,review).map(w=>w.key) : [];
  // In Mémoire, serve due forms of familiar verbs before random spins.
  const dueForms=infinitives ? Object.entries(st.items)
    .filter(([key,it])=>activeKey(all,key) && okVerb(key.split('|')[0]) &&
      tenses.includes(key.split('|')[1]) && it.d<=Date.now())
    .sort(([,a],[,b])=>Number(b.g<=1)-Number(a.g<=1) || a.d-b.d).map(([key])=>key) : [];
  const pending = [];
  const relearn = (Array.isArray(carry?.relearn)?carry.relearn:[]).filter(r=>
    r && typeof r.key==='string' && activeKey(all,r.key) && okVerb(r.key.split('|')[0]) &&
    Number.isInteger(r.at) && r.at>0 && r.at<=36).slice(0,30);
  let last = carry?.last || '';
  let n = carry?.n || 0;

  function fromKey(k) {
    const [inf, tense, f] = k.split('|');
    const v = all.get(inf);
    return { v, tense, subject: subjectFor(+f), key: k };
  }

  return {
    snapshot:()=>({n,last,relearn:[...relearn]}),
    requeue(key, g) { if (!review && g <= 1) relearn.push({ key, at: n + (g === 0 ? 3 : 6) }); },
    next() {
      if (review) {
        if (!reviewKeys.length) return null;
        if (!pending.length) pending.push(...reviewKeys);
        const index = pending.findIndex((k) => !k.startsWith(last + '|'));
        const [key] = pending.splice(Math.max(0, index), 1);
        last = key.split('|')[0];
        return fromKey(key);
      }
      n++;
      const r = relearn.findIndex((x) => x.at <= n && !x.key.startsWith(last + '|'));
      if (r >= 0) { const k = relearn.splice(r, 1)[0].key; last = k.split('|')[0]; return fromKey(k); }
      if(dueForms.length){
        const next=dueForms.findIndex(k=>!k.startsWith(last+'|'));
        const [key]=dueForms.splice(Math.max(0,next),1);
        last=key.split('|')[0];
        return fromKey(key);
      }
      if(n===1 && fresh){
        const tense=tenses[Math.floor(Math.random()*tenses.length)], subject=wpick(SUBJECTS);
        last=fresh.inf;
        return {v:fresh, tense, subject, key:itemKey(last,tense,subject.f)};
      }
      const now = Date.now();
      const pool = Object.entries(st.items).filter(([k, it]) => it.d <= now && activeKey(all,k) && tenses.includes(k.split('|')[1]) && okVerb(k.split('|')[0])).sort((a, b) => a[1].d - b[1].d).map(([k]) => k);
      const cand = pool.filter((k) => !k.startsWith(last + '|'));
      if (cand.length && Math.random() < 0.6) {
        const k = cand[Math.floor(Math.random() * Math.min(5, cand.length))];
        last = k.split('|')[0];
        return fromKey(k);
      }
      // Something new (or random) from the active pool.
      let v, tense, subject, key, tries = 0;
      do {
        v = verbs[Math.floor(Math.random() * verbs.length)];
        tense = tenses[Math.floor(Math.random() * tenses.length)];
        subject = wpick(SUBJECTS);
        key = itemKey(v.inf, tense, subject.f);
        tries++;
      } while ((v.inf === last || (st.items[key] && st.items[key].d > now && tries < 15)) && tries < 30);
      last = v.inf;
      return { v, tense, subject, key };
    },
  };
}

export const RANKS = [
  [0, 'Turista'], [200, 'Mochilero'], [600, 'Parcero'], [1500, 'Rumbero'], [3000, 'Salsero'], [6000, 'Caleño de corazón'], [12000, 'Leyenda de la salsa'],
];
export function rank(xp) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1][0]) i++;
  const next = RANKS[i + 1];
  return { name: RANKS[i][1], next: next ? next[1] : null, pct: next ? (xp - RANKS[i][0]) / (next[0] - RANKS[i][0]) : 1, toNext: next ? next[0] - xp : 0 };
}

export function exportData(st) { return JSON.stringify({ app: 'ruleta', v: 1, at: new Date().toISOString(), data: st }); }
// Restore a complete profile. Optional preferences, notes and history absent
// from the source must never be inherited from this browser's previous user.
export function restoredProfile(text) {
  const next=profile(importData(text));
  next.settings.autoMic=false;
  return next;
}
export function importData(text) {
  const o = JSON.parse(text);
  if (o?.app !== 'ruleta' || o.v!==1 || !record(o.data) || Object.hasOwn(o.data,'__proto__') ||
      !record(o.data.items) || !Object.entries(o.data.items).every(validForm) ||
      counters.some(k=>o.data[k]!==undefined && !count(o.data[k])) ||
      o.data.day!==undefined && !validDay(o.data.day) ||
      o.data.lastGoalDay!==undefined && o.data.lastGoalDay!=='' && !validDay(o.data.lastGoalDay) ||
      o.data.settings!==undefined && !record(o.data.settings) ||
      o.data.settings?.tenses!==undefined && !record(o.data.settings.tenses)) throw new Error('Fichier invalide');
  if (o.data.album!=null && !validAlbum(o.data.album)) throw new Error('Album invalide');
  o.data.album ??= null;
  o.data.tour=restoreTour(o.data.tour,o.data.xp);
  if(o.data.settings?.practiceDays!==undefined && !validActivity(o.data.settings.practiceDays))throw Error('Calendrier invalide');
  const trip=o.data.settings?.savedTrip;
  if(trip!==undefined && (trip?.type!=='trip' || !validPlan(trip)))throw new Error('Plan invalide');
  if (o.data.settings?.learningGoal!==undefined && !validPlan(o.data.settings.learningGoal)) throw new Error('Objectif invalide');
  if (o.data.notebook !== undefined) {
    o.data.notebook=restoreNotebook(o.data.notebook);
    if (!o.data.notebook) throw new Error('Carnet invalide');
  }
  o.data.topicProgress ??= {};
  if (!validProgress(o.data.topicProgress)) throw new Error('Niveaux de pratique invalides');
  o.data.ruleProgress ??= {};
  if (!validRules(o.data.ruleProgress)) throw new Error('Progression des règles invalide');
  o.data.flowSkills ??= {};
  if (!validSkills(o.data.flowSkills)) throw new Error('Progression de pratique invalide');
  o.data.repairs ??= [];
  if (!validRepairs(o.data.repairs)) throw new Error('Mots à reprendre invalides');
  o.data.exampleHistory ??= [];
  if (!validExampleHistory(o.data.exampleHistory)) throw new Error('Historique des exemples invalide');
  o.data.sprintRecent ??= [];
  if (!validSprintHistory(o.data.sprintRecent)) throw new Error('Historique de Sprint invalide');
  o.data.confusions ??= [];
  if(!validPairs(o.data.confusions))throw new Error('Paires de mots invalides');
  o.data.evidence ??= {};
  if (!validEvidence(o.data.evidence)) throw new Error('Historique des mots invalide');
  o.data.wordReview ??= {};
  if (!validReviews(o.data.wordReview)) throw new Error('Révision de vocabulaire invalide');
  o.data.saved ??= [];
  o.data.cafeBest ??= null;
  if (!validBadges(o.data.saved) || (o.data.cafeBest !== null && !validBest(o.data.cafeBest))) throw new Error('Fichier invalide');
  if (o.data.badges === undefined) o.data.badges = [];
  if (!validBadges(o.data.badges)) throw new Error('Fichier invalide');
  Object.assign(o.data,readCourse(o.data,true));
  if (o.data.settings) o.data.settings=settingsWithCurrentPool(o.data.settings);
  return o.data;
}
