// Browser language packs are separate from both system voices and the course.
// A locale can be downloadable even if the OS already has it, until this
// origin is allowed to use it. Checking never installs or asks for mic access.
const alternatives={
  'es-CO':['es-MX','es-ES','es-US','es'],
  'fr-CA':['fr-FR','fr'],
  'en-US':['en-GB','en']
};
const packOptions=lang=>({langs:[lang],processLocally:true});

export const recognitionEngine=browser=>browser.SpeechRecognition || browser.webkitSpeechRecognition;

export async function checkPack(Recognition,preferred){
  const unknown={state:'unknown',lang:preferred};
  if(!Recognition)return {state:'absent',lang:preferred};
  if(typeof Recognition.available!=='function')return unknown;
  const options=[preferred,...(alternatives[preferred]||[])];
  // A single stalled locale must not hide an installed alternative. Keep
  // responses in preference order, including when the deadline wins.
  const values=options.map(lang=>({lang,state:'unknown'}));
  let timer;
  try{
    await Promise.race([
      Promise.all(values.map(async row=>{
        try{row.state=await Recognition.available(packOptions(row.lang));}
        catch(error){if(error?.name==='NotAllowedError')row.state='blocked';}
      })),
      new Promise(resolve=>{timer=setTimeout(resolve,3000);})
    ]);
    for(const state of ['available','downloading','downloadable']){
      const match=values.find(row=>row.state===state);
      if(match)return match;
    }
    if(values.every(row=>row.state==='unavailable'))return {state:'unavailable',lang:preferred};
    if(values.some(row=>row.state==='blocked'))return {state:'blocked',lang:preferred};
    return unknown;
  }finally{clearTimeout(timer);}
}

// Invoke directly from the download tap. A successful request still needs
// a fresh check since some browsers complete downloads asynchronously.
export async function installPack(Recognition,lang){
  let timeout;
  try{
    const installed=await Promise.race([
      Recognition.install(packOptions(lang)),
      new Promise(resolve=>{timeout=setTimeout(()=>resolve('timeout'),120000);})
    ]);
    if(installed==='timeout')return 'timeout';
    return installed?'requested':'declined';
  }catch(error){
    return error?.name==='NotAllowedError'?'blocked':'interrupted';
  }finally{clearTimeout(timeout);}
}
