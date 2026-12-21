import { uniqueCards, places } from './catalog.js';
import { VERBS, TENSES } from './verbs.js';
import { conjugate } from './conjugate.js';
import { speak, hasVoice } from './audio.js';
import { pauseVoice } from './voice-input.js';

const normalize = word => word.toLowerCase().normalize('NFC').trim();
const subjects = ['yo','tú','él / ella / usted','nosotros','ellos / ellas / ustedes'];
const common = {
  quede:"quedarse · que je reste", quédate:"quedarse · reste", solas:"a solas · en tête-à-tête / seul",
  quieras:"querer · quand tu veux (cuando quieras)", llamémosla:"llamar · appelons-la",
  escribirle:"écrire à quelqu’un / lui écrire", marcando:"marcar · en train de composer un numéro",
  invitamos:"invitar · on invite", invítalos:"invitar · invite-les", seamos:"ser · que nous soyons",
  bacano:'super / cool · familier en Colombie',
  corrí:'correr · j’ai couru', prestas:'prestar · tu prêtes', rojos:'rouges', azules:'bleus / bleues',
  negros:'noirs', blancos:'blancs', roja:'rouge', negra:'noire', blanca:'blanche',
  decides:'decidir · tu décides', aparece:'aparecer · apparaît', regresamos:'regresar · on revient / on est revenus',
  caminemos:'caminar · marchons', repetimos:'repetir · on répète / on a répété', hagamos:'hacer · faisons',
  comparamos:'comparar · on compare / on a comparé', tuyo:'le tien / à toi', mando:'mandar · j’envoie',
  mándamela:'mandar · envoie-la-moi', búscame:'buscar · cherche-moi', escríbeme:'escribir · écris-moi',
  resultados:'résultats', sepa:'saber · que je sache / qu’il ou elle sache', terminamos:'terminar · on finit / on a fini',
  querías:'querer · tu voulais', sentiste:'sentir · tu as ressenti', encontré:'encontrar · j’ai trouvé',
  esperas:'esperar · tu attends / tu espères',
  el:'le', la:'la', los:'les', las:'les', un:'un', una:'une', unos:'des', unas:'des',
  al:'à + le (a + el)', del:'de + le (de + el)', de:'de', a:'à / vers', en:'à / dans / en',
  y:'et', o:'ou', que:'que / qui', no:'ne… pas / non', sí:'oui', si:'si',
  mi:'mon / ma', mis:'mes', tu:'ton / ta', tus:'tes', su:'son / sa / votre / leur',
  sus:'ses / vos / leurs', muy:'très', ya:'déjà / maintenant', aquí:'ici', ahí:'là',
  hoy:'aujourd’hui', mañana:'demain / matin', ayer:'hier', anoche:'hier soir', siempre:'toujours',
  todos:'tous', todas:'toutes', días:'jours', noche:'nuit / soir', con:'avec', sin:'sans',
  también:'aussi', ahora:'maintenant', café:'café', amigos:'amis', tiempo:'temps',
  esta:'cette …-ci', esa:'cette …-là', estos:'ces …-ci', otra:'une autre',
  veces:'fois', próxima:'prochaine', horas:'heures', llaves:'clés', piernas:'jambes',
  buses:'bus (pluriel)', frutas:'fruits', caminata:'randonnée / marche', documentos:'documents',
  gusta:'gustar · plaire · me gusta = j’aime', gustaría:'gustar · plaire · me gustaría = j’aimerais',
  encanta:'encantar · enchanter · me encanta = j’adore', queda:'quedar · rester / se situer / convenir',
  corremos:'correr · courir · présent · nosotros', paremos:'parar · arrêtons-nous',
  sentamos:'sentar · asseoir · nos sentamos = on s’assoit / on s’est assis',
  compartimos:'compartir · partager · présent ou passé · nosotros',
  incluye:'incluir · inclure', duele:'doler · faire mal', tuviéramos:'tener · avoir · imparfait du subjonctif · nosotros',
  bogotá:'Bogotá · capitale de la Colombie', cali:'Cali · ville de Colombie',
  medellín:'Medellín · ville de Colombie', cartagena:'Carthagène · ville de Colombie', colombia:'Colombie',
  reservado:'réservé', dura:'durar · durer / dure', esquina:'coin de rue', guardé:'guardar · j’ai rangé',
  cuadras:'pâtés de maisons', verte:'ver + te · te voir', lloviendo:'llover · en train de pleuvoir',
  llueva:'llover · qu’il pleuve', viajando:'viajar · en voyageant', algún:'un certain / quelque',
  tuviera:'tener · avoir · si tuviera = si j’avais / si la personne avait',
  arepas:'galettes de maïs', instrucciones:'consignes', gastos:'dépenses', desayuno:'petit déjeuner',
  prevista:'prévue', noches:'nuits / soirées', vendedora:'vendeuse', recomendó:'recomendar · a recommandé',
  organizadora:'organisatrice', mandó:'mandar · a envoyé / a ordonné', olvidé:'olvidar · j’ai oublié',
  cargador:'chargeur', mostró:'mostrar · a montré', avanzaba:'avanzar · avançait / j’avançais',
  lleguemos:'llegar · que nous arrivions', atendió:'atender · a servi / a accueilli', amablemente:'aimablement',
  pasajes:'billets de transport', cafés:'cafés', tiendas:'magasins', maletas:'valises', buñuelos:'beignets',
  regala:'regalar · offrir · ¿Me regala…? = Je pourrais avoir… ?', lulo:'fruit acidulé des Andes',
  incluida:'incluse', enseñas:'enseñar · tu montres / tu enseignes', prepara:'preparar · préparer',
  repeticiones:'répétitions', animas:'animar · encourager · ¿Te animas? = Ça te dit ?',
  duelen:'doler · faire mal (au pluriel)', torcí:'torcer · j’ai tordu', estiro:'estirar · j’étire',
  brazos:'bras', tardamos:'tardar · mettre du temps · nosotros', loros:'perroquets',
  cóndores:'condors', cuántos:'combien de', monos:'singes', huellas:'traces / empreintes',
  salgamos:'salir · sortons', sirve:'servir · convient / sert', parece:'parecer · semble',
  cuentas:'contar · tu racontes / tu comptes', compartamos:'compartir · partageons',
  seis:'six', kilómetro:'kilomètre', cada:'chaque', vez:'fois',
  kilómetros:'kilomètres', metros:'mètres', corredores:'coureurs', años:'ans / années', consejos:'conseils',
  equivocarme:'equivocarse · me tromper', torta:'gâteau', limonada:'citronnade',
  salento:'Salento · ville de Colombie', san:'saint', antonio:'Antonio · nom propre',
  ana:'Ana · prénom', montreal:'Montréal', strava:'Strava · application de sport',
  instagram:'Instagram · réseau social',
  llegue:'llegar · arriver · cuando llegue = quand j’arriverai',
  avísame:'avisar + me · préviens-moi', probemos:'probar · essayons', buena:'bonne',
  dame:'dar + me · donne-moi', minutos:'minutes', juntos:'ensemble',
  descansemos:'descansar · reposons-nous', muestras:'mostrar · tu montres',
  corres:'correr · tu cours', eso:'ça / cela', contármelo:'contar + me + lo · me le raconter',
  llamarla:'llamar + la · l’appeler', contó:'contar · a raconté / a dit', ti:'toi', mí:'moi',
  relajarme:'relajarse · me détendre', funciona:'funcionar · ça marche',
  esperaba:'esperar · j’attendais / j’espérais', esos:'ces …-là', momentos:'moments',
  daba:'dar · donnait · me daba miedo = ça me faisait peur', apenas:'à peine / tout juste',
  meses:'mois', mudarme:'mudarse · déménager', trabajabas:'trabajar · tu travaillais',
  buen:'bon · devant un nom masculin', invito:'invitar · j’invite / c’est moi qui paie',
  quisiera:'querer · je voudrais (demande polie)', gustó:'gustar · a plu (passé)',
  agua:'eau', bien:'bien', gracias:'merci', más:'plus', hay:'il y a',
};
const entries = new Map();
function record(key, value) {
  if (!entries.has(key)) entries.set(key,new Set());
  entries.get(key).add(value);
}
const verbs = new Map(VERBS.map(v => [v.inf,v]));
for (const {verb,verbFr} of places) {
  if (!verbs.has(verb)) verbs.set(verb,{inf:verb,fr:verbFr});
}
for (const v of verbs.values()) {
  record(v.inf, v.fr);
  for (const [tense, {fr}] of Object.entries(TENSES)) {
    conjugate(v,tense).forEach((form,i) => {
      record(form,v.inf + ' · ' + v.fr + ' · ' + fr + ' · ' + subjects[i]);
    });
  }
}
for (const [word,fr] of Object.entries(common)) {
  if (!entries.has(word)) record(word,fr);
}

