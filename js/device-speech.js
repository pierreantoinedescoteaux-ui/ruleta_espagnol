import { hasVoice, setMicActive, spanishVoice, speak } from './audio.js';
import { captureAnswer } from './mic.js';
import { checkPack, installPack, recognitionEngine } from './speech-packs.js';

const sample={'es-CO':'Hola, ¿cómo estás?', 'fr-CA':'Bonjour, comment ça va ?', 'en-US':'Hello, how are you?'};

const activationMessages={
  blocked:'Téléchargement bloqué par le navigateur. Ouvre Ruleta directement et autorise le téléchargement si proposé.',
  interrupted:'Activation interrompue. Reconnecte-toi au Wi-Fi et réessaie.',
  timeout:'Délai dépassé. Vérifie le téléchargement avant de réessayer.',
  declined:'Activation interrompue. Vérifie la connexion et accepte le téléchargement si proposé.',
  requested:'Module non confirmé. Vérifie le téléchargement ou utilise le clavier.'
};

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
  const Recognition=recognitionEngine(window);
  const selectedLanguage=()=>language.selectedOptions[0].textContent;
  let pending=false, revision=0, pack, listening, timer, poll, polls=0;
  function publish(){
    notify({
      state:pending?'installing':pack?.state,
      canInstall:!pending && pack?.state==='downloadable' && typeof Recognition?.install==='function',
      language:selectedLanguage().toLowerCase(),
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
  function keyboardGuide(){
    const name=selectedLanguage();
    const notes=android?'Keep ou Notes':'Notes';
    get('keyboard-guide').textContent='En mode avion, Wi-Fi coupé, touche le champ. Sélectionne le clavier « '+name+' » et dicte la phrase avec son micro.';
    get('keyboard-help').textContent='Sinon, essaie dans '+notes+'. Si ça échoue aussi, règle ton clavier en Wi-Fi puis refais le test. Seul ton appareil peut installer la dictée du clavier.';
    get('keyboard-setup').textContent=ios
      ? 'Réglages → Général → Clavier → Claviers → Ajouter un clavier → '+name+'. Dans Clavier, active la dictée. Maintiens le globe pour changer de langue.'
      : android
        ? 'Dans Gboard, ouvre Paramètres → Langues → Ajouter un clavier → '+name+'. Active la saisie vocale avancée si proposée. Autorise le micro. Maintiens la barre d’espace pour changer de langue.'
        : 'Ajoute « '+name+' » dans les réglages du clavier et active la dictée. Selon ton appareil, elle peut nécessiter Internet.';
    trial.lang=language.value;
    trial.placeholder=sample[language.value];
  }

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
    recheck.hidden=state!=='downloading' && !(state==='unknown' && typeof Recognition?.available==='function');
    recheck.textContent=state==='downloading'?'Vérifier le téléchargement':'Vérifier la dictée';
    if(state!=='downloading')polls=0;
    else if(visible() && navigator.onLine && polls++<40){
      // Only watch while the panel is visible. Never retry an install here.
      poll=setTimeout(refresh,3000);
    }
    const prior=failures.get(language.value);
    if(prior && (prior.lang!==lang || prior.state!==state))failures.delete(language.value);
    if(state==='available'){
      status.textContent='Module local détecté ('+lang+'). Teste le micro en mode avion.';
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
        : state==='blocked'?'Vérification bloquée. Ouvre le lien de Ruleta directement dans ton navigateur.'
        : state==='unavailable'?'Aucun module local proposé par ce navigateur pour cette langue.'
        : state==='downloadable'?'Module détecté ('+lang+'), mais ce navigateur ne permet pas à Ruleta de le télécharger.'
        : 'Ce navigateur ne confirme pas si le micro fonctionne sans Internet.';
      // Some implementations expose local-only capture without a pack query.
      test.hidden=state!=='unknown' || !Recognition?.prototype || !('processLocally' in Recognition.prototype);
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
    keyboardGuide();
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
    const activation=await installPack(Recognition,pack.lang);
    const info=await checkPack(Recognition,language.value);
    pending=false;
    language.disabled=false;
    show(info);
    if(!['available','downloading'].includes(info.state)){
      reportFailure(activationMessages[activation]);
    }
  }
  test.onclick=()=>{
    if(listening)return stop();
    if(!pack || test.hidden || !visible())return;
    setMicActive(true);
    result.textContent='Dis « '+sample[language.value]+' »';
    test.textContent='Arrêter le micro';
    const failed=error=>{
      reportFailure(error==='local-unavailable'
        ? 'Le module ne fonctionne pas hors ligne. Réessaie ou utilise le clavier.'
        : error==='not-allowed'||error==='NotAllowedError'
        ? 'Autorise le micro pour Ruleta dans ton navigateur et vérifie son accès au micro dans les réglages de ton appareil.'
        : error==='audio-capture'?'Micro inaccessible. Ferme les autres applis qui utilisent le micro puis réessaie.'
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
  const details=get('device-speech');
  details.addEventListener('toggle',()=>{
    if(details.open)refresh();
    else{stop();trial.value=''}
  });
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
