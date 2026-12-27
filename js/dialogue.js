import { scoreDetails } from './bilan.js';
import { tagFeedback } from './feedback.js';
import { playAnswer } from './playback.js';
import { places } from './catalog.js';
import { voiceChoices, pauseVoice } from './voice-input.js';
import { reportChoice } from './review.js';
import { load } from './store.js';
import { observeSentence } from './sentence-memory.js';

// Each choice carries the next line in both languages. At a goal turn all
// replies are grammatical, but only one matches the learner's intention.
const scenes = {
  cafe: {
    title: 'Au café', name: 'Ana',
    greet: ['¿Qué te preparo?', 'Qu’est-ce que je te prépare ?'],
    paths: [
      ['Un tinto, por favor.', 'Un café noir, s’il te plaît.', '¿El tinto con azúcar o sin azúcar?', 'Le café noir avec ou sans sucre ?',
        ['Sin azúcar, gracias.', 'Sans sucre, merci.'], ['Con azúcar, por favor.', 'Avec du sucre, s’il te plaît.']],
      ['Un jugo de mango, por favor.', 'Un jus de mangue, s’il te plaît.', '¿El jugo de mango en agua o en leche?', 'Le jus de mangue à l’eau ou au lait ?',
        ['En agua, gracias.', 'À l’eau, merci.'], ['En leche, por favor.', 'Au lait, s’il te plaît.']],
    ],
    close: ['Ya casi está tu pedido. ¿Es para llevar?', 'Ta commande est presque prête. C’est à emporter ?',
      ['Sí, para llevar.', 'Oui, à emporter.'], ['No, me quedo aquí.', 'Non, je reste ici.']],
    tip: 'En Colombie, « un tinto » désigne un café noir. « Para llevar » est utile pour toute commande à emporter.',
  },
  bus: {
    title: 'À la gare routière', name: 'Felipe',
    greet: ['¿Para dónde vas?', 'Tu vas où ?'],
    paths: [
      ['Voy a Cali.', 'Je vais à Cali.', 'Para Cali hay un bus a las dos y otro a las cuatro. ¿Cuál te sirve?', 'Pour Cali, il y a un bus à deux heures et un autre à quatre heures. Lequel te convient ?',
        ['El de las dos.', 'Celui de deux heures.'], ['El de las cuatro.', 'Celui de quatre heures.']],
      ['Voy a Bogotá.', 'Je vais à Bogotá.', 'Para Bogotá hay un bus directo y otro con paradas. ¿Cuál prefieres?', 'Pour Bogotá, il y a un bus direct et un autre avec des arrêts. Lequel préfères-tu ?',
        ['El directo, por favor.', 'Le direct, s’il te plaît.'], ['El que hace paradas.', 'Celui qui fait des arrêts.']],
    ],
    close: ['¿Quieres un asiento junto a la ventana o al pasillo?', 'Tu veux une place côté fenêtre ou côté couloir ?',
      ['Junto a la ventana.', 'Côté fenêtre.'], ['Al pasillo, gracias.', 'Côté couloir, merci.']],
    tip: '« El de las dos » reprend « el bus » sans répéter le nom. Pour un départ à une heure, dis « el de la una ».',
  },
  salsa: {
    title: 'Soirée salsa', name: 'Dani',
    greet: ['¿Qué te provoca bailar?', 'Tu as envie de danser quoi ?'],
    paths: [
      ['Me provoca bailar salsa.', 'J’ai envie de danser la salsa.', '¡Salsa! ¿Empezamos con el paso básico o con una vuelta?', 'De la salsa ! On commence par le pas de base ou par un tour ?',
        ['Con el paso básico.', 'Par le pas de base.'], ['Con una vuelta.', 'Par un tour.']],
      ['Prefiero bailar bachata.', 'Je préfère danser la bachata.', '¡Bachata! ¿Bailamos esta canción o la siguiente?', 'De la bachata ! On danse sur cette chanson ou sur la suivante ?',
        ['Esta canción.', 'Cette chanson.'], ['La siguiente.', 'La suivante.']],
    ],
    close: ['Después de bailar, ¿tomamos algo o seguimos en la pista?', 'Après la danse, on prend un verre ou on reste sur la piste ?',
      ['Tomemos algo.', 'Prenons un verre.'], ['Sigamos bailando.', 'Continuons à danser.']],
    tip: 'En Colombie, « ¿Qué te provoca? » sert à demander ce qui ferait plaisir à quelqu’un.',
  },
  gym: {
    title: 'À la salle', name: 'Camila',
    greet: ['Hola, ¿qué entrenas hoy?', 'Salut, tu travailles quoi aujourd’hui ?'],
    paths: [
      ['Hoy entreno piernas.', 'Aujourd’hui, je travaille les jambes.', '¿Cuántas veces por semana entrenas piernas?', 'Combien de fois par semaine travailles-tu les jambes ?',
        ['Una vez por semana.', 'Une fois par semaine.'], ['Dos veces por semana.', 'Deux fois par semaine.']],
      ['Hoy voy a correr.', 'Aujourd’hui, je vais courir.', '¿Corres en la caminadora o al aire libre?', 'Tu cours sur le tapis ou en plein air ?',
        ['En la caminadora.', 'Sur le tapis de course.'], ['Prefiero correr al aire libre.', 'Je préfère courir en plein air.']],
    ],
    close: ['El sábado voy a correr al parque. ¿Te animas?', 'Samedi, je vais courir au parc. Ça te dit ?',
      ['¡De una! ¿A qué hora nos vemos?', 'Carrément ! On se retrouve à quelle heure ?'], ['El sábado no puedo. ¿Salimos a correr el domingo?', 'Samedi, je ne peux pas. On va courir dimanche ?']],
    tip: '« ¿Te animas? » veut dire « Ça te dit ? ». En Colombie, « ¡De una! » est une façon familière d’accepter avec enthousiasme.',
  },
};

