import { createMirror } from './voice-mirror.js';
import { hasVoice, speak, setMicActive } from './audio.js';
import { pauseVoice } from './voice-input.js';

const coaching = [
  {
    title:'Un seul contact', label:'R bref',
    cue:'Pose la pointe de la langue sur la petite bosse juste derrière les dents du haut. Entre les deux « a », effleure cette bosse une seule fois.',
    fix:'Si ton R vient de la gorge, essaie « a-da » en déplaçant la pointe un peu vers l’arrière. Allège le contact jusqu’à frôler la bosse.',
    check:'Entends-tu un seul petit battement entre les voyelles ?',
  },
  {
    title:'Plusieurs vibrations', label:'RR roulé',
    cue:'Place la pointe de la langue près de la bosse derrière les dents du haut, sans appuyer. Garde les côtés de la langue stables. Laisse un souffle régulier faire vibrer la pointe.',
    fix:'Si l’air se bloque, relâche la pointe et la mâchoire. Garde la voix sur « a ». Évite de frapper plusieurs fois volontairement. Fais une pause si tu forces.',
    check:'Entends-tu plusieurs battements sans serrer la gorge ?',
  },
];

// Only the first pair shares a speaker. Keep word samples for imitation,
// so a change of voice cannot give away the answer in the listening test.
export const pairs = [
  [['ara','R bref'], ['arra','RR roulé']],
  [['pero','mais','Quiero ir, pero no puedo.','Je veux y aller, mais je ne peux pas.'],
   ['perro','chien','¿Cómo se llama tu perro?','Comment s’appelle ton chien ?']],
  [['caro','cher','Ese café es muy caro.','Ce café est très cher.'],
   ['carro','voiture','El carro es caro.','La voiture coûte cher.']],
];

export function soundFor(text) {
  const match = text.toLowerCase().normalize('NFC').match(/[aeiouáéíóúü](rr?)[aeiouáéíóúü]/u);
  return match ? match[1].length-1 : null;
}

export function listeningRound(random=Math.random) {
  const round=[0,0,1,1];
  for(let i=round.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1));
    [round[i],round[j]]=[round[j],round[i]];
  }
  return round;
}

