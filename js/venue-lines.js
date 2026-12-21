import { topics } from './catalog.js';

// Only expand a frame over slots that fit both the question and the reply.
// Distractors can be outside the deck so even a rare slot has four usable forms.
function expand(items) {
  const cards = new Map(items.map(card => [card.es,card]));
  return (aim, slots, choices, frames) => slots.flatMap(slot => {
    const [headword, french, answer=headword] = Array.isArray(slot) ? slot : [slot];
    const card = cards.get(headword);
    const options = [answer,...choices.filter(es=>es!==answer).slice(0,3)];
    return frames.map(([frame,translation,reply,replyFr,...variants]) => {
      const [before,after] = frame.split('@');
      const es = before+answer+after;
      const alternatives = variants.map(v=>v.replace('@',answer));
      return {es,fr:translation.replace('@',french ?? card.fr),before,answer,after,
        headword:card.es,options:[...options],reply,replyFr,aim,frame,
        ...(alternatives.length ? {alternatives} : {})};
    });
  });
}

function gym(lines) {
  const movements = ['el press de banca','las aperturas en máquina','las sentadillas','el peso muerto','las flexiones'];
  const gear = ['la máquina','las pesas','la caminadora','la mancuerna'];
  const units = ['la serie','la repetición','el descanso','el calentamiento'];
  const questions = ['¿Entrenas aquí?', '¿Qué entrenas hoy?', '¿Salimos a correr?', '¿A qué hora nos vemos?'];
  return [
    ...lines('Choisir ses exercices', movements, movements, [
      ['¿Empezamos con @?', 'On commence par @ ?', 'Sí, y después hacemos una pausa.', 'Oui, et ensuite on fait une pause.'],
      ['¿Me ayudas con @?', 'Tu peux m’aider pour @ ?', '¡Claro! Hagamos la primera serie juntos.', 'Bien sûr ! Faisons la première série ensemble.'],
    ]),
    ...lines('Partager le matériel', gear, gear, [
      ['¿Puedo usar @?', 'Je peux utiliser @ ?', '¡Claro, dale!', 'Bien sûr, vas-y !', '¿Puedo utilizar @?'],
      ['¿Ya terminaste de usar @?', 'Tu as déjà fini d’utiliser @ ?', 'Dame un minuto y termino.', 'Donne-moi une minute et je termine.', '¿Ya acabaste de usar @?'],
    ]),
    ...lines('Se repérer', ['el gimnasio','la toalla'], ['la salida','el baño','la recepción'], [
      ['Disculpa, ¿dónde está @?', 'Excuse-moi, où est @ ?', 'Ahí, a la derecha.', 'Là, à droite.', 'Perdón, ¿dónde está @?'],
      ['No encuentro @. ¿Me ayudas?', 'Je ne trouve pas @. Tu m’aides ?', 'Sí, ven conmigo.', 'Oui, viens avec moi.'],
    ]),
    ...lines('Suivre la séance', ['la serie','el descanso'], units, [
      ['¿Cuánto dura @?', 'Combien de temps dure @ ?', 'Te muestro con el cronómetro.', 'Je te montre avec le chrono.'],
      ['¿Ya terminó @?', 'C’est déjà fini, @ ?', 'Todavía no. ¡Espera mi señal!', 'Pas encore. Attends mon signal !', '¿Ya se acabó @?'],
    ]),
    ...lines('Vérifier le mouvement', ['la repetición'], ['la serie','la sentadilla','la rutina'], [
      ['¿Hice bien @?', 'J’ai bien fait @ ?', 'Sí, pero baja un poco más.', 'Oui, mais descends un peu plus.', '¿Hice @ bien?'],
      ['¿Cuenta @ si paro un segundo?', 'Est-ce que @ compte si je m’arrête une seconde ?', 'Sí, lo importante es la técnica.', 'Oui, ce qui compte, c’est la technique.', '¿Si paro un segundo cuenta @?'],
    ]),
    ...lines('Trouver un partenaire', [['entrenar','t’entraîner']], ['correr','bailar','caminar'], [
      ['¿Quieres @ conmigo?', 'Tu veux @ avec moi ?', '¡De una! ¿A qué hora?', 'Carrément ! À quelle heure ?', '¿Te gustaría @ conmigo?'],
      ['¿Vienes a @ mañana?', 'Tu viens @ demain ?', 'Sí, después del trabajo.', 'Oui, après le travail.', '¿Mañana vienes a @?'],
    ]),
    ...lines('Faire connaissance', ['¿Entrenas aquí?'], questions, [
      ['¡Hola! @', 'Salut ! @', 'Sí, vengo casi todos los días.', 'Oui, je viens presque tous les jours.'],
      ['Yo soy nuevo por aquí. @', 'Moi, je suis nouveau dans le coin. @', 'Sí, te puedo mostrar el gimnasio.', 'Oui, je peux te montrer la salle.', 'Soy nuevo por aquí. @', 'Soy nueva por aquí. @', 'Yo soy nueva por aquí. @'],
    ]),
    ...lines('Comparer les séances', ['¿Qué entrenas hoy?'], questions, [
      ['Yo entreno espalda. @', 'Moi, je travaille le dos. @', 'Hoy me toca hacer piernas.', 'Aujourd’hui, c’est le jour des jambes pour moi.', 'Entreno espalda. @'],
      ['¡Hola, Dani! @', 'Salut, Dani ! @', 'Hoy entreno brazos.', 'Aujourd’hui, je travaille les bras.'],
    ]),
    ...lines('Décrire ta routine', ['entreno piernas'], ['entreno espalda','hago cardio','descanso'], [
      ['Hoy @.', 'Aujourd’hui, @.', '¿Empezamos con sentadillas?', 'On commence par des squats ?', 'Hoy hago piernas.', 'Hoy yo @.'],
      ['Los lunes @.', 'Le lundi, @.', 'Yo también. ¿Entrenamos juntos?', 'Moi aussi. On s’entraîne ensemble ?', 'Los lunes hago piernas.', 'Los lunes yo @.'],
    ]),
    ...lines('Parler de fréquence', ['tres veces por semana'], ['todos los días','una vez al mes','los sábados'], [
      ['Vengo @.', 'Je viens @.', '¿Y a qué hora vienes?', 'Et tu viens à quelle heure ?', 'Vengo tres veces a la semana.', 'Yo vengo @.'],
      ['Corro @.', 'Je cours @.', '¿Siempre en el mismo parque?', 'Toujours dans le même parc ?', 'Corro tres veces a la semana.', 'Yo corro @.'],
    ]),
    ...lines('Relancer la conversation', ['¿y tú?'], ['¿y ella?', '¿y ustedes?', '¿y él?'], [
      ['Yo vengo los martes, @', 'Moi, je viens le mardi, @', 'Yo vengo los viernes.', 'Moi, je viens le vendredi.', 'Vengo los martes, @'],
      ['Yo entreno en casa, @', 'Moi, je m’entraîne chez moi, @', 'Yo prefiero el gimnasio.', 'Moi, je préfère la salle.', 'Entreno en casa, @'],
    ]),
    ...lines('Proposer une sortie', ['¿Salimos a correr?'], questions, [
      ['¡Hace buen tiempo! @', 'Il fait beau ! @', '¡Vamos al parque!', 'Allons au parc !', '¡Hace buen tiempo! ¿Vamos a correr?'],
      ['Tengo una hora libre. @', 'J’ai une heure de libre. @', 'Sí, pero a paso suave.', 'Oui, mais à une allure tranquille.', 'Tengo una hora libre. ¿Vamos a correr?'],
    ]),
    ...lines('Inviter un ami', ['¿Te animas?'], questions, [
      ['Voy a correr mañana. @', 'Je vais courir demain. @', '¡Claro! Pásame la ubicación.', 'Bien sûr ! Envoie-moi la localisation.', 'Mañana voy a correr. @'],
      ['Vamos al gimnasio. @', 'On va à la salle. @', 'Hoy no puedo. ¿Mañana?', 'Aujourd’hui, je ne peux pas. Demain ?'],
    ]),
    ...lines('Régler l’allure', ['a paso suave'], ['a toda velocidad','a paso rápido','a mi ritmo'], [
      ['¿Empezamos @?', 'On commence @ ?', 'Sí, para calentar.', 'Oui, pour s’échauffer.', '¿Arrancamos @?'],
      ['Hoy prefiero correr @.', 'Aujourd’hui, je préfère courir @.', 'Listo, vamos sin afán.', 'D’accord, on y va sans se presser.', 'Prefiero correr @ hoy.'],
    ]),
    ...lines('Fixer une heure', ['¿A qué hora nos vemos?'], questions, [
      ['Mañana puedo. @', 'Demain, je peux. @', '¿Te parece bien a las seis?', 'Six heures, ça te va ?', 'Puedo mañana. @'],
      ['¡Perfecto! @', 'Parfait ! @', 'A las siete en punto.', 'À sept heures pile.'],
    ]),
    ...lines('Fixer un lieu', ['en la entrada del parque'], ['en mi casa','en la esquina','en la estación'], [
      ['Nos vemos @.', 'On se retrouve @.', '¡Listo, allá nos vemos!', 'D’accord, on se voit là-bas !', 'Nos encontramos @.'],
      ['Te espero @.', 'Je t’attends @.', 'Ya voy llegando.', 'J’arrive tout de suite.', 'Yo te espero @.'],
    ]),
  ];
}