// Strip a single noun article only. Never translate a whole expression as one of its words.
function headword(es) {
  return normalize(es).replace(/^(?:el|la|los|las|un|una) /,'');
}
const reserved = new Set(entries.keys());
for (const card of uniqueCards) {
  const key = headword(card.es);
  if (!card.base && !reserved.has(key) && /^\p{L}+$/u.test(key)) record(key,card.fr);
}

export function localGloss(word, cards = []) {
  const key = normalize(word);
  const values = new Set(entries.get(key));
  for (const card of cards) {
    if (headword(card.es) === key) values.add('Mon carnet · ' + card.fr);
  }
  return [...values];
}

// lookup also searches French, prefixes and accent variants. Only exact Spanish
// headwords can supply a gloss. Keep multiple senses instead of inferring one.
export async function dictionaryGloss(word) {
  const dictionary = await import('./dictionary.js');
  const key = normalize(word);
  const senses = dictionary.lookup(key).filter(row => normalize(row.es) === key);
  if (!senses.length) return null;
  return {
    lines:[...new Set(senses.map(row => row.pos + ' · ' + row.fr))],
    credit:dictionary.credits,
    license:dictionary.licenseURL,
    source:dictionary.sourceURL(key),
    history:dictionary.historyURL(key),
  };
}