const sideTrips = [
  ['Por cierto, ¿eres de aquí?', 'Au fait, tu es du coin ?',
    ['No, estoy de visita.', 'Non, je suis de passage.', '¡Qué bueno! Disfruta mucho.', 'Super ! Profite bien.'],
    ['Sí, vivo cerca.', 'Oui, j’habite près d’ici.', '¡Qué bien! Yo también vivo cerca.', 'Génial ! Moi aussi, j’habite tout près.']],
  ['Oye, ¿te gusta la música que está sonando?', 'Dis, tu aimes la musique qui passe ?',
    ['¡Me encanta! ¿Cómo se llama la canción?', 'J’adore ! Comment s’appelle la chanson ?', 'No me acuerdo del nombre.', 'Je ne me souviens plus du titre.'],
    ['Está un poco fuerte.', 'Le volume est un peu fort.', 'Sí, casi no te oigo.', 'Oui, je t’entends à peine.']],
  ['Una pregunta, ¿ese celular es tuyo?', 'Petite question, ce téléphone est à toi ?',
    ['¡Sí! Muchas gracias.', 'Oui ! Merci beaucoup.', '¡Con gusto!', 'Avec plaisir !'],
    ['No, el mío está en mi bolsillo.', 'Non, le mien est dans ma poche.', 'Voy a preguntar de quién es.', 'Je vais demander à qui il appartient.']],
];

// Only authored, scored intentions are eligible for later recall.
const intention = ([es,fr]) => ({es,fr,contextOnly:true});
export const dialogueTargets = Object.values(scenes).flatMap(scene =>
  [...scene.paths.flatMap(path => path.slice(4)), ...scene.close.slice(2)].map(intention));

function sceneFor(place) {
  const slug = typeof place === 'number' ? places[place]?.slug : place;
  if (!Object.hasOwn(scenes, slug)) throw new RangeError('Dialogue indisponible pour ce lieu');
  return scenes[slug];
}

export function makeDialogue(place, variant = 0) {
  const scene = sceneFor(place);
  const side = sideTrips[variant % sideTrips.length];
  const turns = [];
  let current;
  function ask([es, fr, ...answers], goal) {
    const target = answers[goal];
    if ((Math.floor(variant / 3) + turns.length) % 2) answers.reverse();
    current = { es, fr, answers, target };
  }
  ask([...scene.greet, ...scene.paths]);
  return {
    title: scene.title, name: scene.name, tip: scene.tip, turns,
    get question() { return current; },
    reply(choice) {
      const answer = current?.answers[choice];
      if (!answer) return;
      const correct = !current.target || answer === current.target;
      const turn = { ...current, answer, correct };
      turns.push(turn);
      if (turns.length === 1) ask(answer.slice(2), variant % 2);
      else if (turns.length === 2) ask(side);
      else if (turns.length === 3) {
        const [es, fr, ...options] = scene.close;
        ask([answer[2] + ' ' + es, answer[3] + ' ' + fr, ...options], Math.floor(variant / 2) % 2);
      } else current = null;
      return turn;
    },
  };
}