const speaker='<svg width="22" height="22" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
const mic='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3"/></svg>';
const link=(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+text+'</a>';
const source=(file,name)=>link('https://commons.wikimedia.org/wiki/File:'+file,name);
const license=v=>link('https://creativecommons.org/'+(v==='CC0'?'publicdomain/zero/1.0/':'licenses/by-sa/'+v+'/'),v==='CC0'?v:'CC BY-SA '+v);
const credits=`<details class="sound-credits"><summary>Voix et crédits</summary>
  <p>Extraits raccourcis et normalisés. Chaque extrait conserve sa licence.</p>
  <p>Peter Isotalo · ${source('Alveolar_tap.ogg','ara')} / ${source('Alveolar_trill.ogg','arra')} · ${license('3.0')}</p>
  <p>Lingua Libre · AdrianAbdulBaha · ${source('LL-Q1321_(spa)-AdrianAbdulBaha-pero.wav','pero')} / ${source('LL-Q1321_(spa)-AdrianAbdulBaha-caro.wav','caro')} · ${license('4.0')}</p>
  <p>Lingua Libre · Rodrigo5260 · ${source('LL-Q1321_(spa)-Rodrigo5260-perro.wav','perro')} · ${license('4.0')} / ${source('LL-Q1321_(spa)-Rodrigo5260-carro.wav','carro')} · ${license('CC0')}</p>
  <p>Ces voix illustrent le contraste. Le R fort peut varier en Colombie. Les phrases utilisent la voix de ton appareil si elle est disponible.</p>
</details>`;

export function soundLink(item) {
  const sound=item ? soundFor(item.es) : 0;
  if (sound===null) return;
  const btn=document.createElement('button');
  btn.type='button';
  btn.className=item?'sound-word':'sound-entry';
  btn.setAttribute('aria-haspopup','dialog');
  btn.innerHTML=item ? speaker+'Travailler le '+coaching[sound].label :
    speaker+'<strong>Prononciation</strong><b>R / RR</b><span aria-hidden="true">›</span>';
  btn.onclick=()=>openSounds(sound);
  return btn;
}

// The diagram is a schematic side view, slowed down to show the contact.
// The incisors are on the left. The target stays fixed for both gestures.
function gesture(rolled) {
  return `<div class="sound-gesture">
    <svg width="134" height="104" viewBox="0 0 154 118" aria-hidden="true">
      <path d="M10 52Q21 7 75 7Q139 3 146 56L138 94Q82 125 21 88Z" fill="#632246"/>
      <path d="M17 47L25 29L43 33L36 53Q34 59 25 55Z" fill="#fff9ee"/>
      <path d="M13 39Q35 33 47 37Q60 39 77 26Q103 9 140 40" fill="none" stroke="#ff8a87" stroke-width="9" stroke-linecap="round"/>
      <path d="M27 79L41 74L49 97L36 95Z" fill="#fff9ee"/>
      <path class="sound-tip" d="M136 95Q101 68 76 74 Q58 77 48 53Q42 43 54 43Q60 44 68 52Q78 62 99 56Q132 48 144 77L137 95Z" fill="#ff686b"/>
      <circle cx="51" cy="39" r="6" fill="#ffce41" stroke="#392039" stroke-width="2"/>
      <path d="M51 29L51 15M42 31L34 21M60 30L68 19" stroke="#ffce41" stroke-linecap="round" stroke-width="3"/>
    </svg>
    <div><small>Pointe de la langue</small><h3>${coaching[rolled].title}</h3>
    <button class="sound-demo" type="button">↻ Revoir le geste</button></div></div>`;
}

export function openSounds(initial=0) {
  pauseVoice();
  window.speechSynthesis?.cancel();
  const box=document.createElement('dialog');
  box.className='sound-lab';
  box.setAttribute('aria-labelledby','sound-title');
  box.innerHTML=`<header><h2 id="sound-title">R et RR</h2><button aria-label="Fermer" class="sound-close">×</button></header>
    <div class="sound-scroll"><div class="sound-nav">${['Geste','Mots','Défi'].map(name=>'<button>'+name+'</button>').join('')}</div>
    <div class="sound-task"></div><p role="status" class="sound-error"></p>
    <div class="sound-studio"><div><button class="sound-record"></button><button class="sound-take"></button></div>
      <small>8 s max · Prise locale, effacée au changement de modèle.</small>
      <p class="sound-check" aria-live="polite"></p></div>
    <button class="sound-next"></button>${credits}</div>`;
  const q=s=>box.querySelector(s);
  const task=q('.sound-task'), next=q('.sound-next'), status=q('.sound-error');
  const studio=q('.sound-studio'), record=q('.sound-record'), take=q('.sound-take');
  const tabs=[...box.querySelectorAll('.sound-nav button')];
  let mode=0, side=initial, pair=1, mirror, player, mirrorState;
  let round=[], turn=0, score=0;

  function stopModel() {
    window.speechSynthesis?.cancel();
    if (!player) return;
    player.pause();
    player.onended=player.onerror=null;
    player=null;
  }
  function silence() {
    stopModel();
    mirror?.cancel();
  }
  function play(file,heard) {
    silence();
    status.textContent='';
    const clip=player=new Audio(new URL('../assets/sounds/rr/'+file+'.wav',import.meta.url).href);
    const failed=()=>{
      if (clip!==player) return;
      stopModel();
      status.textContent='Lecture impossible. Réessaie avec le haut-parleur.';
    };
    clip.onerror=failed;
    clip.onended=()=>{
      if(clip!==player || !box.open) return;
      player=null;
      heard?.();
    };
    clip.play().catch(failed);
  }
  function newTake() {
    mirror?.dispose();
    mirror=createMirror(({state,hasTake,error})=>{
      mirrorState=state;
      setMicActive(state==='recording'||state==='requesting');
      status.textContent=error;
      const busy=state==='recording'||state==='requesting';
      record.classList.toggle('live',busy);
      record.innerHTML=busy ? (state==='recording'?'■ Arrêter':'Annuler') : mic+(hasTake?'Refaire':'Enregistrer');
      take.disabled=!hasTake || busy;
      take.innerHTML=state==='playing'?'■ Arrêter':speaker+'Ma voix';
      q('.sound-check').textContent=state==='recording'?'Micro ouvert…':state==='requesting'?'Autorise le micro pour commencer.':
        hasTake?coaching[side].check:'';
    });
  }
  record.onclick=()=>{
    if(mirrorState==='recording') return mirror.stop();
    if(mirrorState==='requesting') return mirror.cancel();
    stopModel();
    mirror.start();
  };
  take.onclick=()=>{
    stopModel();
    if(mirrorState==='playing') mirror.cancel();
    else mirror.play();
  };
  function demo() {
    const tip=q('.sound-tip');
    if (!tip || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    tip.getAnimations().forEach(a=>a.cancel());
    tip.animate([{transform:'rotate(-10deg)'},{transform:'rotate(0deg)'},{transform:'rotate(-10deg)'}],
      {duration:side?330:650,iterations:side?3:1,easing:'ease-in-out'});
  }
  function compare() {
    const words=pairs[mode===0?0:pair];
    const [word,,phrase,translation]=words[side];
    const help=coaching[side];
    task.innerHTML=(mode===1?`<div class="sound-pairs">${[1,2].map(i=>`<button aria-pressed="${i===pair}">${pairs[i].map(w=>w[0]).join(' / ')}</button>`).join('')}</div>`:'')+
      `<div class="sound-models">${words.map(([word,fr],i)=>`<button aria-pressed="${i===side}">${speaker}
        <b lang="es">${word.replace(/rr?/,'<em>$&</em>')}</b><small>${fr}</small></button>`).join('')}</div>`+
      (mode===0?gesture(side)+`<p class="sound-cue">${help.cue}</p><details><summary>Si ça bloque</summary><p>${help.fix}</p></details>`:
      `<div class="sound-example"><b lang="es">${phrase}</b><span>${translation}</span>
        ${hasVoice()?'<button>'+speaker+'Voix de l’appareil</button>':''}</div>
       <p class="sound-cue">Dans « ${word} », ${side?'le double r se roule entre les voyelles.':'le r entre les voyelles se fait en un seul contact.'}
       ${pair===2?'Garde l’accent sur « ca » dans les deux mots.':'Garde l’accent sur « pe » dans les deux mots.'}</p>
       ${side?'<details><summary>Et au début du mot ?</summary><p>Un seul r donne le son fort au début d’un mot, comme dans « rojo » (rouge).</p></details>':''}`);
    task.querySelectorAll('.sound-pairs button').forEach((btn,i)=>btn.onclick=()=>{
      if(pair!==i+1) {pair=i+1; change(1);}
    });
    task.querySelectorAll('.sound-models button').forEach((btn,i)=>btn.onclick=()=>{
      if(side!==i) {
        side=i;
        newTake();
        compare();
        task.querySelectorAll('.sound-models button')[i].focus({preventScroll:true});
      }
      play(words[i][0]);
      demo();
    });
    if(mode===0) q('.sound-demo').onclick=demo;
    else if (q('.sound-example button')) q('.sound-example button').onclick=()=>{
      silence();
      speak(phrase);
    };
    next.textContent=mode===0?'Passer aux mots →':'Défi d’écoute →';
    next.onclick=()=>change(mode+1);
  }
  function challenge() {
    const answer=round[turn];
    task.innerHTML=`<div class="sound-question"><small>Écoute · ${turn+1} / ${round.length}</small>
      <h3>Quel R entends-tu ?</h3>
      <button class="sound-listen">${speaker} Écouter</button></div>
      <div class="sound-answers"><button disabled>R bref</button><button disabled>RR roulé</button></div>
      <p class="sound-result" role="status"></p>`;
    const buttons=task.querySelectorAll('.sound-answers button');
    const listen=q('.sound-listen');
    let done=false;
    listen.onclick=()=>play(pairs[0][answer][0],()=>{
      listen.innerHTML=speaker+' Réécouter';
      if (!done) buttons.forEach(btn=>btn.disabled=false);
    });
    buttons.forEach((btn,i)=>btn.onclick=()=>{
      if (done || btn.disabled) return;
      done=true;
      buttons.forEach(b=>b.disabled=true);
      buttons[answer].classList.add('key');
      const ok=i===answer;
      if(ok) score++;
      else btn.classList.add('missed');
      const result=q('.sound-result');
      result.classList.toggle('retry',!ok);
      result.textContent=(ok?'¡Bien! · Bravo ! ':'C’était le ')+coaching[answer].label+' · '+coaching[answer].title.toLowerCase()+'.';
      next.hidden=false;
      next.textContent=turn===round.length-1?'Résultat →':'Suivant →';
      next.onclick=()=>{
        silence();
        if (++turn<round.length) {next.hidden=true;challenge();listenNext();}
        else {
          task.innerHTML=`<div class="sound-question"><small>Écoute</small><h3>${score} / ${round.length}</h3>
            <p>${score===round.length?'Tu as distingué les deux sons à chaque fois.':'Reviens au geste pour comparer les deux sons.'}</p></div>`;
          next.textContent='Rejouer';
          next.onclick=()=>change(2);
        }
      };
    });
  }
  function listenNext() {
    const button=q('.sound-listen');
    button.focus({preventScroll:true});
    button.click();
  }
  function change(index) {
    silence();
    mirror?.dispose();
    mirror=null;
    status.textContent='';
    mode=index;
    tabs.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===mode)));
    studio.hidden=mode===2;
    next.hidden=mode===2;
    if(mode===2) {
      round=listeningRound();
      turn=score=0;
      challenge();
      listenNext();
    } else {
      newTake();
      compare();
    }
    q('.sound-scroll').scrollTop=0;
  }
  tabs.forEach((btn,i)=>btn.onclick=()=>{if(mode!==i) change(i);});
  q('.sound-close').onclick=()=>box.close();
  const hide=()=>{if(document.hidden) silence();};
  box.addEventListener('click',e=>{if(e.target.closest('.quick-gear,.lookup-open,.sound-example [lang=es]')) silence();},true);
  document.addEventListener('visibilitychange',hide);
  window.addEventListener('pagehide',silence);
  box.onclose=()=>{
    document.removeEventListener('visibilitychange',hide);
    window.removeEventListener('pagehide',silence);
    stopModel();
    mirror?.dispose();
    setMicActive(false);
    box.remove();
  };
  document.body.append(box);
  box.showModal();
  change(0);
}
