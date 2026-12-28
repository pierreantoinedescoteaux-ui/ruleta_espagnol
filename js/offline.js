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
    ' Ouvre ensuite l’icône avec Internet et vérifie ici que tout est prêt.';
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
  function show(state,title,text,button){
    kit.dataset.state=state;
    label.textContent=title;
    info.textContent=text;
    action.hidden=!button;
    if(button)action.textContent=button;
  }
  installation();
  setupDeviceSpeech(kit);
  let sw;
  try{sw=navigator.serviceWorker;}catch{ /* Storage is blocked. */ }
  if(!sw || !window.isSecureContext){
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
      show('empty','À télécharger',download,'Télécharger');
      return;
    }
    repairing=repair;
    show('pending',repair?'Réparation…':'Vérification…',repair?download:'Vérification des fichiers sur cet appareil.');
    try{
      const status=await inspect(worker,repair,verify);
      if(current!==step || worker!==sw.controller)return;
      if(status.missing){
        show('missing','Téléchargement incomplet',
          (status.total-status.missing)+' / '+status.total+' fichiers valides. Répare le téléchargement avec Internet.','Réparer');
      }else if(status.version!==version){
        show('update','Nouvelle version prête','Rouvre Ruleta pour utiliser la version téléchargée.','Actualiser');
      }else{
        show('ready','✓ Prêt hors ligne','Leçons, lexique, carte et musique téléchargés. La voix et le micro dépendent de ton appareil.','Vérifier');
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
    switch(kit.dataset.state){
      case 'update': refresh();break;
      case 'missing': if(navigator.onLine)check(true);else disconnected();break;
      case 'ready': check(false,true);break;
      default: start();
    }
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