export function tokenAt(text,offset) {
  for (const match of text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)) {
    const end = match.index + match[0].length;
    if (match.index <= offset && offset <= end) return {word:match[0],start:match.index,end};
  }
}

// Resolve only a tap inside the word's actual rectangle. Never rewrite lesson
// nodes, disturb selection, or intercept an answer, quiz heading or control.
const exclude = 'button,a,input,textarea,select,label,summary,[role=button],[contenteditable],.lex-quiz h2,[data-no-gloss],.word-gloss';
function tappedWord(event) {
  const target = event.target;
  if (target.closest(exclude) || !document.getSelection()?.isCollapsed) return;
  const host = target.closest('[lang],[data-gloss]');
  if (!host?.matches('[lang|=es],[data-gloss]')) return;
  const {clientX:x,clientY:y} = event;
  const point = document.caretPositionFromPoint?.(x,y) || document.caretRangeFromPoint?.(x,y);
  const node = point?.offsetNode || point?.startContainer;
  if (node?.nodeType !== Node.TEXT_NODE || !host.contains(node)) return;
  const token = tokenAt(node.data,point.offset ?? point.startOffset);
  if (!token) return;
  const range = document.createRange();
  range.setStart(node,token.start);
  range.setEnd(node,token.end);
  const rect = [...range.getClientRects()].find(r=>x>=r.left && x<=r.right && y>=r.top && y<=r.bottom);
  if (rect) return {word:token.word,rect};
}

export function setupGloss(st) {
  let box;
  function close() {
    box?.remove();
    box = null;
  }
  function show({word,rect},host) {
    const panel = document.createElement('aside');
    box = panel;
    panel.className = 'word-gloss';
    panel.setAttribute('aria-label','Aide en français');
    panel.innerHTML = '<div><b lang="es"></b><button type="button">Écouter</button><button type="button" aria-label="Fermer la définition">×</button></div><div role="status"></div>';
    panel.querySelector('b').textContent = word;
    const [play,exit] = panel.querySelectorAll('button');
    play.hidden = !hasVoice();
    play.onclick = () => { pauseVoice(); speak(word,st.settings.rate); };
    exit.onclick = close;
    const result = panel.querySelector('[role=status]');
    function position() {
      const width = panel.offsetWidth, height = panel.offsetHeight;
      const left = Math.max(8, Math.min(innerWidth-width-8, (rect.left+rect.right-width)/2));
      const top = rect.bottom+6+height < innerHeight ? rect.bottom+6 : Math.max(8,rect.top-height-6);
      panel.style.left = left + 'px';
      panel.style.top = top + 'px';
    }
    function render(lines) {
      result.replaceChildren();
      for (const line of lines) {
        const p = document.createElement('p');
        p.textContent = line;
        result.append(p);
      }
    }
    function link(label,url) {
      const a = document.createElement('a');
      a.href = url;
      a.textContent = label;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      return a;
    }
    const lines = localGloss(word,st.notebook?.cards);
    const missing = 'Pas de traduction vérifiée pour ce mot.';
    render(lines.length ? lines : ['Recherche…']);
    if (panel.showPopover) panel.popover = 'manual';
    host.append(panel);
    panel.showPopover?.();
    position();
    if (!lines.length) dictionaryGloss(word).catch(()=>null).then(data => {
      if (box !== panel) return;
      render(data?.lines || [missing]);
      if (data) {
        const footer = document.createElement('small');
        footer.append(link(data.credit,data.license),' · ',link('Source',data.source),' · ',link('Historique',data.history));
        result.append(footer);
      }
      position();
    });
  }
  document.addEventListener('click', event => {
    if (box?.contains(event.target)) return;
    close();
    const token = tappedWord(event);
    if (token) show(token,event.target.closest('dialog[open]') || document.body);
  });
  document.addEventListener('keydown',event => {
    if (box && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  },true);
  document.addEventListener('scroll',event => {
    if (!box?.contains(event.target)) close();
  },true);
  document.addEventListener('close',close,true);
  window.addEventListener('hashchange',close);
  window.addEventListener('resize',close);
}
