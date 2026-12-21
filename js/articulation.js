// Slow sagittal schematic. Front of the mouth at left. Only the flexible
// blade and tip change shape. The palate, target and tongue root stay fixed.
// The three pulses illustrate a trill, not a target count or acoustic timing.
export function tonguePosition(rolled, percent) {
  const time=percent/100;
  const distance=Math.abs(time-.5);
  const open=Math.min(1,Math.max(0,(distance-(rolled ? .29 : .06))/(rolled ? .21 : .44)));
  const resting=open*open*(3-2*open);
  const gap=rolled ? 16*Math.sin(4*Math.PI*time)**2 : 0;
  const lift=resting*54 + gap*(1-resting);
  return {
    x:124-9*resting, y:59+lift,
    label:lift<1 ? 'Contact' : distance>.33 ? 'Voyelle' :
      rolled && distance<.33 ? 'Vibration' : time<.5 ? 'Montée' : 'Relâchement'
  };
}

export const diagram=`
<div class="sound-gesture">
  <div class="gesture-caption"><strong></strong><span></span></div>
  <svg class="mouth" viewBox="0 0 332 164" role="img" aria-label="Coupe de profil, lèvres à gauche. La pointe de la langue effleure la bosse juste derrière les dents du haut.">
    <defs>
      <linearGradient id="mouth-wall" x2="0" y2="1">
        <stop stop-color="#ffab84"/><stop offset="1" stop-color="#f56569"/>
      </linearGradient>
      <linearGradient id="tongue-fill" x2=".35" y2="1">
        <stop stop-color="#ff9d83"/><stop offset=".46" stop-color="#fc616c"/><stop offset="1" stop-color="#c23365"/>
      </linearGradient>
    </defs>
    <path fill="#24152c" d="M59 80Q85 23 188 22T298 115L295 153H128Q59 139 59 80"/>
    <!-- Upper jaw and ridge. The guide sits on the mouth surface. -->
    <path fill="url(#mouth-wall)" d="M58 21Q88 36 121 30C175 19 213 -2 267 38Q291 55 296 92
      C268 56 245 43 214 42C167 40 152 59 124 59Q113 59 105 63L80 72Q73 83 55 81Q37 78 49 66L62 54Z"/>
    <path fill="#ffcfaa" d="M70 35Q93 45 120 39C173 26 213 3 259 41Q219 22 170 40Q122 60 86 52Z"/>
    <path fill="#e34b65" d="M50 66Q67 72 83 65Q75 84 55 81Q38 78 50 66"/>
    <path fill="url(#mouth-wall)" d="M53 112Q74 108 92 122Q115 148 142 154H85L64 136Q39 124 53 112"/>
    <path fill="#df4662" d="M50 116Q55 105 78 114L93 125Q63 119 50 116"/>
    <g fill="#fff7e3" stroke="#632344" stroke-width="2">
      <path d="M88 53Q98 47 106 59L100 84Q94 89 83 84Z"/>
      <path d="M91 133L88 111Q95 106 102 110L108 140Q96 142 91 133Z"/>
    </g>
    <path d="M102 62L97 81L88 83" fill="none" stroke="#f5cfaf" stroke-width="3" stroke-linecap="round"/>
    <path class="tongue-shape" fill="url(#tongue-fill)" stroke="#ff9a8b" stroke-width="2"/>
    <path class="tongue-light" fill="none" stroke="#ffd1a1" stroke-width="4" stroke-linecap="round"/>
    <g class="mouth-air" fill="none" stroke="#80ead5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path class="air-path" stroke-dasharray="6 7"/>
      <path d="M35 90L26 96L35 102"/>
    </g>
    <text class="air-caption" x="4" y="85" font-family="Nunito,sans-serif" font-size="16" font-weight="900" fill="#80ead5">Air</text>
    <g stroke-width="1.75" fill="none" stroke-linejoin="round">
      <path stroke="#fff7e3" d="M45 35L56 35L94 69"/>
      <path stroke="#ffcf41" d="M148 15H126L124 55"/>
      <path class="tip-guide" stroke="#fff7e3"/>
    </g>
    <circle cx="94" cy="69" r="3" fill="#632344"/>
    <path d="M113 59Q124 56 136 58" stroke="#ffcf41" stroke-width="5" stroke-linecap="round"/>
    <circle class="contact-halo" cx="124" cy="59" r="11" fill="none" stroke="#ffcf41" stroke-width="2"/>
    <circle class="tip-marker" r="4" fill="#fff7e3" stroke="#632344" stroke-width="2"/>
    <g font-family="Nunito, sans-serif" font-size="16" font-weight="900" stroke="#392039" stroke-width="5" paint-order="stroke" stroke-linejoin="round">
      <text x="3" y="39" fill="#fff7e3">Dents</text>
      <text x="150" y="20" fill="#ffcf41">Bosse</text>
      <text x="171" y="138" fill="#fff7e3" textLength="150" lengthAdjust="spacingAndGlyphs">Pointe de la langue</text>
    </g>
  </svg>
  <div class="gesture-controls">
    <button type="button" class="sound-demo"></button>
    <input type="range" min="0" max="100" value="50" aria-label="Décomposer le geste"/>
  </div>
</div>`;

