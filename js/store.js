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
    const raw=storage.getItem(key);
    if(!raw)continue;
    let data;
    try{data=JSON.parse(raw)}catch{continue}
    if(!data || typeof data!=='object' || Array.isArray(data))continue;
    first??=raw;
    if(data.xp || data.total || data.dayCount || data.lastGoalDay || data.course || data.coursePassed?.length || data.cafeBest!=null ||
      data.notebook?.cards?.length || data.notebook?.drafts?.length || Object.keys(data.notebook?.notes || {}).length ||
      ['items','ruleProgress','evidence','wordReview','saved','flowSkills','badges','repairs'].some(k=>Object.keys(data[k] || {}).length) ||
      Object.values(data.topicProgress || {}).some(topic=>Object.keys(topic?.records || {}).length))return raw;
  }
  return first;
}
const DAY = 86400000;

export const DEFAULT_SETTINGS = {
  reviewChoices:1, reviewMisses:2, reviewSentences:2, reviewFresh:60,
  shortFirst:true, contrastEvery: 3, reviewShare: 25, choiceGoal: 80, recallGoal: 75,
  paceBand: '60-80', advanceSeconds: 3, autoMic: true, worldMusic: false, sprintGuitar: false, sessionMusic: false, musicVolume: 60,
  spins: defaultLength, goal: 20, mode: 'voice', autoplay: true, spokenCheers: false, rate: 'normal', sound: true,
  tenses: { pres: true, pret: true, irA: true, fut: true, cond: false, impf: false }, pool: VERBS.length,
};

export function today(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const validBadges = (badges) => Array.isArray(badges) && badges.every((id) => typeof id === 'string');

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
  const pool = settings?.pool;
  const goal = Number(settings?.goal);
  return {...DEFAULT_SETTINGS, ...settings, spins:roundLength(settings),
    goal: Number.isSafeInteger(goal) && goal > 0 ? goal : DEFAULT_SETTINGS.goal,
    pool: pool===20 || pool===40 || pool==='mine' ? pool : VERBS.length,
    tenses:{...DEFAULT_SETTINGS.tenses,...settings?.tenses}};
}

export function load() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY) ?? previewSeed(PREVIEW_SEEDS,localStorage)); } catch (e) { /* no storage */ }
  s = s || {};
  return {
    xp: s.xp || 0, streak: s.streak || 0, lastGoalDay: s.lastGoalDay || '', day: s.day || today(),
    dayCount: s.dayCount || 0, bestCombo: s.bestCombo || 0, total: s.total || 0,
    settings: settingsWithCurrentPool(s.settings),
    notebook: restoreNotebook(s.notebook) || {cards:[],notes:{}},
    topicProgress: validProgress(s.topicProgress) ? s.topicProgress : {},
    ruleProgress: validRules(s.ruleProgress) ? s.ruleProgress : {},
    flowSkills: validSkills(s.flowSkills) ? s.flowSkills : {},
    repairs: validRepairs(s.repairs) ? s.repairs : [],
    exampleHistory: validExampleHistory(s.exampleHistory) ? s.exampleHistory : [],
    sprintRecent: validSprintHistory(s.sprintRecent) ? s.sprintRecent : [],
    evidence: validEvidence(s.evidence) ? s.evidence : {},
    wordReview: validReviews(s.wordReview) ? s.wordReview : {},
    saved: validBadges(s.saved) ? [...new Set(s.saved)] : [],
    cafeBest: validBest(s.cafeBest) ? s.cafeBest : null,
    items: s.items || {},
    badges: validBadges(s.badges) ? s.badges : [],
    ...readCourse(s),
  };
}

export function save(st) {
  try { localStorage.setItem(KEY, JSON.stringify(st)); return true; } catch (e) { return false; }
}

export function rollDay(st, now = new Date()) {
  const t = today(now);
  if (st.day !== t || !Number.isSafeInteger(st.dayCount) || st.dayCount < 0) { st.day = t; st.dayCount = 0; }
  // Use local calendar days, including the 23- and 25-hour days around DST.
  const yesterday = today(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  if (!Number.isSafeInteger(st.streak) || st.streak < 0 ||
      (st.lastGoalDay && st.lastGoalDay !== t && st.lastGoalDay !== yesterday)) st.streak = 0;
  return yesterday;
}

// Call once at the point of submission. One answer may update several
// word records and a verb grade, or give no independent recall credit.
export function countPractice(st, now = new Date()) {
  const yesterday = rollDay(st, now);
  st.dayCount++;
  if (st.dayCount < st.settings.goal || st.lastGoalDay === st.day) return false;
  st.streak = st.lastGoalDay === yesterday ? st.streak + 1 : 1;
  st.lastGoalDay = st.day;
  return true;
}

export const itemKey = (inf, tense, f) => `${inf}|${tense}|${f}`;

// Grades: 0 Raté, 1 Hésitant, 2 Ok à revoir, 3 Facile
export function grade(st, key, g, {count = true, assisted = false} = {}) {
  const now = Date.now();
  const it = st.items[key] || { i: 0, e: 2.5, n: 0, l: 0 };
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
export function importData(text) {
  const o = JSON.parse(text);
  if (!o || o.app !== 'ruleta' || !o.data || typeof o.data.items !== 'object') throw new Error('Fichier invalide');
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
