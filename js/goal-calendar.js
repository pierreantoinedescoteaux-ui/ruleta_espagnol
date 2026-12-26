// Goal days are local calendar days. UTC is used only to count the dates
// between two labels without a 23/25-hour clock change affecting the pace.
export function today(d=new Date()){
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
export function validDate(day){
  return typeof day==='string' && /^\d{4}-\d\d-\d\d$/.test(day) &&
    today(new Date(day+'T12:00:00'))===day;
}
export function daysLeft(day,by){
  if(!validDate(day)||!validDate(by))return 0;
  return Math.max(0,1+(Date.parse(by)-Date.parse(day))/86400000);
}
export const bands=['A1','A2','B1'];
export function validPlan(plan){
  if(!plan || typeof plan!=='object' || Array.isArray(plan))return false;
  if(plan.type==='level')return bands.includes(plan.band) && validDate(plan.by);
  return plan.type==='words' && Number.isInteger(plan.count) && plan.count>=1 && plan.count<=999 &&
    Array.isArray(plan.themes) && plan.themes.length<=500 &&
    plan.themes.every(id=>typeof id==='string' && /^[a-z\d:_-]{1,128}$/i.test(id)) &&
    new Set(plan.themes).size===plan.themes.length;
}
export function rollDay(st,now=new Date()){
  const t=today(now);
  if(st.day!==t || !Number.isSafeInteger(st.dayCount) || st.dayCount<0){st.day=t;st.dayCount=0}
  const yesterday=today(new Date(now.getFullYear(),now.getMonth(),now.getDate()-1));
  if(!Number.isSafeInteger(st.streak) || st.streak<0 ||
    (st.lastGoalDay && st.lastGoalDay!==t && st.lastGoalDay!==yesterday))st.streak=0;
  return yesterday;
}
// Called only for a qualifying answer. Reading the display, lowering the
// target or importing a profile must never manufacture a streak.
export function earnDay(st,now){
  const yesterday=rollDay(st,now);
  if(st.lastGoalDay===st.day)return false;
  st.streak=st.lastGoalDay===yesterday ? st.streak+1 : 1;
  st.lastGoalDay=st.day;
  return true;
}
