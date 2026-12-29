import { setupDeviceSpeech } from './device-speech.js';
// Only the worker controlling this page can confirm that its complete
// package is available. A signal indicator or a registration is insufficient.
function inspect(worker,repair,verify){
  return new Promise((resolve,reject)=>{
    const {port1,port2}=new MessageChannel();
    function finish(status){
      clearTimeout(timeout);
      port1.close();
      if(status?.total>0 && Number.isInteger(status.missing))resolve(status);
      else reject(new Error('Offline package unavailable'));
    }
    const timeout=setTimeout(()=>finish(),repair || verify?120000:8000);
    port1.onmessage=e=>finish(e.data);
    try{worker.postMessage({type:'ruleta-offline',repair,verify},[port2]);}
    catch{finish();}
  });
}

function installation(){
  const panel=document.getElementById('offline-install');
  const button=document.getElementById('install-app');
  const guide=document.getElementById('install-guide');
  if(navigator.standalone || matchMedia('(display-mode: standalone)').matches){
    panel.hidden=true;
    return;
  }
  const ios=/iPhone|iPod|iPad/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  guide.textContent=(ios
    ? 'Sur iPhone ou iPad, ouvre Ruleta dans Safari. Touche Partager → Sur l’écran d’accueil → Ajouter.'
    : 'Dans Chrome, ouvre le menu ⋮ puis « Ajouter à l’écran d’accueil » ou « Installer Ruleta ».')+
    ' Ouvre l’icône avec Internet. Dans Réglages, connecte-toi si tu veux, puis vérifie « Prêt hors ligne ».';
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();
    button.hidden=false;
    button.onclick=async()=>{
      button.hidden=true;
      try{await event.prompt();}catch{ /* The browser menu is still available. */ }
    };
  });
  window.addEventListener('appinstalled',()=>{panel.hidden=true});
}

