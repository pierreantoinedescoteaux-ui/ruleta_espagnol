import { hasVoice, setMicActive, spanishVoice, speak } from './audio.js';
import { captureAnswer } from './mic.js';
import { checkPack, packOptions } from './speech-packs.js';

const sample={'es-CO':'Hola, ¿cómo estás?', 'fr-CA':'Bonjour, comment ça va ?', 'en-US':'Hello, how are you?'};

export function setupDeviceSpeech(kit,notify){
  const get=id=>document.getElementById(id);
  const voice=get('device-voice'), play=get('device-play'), guide=get('voice-guide');
  const language=get('pack-language'), status=get('pack-status'), result=get('pack-result');
  const test=get('pack-test'), trial=get('dictation-trial');
  const keyboard=get('keyboard-test'), recheck=get('pack-recheck');
  // These messages are session-only. Never remember the test phrase.
  const failures=new Map();
  let failedVoice, attempt=0;
  const voiceId=v=>v && [v.lang,v.name,v.voiceURI].join('|');
  const ios=/iPhone|iPod|iPad/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  const android=/Android/.test(navigator.userAgent);
  const Recognition=window.SpeechRecognition || window.webkitSpeechRecognition;
  let pending=false, revision=0, pack, listening, timer, poll, polls=0;
  function publish(){
    notify({
      state:pending?'installing':pack?.state,
      canInstall:!pending && pack?.state==='downloadable' && typeof Recognition?.install==='function',
      language:language.selectedOptions[0].textContent.toLowerCase(),
      failed:failures.has(language.value),
      voiceReady:!play.hidden && guide.hidden
    });
  }
  const visible=()=>kit.open && !kit.closest('[hidden]') && !document.hidden && !document.querySelector('dialog[open]');
  guide.textContent=ios
    ? 'Télécharge une voix dans Réglages → Accessibilité → Lire et énoncer (ou Contenu énoncé) → Voix → Espagnol.'
    : android
      ? 'Dans les paramètres Android, cherche « Synthèse vocale ». Ouvre les réglages du moteur, puis Installer les données vocales → Espagnol. Reviens ici.'
      : 'Dans les réglages de voix de ton appareil, installe une voix espagnole puis rouvre Ruleta.';
  get('keyboard-guide').textContent=(ios
    ? 'Réglages → Général → Clavier → Claviers → Ajouter un clavier. Choisis la langue, puis active la dictée dans Clavier. '
    : 'Ajoute la langue dans les réglages du clavier. ')+
    'Teste le micro du clavier ici. Il peut fonctionner même si celui de Ruleta ne marche pas.';

  function voices(){
    const local=hasVoice() && spanishVoice(true);
    play.hidden=!local;
    const failed=local && failedVoice===voiceId(local);
    guide.hidden=(!failed && !!local) || !hasVoice();
    voice.textContent=failed ? 'Lecture impossible. Vérifie la voix téléchargée.'
      : local ? 'Voix locale détectée · '+local.name+' ('+local.lang+')'
      : !hasVoice() ? 'Lecture vocale indisponible dans ce navigateur.'
      : 'Aucune voix espagnole locale détectée.';
    publish();
  }
  play.onclick=()=>{
    if(listening)stop();
    const id=voiceId(spanishVoice(true)), token=++attempt;
    failedVoice=null;
    voices();
    const failed=()=>{
      if(token!==attempt)return;
      failedVoice=id;
      voices();
    };
    try{speak(sample['es-CO'],'normal',{localOnly:true,onError:failed});}catch{failed();}
  };

  function stop(message=''){
    clearTimeout(timer);
    if(listening){
      listening.abort();
      listening=null;
      setMicActive(false);
    }
    test.textContent='Tester le micro';
    result.textContent=message;
  }
  function show(info){
    pack=info;
    test.hidden=true;
    keyboard.hidden=true;
    const {lang,state}=info;
    clearTimeout(poll);
    recheck.hidden=state!=='downloading';
    if(state!=='downloading')polls=0;
    else if(visible() && navigator.onLine && polls++<40){
      // Only watch while the panel is visible. Never retry an install here.
      poll=setTimeout(refresh,3000);
    }
    const prior=failures.get(language.value);
    if(prior && (prior.lang!==lang || prior.state!==state))failures.delete(language.value);
    if(state==='available'){
      status.textContent='Module local détecté · '+lang;
      test.hidden=false;
    }else if(state==='downloadable' && typeof Recognition.install==='function'){
      keyboard.hidden=navigator.onLine;
      status.textContent=navigator.onLine
        ? 'Module disponible ('+lang+'). Utilise le bouton de téléchargement en haut.'
        : 'Reconnecte-toi pour activer la dictée locale ('+lang+').';
    }else if(state==='downloading'){
      status.textContent='Téléchargement en cours…';
      keyboard.hidden=false;
    }else{
      status.textContent=state==='absent'?'Micro de Ruleta indisponible dans ce navigateur.'
        : state==='unavailable'?'Dictée locale indisponible dans ce navigateur.'
        : 'Ce navigateur ne confirme pas si le micro fonctionne sans Internet.';
      keyboard.hidden=false;
    }
    if(failures.has(language.value)){
      keyboard.hidden=false;
      result.textContent=prior.message;
    }
    publish();
  }
  function reportFailure(message){
    failures.set(language.value,{...pack,message});
    stop(message);
    keyboard.hidden=false;
    publish();
  }
  async function refresh(){
    if(!visible())return;
    if(pending || listening){voices();return;}
    clearTimeout(poll);
    pack=null;
    voices();
    const token=++revision;
    stop();
    test.hidden=recheck.hidden=keyboard.hidden=true;
    trial.lang=language.value;
    trial.placeholder=sample[language.value];
    status.textContent='Vérification de la dictée…';
    const info=await checkPack(Recognition,language.value);
    if(token===revision)show(info);
  }
  recheck.onclick=refresh;
  async function prepare(){
    if(pending || !visible())return;
    if(!navigator.onLine || pack?.state!=='downloadable' || typeof Recognition?.install!=='function')return refresh();
    ++revision;
    pending=true;
    failures.delete(language.value);
    language.disabled=true;
    result.textContent='';
    status.textContent='Activation de la dictée…';
    publish();
    let installed=false;
    let timeout;
    try{
      // Keep installation inside the click so the browser can ask permission.
      installed=await Promise.race([
        Recognition.install(packOptions(pack.lang)),
        new Promise(resolve=>{timeout=setTimeout(()=>resolve(false),120000);})
      ]);
    }catch{ /* A denied download must leave the keyboard available. */ }
    finally{clearTimeout(timeout);}
    const info=await checkPack(Recognition,language.value);
    pending=false;
    language.disabled=false;
    show(info);
    if(!['available','downloading'].includes(info.state)){
      reportFailure(installed?'Module non confirmé. Réessaie ou utilise le clavier.'
        :'Activation interrompue. Vérifie ta connexion et réessaie.');
    }
  }
  test.onclick=()=>{
    if(listening)return stop();
    if(pack?.state!=='available' || !visible())return;
    setMicActive(true);
    result.textContent='Dis « '+sample[language.value]+' »';
    test.textContent='Arrêter le micro';
    const failed=error=>{
      reportFailure(error==='local-unavailable'
        ? 'Le module ne fonctionne pas hors ligne. Réessaie ou utilise le clavier.'
        : error==='not-allowed'||error==='NotAllowedError'
        ? 'Autorise le micro dans le navigateur pour faire le test.'
        : 'Aucune dictée reçue. Réessaie ou utilise le clavier.');
    };
    listening=captureAnswer({
      Recognition,lang:pack.lang,localLang:pack.lang,usable:visible,canRetry:()=>false,
      quick:()=>true,fail:failed,
      submit:([text])=>{
        failures.delete(language.value);
        keyboard.hidden=true;
        stop('Entendu sur cet appareil · « '+text+' »');
        publish();
      }
    });
    timer=setTimeout(()=>failed('timeout'),12000);
    listening.start();
  };
  function leave(){
    revision++;
    clearTimeout(poll);
    stop();
    trial.value='';
  }
  language.onchange=()=>{leave();refresh();};
  kit.addEventListener('toggle',()=>kit.open?refresh():leave());
  window.speechSynthesis?.addEventListener?.('voiceschanged',voices);
  for(const event of ['online','offline','pageshow','focus'])window.addEventListener(event,refresh);
  window.addEventListener('pagehide',leave);
  window.addEventListener('hashchange',()=>visible()?refresh():leave());
  document.addEventListener('visibilitychange',()=>document.hidden?leave():refresh());
  // Search can switch screens without a hashchange. Stop recording as soon
  // as the settings screen closes, and recheck an already-open panel on return.
  new MutationObserver(()=>visible()?refresh():leave())
    .observe(get('v-settings'),{attributes:true,attributeFilter:['hidden']});
  return prepare;
}
