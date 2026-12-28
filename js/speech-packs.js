// Browser language packs are separate from both system voices and the course.
// A locale can be downloadable even if the OS already has it, until this
// origin is allowed to use it. Never install or ask for microphone access here.
const alternatives={
  'es-CO':['es-MX','es-ES','es-US','es'],
  'fr-CA':['fr-FR','fr'],
  'en-US':['en-GB','en']
};
export const packOptions=lang=>({langs:[lang],processLocally:true});

export async function checkPack(Recognition,preferred){
  const unknown={state:'unknown',lang:preferred};
  if(!Recognition)return {state:'absent',lang:preferred};
  if(typeof Recognition.available!=='function')return unknown;
  const options=[preferred,...(alternatives[preferred]||[])];
  let timer;
  try{
    const values=await Promise.race([
      Promise.all(options.map(async lang=>{
        try{return {lang,state:await Recognition.available(packOptions(lang))};}
        catch{return {lang,state:'unknown'};}
      })),
      new Promise(resolve=>{timer=setTimeout(()=>resolve([]),3000);})
    ]);
    for(const state of ['available','downloading','downloadable']){
      const match=values.find(row=>row.state===state);
      if(match)return match;
    }
    return values.length && values.every(row=>row.state==='unavailable')
      ? {state:'unavailable',lang:preferred} : unknown;
  }finally{clearTimeout(timer);}
}