let nextVariant = Math.floor(Math.random() * 12);
export async function openDialogue(place, lookup, onAttempt, st, save) {
  sceneFor(place); // Validate before adding a modal or listeners.
  const { speak, hasVoice, sfx } = await import('./audio.js');
  const modal = document.createElement('dialog');
  modal.className = 'dialogue';
  const topic=typeof place==='number'?places[place].slug:place;

  document.body.append(modal);
  const add = (parent, type, text, cls) => {
    const el = document.createElement(type);
    el.textContent = text;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  };
  const header = add(modal, 'header', '');
  const heading = add(header, 'strong', '');
  if (lookup) {
    const find = add(header, 'button', '', 'dialogue-find');
    find.setAttribute('aria-label','Chercher');
    find.append(document.querySelector('#app-search svg').cloneNode(true));
    find.onclick = search;
  }
  const exit = add(header, 'button', '×');
  exit.setAttribute('aria-label', 'Quitter le dialogue');
  const close = () => modal.close();
  exit.onclick = close;
  window.addEventListener('hashchange', close);
  modal.onclose = () => {
    if (modal.open) return;
    window.removeEventListener('hashchange', close);
    window.speechSynthesis?.cancel();
    modal.remove();
  };
  const body = add(modal, 'section', '');
  let game, clearVoice;
  // The venue owns this one in-memory draft. Retain the exact turn, even
  // between an answer and Continuer. Never replay speech or start recording.
  function search() {
    const top = modal.scrollTop;
    clearVoice?.();
    window.speechSynthesis?.cancel();
    window.removeEventListener('hashchange', close);
    modal.close();
    modal.remove();
    lookup(() => {
      document.body.append(modal);
      window.addEventListener('hashchange', close);
      modal.showModal();
      const answers = body.querySelectorAll('.reply[data-answer]');
      if (answers.length) clearVoice = voiceChoices(body, answers, 'es', false);
      modal.scrollTop = top;
    });
  }
  function phrase(es, fr) {
    add(body, 'p', es, 'line').lang = 'es';
    add(body, 'p', fr, 'meaning');
    if (hasVoice()) add(body, 'button', 'Écouter', 'listen').onclick = () => { pauseVoice(); speak(es, load().settings.rate); };
  }
  function screen(text) {
    window.speechSynthesis?.cancel();
    clearVoice?.();
    body.replaceChildren();
    const label = add(body, 'h2', text);
    label.tabIndex = -1;
    label.focus({ preventScroll: true });
    modal.scrollTop = 0;
  }
  function play() {
    const q = game.question;
    tagFeedback(modal,{topic,turn:q && game.turns.length+1});
    if (!q) return finish();
    screen(game.name + ' · ' + (game.turns.length + 1) + '/4');
    phrase(q.es, q.fr);
    if(st) {
      for(const es of [q.es,...q.answers.map(a=>a[0])])observeSentence(st,es,{kind:'shown'});
      save?.();
    }
    playAnswer(q.es);
    add(body, 'p', q.target ? 'Dis en espagnol « ' + q.target[1] + ' »' : 'À toi de choisir la suite.', 'goal');
    q.answers.forEach(([es, fr], i) => {
      const button = add(body, 'button', es, 'reply');
      button.lang = 'es';
      button.dataset.answer = es;
      if (!q.target) add(button, 'small', fr).lang = 'fr';
      button.onclick = () => {
        if (!modal.open || game.question !== q) return;
        const { answer, correct, target } = game.reply(i);
        if(st && correct) {
          observeSentence(st,answer[0],{kind:'guided'});
          save?.();
        }
        if (target) onAttempt?.();
        screen(!target ? 'Ta réponse' : correct ? '¡Eso! Bien vu !' : 'Tu as dit autre chose');
        phrase(answer[0], answer[1]);
        playAnswer((correct || !target ? answer : target)[0]);
        if (!correct) {
          reportChoice(intention(target),false);
          add(body, 'p', 'Pour exprimer ton intention', 'goal');
          phrase(target[0], target[1]);
        } else if (target) {
          sfx.ok();
          window.dispatchEvent(new CustomEvent('answer-feedback', { detail: { right: true } }));
        }
        add(body, 'button', game.question ? 'Continuer' : 'Voir le bilan', 'next').onclick = play;
      };
    });
    clearVoice = voiceChoices(body, body.querySelectorAll('.reply'));
  }
  function finish() {
    const scored = game.turns.filter(t => t.target);
    screen(scored.filter(t => t.correct).length + ' / ' + scored.length + ' intentions réussies');
    scoreDetails(body.querySelector('h2'),scored.filter(t=>!t.correct).map(t=>({es:t.target[0],fr:t.target[1]})));
    add(body, 'p', game.tip, 'goal');
    for (const t of game.turns) {
      add(body, 'p', t.es, 'prompt').lang = 'es';
      add(body, 'p', t.answer[0], 'answer-line').lang = 'es';
      add(body, 'p', t.answer[1], 'meaning');
    }
    add(body, 'button', 'Changer de scénario', 'next').onclick = begin;
    add(body, 'button', 'Terminer', 'reply').onclick = close;
  }
  function begin() {
    game = makeDialogue(place, nextVariant++ % 12);
    heading.textContent = game.title;
    modal.setAttribute('aria-label', game.title);
    play();
  }
  modal.showModal();
  begin();
}