export function setupOffline(refresh){
  const kit=document.getElementById('offline-kit');
  const info=document.getElementById('offline-info');
  const label=document.getElementById('offline-status');
  const action=document.getElementById('offline-action');
  const version=document.querySelector('.release').textContent.split(' ').at(-1);
  const plan=document.getElementById('offline-plan');
  let speech={}, courseAction;
  function render(){
    const state=kit.dataset.state;
    const {canInstall,language,failed,voiceReady}=speech;
    const ready=state==='ready';
    const downloading=speech.state==='downloading' || speech.state==='installing';
    const pack=canInstall && navigator.onLine;
    const speechOnly=state==='unsupported';
    const update=state==='update';
    action.hidden=!courseAction && !pack;
    action.disabled=!update && (!speech.state || speech.state==='installing');
    action.textContent=update?courseAction
      : speech.state==='installing'?'Téléchargement de la dictée…'
      : pack?(speechOnly?'Télécharger la dictée':'Télécharger pour le mode hors ligne')
      : courseAction || '';
    action.classList.toggle('verify',ready && !pack);
    plan.textContent=!speech.state || update?''
      : downloading?'Dictée en '+language+' en cours de téléchargement…'
      : pack && failed?'Dictée en '+language+' à réessayer.'
      : pack?(ready || speechOnly?'Dictée en ':'Inclut la dictée en ')+language+'. Wi-Fi conseillé.'
      : failed?'Dictée à vérifier. Tu peux répondre au clavier.'
      : canInstall?'Reconnecte-toi pour télécharger la dictée en '+language+'.'
      : ['absent','unavailable','blocked','downloadable'].includes(speech.state)?'Ruleta ne peut pas installer la dictée ici. Essaie le clavier ci-dessous.'
      : speech.state!=='available'?(voiceReady?'Dictée à vérifier sur ton appareil.':'Voix et dictée à vérifier sur ton appareil.')
      : !voiceReady?'Dictée détectée. Vérifie la voix espagnole ci-dessous.'
      : 'Voix et dictée détectées. Essaie-les en mode avion.';
  }
  function show(state,title,text,button){
    kit.dataset.state=state;
    label.textContent=title;
    info.textContent=text;
    courseAction=button;
    render();
  }
  installation();
  const prepareSpeech=setupDeviceSpeech(kit,value=>{speech=value;render()});
  let sw;
  try{sw=navigator.serviceWorker;}catch{ /* Storage is blocked. */ }
  if(!sw || !window.isSecureContext){
    action.onclick=prepareSpeech;
    show('unsupported','Indisponible ici','Ouvre le lien sécurisé dans Safari ou Chrome, hors navigation privée.');
    return;
  }
  const download='Garde Ruleta ouvert avec Internet le temps du téléchargement (environ 13 Mo).';
  const retry=()=>show('retry','Téléchargement incomplet',
    'Vérifie ta connexion et l’espace disponible, puis réessaie. Ta progression est conservée.','Réessayer');
  const disconnected=()=>show('offline','Connexion nécessaire',
    'Reconnecte-toi pour finir le téléchargement.','Réessayer');
  let registration,step=0,repairing=false,requested=location.protocol==='https:';
  const watched=new WeakSet();
  function track(worker){
    if(!worker || watched.has(worker))return;
    watched.add(worker);
    worker.addEventListener('statechange',()=>{
      if(worker.state==='redundant' && !sw.controller){
        step++;
        retry();
      }else if(worker.state==='activated' || worker.state==='redundant')check();
    });
  }
  function watch(reg){
    registration=reg;
    if(watched.has(reg))return;
    watched.add(reg);
    reg.addEventListener('updatefound',()=>{track(reg.installing);check()});
    track(reg.installing || reg.waiting || reg.active);
  }
  async function check(repair=false,verify=kit.open){
    if(repairing)return;
    const current=++step;
    const worker=sw.controller;
    const pending=registration?.installing || registration?.waiting;
    if((pending && pending.state!=='redundant') || (!worker && registration?.active?.state==='activating')){
      show('pending',worker?'Mise à jour…':'Téléchargement…',download);
      return;
    }
    if(!worker){
      if(!navigator.onLine)return disconnected();
      show('empty','À télécharger',download,'Télécharger pour le mode hors ligne');
      return;
    }
    repairing=repair;
    const fixing=repair && kit.dataset.state==='missing';
    show('pending',fixing?'Réparation…':'Vérification…',fixing?download:'Vérification des fichiers sur cet appareil.');
    try{
      const status=await inspect(worker,repair,verify);
      if(current!==step || worker!==sw.controller)return;
      if(status.missing){
        show('missing','Téléchargement incomplet',
          (status.total-status.missing)+' / '+status.total+' fichiers valides. Répare le téléchargement avec Internet.','Réparer');
      }else if(status.version!==version){
        show('update','Nouvelle version prête','Rouvre Ruleta pour utiliser la version téléchargée.','Actualiser');
      }else{
        show('ready','✓ Prêt hors ligne · cours','Leçons, lexique, carte et musique sur cet appareil.','Vérifier le mode hors ligne');
      }
    }catch{
      if(current===step)navigator.onLine?retry():disconnected();
    }finally{
      if(repair){
        repairing=false;
        if(worker!==sw.controller)check();
      }
    }
  }

  async function start(){
    requested=true;
    if(!navigator.onLine)return check();
    show('pending','Téléchargement…',download);
    try{
      const reg=await sw.register('sw.js',{updateViaCache:'none'});
      watch(reg);
      await check();
    }catch{
      if(sw.controller)check();
      else retry();
    }
  }
  action.onclick=()=>{
    if(kit.dataset.state==='update')return refresh();
    // Keep the browser's user activation. Refusing a speech pack must not
    // cancel the lesson download, and a course retry must not reinstall it.
    prepareSpeech();
    // On a first HTTPS visit the course may already be downloading.
    if(kit.dataset.state==='pending' && !sw.controller)return;
    if(sw.controller)check(navigator.onLine,true);
    else start();
  };
  sw.addEventListener('controllerchange',()=>check());
  kit.addEventListener('toggle',()=>{if(kit.open && (registration || sw.controller))check()});
  window.addEventListener('online',()=>{if(sw.controller || !requested)check();else start()});
  window.addEventListener('offline',()=>check());
  window.addEventListener('pageshow',e=>{if(e.persisted)check()});
  // Leave local HTTP development servers uncached until explicitly requested.
  if(sw.controller){
    check();
    sw.getRegistration().then(reg=>{
      if(!reg)return;
      watch(reg);
      check();
      // Older installations may still answer using the previous protocol.
      if(requested && navigator.onLine && !reg.installing)reg.update().catch(()=>{});
    }).catch(()=>{});
  }else if(requested)start();
  else check();
}