export function mountGesture(panel, rolled, title) {
  const q=selector=>panel.querySelector(selector);
  const slider=q('input'), play=q('.sound-demo'), label=q('.gesture-caption span');
  const tongue=q('.tongue-shape'), light=q('.tongue-light'), guide=q('.tip-guide'), tip=q('.tip-marker');
  const air=q('.mouth-air'), airCaption=q('.air-caption'), flow=q('.air-path'), halo=q('.contact-halo');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let animation, paused=false;
  q('.gesture-caption strong').textContent=title;

  function draw(percent) {
    const {x,y,label:phase}=tonguePosition(rolled,percent);
    const gap=y-59;
    tongue.setAttribute('d',`M287 153 Q273 91 225 88
      C184 85 167 ${y+17} ${x+13} ${y+4}
      Q${x} ${y-4} ${x-5} ${y+5}
      C${x-12} ${y+19} 143 140 171 153Z`);
    light.setAttribute('d',`M${x+4} ${y+9} Q${x+18} ${y+16} 160 ${y+17-gap*.15}`);
    guide.setAttribute('d',`M${x} ${y+5} L157 133H165`);
    tip.setAttribute('cx',x);
    tip.setAttribute('cy',y+5);
    halo.style.opacity=gap<1 ? 1 : 0;
    // Air exits toward the lips between contacts. Hide the arrow at closure.
    flow.setAttribute('d',`M254 69Q196 54 133 ${59+gap*.48}C104 ${60+gap*.48} 133 96 80 96H28`);
    flow.setAttribute('stroke-dashoffset',-percent*1.5);
    airCaption.style.opacity=air.style.opacity=Math.min(1,Math.max(0,(gap-4)/9));
    slider.value=Math.round(percent);
    slider.setAttribute('aria-valuetext',phase+' · '+slider.value+' %');
    label.textContent=phase;
  }
  function caption() {
    const running=animation!=null;
    play.textContent=running?'Pause':paused?'Suite':'Ralenti';
    play.setAttribute('aria-label',running?'Pause du geste':paused?'Reprendre le geste':'Voir le geste au ralenti');
    play.classList.toggle('playing',running);
  }
  function pause() {
    if (animation==null) return;
    cancelAnimationFrame(animation);
    animation=null;
    paused=true;
    caption();
  }
  function run(from) {
    pause();
    let start;
    const duration=rolled ? 3700 : 2300;
    function frame(now) {
      start??=now;
      const t=from+(now-start)*100/duration;
      draw(Math.min(t,100));
      if(t<100) animation=requestAnimationFrame(frame);
      else {
        animation=null;
        paused=false;
        caption();
      }
    }
    animation=requestAnimationFrame(frame);
    caption();
  }
  slider.oninput=()=>{
    pause();
    draw(slider.valueAsNumber);
    paused=slider.valueAsNumber<100;
    caption();
  };
  play.onclick=()=>animation!=null ? pause() : run(paused ? slider.valueAsNumber : 0);
  draw(50);
  caption();
  return {pause, demo(){ if (!reduced.matches) run(0); }};
}
