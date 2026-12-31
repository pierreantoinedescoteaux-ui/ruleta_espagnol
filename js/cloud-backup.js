import * as config from './cloud-config.js';
import {hasWork,inspectSave,decodeCopy,publish,verifyRecovery,problem} from './backup-data.js';
import {onProgressSaved,savedProfile} from './store.js';

const {firebaseConfig,appleEnabled,cloudflareConfig}=config;
const date=at=>new Date(at).toLocaleString('fr-CA',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const message={
  'auth/popup-blocked':'Autorise les fenêtres de connexion, puis réessaie.',
  'auth/popup-closed-by-user':'Connexion annulée. Ta progression reste sur cet appareil.',
  'auth/unauthorized-domain':'Connexion indisponible sur cette adresse.',
  'auth/account-exists-with-different-credential':'Reconnecte-toi avec le fournisseur utilisé au départ.',
  'permission-denied':'Accès refusé. Vérifie ton compte ou reconnecte-toi.',
  'resource-exhausted':'Quota du nuage atteint. Ruleta réessaiera plus tard.',
  expired:'Session expirée. Reconnecte-toi pour reprendre la sauvegarde.',
  google:'Google est indisponible. Vérifie ta connexion et réessaie.',
  offline:'Reviens en ligne pour te connecter.',
  missing:'Copie introuvable. Essaie une autre date.',
  invalid:'Copie illisible. Essaie une autre date. Tes données restent intactes.',
  unsupported:'Mets à jour ton navigateur pour lire cette copie.',
  large:'Copie trop volumineuse. Utilise Exporter pour la conserver.',
  changed:'Progression modifiée. Vérification en attente.',
  conflict:'Une autre copie existe. Choisis celle à garder.',
  empty:'Aucun exercice enregistré sur cet appareil.',
  local:'Vérifie le stockage de cet appareil avant de continuer.'
};
const gap=5*60*1000;

// A file may represent another learner. Forget consent even if the provider
// hasn't finished initializing or this installation is currently offline.
export function importedFile(){
  for(let i=localStorage.length-1;i>=0;i--){
    const k=localStorage.key(i);
    if(k?.startsWith('ruleta.backup.'))localStorage.removeItem(k);
  }
  window.dispatchEvent(new Event('ruleta-file-import'));
}

export async function mountCloud(restore){
  if(!cloudflareConfig && !firebaseConfig)return;
  const el=id=>document.getElementById('cloud-'+id);
  const panel=el('panel'),status=el('status'),note=el('note'),list=el('list');
  panel.hidden=false;
  function unavailable(detail){
    status.textContent='Connexion indisponible';
    note.textContent=detail;
    el('login').hidden=el('connected').hidden=true;
    const local=el('practice');
    local.textContent='Continuer sur cet appareil →';
    local.hidden=false;
  }
  let service;
  const gis=el('gis'),google=el('google');
  if(cloudflareConfig){
    el('intro').textContent='Avec Google, retrouve tes progrès, ton carnet et tes réglages. Tu choisis quand activer la sauvegarde privée sur Cloudflare.';
    el('terms').hidden=false;
    el('terms').textContent='100 places. Au-delà, ton identifiant Google rejoint la liste d’attente.';
    google.textContent='Afficher la connexion Google';
  }
  try{
    service=cloudflareConfig
      ? (await import('./cloudflare-provider.js')).provider(cloudflareConfig)
      : (await import('./cloud-provider.js')).provider(firebaseConfig);
  }catch{unavailable('Essaie de nouveau en ligne ou utilise la sauvegarde sur fichier.');return}
  let account,vault,cursor,entries=[],busy=false,paused=false,pending=false,timer,failures=0;
  const settings=document.querySelector('#tabs [data-v=settings]');
  function attention(on){
    settings.classList.toggle('backup-warning',on);
    settings.ariaLabel=on?'Réglages · sauvegarde à vérifier':'Réglages';
  }
  // Consent belongs to this specific installation and sign-in. A new Worker
  // grant requires a new choice, even after signing back into the same account.
  const key=()=> 'ruleta.backup.'+(cloudflareConfig?'worker.'+account.grant:firebaseConfig.projectId)+'.'+account.uid;
  const mark=(row,restored)=>{
    cursor={id:row.id,hash:row.hash,at:row.at,xp:row.xp,restored};
    try{localStorage.setItem(key(),JSON.stringify(cursor))}
    catch{cursor=null;throw problem('local')}
  };
  function schedule(delay=0){
    if(!account || paused)return;
    pending=true;
    if(timer!=null && delay)return;
    clearTimeout(timer);
    timer=setTimeout(()=>{timer=null;run('auto')},delay);
  }
  function controls(){
    const head=entries[0];
    el('save').hidden=!account || paused;
    const local=savedProfile();
    const progress=local && hasWork(JSON.parse(local));
    el('keep').hidden=!account || !paused || !!(head && !progress);
    el('keep').textContent=head?'Garder ma progression locale':'Activer la sauvegarde';
    el('history').hidden=!entries.length;
    panel.querySelectorAll('button').forEach(b=>b.disabled=busy);
    el('account').textContent=account?.email || account?.displayName || '';
    el('connected').hidden=!account;
    el('login').hidden=!!account;
    el('practice').hidden=!cloudflareConfig || !!account && (paused || !cursor);
    el('practice').textContent=account?'Retour à l’accueil →':'Continuer sans compte →';
    el('apple').hidden=!!cloudflareConfig || !appleEnabled;
    connectivity();
    el('last').textContent=cursor?.at && !status.textContent.startsWith('À jour') && !cursor.restored?'Dernière copie vérifiée sur cet appareil · '+date(cursor.at):'';
  }
  function report(text,detail=''){
    status.textContent=text;
    note.textContent=detail;
  }
  function choose(){
    paused=true;
    const head=entries[0];
    const local=savedProfile();
    const shared='Ce navigateur garde un seul profil, même après déconnexion. Sur un appareil partagé, utilise un profil de navigateur distinct.';
    const progress='Ici · '+(local && JSON.parse(local).xp || 0)+' XP. ';
    if(head){
      if(cursor)attention(true);
      report('Choisis une sauvegarde','Copie en ligne du '+date(head.at)+' · '+head.xp+' XP. '+progress+shared);
      el('history').open=true;
    }else report('Activer sur cet appareil ?',progress+'Vérifie ton adresse avant l’envoi. '+shared);
  }
  function history(){
    list.replaceChildren();
    for(const row of entries){
      const button=document.createElement('button');
      button.type='button';button.className='chip';
      button.textContent=date(row.at)+' · '+row.xp+' XP';
      button.onclick=()=>run('restore',row);
      list.append(button);
    }
  }
  function resetConsent(){
    if(!account)return;
    // Invalidate in-flight checks before any of them can write a new cursor.
    account={...account};
    clearTimeout(timer);timer=null;
    cursor=null;pending=false;busy=false;
    choose();attention(true);controls();
  }
  window.addEventListener('ruleta-file-import',resetConsent);
  window.addEventListener('storage',e=>{
    if(account && e.key===key() && e.newValue===null)resetConsent();
  });
  async function run(action,row){
    if(!account || busy || (paused && action==='auto'))return;
    const prior=[status.textContent,note.textContent],waiting=pending;
    pending=false;
    clearTimeout(timer);timer=null;
    const owner=account,source=vault,raw=savedProfile();
    const current=()=>owner===account && raw===savedProfile();
    if(!navigator.onLine){
      // Restore and consent are explicit choices. Only ordinary saves retry.
      if(action==='restore' || action==='keep'){
        pending=waiting;
        report('Connexion nécessaire',action==='restore'
          ? 'Reconnecte-toi puis choisis de nouveau la copie à restaurer.'
          : 'Reconnecte-toi puis confirme de nouveau ton choix de sauvegarde.');
        return;
      }
      report('Hors ligne · en attente','Reprise automatique à la prochaine connexion.');
      pending=true;return;
    }
    busy=true;
    controls();
    try{
      report('Vérification…');
      const old=entries[0]?.id||null;
      const remote=await source.list();
      if(owner!==account)return;
      entries=remote;history();
      const head=entries[0];
      if(action==='restore'){
        if(!entries.some(x=>x.id===row.id))return choose();
        const text=await decodeCopy(await source.get(row.id),row);
        if(!current())throw problem('changed');
        if(!confirm('Restaurer la copie du '+date(row.at)+' ('+row.xp+' XP) ? Elle remplacera la progression de cet appareil, y compris les changements non sauvegardés. Les sauvegardes automatiques reprendront ensuite.')){
          if(paused || !cursor || cursor.id!==head?.id)return choose();
          report(...prior);
          if(waiting)schedule(3000);
          return;
        }
        if(!current() || !restore(text))throw problem('local');
        // Reload all in-memory exercises and settings from the restored profile.
        const local=await inspectSave(savedProfile());
        if(owner!==account || !local)throw problem('changed');
        mark(head,{hash:local.hash,xp:local.xp,at:row.at});
        location.reload();return;
      }
      const info=await inspectSave(raw);
      if(!current())throw problem('changed');
      if(action==='keep'){
        if((head?.id||null)!==old)return choose();
        if(!info){if(head)return choose()}
        else if(head && !confirm('Utiliser les '+info.xp+' XP de cet appareil pour les prochaines sauvegardes ? La copie de '+head.xp+' XP reste dans l’historique.'))return choose();
        if(cloudflareConfig){
          report('Test de récupération…','Vérification avec une copie temporaire sans tes données.');
          await verifyRecovery(source,current);
        }
        paused=false;
        if(!head){
          localStorage.setItem(key(),JSON.stringify({id:null}));
          cursor={id:null};
        }
      }else if(cursor && info && head && cursor.id!==head.id && info.hash===head.hash){
        // The server may have committed just as the connection dropped.
        // Verify the bytes before adopting a matching revision.
        await decodeCopy(await source.get(head.id),head);
        if(!current())throw problem('changed');
        mark(head);attention(false);failures=0;
        report('À jour · '+date(head.at));return;
      }else if(!cursor || cursor.id!==(head?.id||null) ||
        (head && (!info || info.xp<(cursor.restored?.xp??head.xp))))return choose();
      if(!info){attention(false);report('En attente de ta première séance');return}
      if(action==='auto' && cursor?.restored?.hash===info.hash){
        attention(false);report('Copie restaurée · '+date(cursor.restored.at));return;
      }
      if(action==='auto' && head && head.hash===info.hash && cursor?.hash===info.hash){
        attention(false);report('À jour · '+date(head.at));return;
      }
      report('Sauvegarde en cours…');
      const result=await publish(source,raw,head?.id||null,current);
      if(owner!==account)return;
      entries=result;mark(entries[0]);history();failures=0;
      attention(false);report(current()?'À jour · '+date(cursor.at):'Modifications en attente');
    }catch(err){
      if(owner!==account)return;
      const code=err.code;
      if(code==='conflict'){choose();return}
      // An interrupted consent check must leave the profile paused.
      // Automatic retries are reserved for already-authorized uploads.
      if(paused || action==='restore'){
        report('Vérification interrompue',message[code] || 'Vérifie la connexion puis réessaie.');
        return;
      }
      const retry=!['invalid','missing','large','unsupported','local','empty'].includes(code);
      report(retry?'Sauvegarde en attente':'Sauvegarde interrompue',message[code] || 'Nouvel essai automatique dès que possible.');
      if(!retry || failures>=2)attention(true);
      if(retry){
        paused=false;
        schedule(code==='changed'?3000:Math.min(1800000,30000*2**Math.min(failures++,6)));
      }
    }finally{
      if(owner===account){
        busy=false;
        controls();
        if(pending && !timer && navigator.onLine && !paused)schedule(3000);
      }
    }
  }
  // Keep connectivity separate from consent, conflict and provider errors.
  const offline=document.createElement('p');
  offline.className='cloud-offline';
  offline.setAttribute('role','status');
  offline.textContent='Hors ligne. Tu peux pratiquer ici. La connexion Google reviendra avec Internet.';
  el('login').prepend(offline);
  let interrupted=false;
  function connectivity(){
    const down=!navigator.onLine;
    panel.classList.toggle('disconnected',down);
    offline.hidden=!down;
    if(down && !gis.hidden){
      interrupted=true;
      gis.hidden=true;
      gis.replaceChildren();
      google.hidden=false;
    }
    if(!down && interrupted && !account){
      interrupted=false;
      report('Sur cet appareil uniquement','Reconnecte-toi avec Google pour continuer.');
    }
    if(!busy){
      google.disabled=el('apple').disabled=el('withdraw').disabled=down;
    }
  }
  window.addEventListener('offline',connectivity);
  window.addEventListener('online',connectivity);
  connectivity();
  const withdraw=el('withdraw');
  async function login(apple,leaving=false){
    if(!navigator.onLine){connectivity();return}
    withdraw.hidden=true;
    function leave(removed){
      gis.hidden=true;gis.replaceChildren();
      google.hidden=false;
      el('intro').hidden=el('terms').hidden=false;
      report(removed?'Inscription annulée':'Aucune place en attente pour ce compte','Tes progrès restent sur cet appareil.');
    }
    function fail(err){
      if(account)return;
      gis.hidden=true;gis.replaceChildren();
      google.hidden=false;
      if(err.code==='waitlisted'){
        el('intro').hidden=el('terms').hidden=true;
        withdraw.hidden=false;
        google.textContent='Vérifier ma place avec Google';
        report('Liste d’attente · nº '+err.position,'Tes progrès restent sur cet appareil. Reconnecte-toi avec le même compte pour vérifier ta place. Aucun courriel ne sera envoyé.');
        return;
      }
      report('Connexion interrompue',message[err.code]||'Vérifie ta connexion et réessaie.');
    }
    if(cloudflareConfig){
      el('intro').hidden=el('terms').hidden=false;
      google.textContent='Afficher la connexion Google';
    }
    report('Connexion…');
    try{
      if(!cloudflareConfig)return await service.signIn(apple);
      google.hidden=true;
      gis.hidden=false;
      await service.signIn(gis,fail,leaving?leave:undefined);
      if(!navigator.onLine){connectivity();return}
      if(!account && !gis.hidden){
        if(leaving){
          el('intro').hidden=el('terms').hidden=true;
          report('Quitter la liste','Confirme avec le même compte Google. Tu perdras ta place dans la file.');
        }else report('Choisis ton compte Google');
      }
    }catch(err){fail(err)}
  }
  withdraw.onclick=()=>login(false,true);
  el('google').onclick=()=>login(false);
  el('apple').onclick=()=>login(true);
  el('save').onclick=()=>run('manual');
  el('keep').onclick=()=>run('keep');
  el('out').onclick=async()=>{
    try{
      if(!confirm('Arrêter les sauvegardes sur cet appareil ? Tes copies en ligne et les progrès sur ce téléphone seront conservés.'))return;
      const k=key();
      await service.signOut();
      localStorage.removeItem(k);
    }catch{report('Déconnexion impossible. Réessaie.')}
  };
  try{await service.listen((user,reason)=>{
    if(!user && reason==='expired' && account){
      try{localStorage.removeItem(key())}catch{}
    }
    gis.hidden=true;gis.replaceChildren();
    google.hidden=false;
    if(cloudflareConfig){
      el('intro').hidden=el('terms').hidden=false;
      google.textContent='Afficher la connexion Google';
    }
    withdraw.hidden=true;
    clearTimeout(timer);timer=null;
    attention(false);failures=0;
    account=user;busy=false;pending=false;paused=false;cursor=null;entries=[];history();
    if(!user){
      if(reason==='switched'){
        report('Compte modifié dans un autre onglet','Recharge cette page avant de continuer.');
        attention(true);
        controls();el('login').hidden=el('practice').hidden=true;return;
      }
      if(reason==='expired'){
        report('Reconnecte-toi',message.expired);
        attention(true);
      }else report('Sur cet appareil uniquement');
      controls();return;
    }
    vault=service.vault(user.uid);
    try{cursor=JSON.parse(localStorage.getItem(key()))}catch{}
    if(!cursor)panel.open=true;
    controls();
    run('auto');
  })}catch{
    unavailable(message.local);
    return;
  }
  onProgressSaved(()=>{
    if(!account || paused)return;
    const age=Math.max(0,Date.now()-(cursor?.at||0));
    if(!busy)report('Modifications en attente');
    schedule(Math.max(5000,gap-age));
  });
  const resume=()=>{if(!document.hidden && (pending || !cursor || !entries.length))schedule()};
  window.addEventListener('online',resume);
  document.addEventListener('visibilitychange',()=>{
    // Best effort only. Mobile browsers can suspend immediately. A fresh
    // launch always compares the durable local state against the cloud.
    if(document.hidden && pending && !busy && !paused && !failures)run('auto');
    else resume();
  });
}
