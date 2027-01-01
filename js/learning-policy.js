// Keep a single value for persistence, the pace tracker and grammar. Two
// selectors cannot create a reversed, equal or unsupported pair.
export const paceSteps=Array.from({length:14},(_,i)=>30+5*i);
const bands=new Set(['60-80',...paceSteps.flatMap((lo,i)=>paceSteps.slice(i+1).map(hi=>lo+'-'+hi))]);
// The first value is the current default. A damaged backup can only reset
// the affected field. These are preferences, never earned learning evidence.
const choices={
  repairSlots:[1,0,2], parkAfter:[2,1,3,4], parkMinutes:[10,0,30,60],
  retryGap:[2,1,3,4], probeEvery:[5,0,3,10], reviewOrder:['miss','due'],
  knownDays:[3,1,7,14], masteredDays:[30,14,60,90], pauseMastered:[false,true],
  difficultDays:[3,1,2,5,7], difficultWins:[3,2,5,0], fluentDays:[3,1,5,7], spacing:['normal','short','long','double'], autoRest:[0,3,5,8],
  recallNew:[2,1,3], recallKnown:[1,0,2,3], recallMastered:[0,1,2,3],
  reviewChoices:[1,2,3], reviewMisses:[2,3,4], reviewSentences:[2,1,3,0],
  reviewFresh:[60,0,40,80], reviewShare:[25,0,10,50,75],
  choiceGoal:[80,70,90], recallGoal:[75,60,90], paceBand:[...bands,'off'],
  transferFrom:['none','fr','en','both'], grammarSupport:['auto','guided','recall'], grammarBonus:[true,false],
  grammarContext:[true,false], grammarInsert:[1,0,2], grammarFast:[true,false]
};
export function pref(settings,key){
  const value=settings?.[key],allowed=choices[key];
  return allowed.includes(value)?value:allowed[0];
}
export function learningSettings(settings){
  return Object.fromEntries(Object.keys(choices).map(k=>[k,pref(settings,k)]));
}
export const intervals={short:[1,2,4,7,14],normal:[1,3,7,14,30],long:[1,5,14,30,60],double:[1,2,4,8,16,32,64,128,256]};
export function placementDelay(settings,high){
  if(high && pref(settings,'pauseMastered'))return 'en pause';
  return pref(settings,high?'masteredDays':'knownDays')+' j';
}

// Changing the mix should never change the meaning of a check mark or
// the interval already earned. Derive the active profile from actual values.
export const mixes={
  explore:{repairSlots:0,parkAfter:1,parkMinutes:30,retryGap:3,probeEvery:0,reviewShare:10,reviewFresh:40},
  balanced:{repairSlots:1,parkAfter:2,parkMinutes:10,retryGap:2,probeEvery:5,reviewShare:25,reviewFresh:60},
  focus:{repairSlots:2,parkAfter:3,parkMinutes:10,retryGap:1,probeEvery:5,reviewShare:50,reviewFresh:80}
};
export function currentMix(settings){
  return Object.keys(mixes).find(id=>Object.entries(mixes[id]).every(([key,v])=>pref(settings,key)===v)) || 'custom';
}

// Eligibility of the current mode only. Keep the switch accessible when
// an eligible learner has opted out and wants to turn it back on.
export function canOfferGrammarBonus(settings){
  return pref(settings,'paceBand')!=='off' && pref(settings,'grammarSupport')!=='guided';
}

export function paceBounds(band){
  // Manual pace still uses the standard lower bound for review advice.
  return bands.has(band) ? band.split('-').map(Number) : [60,80];
}