function salsa(lines) {
  const stages = ['el paso básico','la vuelta','el ritmo','la coreografía'];
  const music = ['la canción','la orquesta','el ritmo','la música'];
  return [
    ...lines('Trouver son chemin', ['la fila','la pista de baile'], ['la barra','la salida','la terraza'], [
      ['Perdón, ¿dónde está @?', 'Pardon, où est @ ?', 'Al fondo, a la izquierda.', 'Au fond, à gauche.', 'Disculpa, ¿dónde está @?'],
      ['¿Es por aquí para llegar a @?', 'C’est par ici pour arriver à @ ?', 'Sí, sigue derecho.', 'Oui, continue tout droit.'],
    ]),
    ...lines('Payer à l’entrée', [['el cover','le droit d’entrée']], ['la bebida','la clase','la cena'], [
      ['¿Cuánto cuesta @?', 'Combien coûte @ ?', 'Veinte mil pesos por persona.', 'Vingt mille pesos par personne.', '¿Cuánto vale @?'],
      ['¿Puedo pagar @ con tarjeta?', 'Je peux payer @ par carte ?', 'Sí, también recibimos efectivo.', 'Oui, on accepte aussi les espèces.', '¿Se puede pagar @ con tarjeta?'],
    ]),
    ...lines('Changer de partenaire', [['la pareja de baile','de partenaire de danse','de pareja de baile']], ['de canción','de lugar','de grupo'], [
      ['¿Cuándo cambiamos @?', 'Quand est-ce qu’on change @ ?', 'Cuando termine la canción.', 'Quand la chanson se termine.', '¿Cuándo cambiamos de pareja?'],
      ['¿Podemos cambiar @?', 'On peut changer @ ?', 'Sí, en la próxima ronda.', 'Oui, au prochain tour.', '¿Podemos cambiar de pareja?'],
    ]),
    ...lines('Apprendre à deux', ['el paso básico',['la vuelta','le tour']], stages, [
      ['¿Me enseñas @?', 'Tu me montres @ ?', 'Claro, mira mis pies.', 'Bien sûr, regarde mes pieds.', '¿Me muestras @?'],
      ['¿Practicamos @ otra vez?', 'On retravaille @ encore une fois ?', 'Sí, pero más despacio.', 'Oui, mais plus lentement.', '¿Volvemos a practicar @?'],
    ]),
    ...lines('Échanger ses impressions', ['el ritmo','la canción','la orquesta'], music, [
      ['¿Te gusta @?', 'Tu aimes @ ?', '¡Me encanta! ¿Bailamos?', 'J’adore ! On danse ?', '¿A ti te gusta @?'],
      ['Me encanta @.', 'J’adore @.', '¡A mí también! Vamos a la pista.', 'Moi aussi ! Allons sur la piste.', 'A mí me encanta @.'],
    ]),
    ...lines('Faire une pause', ['el descanso'], ['la clase','el concierto','la segunda parte'], [
      ['¿A qué hora empieza @?', 'À quelle heure commence @ ?', 'En cinco minutos.', 'Dans cinq minutes.', '¿A qué hora comienza @?'],
      ['¿Cuánto dura @?', 'Combien de temps dure @ ?', 'Quince minutos. ¿Quieres agua?', 'Quinze minutes. Tu veux de l’eau ?'],
    ]),
  ];
}

export function venueLines(slug) {
  if (slug==='gym') return gym(expand(topics[18].items));
  if (slug==='salsa') return salsa(expand(topics[16].items));
  return [];
}
