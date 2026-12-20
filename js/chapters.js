// The scene supplies the context. The shared conjugator supplies only the blank.
function line(inf, tense, s, before, after, fr, vocabulary) {
  return { inf, tense, s, before, after, fr, vocabulary };
}

export const chapters = [
  {
    name: 'Valle de Cocora', xp: 0,
    lessons: [
      {
        title: 'Au départ du sentier',
        tip: 'Pour demander de l’aide poliment, utilise « usted ». Le verbe prend la même forme qu’avec « él ».',
        cards: [
          line('tener', 'pres', 'tú', '¿', ' el mapa?', 'Tu as la carte ?', 'el mapa = la carte'),
          line('estar', 'pres', 'yo', '', ' junto a la entrada.', 'Je suis près de l’entrée.', 'junto a = près de'),
          line('poder', 'pres', 'usted', '¿Me ', ' mostrar el camino?', 'Vous pouvez me montrer le chemin ?', 'el camino = le chemin'),
          line('seguir', 'pres', 'nosotros', '', ' las señales amarillas.', 'Nous suivons les panneaux jaunes.', 'las señales = les panneaux'),
        ],
      },
      {
        title: 'De retour de la randonnée',
        tip: 'Pour raconter ta randonnée de ce matin, utilise le passé des actions terminées, le pretérito.',
        cards: [
          line('hacer', 'pret', 'tú', '¿Qué ', ' esta mañana?', 'Qu’est-ce que tu as fait ce matin ?', 'esta mañana = ce matin'),
          line('caminar', 'pret', 'yo', '', ' hasta el mirador.', 'J’ai marché jusqu’au belvédère.', 'hasta el mirador = jusqu’au belvédère'),
          line('ver', 'pret', 'tú', '¿Qué ', ' desde arriba?', 'Qu’est-ce que tu as vu d’en haut ?', 'desde arriba = d’en haut'),
          line('encontrar', 'pret', 'nosotros', '', ' un colibrí entre las palmas.', 'Nous avons trouvé un colibri parmi les palmiers.', 'entre las palmas = parmi les palmiers'),
        ],
      },
    ],
  },
  {
    name: 'Salento', xp: 150,
    lessons: [
      {
        title: 'Un café sur la place',
        tip: 'En Colombie, « un tinto » est un café noir. Pour du vin rouge, demande « un vino tinto ».',
        cards: [
          line('querer', 'pres', 'tú', '¿Qué ', ' tomar?', 'Qu’est-ce que tu veux boire ?', 'tomar = boire'),
          line('pedir', 'irA', 'yo', '', ' un tinto.', 'Je vais commander un café noir.', 'un tinto = un café noir'),
          line('preferir', 'pres', 'usted', '¿', ' el café con leche?', 'Vous préférez le café au lait ?', 'con leche = au lait'),
          line('traer', 'pres', 'usted', '¿Me ', ' un vaso de agua también?', 'Vous m’apportez aussi un verre d’eau ?', 'un vaso de agua = un verre d’eau'),
        ],
      },
      {
        title: 'Au marché artisanal',
        tip: '« ¿Cuánto…? » porte sur le prix. « Por ella » renvoie ici à « la mochila », le sac.',
        cards: [
          line('comprar', 'pret', 'tú', '¿Qué ', ' en el mercado?', 'Qu’est-ce que tu as acheté au marché ?', 'el mercado = le marché'),
          line('comprar', 'pret', 'yo', '', ' una mochila tejida.', 'J’ai acheté un sac à dos tissé.', 'una mochila = un sac à dos'),
          line('pagar', 'pret', 'tú', '¿Cuánto ', ' por ella?', 'Combien as-tu payé pour ce sac ?', 'cuánto = combien'),
          line('dar', 'pret', 'yo', 'Le ', ' ochenta mil pesos al vendedor.', 'J’ai donné quatre-vingt mille pesos au vendeur.', 'ochenta mil = quatre-vingt mille'),
        ],
      },
    ],
  },
  {
    name: 'Cali', xp: 400,
    lessons: [
      {
        title: 'Rendez-vous salsa',
        tip: 'Pour parler de tes projets, conjugue « ir » et ajoute « a » puis le verbe à l’infinitif.',
        cards: [
          line('hacer', 'irA', 'tú', '¿Qué ', ' esta noche?', 'Qu’est-ce que tu vas faire ce soir ?', 'esta noche = ce soir'),
          line('salir', 'irA', 'nosotros', '', ' a bailar salsa.', 'Nous allons sortir danser la salsa.', 'a bailar = pour danser'),
          line('venir', 'irA', 'ustedes', '¿', ' con nosotros?', 'Vous allez venir avec nous ?', 'con nosotros = avec nous'),
          line('llegar', 'irA', 'nosotros', '', ' a las nueve.', 'Nous allons arriver à neuf heures.', 'a las nueve = à neuf heures'),
        ],
      },
      {
        title: 'Le lendemain de la fête',
        tip: '« El concierto » se conjugue comme « él ». Pour demander comment ça s’est passé, commence par « ¿Cómo…? ».',
        cards: [
          line('estar', 'pret', 'él', '¿Cómo ', ' el concierto de anoche?', 'Comment s’est passé le concert d’hier soir ?', 'anoche = hier soir'),
          line('escuchar', 'pret', 'nosotros', '', ' salsa en vivo.', 'Nous avons écouté de la salsa en direct.', 'en vivo = en direct'),
          line('bailar', 'pret', 'tú', '¿', ' toda la noche?', 'Tu as dansé toute la nuit ?', 'toda la noche = toute la nuit'),
          line('volver', 'pret', 'yo', '', ' al hotel a medianoche.', 'Je suis rentré à l’hôtel à minuit.', 'a medianoche = à minuit'),
        ],
      },
    ],
  },
  {
    name: 'Medellín', xp: 800,
    lessons: [
      {
        title: 'En route vers le métro',
        tip: '« ¿Dónde…? » demande un lieu. « ¿Adónde…? » demande une destination.',
        cards: [
          line('ir', 'pres', 'ustedes', '¿Adónde ', ' ahora?', 'Où allez-vous maintenant ?', 'ahora = maintenant'),
          line('buscar', 'pres', 'nosotros', '', ' la estación de metro.', 'Nous cherchons la station de métro.', 'la estación = la station'),
          line('saber', 'pres', 'usted', '¿', ' dónde queda?', 'Vous savez où elle se trouve ?', 'dónde queda = où elle se trouve'),
          line('deber', 'pres', 'ustedes', '', ' girar a la derecha.', 'Vous devez tourner à droite.', 'a la derecha = à droite'),
        ],
      },
      {
        title: 'Un week-end en ville',
        tip: '« El fin de semana » désigne le week-end. Ajoute « pasado » pour préciser que tu parles du dernier.',
        cards: [
          line('pasar', 'pret', 'ustedes', '¿Dónde ', ' el fin de semana?', 'Où avez-vous passé le week-end ?', 'el fin de semana = le week-end'),
          line('visitar', 'pret', 'nosotros', '', ' la Comuna 13.', 'Nous avons visité la Comuna 13.', 'la Comuna 13 = le district 13'),
          line('conocer', 'pret', 'tú', '¿A quién ', ' allí?', 'Qui as-tu rencontré là-bas ?', 'allí = là-bas'),
          line('hablar', 'pret', 'yo', '', ' con una artista del barrio.', 'J’ai discuté avec une artiste du quartier.', 'del barrio = du quartier'),
        ],
      },
    ],
  },
  {
    name: 'Cartagena', xp: 1500,
    lessons: [
      {
        title: 'Une journée sur les îles',
        tip: 'Pour les horaires, « ¿A qué hora…? » signifie « À quelle heure… ? ».',
        cards: [
          line('salir', 'irA', 'ustedes', '¿A qué hora ', ' para las islas?', 'À quelle heure allez-vous partir pour les îles ?', 'para las islas = pour les îles'),
          line('tomar', 'irA', 'nosotros', '', ' la lancha de las ocho.', 'Nous allons prendre le bateau de huit heures.', 'la lancha = le bateau à moteur'),
          line('llevar', 'irA', 'tú', '¿Qué ', ' a la playa?', 'Qu’est-ce que tu vas apporter à la plage ?', 'la playa = la plage'),
          line('traer', 'irA', 'yo', '', ' agua para todos.', 'Je vais apporter de l’eau pour tout le monde.', 'para todos = pour tout le monde'),
        ],
      },
      {
        title: 'Un dernier repas ensemble',
        tip: 'Pour passer du récit du voyage aux projets de retour, essaie le futur simple. Avec « tú », il se termine par « -ás ».',
        cards: [
          line('comer', 'pret', 'ustedes', '¿Qué ', ' en la playa?', 'Qu’avez-vous mangé à la plage ?', 'en la playa = à la plage'),
          line('pedir', 'pret', 'nosotros', '', ' pescado con arroz de coco.', 'Nous avons commandé du poisson avec du riz à la noix de coco.', 'pescado = poisson'),
          line('volver', 'fut', 'tú', '¿Cuándo ', ' a Colombia?', 'Quand reviendras-tu en Colombie ?', 'cuándo = quand'),
          line('viajar', 'fut', 'yo', '', ' en diciembre con mi familia.', 'Je voyagerai en décembre avec ma famille.', 'en diciembre = en décembre'),
        ],
      },
    ],
  },
];
