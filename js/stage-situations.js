// Stage 1A bilingual situations. Preserve scene and turn IDs on language revisions.
export default {
 "format": "stage-1a/v1",
 "skills": {
  "mente": {
   "name": "Former un adverbe en -mente",
   "rule": "Mets l’adjectif au féminin, puis ajoute -mente. Rápido → rápida → rápidamente."
  },
  "article": {
   "name": "El ou la",
   "rule": "Retiens le nom espagnol avec son article. Le genre peut différer du français."
  },
  "plural": {
   "name": "Los ou las",
   "rule": "Los ou las. Le nom prend souvent -s après une voyelle, -es après une consonne."
  },
  "agreement": {
   "name": "Accorder l’adjectif",
   "rule": "L’adjectif s’accorde avec le nom, en genre et en nombre. Manzana roja, manzanas rojas."
  },
  "gustar-number": {
   "name": "Gusta ou gustan",
   "rule": "Une chose ou une action : gusta. Plusieurs choses : gustan."
  },
  "object": {
   "name": "Choisir lo, la, los ou las",
   "rule": "Choisis le pronom selon le genre et le nombre du nom espagnol. El pan → lo, la leche → la, los huevos → los, las uvas → las."
  },
  "infinitive": {
   "name": "Pronom avec un infinitif",
   "rule": "Avec querer, poder, ir a ou tener que : à la fin de l’infinitif ou devant les deux verbes. Quiero verlo ou lo quiero ver."
  },
  "pronoun-before": {
   "name": "Pronom devant le verbe",
   "rule": "Dans une phrase simple, il va devant le verbe conjugué. Lo compro, no lo compro. Mais : ¡cómpralo!"
  },
  "idad": {
   "name": "Passer de -té à -dad",
   "rule": "Beaucoup de noms en -té finissent en -dad. Activité → la actividad. Le début peut changer : sécurité → seguridad."
  },
  "cion": {
   "name": "Passer de -tion à -ción",
   "rule": "Beaucoup de noms en -tion finissent en -ción. Invitation → la invitación."
  },
  "trap-fr-large": {
   "name": "Largo · long",
   "rule": "Largo = long. Large = ancho."
  },
  "trap-fr-subir": {
   "name": "Subir · monter",
   "rule": "Subir = monter. Subir une épreuve = sufrir."
  },
  "trap-fr-entendre": {
   "name": "Entender · comprendre",
   "rule": "Entender = comprendre. Entendre = oír."
  },
  "trap-fr-vase": {
   "name": "Vaso · verre",
   "rule": "Vaso = verre. Vase = florero."
  },
  "trap-fr-prouver": {
   "name": "Probar · goûter, essayer",
   "rule": "Le plus souvent goûter ou essayer. Parfois aussi prouver : probar su inocencia."
  },
  "en-ant-ante": {
   "name": "Passer de -ant à -ante",
   "rule": "-ant devient souvent -ante. Important → importante."
  },
  "en-ent-ente": {
   "name": "Passer de -ent à -ente",
   "rule": "-ent devient souvent -ente. L’orthographe peut changer : different → diferente."
  },
  "trap-en-actual": {
   "name": "Actual · actuel",
   "rule": "Actual = actuel. L’anglais « actual » = real."
  },
  "ending-ar-pres-2": {
   "name": "-ar au présent · él, ella, usted",
   "rule": "Comme hablar → habla."
  },
  "ending-ar-pres-0": {
   "name": "-ar au présent · yo",
   "rule": "Comme hablar → hablo."
  },
  "ending-er-pres-0": {
   "name": "-er au présent · yo",
   "rule": "Comme comer → como."
  },
  "ending-ar-pres-3": {
   "name": "-ar au présent · nosotros",
   "rule": "Comme hablar → hablamos."
  },
  "ending-er-pres-3": {
   "name": "-er au présent · nosotros",
   "rule": "Comme comer → comemos."
  },
  "ending-ar-pret-0": {
   "name": "-ar au passé · yo",
   "rule": "Comme hablar → hablé."
  },
  "ending-ir-pres-3": {
   "name": "-ir au présent · nosotros",
   "rule": "Comme vivir → vivimos."
  },
  "ending-ir-pret-0": {
   "name": "-ir au passé · yo",
   "rule": "Comme vivir → viví."
  },
  "ending-er-pret-0": {
   "name": "-er au passé · yo",
   "rule": "Comme comer → comí."
  },
  "ending-ir-pres-4": {
   "name": "-ir au présent · ellos, ustedes",
   "rule": "Comme vivir → viven."
  },
  "ending-ar-pres-1": {
   "name": "-ar au présent · tú",
   "rule": "Comme hablar → hablas."
  },
  "ending-ar-pres-4": {
   "name": "-ar au présent · ellos, ustedes",
   "rule": "Comme hablar → hablan."
  },
  "ending-er-pres-4": {
   "name": "-er au présent · ellos, ustedes",
   "rule": "Comme comer → comen."
  },
  "ending-ir-pres-0": {
   "name": "-ir au présent · yo",
   "rule": "Comme vivir → vivo."
  }
 },
 "situations": [
  {
   "id": "run-camila",
   "topic": "Course à pied",
   "title": "Première sortie avec Camila",
   "setting": "Camila, une amie, t’emmène courir le long du río Medellín.",
   "held": false,
   "turns": [
    {
     "id": "run-mente-1",
     "ask": "¿Cómo quieres empezar?",
     "askFr": "Comment veux-tu commencer ?",
     "cue": "Je veux commencer lentement.",
     "model": "Quiero empezar lentamente.",
     "focus": "lento",
     "tests": [
      "mente"
     ],
     "supplied": [],
     "required": [
      "toi",
      "vouloir commencer",
      "lentement"
     ],
     "alternatives": [
      {
       "es": "Yo quiero empezar lentamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Prefiero empezar lentamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero comenzar lentamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero empezar despacio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero empezar lento",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero empezar a un ritmo suave",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Lentamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Despacio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Suave",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Con calma",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero empezar suavemente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero empezar tranquilamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero empezar con calma",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero empezar suave",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero empezar poco a poco",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero empezar a paso lento",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero empezar a paso suave",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero empezar sin afán",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero empezar sin prisa",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero empezar corriendo despacio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero arrancar despacio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero arrancar suave",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Me gustaría empezar lentamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustaría empezar despacio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quisiera empezar despacio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Prefiero empezar despacio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Al principio quiero ir despacio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Al principio quiero correr lentamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero ir despacio al principio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero correr lento al comienzo",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero ir a un ritmo tranquilo al principio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Vamos despacio al principio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Empecemos despacio",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Empecemos con calma",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Quiero empezar",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "mente",
       "lang": "es",
       "from": [
        "lento",
        "lent"
       ],
       "to": [
        "lentamente",
        "lentement"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "querer",
       "tense": "pres",
       "f": 0,
       "form": "quiero",
       "skill": null
      }
     ],
     "goal": "Demander une allure lente au départ",
     "task": "reply",
     "principle": "mente",
     "stage": "discover",
     "limit": false,
     "also": [],
     "target": [
      "lentamente"
     ],
     "changed": [
      {
       "es": "Quiero empezar rápido"
      },
      {
       "es": "Quiero empezar ya"
      },
      {
       "es": "Quiero terminar lentamente"
      },
      {
       "es": "No quiero empezar"
      }
     ],
     "mistakes": [
      {
       "es": "Quiero empezar lentomente",
       "skill": "mente",
       "why": "Passe par le féminin : lento → lenta → lentamente."
      },
      {
       "es": "Quiero empezar lenta mente",
       "skill": "mente",
       "why": "Un seul mot : lentamente."
      },
      {
       "es": "Quiero empezar lentament",
       "skill": "mente",
       "why": "La fin est -mente, avec un e."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-mente-1-v1",
       "changes": "la manière",
       "react": {
        "es": "Me gusta el plan. Y al final, un jugo.",
        "fr": "Ça me plaît. Et à la fin, un jus."
       },
       "ask": "¿Y cómo quieres terminar?",
       "askFr": "Et comment veux-tu finir ?",
       "cue": "Je veux finir tranquillement.",
       "model": "Quiero terminar tranquilamente.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Tranquilamente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero terminar con calma",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Quiero terminar despacio",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Quiero terminar suave",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Quiero terminar sin afán",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Quiero acabar tranquilamente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero acabar con calma",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Me gustaría terminar tranquilamente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustaría terminar con calma",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Quiero terminar a un ritmo tranquilo",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Al final quiero ir despacio",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Con calma",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sin prisa",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Quiero terminar",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Quiero terminar rápido"
        },
        {
         "es": "Quiero empezar tranquilamente"
        }
       ]
      },
      {
       "id": "run-mente-1-v2",
       "changes": "la personne",
       "react": {
        "es": "Ya me cae bien tu hermana.",
        "fr": "Je l’aime déjà bien, ta sœur."
       },
       "ask": "¿Y tu hermana?",
       "askFr": "Et ta sœur ?",
       "cue": "Elle veut commencer tranquillement.",
       "model": "Ella quiere empezar tranquilamente.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Ella quiere empezar con calma",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Quiere empezar despacio",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Quiere comenzar tranquilamente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiere empezar suave",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Quiere arrancar con calma",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Ella prefiere empezar tranquilamente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Ella quiere ir despacio al principio",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Mi hermana quiere empezar tranquilamente",
         "avoids": [],
         "also": []
        },
        {
         "es": "A ella le gustaría empezar con calma",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Tranquilamente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Ella también quiere empezar con calma",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Quiere empezar",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Ella quiere empezar rápido"
        },
        {
         "es": "Quiero empezar tranquilamente"
        },
        {
         "es": "Ella quiere terminar tranquilamente"
        }
       ]
      }
     ],
     "react": {
      "es": "Perfecto, sin afán. El río no se va a ir.",
      "fr": "Parfait, sans se presser. La rivière ne va pas s’en aller."
     },
     "known": [
      "empezar",
      "querer",
      "lento"
     ],
     "fresh": [
      "lentamente"
     ]
    },
    {
     "id": "run-endings-1",
     "ask": "Corro con mi hermano. Descansa los lunes.",
     "askFr": "Je cours avec mon frère. Il se repose le lundi.",
     "cue": "Qui se repose le lundi ?",
     "model": "Son frère",
     "focus": "descansar",
     "tests": [
      "ending-ar-pres-2"
     ],
     "supplied": [
      "ending-ar-pres-2"
     ],
     "required": [
      "le frère se repose"
     ],
     "alternatives": [],
     "verbs": [
      {
       "inf": "descansar",
       "tense": "pres",
       "f": 2,
       "form": "descansa",
       "skill": "ending-ar-pres-2"
      }
     ],
     "goal": "Savoir qui se repose grâce à la fin du verbe",
     "task": "understand",
     "principle": "endings",
     "stage": "discover",
     "limit": false,
     "also": [],
     "target": [],
     "choices": [
      "Son frère",
      "Camila",
      "Camila et son frère"
     ],
     "changed": [],
     "mistakes": [
      {
       "es": "Camila",
       "skill": "ending-ar-pres-2",
       "why": "Camila dirait descanso. Descansa finit en -a, comme habla."
      },
      {
       "es": "Camila et son frère",
       "skill": "ending-ar-pres-2",
       "why": "Pour parler d’elle et de son frère, Camila dirait descansamos."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-endings-1-v1",
       "changes": "la personne",
       "react": {
        "es": "Los lunes, mi deporte es el sofá.",
        "fr": "Le lundi, mon sport, c’est le canapé."
       },
       "ask": "Corro con mi hermano. Descanso los lunes.",
       "askFr": "Je cours avec mon frère. Je me repose le lundi.",
       "cue": "Qui se repose le lundi ?",
       "model": "Camila",
       "choices": [
        "Son frère",
        "Camila",
        "Camila et son frère"
       ]
      },
      {
       "id": "run-endings-1-v2",
       "changes": "le nombre",
       "react": {
        "es": "Los lunes, nadie nos saca de la casa.",
        "fr": "Le lundi, personne ne nous fait sortir de la maison."
       },
       "ask": "Corro con mi hermano. Descansamos los lunes.",
       "askFr": "Je cours avec mon frère. Nous nous reposons le lundi.",
       "cue": "Qui se repose le lundi ?",
       "model": "Camila et son frère",
       "choices": [
        "Son frère",
        "Camila",
        "Camila et son frère"
       ]
      }
     ],
     "react": {
      "es": "Él dice que es descanso. Yo digo que es pereza.",
      "fr": "Lui, il appelle ça du repos. Moi, j’appelle ça de la paresse."
     },
     "known": [
      "correr",
      "descansar",
      "el hermano"
     ],
     "fresh": [],
     "note": "Hide the French translation of the partner line until after the answer. It gives the solution. The variations are needed so that one constant answer never wins."
    },
    {
     "id": "run-endings-2",
     "ask": "¿Y tú? ¿Qué días entrenas?",
     "askFr": "Et toi ? Quels jours t’entraînes-tu ?",
     "cue": "Je m’entraîne le mardi et le jeudi.",
     "model": "Entreno los martes y los jueves.",
     "focus": "entrenar",
     "tests": [
      "ending-ar-pres-0"
     ],
     "supplied": [],
     "required": [
      "toi",
      "t’entraîner",
      "mardi et jeudi"
     ],
     "alternatives": [
      {
       "es": "Yo entreno los martes y los jueves",
       "avoids": [],
       "also": []
      },
      {
       "es": "Entreno los martes y jueves",
       "avoids": [],
       "also": []
      },
      {
       "es": "Los martes y los jueves entreno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Entreno martes y jueves",
       "avoids": [],
       "also": []
      },
      {
       "es": "Los martes y los jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Salgo a correr los martes y los jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Martes y jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "El martes y el jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Siempre entreno los martes y los jueves",
       "avoids": [],
       "also": []
      },
      {
       "es": "Entreno dos veces por semana, los martes y los jueves",
       "avoids": [],
       "also": []
      },
      {
       "es": "Hago ejercicio los martes y los jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Corro los martes y los jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Yo corro los martes y jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Vengo los martes y los jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Los martes y jueves hago ejercicio",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Voy a correr los martes y los jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Me toca entrenar los martes y los jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Mis días son martes y jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Suelo entrenar los martes y los jueves",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": []
      },
      {
       "es": "Entreno los martes",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Entreno dos veces por semana",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Entreno dos días por semana",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "entrenar",
       "tense": "pres",
       "f": 0,
       "form": "entreno",
       "skill": "ending-ar-pres-0"
      }
     ],
     "goal": "Donner tes jours d’entraînement",
     "task": "reply",
     "principle": "endings",
     "stage": "apply",
     "limit": false,
     "also": [],
     "target": [
      "entreno"
     ],
     "changed": [
      {
       "es": "Entreno los miércoles y los viernes"
      },
      {
       "es": "Entreno todos los días"
      },
      {
       "es": "Descanso los martes y los jueves"
      },
      {
       "es": "No entreno los martes ni los jueves"
      }
     ],
     "mistakes": [
      {
       "es": "Entrenas los martes y los jueves",
       "skill": "ending-ar-pres-0",
       "why": "Entrenas = tu t’entraînes. Je m’entraîne = entreno."
      },
      {
       "es": "Entrena los martes y los jueves",
       "skill": "ending-ar-pres-0",
       "why": "Avec yo, la fin est -o : entreno."
      },
      {
       "es": "Entreno en martes y jueves",
       "skill": "day",
       "why": "Pour les jours, dis los martes, sans en."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-endings-2-v1",
       "changes": "qui s’entraîne",
       "react": {
        "es": "¡Qué buen plan para un sábado!",
        "fr": "Quel bon programme pour un samedi !"
       },
       "ask": "¿Qué días entrenan ustedes?",
       "askFr": "Quels jours vous entraînez-vous ?",
       "cue": "On s’entraîne le samedi.",
       "model": "Entrenamos los sábados.",
       "modelAvoids": [
        "ending-ar-pres-0"
       ],
       "alternatives": [
        {
         "es": "Los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Entrenamos el sábado",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Los sábados entrenamos",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Entrenamos todos los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Entrenamos cada sábado",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Corremos los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Hacemos ejercicio los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Vamos a entrenar los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Nosotros entrenamos los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Solemos entrenar los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Solo entrenamos los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Entrenamos juntos",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Entrenamos los domingos"
        },
        {
         "es": "Entrenan los sábados"
        },
        {
         "es": "Descansamos los sábados"
        }
       ]
      },
      {
       "id": "run-endings-2-v2",
       "changes": "le verbe et la personne",
       "react": {
        "es": "¡Un sábado! Qué valiente.",
        "fr": "Un samedi ! Quel courage."
       },
       "ask": "¿Y tu hermana?",
       "askFr": "Et ta sœur ?",
       "cue": "Elle court le samedi.",
       "model": "Corre los sábados.",
       "modelAvoids": [
        "ending-ar-pres-0"
       ],
       "alternatives": [
        {
         "es": "Ella corre los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Los sábados corre",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Mi hermana corre los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Corre todos los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Corre el sábado",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Corre cada sábado",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Sale a correr los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Ella sale a correr los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Trota los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Ella trota los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Entrena los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Suele correr los sábados",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": []
        },
        {
         "es": "Ella también corre",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Ella no corre"
        },
        {
         "es": "Corre los domingos"
        },
        {
         "es": "Corro los sábados"
        }
       ]
      }
     ],
     "react": {
      "es": "Dos días por semana. ¡Qué disciplina!",
      "fr": "Deux jours par semaine. Quelle discipline !"
     },
     "known": [
      "el martes",
      "el jueves"
     ],
     "fresh": [
      "entreno"
     ]
    },
    {
     "id": "run-mente-2",
     "ask": "Corres muy bien. ¿Desde cuándo corres?",
     "askFr": "Tu cours très bien. Depuis quand cours-tu ?",
     "cue": "Je cours régulièrement depuis janvier.",
     "model": "Corro regularmente desde enero.",
     "focus": "regular",
     "tests": [
      "mente"
     ],
     "supplied": [],
     "required": [
      "toi",
      "courir",
      "régulièrement",
      "depuis janvier"
     ],
     "alternatives": [
      {
       "es": "Yo corro regularmente desde enero",
       "avoids": [],
       "also": [
        "ending-er-pres-0",
        "since"
       ]
      },
      {
       "es": "Desde enero corro regularmente",
       "avoids": [],
       "also": [
        "ending-er-pres-0",
        "since"
       ]
      },
      {
       "es": "Corro con regularidad desde enero",
       "avoids": [
        "mente"
       ],
       "also": [
        "ending-er-pres-0",
        "since",
        "idad"
       ]
      },
      {
       "es": "Corro seguido desde enero",
       "avoids": [
        "mente"
       ],
       "also": [
        "ending-er-pres-0",
        "since"
       ]
      },
      {
       "es": "Desde enero",
       "avoids": [
        "mente"
       ],
       "also": [
        "since"
       ],
       "partial": true
      },
      {
       "es": "Desde enero corro con regularidad",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Corro con frecuencia desde enero",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Corro frecuentemente desde enero",
       "avoids": [],
       "also": []
      },
      {
       "es": "Corro todas las semanas desde enero",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Corro cada semana desde enero",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Corro constantemente desde enero",
       "avoids": [],
       "also": []
      },
      {
       "es": "Desde enero corro seguido",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Desde enero corro frecuentemente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Vengo corriendo regularmente desde enero",
       "avoids": [],
       "also": []
      },
      {
       "es": "Vengo corriendo seguido desde enero",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Llevo corriendo regularmente desde enero",
       "avoids": [],
       "also": []
      },
      {
       "es": "Llevo desde enero corriendo con regularidad",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Corro de manera regular desde enero",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Corro de forma regular desde enero",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Empecé a correr regularmente en enero",
       "avoids": [],
       "also": []
      },
      {
       "es": "Empecé en enero y corro con regularidad",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Salgo a correr regularmente desde enero",
       "avoids": [],
       "also": []
      },
      {
       "es": "Salgo a correr seguido desde enero",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Troto regularmente desde enero",
       "avoids": [],
       "also": []
      },
      {
       "es": "Entreno regularmente desde enero",
       "avoids": [],
       "also": []
      },
      {
       "es": "Regularmente, desde enero",
       "avoids": [],
       "also": []
      },
      {
       "es": "Desde el mes de enero",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Corro desde enero",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Empecé en enero",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Empecé a correr en enero",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Llevo corriendo desde enero",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Corro regularmente",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "mente",
       "lang": "es",
       "from": [
        "regular",
        "régulier"
       ],
       "to": [
        "regularmente",
        "régulièrement"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "correr",
       "tense": "pres",
       "f": 0,
       "form": "corro",
       "skill": "ending-er-pres-0"
      }
     ],
     "goal": "Dire que tu cours souvent, et depuis quand",
     "task": "reply",
     "principle": "mente",
     "stage": "apply",
     "limit": false,
     "also": [
      "ending-er-pres-0",
      "since"
     ],
     "target": [
      "regularmente"
     ],
     "changed": [
      {
       "es": "Corro regularmente desde junio"
      },
      {
       "es": "Corro raramente desde enero"
      },
      {
       "es": "No corro desde enero"
      }
     ],
     "mistakes": [
      {
       "es": "Corro regularamente desde enero",
       "skill": "mente",
       "why": "Regular a la même forme au féminin. Ajoute -mente directement."
      },
      {
       "es": "Corro regularmente desde hace enero",
       "skill": "since",
       "why": "Enero est un point de départ : desde enero."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-mente-2-v1",
       "changes": "l’adverbe",
       "react": {
        "es": "Normal. La cama siempre gana.",
        "fr": "Normal. Le lit gagne toujours."
       },
       "ask": "¿Corres por la mañana?",
       "askFr": "Tu cours le matin ?",
       "cue": "Je cours rarement le matin.",
       "model": "Corro raramente por la mañana.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Raramente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Casi nunca",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Rara vez",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Muy poco",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Pocas veces",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Raramente corro por la mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Casi nunca corro por la mañana",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Rara vez corro por la mañana",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Corro muy poco por la mañana",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Corro poco por la mañana",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Corro pocas veces por la mañana",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Casi no corro por la mañana",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No corro mucho por la mañana",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Por la mañana casi nunca corro",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Por la mañana corro raramente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Corro raramente en la mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Casi nunca corro en las mañanas",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Es raro que corra por la mañana",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No suelo correr por la mañana",
         "avoids": [
          "mente"
         ],
         "also": []
        }
       ],
       "changed": [
        {
         "es": "Nunca corro por la mañana"
        },
        {
         "es": "Siempre corro por la mañana"
        },
        {
         "es": "Sí, corro por la mañana"
        },
        {
         "es": "Corro raramente por la noche"
        }
       ]
      },
      {
       "id": "run-mente-2-v2",
       "changes": "le sport et la date",
       "react": {
        "es": "¡Con razón tienes tanto aire!",
        "fr": "Voilà pourquoi tu as autant de souffle !"
       },
       "ask": "¿Nadas?",
       "askFr": "Tu nages ?",
       "cue": "Oui, je nage régulièrement depuis mars.",
       "model": "Sí, nado regularmente desde marzo.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Sí, regularmente desde marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, desde marzo nado regularmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, nado con regularidad desde marzo",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, nado con frecuencia desde marzo",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, nado frecuentemente desde marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, nado seguido desde marzo",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, nado todas las semanas desde marzo",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, vengo nadando regularmente desde marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, llevo nadando regularmente desde marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, nado de forma regular desde marzo",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, empecé a nadar regularmente en marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, voy a la piscina regularmente desde marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, desde marzo",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, nado desde marzo",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, regularmente",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, empecé en marzo",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, nado regularmente desde mayo"
        },
        {
         "es": "No, no nado"
        },
        {
         "es": "Sí, corro regularmente desde marzo"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Un propósito de Año Nuevo que sí funcionó!",
      "fr": "Une résolution du Nouvel An qui a tenu !"
     },
     "known": [
      "correr",
      "desde",
      "regular"
     ],
     "fresh": [
      "regularmente"
     ]
    },
    {
     "id": "run-largo-1",
     "ask": "Ojo, hoy el recorrido es largo.",
     "askFr": "Attention, aujourd’hui le parcours est long.",
     "cue": "Que te dit Camila ?",
     "model": "Le parcours est long",
     "focus": "el recorrido",
     "tests": [
      "trap-fr-large"
     ],
     "supplied": [
      "trap-fr-large"
     ],
     "required": [
      "parcours long"
     ],
     "alternatives": [],
     "goal": "Comprendre ce qui t’attend",
     "task": "understand",
     "principle": "false-friends",
     "stage": "discover",
     "limit": false,
     "also": [],
     "target": [],
     "choices": [
      "Le parcours est long",
      "Le chemin est large",
      "Le parcours est lent"
     ],
     "changed": [],
     "mistakes": [
      {
       "es": "Le chemin est large",
       "skill": "trap-fr-large",
       "why": "Largo = long. Large se dit ancho."
      },
      {
       "es": "Le parcours est lent",
       "skill": "trap-fr-large",
       "why": "Largo parle de longueur. Lent se dit lento."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-largo-1-v1",
       "changes": "le contraste",
       "react": {
        "es": "Así podemos correr y conversar.",
        "fr": "Comme ça, on peut courir et bavarder."
       },
       "ask": "El sendero es ancho.",
       "askFr": "Le sentier est large.",
       "cue": "Que te dit Camila ?",
       "model": "Le chemin est large",
       "choices": [
        "Le parcours est long",
        "Le chemin est large",
        "Le parcours est lent"
       ]
      }
     ],
     "react": {
      "es": "Pero al final hay jugo de mango.",
      "fr": "Mais à la fin, il y a du jus de mangue."
     },
     "known": [
      "el recorrido"
     ],
     "fresh": [
      "largo"
     ],
     "note": "Hide the French translation of the partner line until after the answer."
    }
   ]
  },
  {
   "id": "run-julian",
   "topic": "Course à pied",
   "title": "S’inscrire avec Julián",
   "setting": "Julián te convainc de courir la Media Maratón de Bogotá.",
   "held": false,
   "turns": [
    {
     "id": "run-agreement-1",
     "ask": "Mira estos tenis. ¿Qué te parecen?",
     "askFr": "Regarde ces chaussures de course. Tu en penses quoi ?",
     "cue": "Elles me plaisent, mais elles sont chères.",
     "model": "Me gustan, pero son caros.",
     "focus": "los tenis",
     "tests": [
      "gustar-number",
      "agreement"
     ],
     "supplied": [],
     "required": [
      "ils te plaisent",
      "réserve",
      "prix élevé"
     ],
     "alternatives": [
      {
       "es": "A mí me gustan, pero son caros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan, pero son muy caros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, me gustan, pero están caros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Son bonitos, pero cuestan mucho",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Me gustan, pero cuestan mucho",
       "avoids": [
        "agreement"
       ],
       "also": []
      },
      {
       "es": "Están bonitos, pero son caros",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Me gustan, pero son muy costosos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan, pero son costosos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan mucho, pero son caros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan, aunque son caros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan, pero están muy caros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan, pero son demasiado caros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan, pero me parecen caros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan, pero salen caros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan, pero valen mucho",
       "avoids": [
        "agreement"
       ],
       "also": []
      },
      {
       "es": "Me gustan, pero el precio es muy alto",
       "avoids": [
        "agreement"
       ],
       "also": []
      },
      {
       "es": "Me encantan, pero son caros",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Me encantan, pero son muy caros",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Están muy lindos, pero son caros",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Son lindos, pero caros",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Están chéveres, pero son caros",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Son muy bonitos, pero muy caros",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Bonitos, pero caros",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Me parecen bonitos, pero caros",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Se ven bien, pero son caros",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Están bien, pero son caros",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Lindos, pero costosos",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Están bonitos, pero cuestan mucho",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Me gustan",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Me gustan mucho",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Son caros",
       "avoids": [
        "gustar-number"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Son bonitos",
       "avoids": [
        "gustar-number"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Están muy caros",
       "avoids": [
        "gustar-number"
       ],
       "also": [],
       "partial": true
      }
     ],
     "goal": "Donner ton avis avec une réserve sur le prix",
     "task": "reply",
     "principle": "agreement",
     "stage": "apply",
     "limit": false,
     "also": [],
     "target": [
      "gustan",
      "caros"
     ],
     "changed": [
      {
       "es": "No me gustan, son caros"
      },
      {
       "es": "Me gustan y son baratos"
      },
      {
       "es": "Me gustan, pero son pequeños"
      },
      {
       "es": "No me gustan"
      }
     ],
     "mistakes": [
      {
       "es": "Me gusta, pero son caros",
       "skill": "gustar-number",
       "why": "Los tenis sont plusieurs : me gustan."
      },
      {
       "es": "Me gustan, pero son caras",
       "skill": "agreement",
       "why": "Chaussures est féminin, mais on parle de los tenis : caros."
      },
      {
       "es": "Me gustan, pero es caro",
       "skill": "agreement",
       "why": "On parle toujours de los tenis : son caros."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-agreement-1-v1",
       "changes": "l’objet",
       "react": {
        "es": "Por ese precio, debería darles sombra a dos personas.",
        "fr": "À ce prix-là, elle devrait faire de l’ombre à deux personnes."
       },
       "ask": "Mira esta gorra. ¿Qué te parece?",
       "askFr": "Regarde cette casquette. Tu en penses quoi ?",
       "cue": "Elle me plaît, mais elle est chère.",
       "model": "Me gusta, pero es cara.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Me gusta, pero es costosa",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta, pero está cara",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta, pero es muy cara",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta mucho, pero es cara",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta, aunque es cara",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta, pero cuesta mucho",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Me gusta, pero vale mucho",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Me encanta, pero es cara",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Es bonita, pero cara",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Es linda, pero es cara",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Está bonita, pero cuesta mucho",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Está chévere, pero es cara",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Bonita, pero cara",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Me gusta",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Es cara",
         "avoids": [
          "gustar-number"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Es bonita",
         "avoids": [
          "gustar-number"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No me gusta, es cara"
        },
        {
         "es": "Me gusta y es barata"
        },
        {
         "es": "Me gusta, pero es pequeña"
        }
       ]
      },
      {
       "id": "run-agreement-1-v2",
       "changes": "l’objet et le défaut",
       "react": {
        "es": "Tienes razón, parecen de muñeca.",
        "fr": "Tu as raison, on dirait des chaussettes de poupée."
       },
       "ask": "Mira estas medias. ¿Qué te parecen?",
       "askFr": "Regarde ces chaussettes. Tu en penses quoi ?",
       "cue": "Elles me plaisent, mais elles sont petites.",
       "model": "Me gustan, pero son pequeñas.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Me gustan, pero son muy pequeñas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustan, pero son demasiado pequeñas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustan, pero están pequeñas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustan, pero me quedan pequeñas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustan, pero son chiquitas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustan mucho, pero son pequeñas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustan, aunque son pequeñas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustan, pero son chiquiticas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me encantan, pero son pequeñas",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Son bonitas, pero pequeñas",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Son lindas, pero son muy pequeñas",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Están bonitas, pero me quedan pequeñas",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Me gustan",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Son pequeñas",
         "avoids": [
          "gustar-number"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Son bonitas",
         "avoids": [
          "gustar-number"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No me gustan, son pequeñas"
        },
        {
         "es": "Me gustan, pero son grandes"
        },
        {
         "es": "Me gustan, pero son caras"
        }
       ]
      }
     ],
     "react": {
      "es": "Uy, sí. Por ese precio, deberían correr solos.",
      "fr": "Ah oui. À ce prix-là, elles devraient courir toutes seules."
     },
     "known": [
      "los tenis",
      "caro",
      "pero"
     ],
     "fresh": [
      "caros"
     ]
    },
    {
     "id": "run-cion-1",
     "ask": "¡Corre conmigo en Bogotá!",
     "askFr": "Cours avec moi à Bogotá !",
     "cue": "Combien coûte l’inscription ?",
     "model": "¿Cuánto cuesta la inscripción?",
     "focus": "la inscripción",
     "tests": [
      "cion"
     ],
     "supplied": [],
     "required": [
      "question sur le prix",
      "de l’inscription"
     ],
     "alternatives": [
      {
       "es": "¿Cuánto vale la inscripción?",
       "avoids": [],
       "also": [
        "article",
        "ending-er-pres-2"
       ]
      },
      {
       "es": "¿La inscripción cuánto cuesta?",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "¿Cuánto cuesta inscribirse?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Cuánto cuesta?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Cuánto hay que pagar?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿La inscripción cuánto vale?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuánto es la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuál es el precio de la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Qué precio tiene la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Qué cuesta la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿A cómo está la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿En cuánto está la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿En cuánto sale la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuánto cobran por la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuánto cobran de inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuánto hay que pagar por la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuánto hay que pagar de inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuánto tengo que pagar por la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿La inscripción es cara?",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Es cara la inscripción?",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Es muy cara la inscripción?",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Cuál es el valor de la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Sabes cuánto cuesta la inscripción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuánto vale inscribirse?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Cuánto cuesta inscribirme?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Cuánto cobran por inscribirse?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Cuánto cuesta participar?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Cuánto cuesta la carrera?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Cuánto vale la carrera?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Cuánto vale?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Cuánto cobran?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Es caro?",
       "avoids": [
        "cion"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "cion",
       "lang": "fr",
       "from": "inscription",
       "to": [
        "la inscripción",
        "l’inscription"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "costar",
       "tense": "pres",
       "f": 2,
       "form": "cuesta",
       "skill": null
      }
     ],
     "goal": "Demander le prix avant d’accepter",
     "task": "ask",
     "principle": "cion",
     "stage": "discover",
     "limit": false,
     "also": [
      "article"
     ],
     "target": [
      "inscripción"
     ],
     "changed": [
      {
       "es": "¿Cuándo es la inscripción?"
      },
      {
       "es": "¿Dónde es la inscripción?"
      },
      {
       "es": "¿Cómo me inscribo?"
      },
      {
       "es": "¿La inscripción es gratis?"
      }
     ],
     "mistakes": [
      {
       "es": "¿Cuánto cuesta la inscription?",
       "skill": "cion",
       "why": "-tion devient -ción : inscripción."
      },
      {
       "es": "¿Cuánto cuesta el inscripción?",
       "skill": "article",
       "why": "Les noms en -ción sont féminins : la inscripción."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-cion-1-v1",
       "changes": "la question",
       "react": {
        "es": "Hay que pagar un poquito, pero vale la pena.",
        "fr": "Il faut payer un petit peu, mais ça vaut le coup."
       },
       "ask": "¡Corre conmigo en Bogotá!",
       "askFr": "Cours avec moi à Bogotá !",
       "cue": "La participation est gratuite ?",
       "model": "¿La participación es gratis?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿Es gratis la participación?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿La participación es gratuita?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Es gratuita la participación?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Participar es gratis?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Es gratis participar?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Se puede participar gratis?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿La inscripción es gratis?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿La inscripción es gratuita?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿La carrera es gratis?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Uno puede participar gratis?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿No hay que pagar para participar?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Hay que pagar para participar?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Hay que pagar por la participación?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Es gratis?",
         "avoids": [
          "cion"
         ],
         "also": []
        }
       ],
       "changed": [
        {
         "es": "¿Cuánto cuesta la participación?"
        },
        {
         "es": "¿La participación es obligatoria?"
        }
       ]
      },
      {
       "id": "run-cion-1-v2",
       "changes": "l’information cherchée",
       "react": {
        "es": "El viernes. Todavía tenemos tiempo.",
        "fr": "Vendredi. On a encore le temps."
       },
       "ask": "¡Corre conmigo en Bogotá!",
       "askFr": "Cours avec moi à Bogotá !",
       "cue": "Quand ferment les inscriptions ?",
       "model": "¿Cuándo cierran las inscripciones?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿Cuándo se cierran las inscripciones?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuándo cierra la inscripción?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuándo terminan las inscripciones?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuándo acaban las inscripciones?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Las inscripciones cuándo cierran?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Qué día cierran las inscripciones?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Hasta cuándo son las inscripciones?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Hasta cuándo están abiertas las inscripciones?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Hasta cuándo hay inscripciones?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuál es el último día de inscripción?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuál es la fecha límite de inscripción?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Hasta cuándo me puedo inscribir?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Hasta cuándo se puede uno inscribir?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Hasta qué día puedo inscribirme?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Cuándo cierran?",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Cuándo abren las inscripciones?"
        },
        {
         "es": "¿A qué hora cierran las inscripciones?"
        },
        {
         "es": "¿Dónde son las inscripciones?"
        }
       ]
      }
     ],
     "react": {
      "es": "Menos de lo que piensas. Y la medalla es linda.",
      "fr": "Moins que tu ne le penses. Et la médaille est belle."
     },
     "known": [
      "costar",
      "cuánto"
     ],
     "fresh": [
      "la inscripción"
     ]
    },
    {
     "id": "run-cion-2",
     "ask": "¿Qué es lo más difícil para ti?",
     "askFr": "Qu’est-ce qui est le plus difficile pour toi ?",
     "cue": "Garder la motivation.",
     "model": "Mantener la motivación.",
     "focus": "la motivación",
     "tests": [
      "cion"
     ],
     "supplied": [],
     "required": [
      "garder ou ne pas perdre",
      "la motivation"
     ],
     "alternatives": [
      {
       "es": "Conservar la motivación",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "No perder la motivación",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "Para mí, mantener la motivación",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "La motivación",
       "avoids": [],
       "also": [
        "article"
       ],
       "partial": true
      },
      {
       "es": "Seguir motivado",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Seguir motivada",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "No perder las ganas",
       "avoids": [
        "cion"
       ],
       "also": [
        "plural"
       ]
      },
      {
       "es": "Mantener la motivación es lo más difícil",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo más difícil es mantener la motivación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo más difícil para mí es la motivación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tener motivación todo el tiempo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tener siempre motivación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es difícil mantener la motivación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Mantenerme motivado",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Mantenerme motivada",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Estar siempre motivado",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Estar siempre motivada",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Lo más difícil es seguir motivado",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Lo más difícil es estar motivado",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Lo más difícil es no perder las ganas",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Seguir con ganas",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Mantener las ganas",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "No desmotivarme",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "No desanimarme",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Las ganas",
       "avoids": [
        "cion"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "cion",
       "lang": "fr",
       "from": "motivation",
       "to": [
        "la motivación",
        "la motivation"
       ]
      }
     ],
     "goal": "Avouer ce qui te coûte",
     "task": "reply",
     "principle": "cion",
     "stage": "apply",
     "limit": false,
     "also": [
      "article"
     ],
     "target": [
      "motivación"
     ],
     "changed": [
      {
       "es": "Encontrar la motivación"
      },
      {
       "es": "Correr rápido"
      },
      {
       "es": "Levantarme temprano"
      },
      {
       "es": "Las subidas"
      },
      {
       "es": "Nada, tengo mucha motivación"
      }
     ],
     "mistakes": [
      {
       "es": "Mantener la motivation",
       "skill": "cion",
       "why": "-tion devient -ción : motivación."
      },
      {
       "es": "Mantener el motivación",
       "skill": "article",
       "why": "Les noms en -ción sont féminins : la motivación."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-cion-2-v1",
       "changes": "le problème",
       "react": {
        "es": "Te creo. En las subidas yo no hablo, solo sufro.",
        "fr": "Je te crois. Dans les montées, je ne parle pas, je souffre."
       },
       "ask": "¿Qué es lo más difícil para ti?",
       "askFr": "Qu’est-ce qui est le plus difficile pour toi ?",
       "cue": "La respiration dans les montées.",
       "model": "La respiración en las subidas.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "La respiración cuando subo",
         "avoids": [],
         "also": []
        },
        {
         "es": "La respiración en la subida",
         "avoids": [],
         "also": []
        },
        {
         "es": "La respiración cuando hay subidas",
         "avoids": [],
         "also": []
        },
        {
         "es": "La respiración al subir",
         "avoids": [],
         "also": []
        },
        {
         "es": "La respiración en las lomas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Respirar en las subidas",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Respirar cuando subo",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Respirar bien en las subidas",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Respirar al subir",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Controlar la respiración en las subidas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo más difícil es la respiración en las subidas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo más difícil es respirar en las subidas",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Me cuesta respirar en las subidas",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Me falta el aire en las subidas",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "La respiración",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Las subidas",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Respirar",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "La respiración en las bajadas"
        },
        {
         "es": "La motivación en las subidas"
        }
       ]
      },
      {
       "id": "run-cion-2-v2",
       "changes": "le problème",
       "react": {
        "es": "Te creo. Al día siguiente, las escaleras son mis enemigas.",
        "fr": "Je te crois. Le lendemain, les escaliers sont mes ennemis."
       },
       "ask": "¿Qué es lo más difícil para ti?",
       "askFr": "Qu’est-ce qui est le plus difficile pour toi ?",
       "cue": "La récupération après la course.",
       "model": "La recuperación después de la carrera.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "La recuperación después de correr",
         "avoids": [],
         "also": []
        },
        {
         "es": "La recuperación al terminar la carrera",
         "avoids": [],
         "also": []
        },
        {
         "es": "Recuperarme después de la carrera",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Recuperarme después de correr",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Recuperarse después de la carrera",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Lo más difícil es la recuperación después de la carrera",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo más difícil es recuperarme después de la carrera",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "La recuperación tras la carrera",
         "avoids": [],
         "also": []
        },
        {
         "es": "La recuperación después de una carrera",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me cuesta recuperarme después de la carrera",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "La recuperación",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Recuperarme",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "La preparación antes de la carrera"
        },
        {
         "es": "La recuperación antes de la carrera"
        },
        {
         "es": "Correr después del trabajo"
        }
       ]
      }
     ],
     "react": {
      "es": "A mí también me pasa. Por eso corremos en grupo.",
      "fr": "Ça m’arrive aussi. C’est pour ça qu’on court en groupe."
     },
     "known": [
      "difícil"
     ],
     "fresh": [
      "mantener",
      "la motivación"
     ]
    },
    {
     "id": "run-idad-1",
     "ask": "¿Qué vas a hacer la última semana?",
     "askFr": "Que vas-tu faire la dernière semaine ?",
     "cue": "Je vais baisser l’intensité.",
     "model": "Voy a bajar la intensidad.",
     "focus": "la intensidad",
     "tests": [
      "idad"
     ],
     "supplied": [],
     "required": [
      "toi",
      "action à venir",
      "baisser l’effort"
     ],
     "alternatives": [
      {
       "es": "Voy a entrenar con menos intensidad",
       "avoids": [],
       "also": [
        "future"
       ]
      },
      {
       "es": "Voy a reducir la intensidad",
       "avoids": [],
       "also": [
        "article",
        "future"
       ]
      },
      {
       "es": "Voy a bajarle a la intensidad",
       "avoids": [],
       "also": [
        "article",
        "future"
       ]
      },
      {
       "es": "Yo voy a bajar la intensidad",
       "avoids": [],
       "also": [
        "article",
        "future"
       ]
      },
      {
       "es": "Voy a correr más suave",
       "avoids": [
        "idad"
       ],
       "also": [
        "future"
       ]
      },
      {
       "es": "Bajar la intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Bajarle a la intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Bajo la intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a bajar un poco la intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a disminuir la intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a entrenar con menor intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a bajar la intensidad del entrenamiento",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a bajar la intensidad de los entrenamientos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Bajaré la intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Reduciré la intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Pienso bajar la intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero bajar la intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tengo que bajar la intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a correr con menos intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Entrenar con menos intensidad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a entrenar más suave",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Voy a entrenar suave",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Voy a entrenar menos fuerte",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Voy a entrenar menos duro",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Voy a bajar el ritmo",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Voy a bajarle al ritmo",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Voy a bajarle al entrenamiento",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Voy a hacer entrenamientos más suaves",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Voy a ir más suave",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Voy a correr más despacio",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Voy a bajar un poco",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "idad",
       "lang": "fr",
       "from": "intensité",
       "to": [
        "la intensidad",
        "l’intensité"
       ]
      }
     ],
     "goal": "Expliquer que tu vas lever le pied",
     "task": "reply",
     "principle": "idad",
     "stage": "apply",
     "limit": false,
     "also": [
      "article",
      "future"
     ],
     "target": [
      "intensidad"
     ],
     "changed": [
      {
       "es": "Voy a entrenar menos"
      },
      {
       "es": "Voy a descansar más"
      },
      {
       "es": "Voy a subir la intensidad"
      },
      {
       "es": "Voy a aumentar la intensidad"
      },
      {
       "es": "Voy a descansar"
      },
      {
       "es": "Voy a entrenar más"
      },
      {
       "es": "Nada, voy a descansar"
      }
     ],
     "mistakes": [
      {
       "es": "Voy a bajar la intensité",
       "skill": "idad",
       "why": "-té devient -dad : intensidad."
      },
      {
       "es": "Voy a bajar el intensidad",
       "skill": "article",
       "why": "Les noms en -dad sont féminins : la intensidad."
      },
      {
       "es": "Voy bajar la intensidad",
       "skill": "future",
       "why": "Entre voy et l’infinitif, ajoute a : voy a bajar."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-idad-1-v1",
       "changes": "le changement",
       "react": {
        "es": "Uy, ya te veo en el podio.",
        "fr": "Oh là, je te vois déjà sur le podium."
       },
       "ask": "¿Qué vas a hacer la última semana?",
       "askFr": "Que vas-tu faire la dernière semaine ?",
       "cue": "Je vais travailler la vitesse. (velocidad)",
       "model": "Voy a trabajar la velocidad.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Trabajar la velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Trabajar en la velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a trabajar en la velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a trabajar en mi velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a trabajar mi velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a entrenar la velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a entrenar velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a hacer trabajo de velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a practicar la velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a mejorar la velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero trabajar la velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Trabajaré la velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Entrenamientos de velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a hacer series de velocidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a practicar para correr más rápido",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Voy a entrenar para ser más rápido",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Voy a trabajar para correr más rápido",
         "avoids": [
          "idad"
         ],
         "also": []
        }
       ],
       "changed": [
        {
         "es": "Voy a bajar la velocidad"
        },
        {
         "es": "Voy a trabajar la resistencia"
        },
        {
         "es": "Voy a correr más rápido"
        },
        {
         "es": "Voy a trabajar"
        }
       ]
      },
      {
       "id": "run-idad-1-v2",
       "changes": "ce qui te freine",
       "react": {
        "es": "Sí, pero arriba la vista es hermosa.",
        "fr": "Oui, mais en haut, la vue est magnifique."
       },
       "ask": "¿Qué es lo peor?",
       "askFr": "Qu’est-ce qui est le pire ?",
       "cue": "La difficulté de la montée.",
       "model": "La dificultad de la subida.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Lo difícil de la subida",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Lo dura que es la subida",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Lo difícil que es la subida",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "La subida es muy difícil",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "La subida es muy dura",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Lo peor es la dificultad de la subida",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo peor es la subida, es muy dura",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que la subida es muy difícil",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que la subida es muy dura",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "La dificultad en la subida",
         "avoids": [],
         "also": []
        },
        {
         "es": "La dificultad para subir",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las dificultades de la subida",
         "avoids": [],
         "also": []
        },
        {
         "es": "La dificultad de subir",
         "avoids": [],
         "also": []
        },
        {
         "es": "La dificultad de la montaña",
         "avoids": [],
         "also": []
        },
        {
         "es": "La subida",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "La dificultad",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Lo peor es la subida",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "La dificultad de la bajada"
        },
        {
         "es": "La distancia de la subida"
        },
        {
         "es": "Lo largo de la subida"
        }
       ]
      }
     ],
     "react": {
      "es": "Muy bien. Tus piernas te lo van a agradecer.",
      "fr": "Très bien. Tes jambes vont te remercier."
     },
     "known": [
      "bajar",
      "voy a"
     ],
     "fresh": [
      "la intensidad"
     ]
    },
    {
     "id": "run-idad-2",
     "ask": "¿Qué te preocupa de correr en Cartagena?",
     "askFr": "Qu’est-ce qui t’inquiète à l’idée de courir à Carthagène ?",
     "cue": "La chaleur et l’humidité.",
     "model": "El calor y la humedad.",
     "focus": "la humedad",
     "tests": [
      "idad"
     ],
     "supplied": [],
     "required": [
      "la chaleur",
      "l’humidité"
     ],
     "alternatives": [
      {
       "es": "Me preocupan el calor y la humedad",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "La humedad y el calor",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "Que hace mucho calor",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "El clima",
       "avoids": [
        "idad"
       ],
       "also": [
        "article"
       ],
       "partial": true
      },
      {
       "es": "El calor",
       "avoids": [
        "idad"
       ],
       "also": [
        "article"
       ],
       "partial": true
      },
      {
       "es": "Calor y humedad",
       "avoids": [],
       "also": []
      },
      {
       "es": "El calor con la humedad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tanto calor y tanta humedad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me preocupa el calor y la humedad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me preocupa la humedad y el calor",
       "avoids": [],
       "also": []
      },
      {
       "es": "El calor y la humedad de Cartagena",
       "avoids": [],
       "also": []
      },
      {
       "es": "El calor y toda esa humedad",
       "avoids": [],
       "also": []
      },
      {
       "es": "La humedad y también el calor",
       "avoids": [],
       "also": []
      },
      {
       "es": "Que hace calor y hay mucha humedad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Hace mucho calor y hay mucha humedad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Que haya mucho calor y mucha humedad",
       "avoids": [],
       "also": []
      },
      {
       "es": "Que hace mucho calor y es muy húmedo",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Hace mucho calor y es muy húmedo",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "El calor húmedo",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "El clima caliente y húmedo",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "El clima es muy caliente y muy húmedo",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "El calor y el aire húmedo",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "La humedad",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Hace mucho calor",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "El calor de Cartagena",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "El clima de Cartagena",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "idad",
       "lang": "fr",
       "from": "humidité",
       "to": [
        "la humedad",
        "l’humidité"
       ]
      }
     ],
     "goal": "Nommer deux difficultés du climat",
     "task": "reply",
     "principle": "idad",
     "stage": "apply",
     "limit": true,
     "also": [
      "article"
     ],
     "target": [
      "humedad"
     ],
     "changed": [
      {
       "es": "El frío y la humedad"
      },
      {
       "es": "El calor y la lluvia"
      },
      {
       "es": "El sol"
      },
      {
       "es": "Nada, me gusta el calor"
      },
      {
       "es": "La distancia"
      }
     ],
     "mistakes": [
      {
       "es": "El calor y la humididad",
       "skill": "idad",
       "why": "Bon réflexe. Ici le milieu change aussi : humedad."
      }
     ],
     "notes": [
      {
       "es": "La calor y la humedad",
       "why": "La calor existe dans certaines régions. La forme courante : el calor."
      }
     ],
     "uncertain": [],
     "variants": [
      {
       "id": "run-idad-2-v1",
       "changes": "le lieu",
       "react": {
        "es": "Un chocolate caliente después, y listo.",
        "fr": "Un chocolat chaud après, et c’est réglé."
       },
       "ask": "¿Qué te preocupa de correr en Bogotá?",
       "askFr": "Qu’est-ce qui t’inquiète à l’idée de courir à Bogotá ?",
       "cue": "Le froid et la pluie.",
       "model": "El frío y la lluvia.",
       "modelAvoids": [
        "idad"
       ],
       "alternatives": [
        {
         "es": "Frío y lluvia",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "La lluvia y el frío",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Me preocupan el frío y la lluvia",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Me preocupa el frío y la lluvia",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "El frío y que llueve",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "El frío y que llueva",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que hace frío y llueve",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que haga frío y llueva",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que hace frío y llueve mucho",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Hace frío y llueve",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Hace frío y llueve mucho",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "El clima frío y la lluvia",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "El frío y los aguaceros",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que siempre hace frío y llueve",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "El frío bogotano y la lluvia",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "El frío",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "La lluvia",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "El clima",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Que llueve mucho",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "El calor y la lluvia"
        },
        {
         "es": "El frío y la altura"
        },
        {
         "es": "El tráfico"
        }
       ]
      }
     ],
     "react": {
      "es": "Entonces salimos a las cinco de la mañana.",
      "fr": "Alors on part à cinq heures du matin."
     },
     "known": [
      "el calor"
     ],
     "fresh": [
      "la humedad"
     ],
     "note": "The rule gives humididad, a sensible guess. Record the word as not yet known, never as a broken rule. The variation practises the articles only, not -dad."
    },
    {
     "id": "run-endings-3",
     "ask": "¿Qué hacen ustedes después de correr?",
     "askFr": "Que faites-vous après la course ?",
     "cue": "On s’étire et on boit de l’eau.",
     "model": "Estiramos y bebemos agua.",
     "focus": "estirar, beber",
     "tests": [
      "ending-ar-pres-3",
      "ending-er-pres-3"
     ],
     "supplied": [],
     "required": [
      "nous",
      "s’étirer",
      "boire de l’eau",
      "habitude"
     ],
     "alternatives": [
      {
       "es": "Nos estiramos y bebemos agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Estiramos y tomamos agua",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Nos estiramos y tomamos agua",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Estirar y tomar agua",
       "avoids": [
        "ending-ar-pres-3",
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Hacemos estiramientos y tomamos agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Hacemos estiramientos y bebemos agua",
       "avoids": [
        "ending-ar-pres-3"
       ],
       "also": []
      },
      {
       "es": "Nos estiramos y tomamos agüita",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Nos estiramos un poco y tomamos agua",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Estiramos y luego bebemos agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Estiramos y después tomamos agua",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Bebemos agua y estiramos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tomamos agua y estiramos",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Bebemos agua y nos estiramos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tomamos agua y nos estiramos",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Estiramos las piernas y bebemos agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Estiramos las piernas y tomamos agua",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Estiramos y nos hidratamos",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Nos estiramos y nos hidratamos",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Hacemos estiramiento y tomamos agua",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Primero estiramos y luego tomamos agua",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Siempre estiramos y tomamos agua",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Estirar y beber agua",
       "avoids": [
        "ending-ar-pres-3",
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Estirarnos y tomar agua",
       "avoids": [
        "ending-ar-pres-3",
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Solemos estirar y tomar agua",
       "avoids": [
        "ending-ar-pres-3",
        "ending-er-pres-3"
       ],
       "also": []
      },
      {
       "es": "Siempre nos estiramos y bebemos agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Estiramos",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Nos estiramos",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Tomamos agua",
       "avoids": [
        "ending-er-pres-3"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Bebemos agua",
       "avoids": [
        "ending-ar-pres-3"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "estirar",
       "tense": "pres",
       "f": 3,
       "form": "estiramos",
       "skill": "ending-ar-pres-3"
      },
      {
       "inf": "beber",
       "tense": "pres",
       "f": 3,
       "form": "bebemos",
       "skill": "ending-er-pres-3"
      }
     ],
     "goal": "Raconter votre routine à deux",
     "task": "reply",
     "principle": "endings",
     "stage": "apply",
     "limit": false,
     "also": [],
     "target": [
      "estiramos",
      "bebemos"
     ],
     "changed": [
      {
       "es": "Descansamos y tomamos agua"
      },
      {
       "es": "Estiramos y comemos"
      },
      {
       "es": "Nos bañamos"
      },
      {
       "es": "No hacemos nada"
      }
     ],
     "mistakes": [
      {
       "es": "Estira y bebe agua",
       "skill": "ending-ar-pres-3",
       "why": "« On » veut dire « nous » ici : estiramos y bebemos."
      },
      {
       "es": "Estiramos y bebimos agua",
       "skill": "ending-er-pres-3",
       "why": "Bebimos est au passé. Au présent, -er donne -emos."
      },
      {
       "es": "Estiramos y bebamos agua",
       "skill": "ending-er-pres-3",
       "why": "Bebamos est un subjonctif. Pour une habitude : bebemos."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-endings-3-v1",
       "changes": "les personnes",
       "react": {
        "es": "El banano es sagrado.",
        "fr": "La banane, c’est sacré."
       },
       "ask": "¿Qué hacen ellos después de correr?",
       "askFr": "Que font-ils après la course ?",
       "cue": "Ils se reposent et mangent une banane.",
       "model": "Descansan y comen un banano.",
       "modelAvoids": [
        "ending-ar-pres-3",
        "ending-er-pres-3"
       ],
       "alternatives": [
        {
         "es": "Descansan y se comen un banano",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Descansan y comen banano",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Ellos descansan y comen un banano",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Reposan y comen un banano",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Descansan un rato y comen un banano",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Descansan y comen una banana",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Descansan y comen un plátano",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Se sientan a descansar y comen un banano",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Comen un banano y descansan",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Se comen un banano y descansan",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Toman un descanso y comen un banano",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Descansar y comer un banano",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Suelen descansar y comer un banano",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Ellos descansan y se comen un bananito",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Descansan",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Comen un banano",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Descansan y toman agua"
        },
        {
         "es": "Descansamos y comemos un banano"
        },
        {
         "es": "Estiran y comen un banano"
        },
        {
         "es": "Descansan y comen una manzana"
        }
       ]
      },
      {
       "id": "run-endings-3-v2",
       "changes": "le moment et les verbes",
       "react": {
        "es": "Buena idea. Con el estómago vacío no hay milagros.",
        "fr": "Bonne idée. Le ventre vide, pas de miracle."
       },
       "ask": "¿Qué hacen ustedes antes de correr?",
       "askFr": "Que faites-vous avant la course ?",
       "cue": "On marche et on mange un fruit.",
       "model": "Caminamos y comemos una fruta.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Caminamos y comemos fruta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Caminamos y nos comemos una fruta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Caminamos un poco y comemos una fruta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Caminamos un rato y comemos fruta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Comemos una fruta y caminamos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Comemos fruta y caminamos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Primero caminamos y luego comemos una fruta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Andamos y comemos una fruta",
         "avoids": [
          "ending-ar-pres-3"
         ],
         "also": []
        },
        {
         "es": "Damos una caminata y comemos una fruta",
         "avoids": [
          "ending-ar-pres-3"
         ],
         "also": []
        },
        {
         "es": "Damos una vuelta y comemos una fruta",
         "avoids": [
          "ending-ar-pres-3"
         ],
         "also": []
        },
        {
         "es": "Caminar y comer una fruta",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Solemos caminar y comer una fruta",
         "avoids": [
          "ending-ar-pres-3",
          "ending-er-pres-3"
         ],
         "also": []
        },
        {
         "es": "Hacemos una caminata y comemos fruta",
         "avoids": [
          "ending-ar-pres-3"
         ],
         "also": []
        },
        {
         "es": "Caminamos",
         "avoids": [
          "ending-er-pres-3"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Comemos una fruta",
         "avoids": [
          "ending-ar-pres-3"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Caminamos y tomamos agua"
        },
        {
         "es": "Corremos y comemos una fruta"
        },
        {
         "es": "Caminan y comen una fruta"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Qué juicio! Yo me acuesto en el pasto.",
      "fr": "Quel sérieux ! Moi, je m’allonge dans l’herbe."
     },
     "known": [
      "el agua",
      "después de"
     ],
     "fresh": [
      "estirar",
      "beber"
     ],
     "note": "Estiramos alone is the same form in the present and the past. The habitual question settles it."
    }
   ]
  },
  {
   "id": "run-object-1-later",
   "topic": "Course à pied",
   "held": true,
   "turns": [
    {
     "id": "run-object-1",
     "ask": "¿Y tu reloj?",
     "askFr": "Et ta montre ?",
     "cue": "Je l’ai laissée à la maison.",
     "model": "Lo dejé en la casa.",
     "focus": "el reloj",
     "tests": [
      "object",
      "pronoun-before"
     ],
     "supplied": [],
     "required": [
      "toi",
      "action passée",
      "montre laissée",
      "à la maison"
     ],
     "alternatives": [
      {
       "es": "Lo dejé en casa",
       "avoids": [],
       "also": [
        "ending-ar-pret-0"
       ]
      },
      {
       "es": "Lo dejé en mi casa",
       "avoids": [],
       "also": [
        "ending-ar-pret-0"
       ]
      },
      {
       "es": "Yo lo dejé en la casa",
       "avoids": [],
       "also": [
        "ending-ar-pret-0"
       ]
      },
      {
       "es": "Se me quedó en la casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [
        "ending-ar-pret-2"
       ]
      },
      {
       "es": "Está en la casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Dejé el reloj en la casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [
        "ending-ar-pret-0",
        "article"
       ]
      },
      {
       "es": "Lo tengo en la casa",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo olvidé en casa",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo olvidé en la casa",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo dejé allá en la casa",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo dejé en mi apartamento",
       "avoids": [],
       "also": []
      },
      {
       "es": "Se quedó en la casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Se quedó en casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Se me quedó en casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Se me quedó",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Se me olvidó en la casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Se me olvidó en casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Dejé el reloj en casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Dejé mi reloj en casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Dejé mi reloj en la casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Olvidé el reloj en casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Mi reloj está en la casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Mi reloj está en casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Está en mi casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Mi reloj se quedó en la casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Ay, lo dejé en la casa",
       "avoids": [],
       "also": []
      },
      {
       "es": "Uy, se me quedó en la casa",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Lo dejé en la casa hoy",
       "avoids": [],
       "also": []
      },
      {
       "es": "Hoy lo dejé en casa",
       "avoids": [],
       "also": []
      },
      {
       "es": "No lo traje, lo dejé en casa",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo dejé",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "No lo traje",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "No lo tengo",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Se me olvidó",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Hoy no lo traje",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "dejar",
       "tense": "pret",
       "f": 0,
       "form": "dejé",
       "skill": "ending-ar-pret-0"
      }
     ],
     "goal": "Dire où se trouve ta montre",
     "task": "reply",
     "principle": "object",
     "stage": "later",
     "limit": false,
     "also": [
      "ending-ar-pret-0"
     ],
     "target": [
      "lo"
     ],
     "changed": [
      {
       "es": "Lo perdí"
      },
      {
       "es": "Lo dejé en la oficina"
      },
      {
       "es": "No tengo reloj"
      },
      {
       "es": "Lo tengo aquí"
      },
      {
       "es": "Se me dañó"
      }
     ],
     "mistakes": [
      {
       "es": "La dejé en la casa",
       "skill": "object",
       "why": "La montre, mais el reloj : lo dejé."
      },
      {
       "es": "Le dejé en la casa",
       "skill": "object",
       "why": "La montre est le complément direct : lo dejé."
      },
      {
       "es": "Dejé lo en la casa",
       "skill": "pronoun-before",
       "why": "Un seul verbe conjugué, donc le pronom va devant : lo dejé."
      },
      {
       "es": "Lo dejo en la casa",
       "skill": "ending-ar-pret-0",
       "why": "C’est déjà fait : dejé, avec l’accent."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-object-1-v1",
       "changes": "l’objet",
       "react": {
        "es": "Te presto una mía. Tengo dos.",
        "fr": "Je t’en prête une à moi. J’en ai deux."
       },
       "ask": "¿Y tu gorra?",
       "askFr": "Et ta casquette ?",
       "cue": "Je l’ai laissée à la maison.",
       "model": "La dejé en la casa.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "La dejé en casa",
         "avoids": [],
         "also": []
        },
        {
         "es": "La dejé en mi casa",
         "avoids": [],
         "also": []
        },
        {
         "es": "La olvidé en casa",
         "avoids": [],
         "also": []
        },
        {
         "es": "La olvidé en la casa",
         "avoids": [],
         "also": []
        },
        {
         "es": "La tengo en la casa",
         "avoids": [],
         "also": []
        },
        {
         "es": "Se me quedó en la casa",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Se me quedó en casa",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Se me olvidó en la casa",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Dejé la gorra en la casa",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Dejé mi gorra en casa",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Está en la casa",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Se quedó en la casa",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Mi gorra está en la casa",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "La dejé",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "No la traje",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Se me quedó",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "La perdí"
        },
        {
         "es": "La dejé en la oficina"
        },
        {
         "es": "No tengo gorra"
        },
        {
         "es": "La tengo aquí"
        }
       ]
      },
      {
       "id": "run-object-1-v2",
       "changes": "l’objet et le lieu",
       "react": {
        "es": "¡Con razón saludaste a un árbol!",
        "fr": "Voilà pourquoi tu as salué un arbre !"
       },
       "ask": "¿Y tus gafas?",
       "askFr": "Et tes lunettes ?",
       "cue": "Je les ai laissées au bureau.",
       "model": "Las dejé en la oficina.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Las dejé en el trabajo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las dejé en mi oficina",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las olvidé en la oficina",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las tengo en la oficina",
         "avoids": [],
         "also": []
        },
        {
         "es": "Se me quedaron en la oficina",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Se me olvidaron en la oficina",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Se me quedaron en el trabajo",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Dejé las gafas en la oficina",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Dejé mis gafas en la oficina",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Están en la oficina",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Se quedaron en la oficina",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Mis gafas están en la oficina",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Las dejé",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "No las traje",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Se me quedaron",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Las dejé en la casa"
        },
        {
         "es": "Las perdí"
        },
        {
         "es": "No uso gafas"
        },
        {
         "es": "Las tengo aquí"
        }
       ]
      }
     ],
     "react": {
      "es": "Entonces hoy corremos sin mirar la hora.",
      "fr": "Alors aujourd’hui, on court sans regarder l’heure."
     },
     "known": [
      "el reloj",
      "dejar"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "run-object-2-later",
   "topic": "Course à pied",
   "held": true,
   "turns": [
    {
     "id": "run-object-2",
     "ask": "¿Conoces a Daniela?",
     "askFr": "Tu connais Daniela ?",
     "cue": "Oui, je la vois au parc le dimanche.",
     "model": "Sí, la veo en el parque los domingos.",
     "focus": "Daniela",
     "tests": [
      "object",
      "pronoun-before"
     ],
     "supplied": [],
     "required": [
      "tu la vois",
      "au parc",
      "le dimanche"
     ],
     "alternatives": [
      {
       "es": "Sí, los domingos la veo en el parque",
       "avoids": [],
       "also": [
        "day"
       ]
      },
      {
       "es": "Sí, la veo los domingos en el parque",
       "avoids": [],
       "also": [
        "day"
       ]
      },
      {
       "es": "La veo en el parque los domingos",
       "avoids": [],
       "also": [
        "day"
       ]
      },
      {
       "es": "Sí, nos vemos en el parque los domingos",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [
        "day"
       ]
      },
      {
       "es": "Sí, la veo en el parque el domingo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, la veo en el parque cada domingo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, la veo en el parque todos los domingos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, la veo todos los domingos en el parque",
       "avoids": [],
       "also": []
      },
      {
       "es": "Claro que sí, la veo los domingos en el parque",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, siempre la veo en el parque los domingos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, la conozco, la veo en el parque los domingos",
       "avoids": [],
       "also": []
      },
      {
       "es": "La conozco, la veo los domingos en el parque",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, la encuentro en el parque los domingos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, me la encuentro en el parque los domingos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, me encuentro con ella en el parque los domingos",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Sí, nos encontramos en el parque los domingos",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Sí, nos vemos los domingos en el parque",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Sí, nos vemos en el parque cada domingo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Sí, veo a Daniela en el parque los domingos",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Sí, los domingos veo a Daniela en el parque",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Sí, suelo verla en el parque los domingos",
       "avoids": [
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Sí, los domingos nos vemos en el parque",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Sí, los domingos me la encuentro en el parque",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, la veo en el parque",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, la veo los domingos",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, la conozco",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, del parque",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "ver",
       "tense": "pres",
       "f": 0,
       "form": "veo",
       "skill": null
      }
     ],
     "goal": "Dire où tu croises quelqu’un",
     "task": "reply",
     "principle": "object",
     "stage": "later",
     "limit": false,
     "also": [
      "day"
     ],
     "target": [
      "la"
     ],
     "changed": [
      {
       "es": "Sí, corre en el parque los domingos"
      },
      {
       "es": "No, no la conozco"
      },
      {
       "es": "Sí, la veo en el parque los sábados"
      },
      {
       "es": "Sí, la veo en el gimnasio los domingos"
      },
      {
       "es": "Sí, trabaja en el parque"
      },
      {
       "es": "Sí, corro con ella los domingos"
      }
     ],
     "mistakes": [
      {
       "es": "Sí, le veo en el parque los domingos",
       "skill": "object",
       "why": "Tu vois Daniela : la veo."
      },
      {
       "es": "Sí, veo la en el parque los domingos",
       "skill": "pronoun-before",
       "why": "Devant le verbe conjugué : la veo."
      },
      {
       "es": "Sí, lo veo en el parque los domingos",
       "skill": "object",
       "why": "Daniela est une femme : la veo."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-object-2-v1",
       "changes": "la personne",
       "react": {
        "es": "¿En el gimnasio? A mí me dice que trabaja.",
        "fr": "À la salle ? À moi, il dit qu’il travaille."
       },
       "ask": "¿Conoces a mi hermano?",
       "askFr": "Tu connais mon frère ?",
       "cue": "Oui, je le vois à la salle de sport.",
       "model": "Sí, lo veo en el gimnasio.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Sí, lo veo en el gym",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, siempre lo veo en el gimnasio",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, lo conozco del gimnasio",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, lo encuentro en el gimnasio",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, me lo encuentro en el gimnasio",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, nos vemos en el gimnasio",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Sí, nos encontramos en el gimnasio",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Sí, veo a tu hermano en el gimnasio",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Sí, del gimnasio",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Sí, a veces lo veo en el gimnasio",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, suelo verlo en el gimnasio",
         "avoids": [
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Sí, lo conozco",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No, no lo conozco"
        },
        {
         "es": "Sí, lo veo en el parque"
        },
        {
         "es": "Sí, trabaja en el gimnasio"
        }
       ]
      },
      {
       "id": "run-object-2-v2",
       "changes": "le nombre",
       "react": {
        "es": "Entonces ya son casi familia.",
        "fr": "Alors c’est déjà presque la famille."
       },
       "ask": "¿Conoces a esos corredores?",
       "askFr": "Tu connais ces coureurs ?",
       "cue": "Oui, je les vois tous les jours.",
       "model": "Sí, los veo todos los días.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Sí, los veo cada día",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, los veo a diario",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, los veo diariamente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Todos los días los veo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, me los encuentro todos los días",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, los encuentro todos los días",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, nos vemos todos los días",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Sí, los conozco, los veo todos los días",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, veo a esos corredores todos los días",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Sí, los conozco",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, los veo mucho",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No, no los conozco"
        },
        {
         "es": "Sí, los veo los domingos"
        },
        {
         "es": "Sí, corro con ellos todos los días"
        }
       ]
      }
     ],
     "react": {
      "es": "¡El mundo es un pañuelo!",
      "fr": "Le monde est petit !"
     },
     "known": [
      "ver",
      "el parque",
      "los domingos"
     ],
     "fresh": [],
     "note": "Same decision as an object, but the pronoun now stands for a person."
    }
   ]
  },
  {
   "id": "run-ante-1-later",
   "topic": "Course à pied",
   "held": true,
   "turns": [
    {
     "id": "run-ante-1",
     "ask": "¡Mañana corro otra vez!",
     "askFr": "Demain, je cours encore !",
     "cue": "Il est important de se reposer.",
     "model": "Es importante descansar.",
     "focus": "importante",
     "tests": [
      "en-ant-ante"
     ],
     "supplied": [],
     "required": [
      "conseil",
      "se reposer"
     ],
     "alternatives": [
      {
       "es": "Descansar es importante",
       "avoids": [],
       "also": []
      },
      {
       "es": "También es importante descansar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tienes que descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": [
        "obligation"
       ]
      },
      {
       "es": "Hay que descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": [
        "obligation"
       ]
      },
      {
       "es": "Debes descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": [
        "ending-er-pres-1"
       ]
      },
      {
       "es": "Es importante el descanso",
       "avoids": [],
       "also": []
      },
      {
       "es": "El descanso es importante",
       "avoids": [],
       "also": []
      },
      {
       "es": "El descanso también es importante",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es muy importante descansar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es importante que descanses",
       "avoids": [],
       "also": []
      },
      {
       "es": "Descansar también es importante",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es importante reposar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es importante tomar descansos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es importante tomarse un descanso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es importante parar un poco",
       "avoids": [],
       "also": []
      },
      {
       "es": "Descansar es muy importante",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es bueno descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Es necesario descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Es mejor descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Es esencial descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Es fundamental descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Hace falta descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Uno tiene que descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Uno necesita descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Necesitas descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Tienes que descansar un poco",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Deberías descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Hay que descansar también",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "También hay que descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "No te olvides de descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "No olvides descansar",
       "avoids": [
        "en-ant-ante"
       ],
       "also": []
      },
      {
       "es": "Es importante",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Descansa",
       "avoids": [
        "en-ant-ante"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "en-ant-ante",
       "lang": "en",
       "from": "important",
       "to": [
        "importante",
        "important"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "ser",
       "tense": "pres",
       "f": 2,
       "form": "es",
       "skill": null
      }
     ],
     "goal": "Conseiller une pause à Camila",
     "task": "reply",
     "principle": "english",
     "stage": "later",
     "limit": false,
     "also": [],
     "target": [
      "importante"
     ],
     "changed": [
      {
       "es": "Es importante correr"
      },
      {
       "es": "Es importante estirar"
      },
      {
       "es": "No es importante descansar"
      },
      {
       "es": "Yo voy a descansar"
      },
      {
       "es": "Es importante comer bien"
      }
     ],
     "mistakes": [
      {
       "es": "Es important descansar",
       "skill": "en-ant-ante",
       "why": "Ajoute un e à la fin : importante."
      },
      {
       "es": "Es importante de descansar",
       "skill": null,
       "why": "Pas de « de » après es importante."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-ante-1-v1",
       "changes": "le jugement",
       "react": {
        "es": "Préstamelo cuando lo termines.",
        "fr": "Prête-le-moi quand tu l’auras fini."
       },
       "ask": "¿Qué tal el libro sobre correr?",
       "askFr": "Il est comment, le livre sur la course ?",
       "cue": "Il est intéressant.",
       "model": "Es interesante.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Muy interesante",
         "avoids": [],
         "also": []
        },
        {
         "es": "Interesante",
         "avoids": [],
         "also": []
        },
        {
         "es": "Es muy interesante",
         "avoids": [],
         "also": []
        },
        {
         "es": "Está interesante",
         "avoids": [],
         "also": []
        },
        {
         "es": "Está muy interesante",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me parece interesante",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me parece muy interesante",
         "avoids": [],
         "also": []
        },
        {
         "es": "El libro es interesante",
         "avoids": [],
         "also": []
        },
        {
         "es": "Es un libro interesante",
         "avoids": [],
         "also": []
        },
        {
         "es": "Es bastante interesante",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me interesa mucho",
         "avoids": [
          "en-ant-ante"
         ],
         "also": []
        }
       ],
       "changed": [
        {
         "es": "Es aburrido"
        },
        {
         "es": "No es interesante"
        },
        {
         "es": "Es importante"
        },
        {
         "es": "Es muy largo"
        }
       ]
      },
      {
       "id": "run-ante-1-v2",
       "changes": "le nombre",
       "react": {
        "es": "Entonces vas a correr con estilo.",
        "fr": "Alors tu vas courir avec style."
       },
       "ask": "¿Qué tal los tenis nuevos?",
       "askFr": "Comment sont les nouvelles chaussures ?",
       "cue": "Elles sont élégantes.",
       "model": "Son elegantes.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Elegantes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Muy elegantes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Son muy elegantes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Están elegantes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Están muy elegantes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Se ven elegantes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Se ven muy elegantes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Los tenis nuevos son elegantes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me parecen elegantes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Parecen elegantes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Son bonitos y elegantes",
         "avoids": [],
         "also": []
        }
       ],
       "changed": [
        {
         "es": "Son cómodos"
        },
        {
         "es": "No son elegantes"
        },
        {
         "es": "Son caros"
        },
        {
         "es": "Son feos"
        }
       ]
      }
     ],
     "react": {
      "es": "Tienes razón. Mañana, sofá.",
      "fr": "Tu as raison. Demain, canapé."
     },
     "known": [
      "descansar"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "run-placement-1-later",
   "topic": "Course à pied",
   "held": true,
   "turns": [
    {
     "id": "run-placement-1",
     "ask": "¿Vas a correr la media maratón?",
     "askFr": "Tu vas courir le semi-marathon ?",
     "cue": "Oui, je vais le courir avec mon frère.",
     "model": "Sí, voy a correrla con mi hermano.",
     "focus": "la media maratón",
     "tests": [
      "infinitive",
      "object"
     ],
     "supplied": [],
     "required": [
      "oui",
      "toi, action à venir",
      "courir le semi-marathon",
      "avec ton frère"
     ],
     "alternatives": [
      {
       "es": "Sí, la voy a correr con mi hermano",
       "avoids": [],
       "also": [
        "future"
       ]
      },
      {
       "es": "Voy a correrla con mi hermano",
       "avoids": [],
       "also": [
        "future"
       ]
      },
      {
       "es": "La voy a correr con mi hermano",
       "avoids": [],
       "also": [
        "future"
       ]
      },
      {
       "es": "Sí, voy a correr con mi hermano",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [
        "future"
       ],
       "partial": true
      },
      {
       "es": "Sí, con mi hermano",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, la corro con mi hermano",
       "avoids": [
        "infinitive"
       ],
       "also": [
        "pronoun-before",
        "ending-er-pres-0"
       ]
      },
      {
       "es": "Sí, voy a correrla con él",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, quiero correrla con mi hermano",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pienso correrla con mi hermano",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, la quiero correr con mi hermano",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, voy a hacerla con mi hermano",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, la voy a hacer con mi hermano",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, mi hermano y yo vamos a correrla",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, mi hermano y yo la vamos a correr",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, vamos a correrla mi hermano y yo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, con mi hermano la voy a correr",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, la correré con mi hermano",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "Sí, la hago con mi hermano",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "Sí, mi hermano y yo la corremos",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "Sí, voy a correr la media maratón con mi hermano",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Sí, voy a correr la media con mi hermano",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Sí, voy a participar con mi hermano",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Sí, voy con mi hermano",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, corro con mi hermano",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, voy a hacer la media maratón con mi hermano",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Sí, mi hermano y yo vamos a correr",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, junto con mi hermano",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, la voy a correr junto a mi hermano",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, voy a correrla",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, la voy a correr",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, claro",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, voy a correr",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [],
       "partial": true
      }
     ],
     "goal": "Confirmer, et dire avec qui",
     "task": "reply",
     "principle": "placement",
     "stage": "later",
     "limit": false,
     "also": [
      "future"
     ],
     "target": [
      "correrla"
     ],
     "changed": [
      {
       "es": "No, no voy a correrla"
      },
      {
       "es": "Sí, voy a correrla solo"
      },
      {
       "es": "Sí, voy a correrla con mi hermana"
      },
      {
       "es": "No, mi hermano va a correrla"
      },
      {
       "es": "Sí, la corrí con mi hermano"
      }
     ],
     "mistakes": [
      {
       "es": "Sí, voy a la correr con mi hermano",
       "skill": "infinitive",
       "why": "Jamais au milieu : voy a correrla ou la voy a correr."
      },
      {
       "es": "Sí, voy correrla con mi hermano",
       "skill": "future",
       "why": "Ajoute a : voy a correrla."
      }
     ],
     "notes": [],
     "uncertain": [
      {
       "es": "Sí, voy a correrlo con mi hermano",
       "why": "On te dit la media maratón, donc correrla. Correrlo va avec el maratón."
      }
     ],
     "variants": [
      {
       "id": "run-placement-1-v1",
       "changes": "le projet",
       "react": {
        "es": "Que sean cómodos, no solo bonitos.",
        "fr": "Qu’elles soient confortables, pas seulement jolies."
       },
       "ask": "¿Vas a comprar los tenis?",
       "askFr": "Tu vas acheter les chaussures ?",
       "cue": "Oui, je vais les acheter demain.",
       "model": "Sí, voy a comprarlos mañana.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Sí, los voy a comprar mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, mañana los voy a comprar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, mañana voy a comprarlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, mañana los compro",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Sí, los compro mañana",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Sí, los compraré mañana",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Sí, quiero comprarlos mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, pienso comprarlos mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, voy a comprar los tenis mañana",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Sí, voy a comprármelos mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, me los voy a comprar mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, mañana me los compro",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Sí, mañana voy a la tienda a comprarlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, mañana voy por ellos",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Sí, mañana",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, voy a comprarlos",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, los voy a comprar",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No, no voy a comprarlos"
        },
        {
         "es": "Sí, voy a comprarlos hoy"
        },
        {
         "es": "Sí, los compré ayer"
        },
        {
         "es": "No, son muy caros"
        }
       ]
      },
      {
       "id": "run-placement-1-v2",
       "changes": "le verbe conjugué",
       "react": {
        "es": "¡En marzo! Entonces hay que empezar ya.",
        "fr": "En mars ! Alors il faut commencer tout de suite."
       },
       "ask": "¿Y la carrera de Cali?",
       "askFr": "Et la course de Cali ?",
       "cue": "Je veux la courir en mars.",
       "model": "Quiero correrla en marzo.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "La quiero correr en marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero correrla en el mes de marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "En marzo quiero correrla",
         "avoids": [],
         "also": []
        },
        {
         "es": "En marzo la quiero correr",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustaría correrla en marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a correrla en marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "La voy a correr en marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Pienso correrla en marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "La corro en marzo",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Quiero correr esa en marzo",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Quiero hacerla en marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "La quiero hacer en marzo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero correr la carrera de Cali en marzo",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Quiero participar en marzo",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Quiero correr en Cali en marzo",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Quiero correrla",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "La quiero correr",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Es en marzo",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Quiero correrla en mayo"
        },
        {
         "es": "La corrí en marzo"
        },
        {
         "es": "No quiero correrla"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Qué bonito plan en familia!",
      "fr": "Quel beau programme en famille !"
     },
     "known": [
      "correr",
      "el hermano",
      "voy a"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "run-agreement-2-later",
   "topic": "Course à pied",
   "held": true,
   "turns": [
    {
     "id": "run-agreement-2",
     "ask": "¿Cómo están tus hermanas después de la carrera?",
     "askFr": "Comment vont tes sœurs après la course ?",
     "cue": "Elles sont fatiguées, mais contentes.",
     "model": "Están cansadas, pero contentas.",
     "focus": "las hermanas",
     "tests": [
      "agreement"
     ],
     "supplied": [],
     "required": [
      "tes sœurs",
      "fatiguées",
      "contentes"
     ],
     "alternatives": [
      {
       "es": "Están cansadas, pero están contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están cansadas, pero felices",
       "avoids": [],
       "also": []
      },
      {
       "es": "Cansadas, pero contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están bien",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Quieren descansar, pero están felices",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Cansadas y contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están cansadas y contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Cansadas, pero felices",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están muy cansadas, pero contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están muy cansadas, pero felices",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están cansadas, pero muy contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están cansadas, pero alegres",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están agotadas, pero contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están agotadas, pero felices",
       "avoids": [],
       "also": []
      },
      {
       "es": "Agotadas, pero felices",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están cansadas, aunque contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están contentas, pero cansadas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están felices, pero cansadas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Mis hermanas están cansadas, pero contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Se sienten cansadas, pero contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quedaron cansadas, pero contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quedaron cansadas, pero felices",
       "avoids": [],
       "also": []
      },
      {
       "es": "Terminaron cansadas, pero contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están cansaditas, pero contentas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están muertas del cansancio, pero felices",
       "avoids": [],
       "also": []
      },
      {
       "es": "Están cansadas",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Están contentas",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Están felices",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Muy bien",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Bien, gracias",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Un poco cansadas",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "estar",
       "tense": "pres",
       "f": 4,
       "form": "están",
       "skill": null
      }
     ],
     "goal": "Donner des nouvelles de deux femmes",
     "task": "reply",
     "principle": "agreement",
     "stage": "later",
     "limit": false,
     "also": [],
     "target": [
      "cansadas",
      "contentas"
     ],
     "changed": [
      {
       "es": "Están cansadas y tristes"
      },
      {
       "es": "Están enfermas"
      },
      {
       "es": "No están cansadas"
      },
      {
       "es": "Estamos cansadas, pero contentas"
      },
      {
       "es": "Están lesionadas"
      }
     ],
     "mistakes": [
      {
       "es": "Están cansados, pero contentos",
       "skill": "agreement",
       "why": "Tu parles de tes sœurs : cansadas, contentas."
      },
      {
       "es": "Están cansada, pero contenta",
       "skill": "agreement",
       "why": "Elles sont deux : cansadas, contentas."
      },
      {
       "es": "Son cansadas, pero contentas",
       "skill": null,
       "why": "Un état après la course : están."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-agreement-2-v1",
       "changes": "la personne",
       "react": {
        "es": "Se merece un helado.",
        "fr": "Il mérite une glace."
       },
       "ask": "¿Cómo está Julián?",
       "askFr": "Comment va Julián ?",
       "cue": "Il est fatigué, mais content.",
       "model": "Está cansado, pero contento.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Cansado, pero contento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Está cansado, pero feliz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Está cansado y contento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Está muy cansado, pero contento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Está agotado, pero contento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Está agotado, pero feliz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Está cansado, aunque contento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Está contento, pero cansado",
         "avoids": [],
         "also": []
        },
        {
         "es": "Julián está cansado, pero contento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quedó cansado, pero contento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Se siente cansado, pero contento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Está cansado, pero alegre",
         "avoids": [],
         "also": []
        },
        {
         "es": "Cansado, pero feliz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Está cansado",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Está contento",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Está bien",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Está cansado y triste"
        },
        {
         "es": "Está enfermo"
        },
        {
         "es": "Estoy cansado, pero contento"
        }
       ]
      },
      {
       "id": "run-agreement-2-v2",
       "changes": "qui répond",
       "react": {
        "es": "¡Esa es la actitud! Vamos, entonces.",
        "fr": "Voilà le bon état d’esprit ! Allons-y, alors."
       },
       "ask": "¿Cómo están ustedes?",
       "askFr": "Comment allez-vous ? (deux femmes répondent)",
       "cue": "Nous sommes fatiguées, mais prêtes.",
       "model": "Estamos cansadas, pero listas.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Cansadas, pero listas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Estamos cansadas, pero preparadas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Cansadas, pero preparadas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Estamos muy cansadas, pero listas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Estamos agotadas, pero listas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Estamos cansadas, pero ya estamos listas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Estamos cansadas, aunque listas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Estamos listas, pero cansadas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Un poco cansadas, pero listas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Estamos un poco cansadas, pero listas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Estamos cansadas",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Estamos listas",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Bien",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Estamos cansadas y tristes"
        },
        {
         "es": "Están cansadas, pero listas"
        },
        {
         "es": "No estamos listas"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Qué bien! Se merecen un buen almuerzo.",
      "fr": "Super ! Elles méritent un bon déjeuner."
     },
     "known": [
      "cansado",
      "contento",
      "la hermana"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "run-subir-1-later",
   "topic": "Course à pied",
   "held": true,
   "turns": [
    {
     "id": "run-subir-1",
     "ask": "¿Ahora qué hacemos?",
     "askFr": "Et maintenant, on fait quoi ?",
     "cue": "On monte au belvédère ?",
     "model": "¿Subimos al mirador?",
     "focus": "el mirador",
     "tests": [
      "trap-fr-subir"
     ],
     "supplied": [],
     "required": [
      "proposition à deux",
      "monter",
      "au belvédère"
     ],
     "alternatives": [
      {
       "es": "¿Subimos hasta el mirador?",
       "avoids": [],
       "also": [
        "ending-ir-pres-3",
        "direction"
       ]
      },
      {
       "es": "¿Vamos a subir al mirador?",
       "avoids": [],
       "also": [
        "future",
        "destination-al"
       ]
      },
      {
       "es": "¿Por qué no subimos al mirador?",
       "avoids": [],
       "also": [
        "ending-ir-pres-3",
        "destination-al"
       ]
      },
      {
       "es": "¿Vamos al mirador?",
       "avoids": [
        "trap-fr-subir"
       ],
       "also": [
        "destination-al"
       ],
       "partial": true
      },
      {
       "es": "¿Vamos hasta el mirador?",
       "avoids": [
        "trap-fr-subir"
       ],
       "also": [
        "direction"
       ],
       "partial": true
      },
      {
       "es": "¿Y si subimos al mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres subir al mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres que subamos al mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Subimos hasta arriba, al mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Subimos a ver el mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "Subamos al mirador",
       "avoids": [],
       "also": []
      },
      {
       "es": "Subamos hasta el mirador",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Qué tal si subimos al mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te parece si subimos al mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Podemos subir al mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Nos subimos al mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Subimos el cerro hasta el mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te animas a subir al mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Subimos juntos al mirador?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Al mirador?",
       "avoids": [
        "trap-fr-subir"
       ],
       "also": []
      },
      {
       "es": "¿Y si vamos al mirador?",
       "avoids": [
        "trap-fr-subir"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Quieres ir al mirador?",
       "avoids": [
        "trap-fr-subir"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Vámonos para el mirador",
       "avoids": [
        "trap-fr-subir"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Subimos?",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Seguimos subiendo?",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "subir",
       "tense": "pres",
       "f": 3,
       "form": "subimos",
       "skill": "ending-ir-pres-3"
      }
     ],
     "goal": "Proposer de monter plus haut",
     "task": "ask",
     "principle": "false-friends",
     "stage": "later",
     "limit": false,
     "also": [
      "ending-ir-pres-3",
      "destination-al"
     ],
     "target": [
      "subimos"
     ],
     "changed": [
      {
       "es": "¿Bajamos al mirador?"
      },
      {
       "es": "¿Bajamos del mirador?"
      },
      {
       "es": "¿Subimos a la cascada?"
      },
      {
       "es": "¿Descansamos en el mirador?"
      },
      {
       "es": "¿Volvemos a la casa?"
      }
     ],
     "mistakes": [
      {
       "es": "¿Montamos al mirador?",
       "skill": "trap-fr-subir",
       "why": "Montar, c’est monter à vélo ou à cheval. Vers le haut : subir."
      },
      {
       "es": "¿Subemos al mirador?",
       "skill": "ending-ir-pres-3",
       "why": "Subir est en -ir : subimos."
      },
      {
       "es": "¿Subimos a el mirador?",
       "skill": "destination-al",
       "why": "A + el = al."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-subir-1-v1",
       "changes": "la direction",
       "react": {
        "es": "¡De una! Allá hace menos calor.",
        "fr": "Tout de suite ! Il fait moins chaud là-bas."
       },
       "ask": "¿Ahora qué hacemos?",
       "askFr": "Et maintenant, on fait quoi ?",
       "cue": "On descend à la rivière ?",
       "model": "¿Bajamos al río?",
       "modelAvoids": [
        "trap-fr-subir"
       ],
       "alternatives": [
        {
         "es": "¿Bajamos hasta el río?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "¿Y si bajamos al río?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "¿Quieres bajar al río?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "Bajemos al río",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "Bajemos hasta el río",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "Vamos a bajar al río",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "¿Por qué no bajamos al río?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "¿Podemos bajar al río?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "¿Qué tal si bajamos al río?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "¿Te parece si bajamos al río?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "¿Bajamos a ver el río?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "¿Descendemos al río?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "¿Vamos al río?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Y si vamos al río?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Bajamos?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Subimos al río?"
        },
        {
         "es": "¿Nadamos en el río?"
        },
        {
         "es": "¿Bajamos al parque?"
        }
       ]
      },
      {
       "id": "run-subir-1-v2",
       "changes": "la personne",
       "react": {
        "es": "Claro, pero no me dejes atrás.",
        "fr": "Bien sûr, mais ne me laisse pas derrière."
       },
       "ask": "¿Ahora qué hacemos?",
       "askFr": "Et maintenant, on fait quoi ?",
       "cue": "Tu montes avec moi ?",
       "model": "¿Subes conmigo?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿Vienes conmigo?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Quieres subir conmigo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Vas a subir conmigo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Sube conmigo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Vienes a subir conmigo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Te subes conmigo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Me acompañas a subir?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Me acompañas arriba?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": []
        },
        {
         "es": "¿Subimos juntos?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Subes?",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Me acompañas?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Vas conmigo?",
         "avoids": [
          "trap-fr-subir"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Bajas conmigo?"
        },
        {
         "es": "¿Corres conmigo?"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Vamos! El último paga el jugo.",
      "fr": "Allons-y ! Le dernier paie le jus."
     },
     "known": [
      "el mirador"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "run-vaso-1-later",
   "topic": "Course à pied",
   "held": true,
   "turns": [
    {
     "id": "run-vaso-1",
     "ask": "Uf, ¡qué calor!",
     "askFr": "Ouf, quelle chaleur !",
     "cue": "Tu veux un verre d’eau ?",
     "model": "¿Quieres un vaso de agua?",
     "focus": "el vaso",
     "tests": [
      "trap-fr-vase"
     ],
     "supplied": [],
     "required": [
      "offre à Camila",
      "un verre",
      "eau"
     ],
     "alternatives": [
      {
       "es": "¿Tú quieres un vaso de agua?",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "¿Te doy un vaso de agua?",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "¿Te traigo un vaso de agua?",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "¿Quieres un vaso con agua?",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "¿Quieres agua?",
       "avoids": [
        "trap-fr-vase"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Quieres tomar agua?",
       "avoids": [
        "trap-fr-vase"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Un vasito de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres un vasito de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres un vaso de agua fría?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quiere un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres tomar un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres tomarte un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres beber un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te gustaría un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te provoca un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Se te antoja un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te sirvo un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te doy un vasito de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te ofrezco un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te puedo ofrecer un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te traigo un vasito de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te consigo un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Necesitas un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿No quieres un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Deseas un vaso de agua?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres un poco de agua?",
       "avoids": [
        "trap-fr-vase"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Te traigo agua?",
       "avoids": [
        "trap-fr-vase"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Te doy agua?",
       "avoids": [
        "trap-fr-vase"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Agua?",
       "avoids": [
        "trap-fr-vase"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Quieres un vaso?",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "querer",
       "tense": "pres",
       "f": 1,
       "form": "quieres",
       "skill": null
      }
     ],
     "goal": "Offrir à boire à Camila",
     "task": "ask",
     "principle": "false-friends",
     "stage": "later",
     "limit": false,
     "also": [
      "indefinite"
     ],
     "target": [
      "vaso"
     ],
     "changed": [
      {
       "es": "¿Quieres una botella de agua?"
      },
      {
       "es": "¿Quieres un vaso de jugo?"
      },
      {
       "es": "¿Me das un vaso de agua?"
      },
      {
       "es": "¿Tienes sed?"
      }
     ],
     "mistakes": [
      {
       "es": "¿Quieres un vidrio de agua?",
       "skill": "trap-fr-vase",
       "why": "Vidrio, c’est la matière. Pour boire : un vaso."
      },
      {
       "es": "¿Quieres un verre de agua?",
       "skill": "trap-fr-vase",
       "why": "Un verre pour boire se dit un vaso."
      },
      {
       "es": "¿Quiero un vaso de agua?",
       "skill": null,
       "why": "Tu lui poses la question : quieres."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "run-vaso-1-v1",
       "changes": "la boisson",
       "react": {
        "es": "¡Uy, sí! Con mucho hielo.",
        "fr": "Oh oui ! Avec beaucoup de glaçons."
       },
       "ask": "Uf, ¡qué calor!",
       "askFr": "Ouf, quelle chaleur !",
       "cue": "Tu veux un verre de jus ?",
       "model": "¿Quieres un vaso de jugo?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿Un vaso de jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quiere un vaso de jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quieres un vasito de jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quieres tomar un vaso de jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Te gustaría un vaso de jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Te sirvo un vaso de jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Te provoca un vaso de jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Te traigo un vaso de jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Te doy un vaso de jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quieres un vaso con jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quieres un vaso de jugo de frutas?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Deseas un vaso de jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Te ofrezco un vaso de jugo?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quieres jugo?",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Quieres tomar jugo?",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Te sirvo jugo?",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Quieres un vaso de agua?"
        },
        {
         "es": "¿Quieres una botella de jugo?"
        },
        {
         "es": "Quiero un vaso de jugo"
        }
       ]
      },
      {
       "id": "run-vaso-1-v2",
       "changes": "le nombre",
       "react": {
        "es": "¡Sí, gracias! Tenemos muchísima sed.",
        "fr": "Oui, merci ! On a vraiment très soif."
       },
       "ask": "Uf, ¡qué calor!",
       "askFr": "Ouf, quelle chaleur !",
       "cue": "Vous voulez deux verres d’eau ?",
       "model": "¿Quieren dos vasos de agua?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿Dos vasos de agua?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quieren tomar dos vasos de agua?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quieren dos vasitos de agua?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Les sirvo dos vasos de agua?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Les traigo dos vasos de agua?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Les doy dos vasos de agua?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Les gustaría tomar dos vasos de agua?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Necesitan dos vasos de agua?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Les provocan dos vasos de agua?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Desean dos vasos de agua?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Les ofrezco dos vasos de agua?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quieren agua?",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Les traigo agua?",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Quieren un vaso de agua?",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Quieren dos botellas de agua?"
        },
        {
         "es": "¿Quieren tres vasos de agua?"
        },
        {
         "es": "Queremos dos vasos de agua"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Sí, por favor! Me salvaste la vida.",
      "fr": "Oui, s’il te plaît ! Tu me sauves la vie."
     },
     "known": [
      "querer",
      "el agua"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "tra-terminal",
   "topic": "Dans les transports",
   "title": "Un bus pour Salento",
   "setting": "Tu es au guichet de la Terminal del Sur, à Medellín. L’employé te vouvoie.",
   "held": false,
   "turns": [
    {
     "id": "tra-idad-1",
     "ask": "Buenas, ¿en qué le puedo ayudar?",
     "askFr": "Bonjour, je peux vous aider ?",
     "cue": "Avez-vous des disponibilités pour demain ?",
     "model": "¿Tiene disponibilidad para mañana?",
     "focus": "la disponibilidad",
     "tests": [
      "idad"
     ],
     "supplied": [],
     "required": [
      "question",
      "places disponibles",
      "demain"
     ],
     "alternatives": [
      {
       "es": "¿Hay disponibilidad para mañana?",
       "avoids": [],
       "also": [
        "existence"
       ]
      },
      {
       "es": "¿Tienen disponibilidad para mañana?",
       "avoids": [],
       "also": []
      },
      {
       "es": "Buenas, ¿hay disponibilidad para mañana?",
       "avoids": [],
       "also": [
        "existence"
       ]
      },
      {
       "es": "¿Tienen cupo para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Tiene cupo para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Hay puestos para mañana?",
       "avoids": [
        "idad"
       ],
       "also": [
        "existence"
       ]
      },
      {
       "es": "¿Quedan pasajes para mañana?",
       "avoids": [
        "idad"
       ],
       "also": [
        "ending-ar-pres-4"
       ]
      },
      {
       "es": "¿Hay disponibilidad mañana?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Tienen disponibilidad mañana?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Mañana hay disponibilidad?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Para mañana hay disponibilidad?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Para mañana tiene disponibilidad?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Hay alguna disponibilidad para mañana?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Queda disponibilidad para mañana?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Me puede decir si hay disponibilidad para mañana?",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quisiera saber si hay disponibilidad para mañana",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero saber si hay disponibilidad para mañana",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuál es la disponibilidad para mañana?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Qué disponibilidad hay para mañana?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Qué disponibilidad tiene para mañana?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Hay cupo para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Hay cupos para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Hay pasajes para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Tiene pasajes para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Tienen pasajes para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Hay puesto para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Tiene puestos para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Tienen puestos disponibles para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Hay puestos disponibles para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Hay sillas disponibles para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Hay algo disponible para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Tiene algo disponible para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Tienen algo para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Hay espacio para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Hay asientos disponibles para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Quedan puestos para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Todavía hay pasajes para mañana?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Tiene disponibilidad?",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Hay disponibilidad?",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Hay cupo?",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Hay pasajes?",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Para mañana?",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "idad",
       "lang": "fr",
       "from": "disponibilité",
       "to": [
        "la disponibilidad",
        "la disponibilité"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "tener",
       "tense": "pres",
       "f": 2,
       "form": "tiene",
       "skill": null
      }
     ],
     "goal": "Savoir s’il reste des places demain",
     "task": "ask",
     "principle": "idad",
     "stage": "discover",
     "limit": false,
     "also": [],
     "target": [
      "disponibilidad"
     ],
     "changed": [
      {
       "es": "¿Tiene disponibilidad para hoy?"
      },
      {
       "es": "¿Tiene disponibilidad para el sábado?"
      },
      {
       "es": "¿Cuánto cuesta para mañana?"
      },
      {
       "es": "Quiero un pasaje para mañana"
      },
      {
       "es": "¿A qué hora sale el bus mañana?"
      }
     ],
     "mistakes": [
      {
       "es": "¿Tiene disponibilité para mañana?",
       "skill": "idad",
       "why": "-té devient -dad : disponibilidad."
      },
      {
       "es": "¿Tiene disponibilitad para mañana?",
       "skill": "idad",
       "why": "Ici, c’est -dad avec un d : disponibilidad."
      }
     ],
     "notes": [
      {
       "es": "¿Tienes disponibilidad para mañana?",
       "why": "Correct avec un ami. Pour garder le vouvoiement ici : tiene."
      }
     ],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-idad-1-v1",
       "changes": "la demande",
       "react": {
        "es": "Sí, claro. Puede cargar el celular todo el viaje.",
        "fr": "Oui, bien sûr. Vous pouvez charger votre téléphone pendant tout le trajet."
       },
       "ask": "Buenas, ¿en qué le puedo ayudar?",
       "askFr": "Bonjour, je peux vous aider ?",
       "cue": "Il y a de l’électricité dans le bus ?",
       "model": "¿Hay electricidad en el bus?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿El bus tiene electricidad?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Hay electricidad en este bus?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Tiene electricidad el bus?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿En el bus hay electricidad?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Hay electricidad dentro del bus?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Los buses tienen electricidad?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Hay luz en el bus?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿El bus tiene enchufes?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay enchufes en el bus?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay corriente en el bus?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay tomas en el bus?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿El bus tiene corriente?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay dónde cargar el celular en el bus?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Se puede cargar el celular en el bus?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay electricidad?",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Hay enchufes?",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Hay baño en el bus?"
        },
        {
         "es": "¿Hay wifi en el bus?"
        },
        {
         "es": "¿Hay electricidad en el hostal?"
        }
       ]
      },
      {
       "id": "tra-idad-1-v2",
       "changes": "le jour",
       "react": {
        "es": "Para el sábado quedan pocos puestos. ¡Tiene suerte!",
        "fr": "Pour samedi, il reste peu de places. Vous avez de la chance !"
       },
       "ask": "Buenas, ¿en qué le puedo ayudar?",
       "askFr": "Bonjour, je peux vous aider ?",
       "cue": "Y a-t-il des disponibilités samedi ?",
       "model": "¿Hay disponibilidad el sábado?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿Tiene disponibilidad para el sábado?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Tienen disponibilidad para el sábado?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Hay disponibilidad para el sábado?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Tienen disponibilidad el sábado?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Tiene disponibilidad el sábado?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿El sábado hay disponibilidad?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Para el sábado hay disponibilidad?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Queda disponibilidad para el sábado?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Hay disponibilidad este sábado?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Hay cupo el sábado?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay cupo para el sábado?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Tienen cupo para el sábado?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay pasajes para el sábado?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay puestos para el sábado?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay algo disponible para el sábado?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay algo disponible el sábado?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Quedan pasajes para el sábado?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Quedan puestos para el sábado?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay disponibilidad?",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Hay cupo?",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Hay disponibilidad el domingo?"
        },
        {
         "es": "¿Hay disponibilidad para mañana?"
        },
        {
         "es": "¿Hay disponibilidad los sábados?"
        }
       ]
      }
     ],
     "react": {
      "es": "Para mañana quedan varios puestos.",
      "fr": "Pour demain, il reste plusieurs places."
     },
     "known": [
      "tener",
      "mañana"
     ],
     "fresh": [
      "la disponibilidad"
     ]
    },
    {
     "id": "tra-cion-1",
     "ask": "¿Qué necesita?",
     "askFr": "De quoi avez-vous besoin ?",
     "cue": "Je cherche des informations sur les horaires.",
     "model": "Busco información sobre los horarios.",
     "focus": "la información",
     "tests": [
      "cion"
     ],
     "supplied": [],
     "required": [
      "toi",
      "chercher ou demander",
      "renseignements",
      "horaires"
     ],
     "alternatives": [
      {
       "es": "Estoy buscando información sobre los horarios",
       "avoids": [],
       "also": [
        "plural"
       ]
      },
      {
       "es": "Necesito información sobre los horarios",
       "avoids": [],
       "also": [
        "ending-ar-pres-0",
        "plural"
       ]
      },
      {
       "es": "Busco información de los horarios",
       "avoids": [],
       "also": [
        "ending-ar-pres-0",
        "plural"
       ]
      },
      {
       "es": "Quiero ver los horarios",
       "avoids": [
        "cion"
       ],
       "also": [
        "plural"
       ]
      },
      {
       "es": "Los horarios, por favor",
       "avoids": [
        "cion"
       ],
       "also": [
        "plural"
       ]
      },
      {
       "es": "Estoy buscando información de los horarios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Busco información acerca de los horarios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Busco información sobre horarios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Busco información de horarios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Necesito información de los horarios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Necesito información acerca de los horarios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero información sobre los horarios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quisiera información sobre los horarios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustaría tener información sobre los horarios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustaría recibir información sobre los horarios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Información sobre los horarios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Información de horarios, por favor",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Me puede dar información sobre los horarios?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Me da información sobre los horarios?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Me regala información sobre los horarios?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Tiene información sobre los horarios?",
       "avoids": [],
       "also": []
      },
      {
       "es": "Necesito saber los horarios",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Quiero saber los horarios",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Quisiera saber los horarios",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Me gustaría saber los horarios",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Quiero conocer los horarios",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Necesito los horarios",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Busco los horarios",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Estoy buscando los horarios",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Me puede decir los horarios?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Me puede dar los horarios?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Cuáles son los horarios?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Qué horarios hay?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Qué horarios tienen?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Busco información",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Necesito información",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Información, por favor",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "cion",
       "lang": "fr",
       "from": "information",
       "to": [
        "la información",
        "l’information"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "buscar",
       "tense": "pres",
       "f": 0,
       "form": "busco",
       "skill": "ending-ar-pres-0"
      }
     ],
     "goal": "Demander des renseignements sur les horaires",
     "task": "reply",
     "principle": "cion",
     "stage": "apply",
     "limit": false,
     "also": [
      "ending-ar-pres-0",
      "plural"
     ],
     "target": [
      "información"
     ],
     "changed": [
      {
       "es": "Busco información sobre los precios"
      },
      {
       "es": "Busco información sobre Salento"
      },
      {
       "es": "Busco un pasaje"
      },
      {
       "es": "Necesito un pasaje"
      }
     ],
     "mistakes": [
      {
       "es": "Busco informations sobre los horarios",
       "skill": "cion",
       "why": "-tion devient -ción : información."
      },
      {
       "es": "Busco para información sobre los horarios",
       "skill": null,
       "why": "Comme « chercher », buscar va sans préposition : busco información."
      }
     ],
     "notes": [
      {
       "es": "Busco informaciones sobre los horarios",
       "why": "Compréhensible. L’espagnol préfère le singulier : información."
      }
     ],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-cion-1-v1",
       "changes": "le sujet",
       "react": {
        "es": "Le va a encantar. ¡Y el café, ni hablar!",
        "fr": "Vous allez adorer. Et le café, n’en parlons pas !"
       },
       "ask": "¿Qué necesita?",
       "askFr": "De quoi avez-vous besoin ?",
       "cue": "Je cherche des informations sur Salento.",
       "model": "Busco información sobre Salento.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Estoy buscando información sobre Salento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Necesito información sobre Salento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero información sobre Salento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quisiera información sobre Salento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Busco información de Salento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Busco información acerca de Salento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustaría tener información sobre Salento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Información sobre Salento, por favor",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Me puede dar información sobre Salento?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Tiene información sobre Salento?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Me da información sobre Salento?",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero saber más sobre Salento",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Quiero saber más de Salento",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Quisiera saber más sobre Salento",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Busco información",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Necesito información",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Busco información sobre los horarios"
        },
        {
         "es": "Busco un bus a Salento"
        },
        {
         "es": "Busco un hostal en Salento"
        }
       ]
      },
      {
       "id": "tra-cion-1-v2",
       "changes": "le besoin",
       "react": {
        "es": "Tiene razón, disculpe la demora.",
        "fr": "Vous avez raison, excusez l’attente."
       },
       "ask": "¿Qué necesita?",
       "askFr": "De quoi avez-vous besoin ?",
       "cue": "J’ai besoin d’une réponse. (respuesta)",
       "model": "Necesito una respuesta.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Necesito respuesta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Necesito una contestación",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo necesito una respuesta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Necesito que me respondan",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Necesito que me contesten",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Necesito que me responda",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Necesito que me conteste",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Quiero una respuesta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me hace falta una respuesta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Una respuesta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Una respuesta, por favor",
         "avoids": [],
         "also": []
        },
        {
         "es": "Necesito recibir una respuesta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Necesito tener una respuesta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Estoy esperando una respuesta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Espero una respuesta",
         "avoids": [],
         "also": []
        }
       ],
       "changed": [
        {
         "es": "Tengo una respuesta"
        },
        {
         "es": "Necesito información"
        },
        {
         "es": "Tengo una pregunta"
        },
        {
         "es": "Necesito ayuda"
        }
       ]
      }
     ],
     "react": {
      "es": "Claro. Salimos cada hora, y casi siempre a tiempo.",
      "fr": "Bien sûr. On part toutes les heures, et presque toujours à l’heure."
     },
     "known": [
      "buscar",
      "el horario"
     ],
     "fresh": [
      "la información"
     ],
     "note": "The second variation is a planned counterexample: « réponse » does not follow the pattern."
    },
    {
     "id": "tra-placement-1",
     "ask": "Su pasaje es para las ocho.",
     "askFr": "Votre billet est pour huit heures.",
     "cue": "Je veux le changer.",
     "model": "Quiero cambiarlo.",
     "focus": "el pasaje",
     "tests": [
      "infinitive",
      "object"
     ],
     "supplied": [],
     "required": [
      "toi",
      "vouloir",
      "changer le billet"
     ],
     "alternatives": [
      {
       "es": "Lo quiero cambiar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustaría cambiarlo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quisiera cambiarlo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero cambiar el pasaje",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [
        "article"
       ]
      },
      {
       "es": "Quiero cambiar mi pasaje",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [
        "possessive"
       ]
      },
      {
       "es": "Deseo cambiarlo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo quisiera cambiar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustaría poder cambiarlo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Necesito cambiarlo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo necesito cambiar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quería cambiarlo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo quería cambiar",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Puedo cambiarlo?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Lo puedo cambiar?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Es posible cambiarlo?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Me lo puede cambiar?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Podría cambiarlo?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Lo podría cambiar?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Se puede cambiar?",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Quiero cambiarlo por otro",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero cambiar la hora",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Necesito cambiar el pasaje",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Necesito cambiar mi pasaje",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Quisiera cambiar mi pasaje",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Me gustaría cambiar el pasaje",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Quiero hacer un cambio",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Quiero modificarlo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo quiero modificar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Cambiarlo",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "querer",
       "tense": "pres",
       "f": 0,
       "form": "quiero",
       "skill": null
      }
     ],
     "goal": "Demander un changement",
     "task": "reply",
     "principle": "placement",
     "stage": "discover",
     "limit": false,
     "also": [],
     "target": [
      "cambiarlo"
     ],
     "changed": [
      {
       "es": "Quiero otro pasaje"
      },
      {
       "es": "Quiero cancelarlo"
      },
      {
       "es": "No quiero cambiarlo"
      },
      {
       "es": "Lo cambié"
      },
      {
       "es": "Quiero comprarlo"
      },
      {
       "es": "Está bien"
      }
     ],
     "mistakes": [
      {
       "es": "Quiero lo cambiar",
       "skill": "infinitive",
       "why": "Pas au milieu : quiero cambiarlo ou lo quiero cambiar."
      },
      {
       "es": "Quiero cambiar lo",
       "skill": "infinitive",
       "why": "En un seul mot : cambiarlo."
      },
      {
       "es": "Quiero cambiarla",
       "skill": "object",
       "why": "Bien placé. El pasaje est masculin : cambiarlo."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-placement-1-v1",
       "changes": "la chose et l’action",
       "react": {
        "es": "Qué lástima, pero no hay problema.",
        "fr": "Quel dommage, mais pas de problème."
       },
       "ask": "¿Y su reserva?",
       "askFr": "Et votre réservation ?",
       "cue": "Je veux l’annuler.",
       "model": "Quiero cancelarla.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "La quiero cancelar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quisiera cancelarla",
         "avoids": [],
         "also": []
        },
        {
         "es": "La quisiera cancelar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustaría cancelarla",
         "avoids": [],
         "also": []
        },
        {
         "es": "Necesito cancelarla",
         "avoids": [],
         "also": []
        },
        {
         "es": "La necesito cancelar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero anularla",
         "avoids": [],
         "also": []
        },
        {
         "es": "La quiero anular",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a cancelarla",
         "avoids": [],
         "also": []
        },
        {
         "es": "La voy a cancelar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero cancelar la reserva",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Quiero cancelar mi reserva",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Necesito cancelar mi reserva",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Quisiera cancelar la reserva",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "¿Puedo cancelarla?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿La puedo cancelar?",
         "avoids": [],
         "also": []
        }
       ],
       "changed": [
        {
         "es": "Quiero cambiarla"
        },
        {
         "es": "La cancelé"
        },
        {
         "es": "No quiero cancelarla"
        },
        {
         "es": "No tengo reserva"
        },
        {
         "es": "Quiero confirmarla"
        }
       ]
      },
      {
       "id": "tra-placement-1-v2",
       "changes": "la chose et le verbe",
       "react": {
        "es": "Claro, aquí nadie las toca.",
        "fr": "Bien sûr, ici personne n’y touche."
       },
       "ask": "¿Y sus maletas?",
       "askFr": "Et vos valises ?",
       "cue": "Je peux les laisser ici ?",
       "model": "¿Puedo dejarlas aquí?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿Las puedo dejar aquí?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Podría dejarlas aquí?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Las podría dejar aquí?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Se pueden dejar aquí?",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "¿Puedo dejarlas acá?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Las puedo dejar acá?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Las dejo aquí?",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "¿Aquí las puedo dejar?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Es posible dejarlas aquí?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Puedo dejar las maletas aquí?",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "¿Puedo dejar mis maletas aquí?",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "¿Podemos dejarlas aquí?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Las podemos dejar aquí?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Me las puede guardar?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Me las guarda aquí?",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "¿Puedo dejarlas?",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Las puedo dejar?",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Aquí?",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Puedo llevarlas?"
        },
        {
         "es": "¿Dónde puedo dejarlas?"
        },
        {
         "es": "¿Puedo dejarlas en el hostal?"
        },
        {
         "es": "Las dejé aquí"
        }
       ]
      }
     ],
     "react": {
      "es": "Con mucho gusto. Es rápido.",
      "fr": "Avec plaisir. C’est rapide."
     },
     "known": [
      "cambiar",
      "el pasaje",
      "querer"
     ],
     "fresh": [
      "cambiarlo"
     ]
    },
    {
     "id": "tra-cion-2",
     "ask": "¿Todo claro?",
     "askFr": "Tout est clair ?",
     "cue": "J’ai une question.",
     "model": "Tengo una pregunta.",
     "focus": "la pregunta",
     "tests": [
      "cion"
     ],
     "supplied": [],
     "required": [
      "toi",
      "avoir une question"
     ],
     "alternatives": [
      {
       "es": "No, tengo una pregunta",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "Sí, pero tengo una pregunta",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "Yo tengo una pregunta",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "Tengo una duda",
       "avoids": [
        "cion"
       ],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "¿Le puedo preguntar algo?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tengo una preguntica",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, solo tengo una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Solo una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, todavía tengo una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Todavía tengo una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero hacer una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero hacerle una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quisiera hacer una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quisiera hacerle una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustaría hacer una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tengo que hacerle una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Puedo hacer una pregunta?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Le puedo hacer una pregunta?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Puedo hacerle una pregunta?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te puedo hacer una pregunta?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Puedo preguntar algo?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Te puedo preguntar algo?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Quiero preguntar algo",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Quiero preguntarle algo",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Me queda una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Hay una pregunta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Una duda",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "No, tengo una duda",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Me queda una duda",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Tengo una dudita",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Sí, pero tengo una duda",
       "avoids": [
        "cion"
       ],
       "also": []
      }
     ],
     "verbs": [
      {
       "inf": "tener",
       "tense": "pres",
       "f": 0,
       "form": "tengo",
       "skill": null
      }
     ],
     "goal": "Signaler que tu veux demander quelque chose",
     "task": "reply",
     "principle": "cion",
     "stage": "apply",
     "limit": true,
     "also": [
      "indefinite"
     ],
     "target": [
      "pregunta"
     ],
     "changed": [
      {
       "es": "No tengo preguntas"
      },
      {
       "es": "Tengo una respuesta"
      },
      {
       "es": "Sí, todo claro"
      },
      {
       "es": "No, nada claro"
      },
      {
       "es": "No entendí"
      }
     ],
     "mistakes": [
      {
       "es": "Tengo una question",
       "skill": "cion",
       "why": "Ce mot échappe à la règle : una pregunta."
      }
     ],
     "notes": [
      {
       "es": "Tengo una cuestión",
       "why": "Se comprend, mais cuestión est plutôt un sujet à débattre. Ici : una pregunta."
      }
     ],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-cion-2-v1",
       "changes": "le besoin",
       "react": {
        "es": "Perfecto. Ya miro en el sistema.",
        "fr": "Parfait. Je regarde tout de suite dans le système."
       },
       "ask": "Buenas, ¿en qué le puedo ayudar?",
       "askFr": "Bonjour, je peux vous aider ?",
       "cue": "J’ai une réservation. (reserva)",
       "model": "Tengo una reserva.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Tengo reserva",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, tengo una reserva",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo tengo una reserva",
         "avoids": [],
         "also": []
        },
        {
         "es": "Tengo una reservación",
         "avoids": [],
         "also": []
        },
        {
         "es": "Hice una reserva",
         "avoids": [],
         "also": []
        },
        {
         "es": "Tenemos una reserva",
         "avoids": [],
         "also": []
        },
        {
         "es": "Tengo una reserva a mi nombre",
         "avoids": [],
         "also": []
        },
        {
         "es": "Ya tengo una reserva",
         "avoids": [],
         "also": []
        },
        {
         "es": "Ya tengo reserva",
         "avoids": [],
         "also": []
        },
        {
         "es": "Tengo un pasaje reservado",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Tengo un puesto reservado",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Tengo un cupo reservado",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Hice una reservación",
         "avoids": [],
         "also": []
        },
        {
         "es": "Ya reservé",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Tengo una reserva hecha",
         "avoids": [],
         "also": []
        }
       ],
       "changed": [
        {
         "es": "Quiero una reserva"
        },
        {
         "es": "No tengo reserva"
        },
        {
         "es": "Quiero hacer una reserva"
        },
        {
         "es": "Quiero cancelar mi reserva"
        }
       ]
      },
      {
       "id": "tra-cion-2-v2",
       "changes": "le nombre",
       "react": {
        "es": "Con calma, una por una.",
        "fr": "Tranquillement, une à la fois."
       },
       "ask": "¿Todo claro?",
       "askFr": "Tout est clair ?",
       "cue": "J’ai deux questions.",
       "model": "Tengo dos preguntas.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "No, tengo dos preguntas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, pero tengo dos preguntas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo tengo dos preguntas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Dos preguntas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Solo tengo dos preguntas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Tengo un par de preguntas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero hacer dos preguntas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero hacerle dos preguntas",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Puedo hacer dos preguntas?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Le puedo hacer dos preguntas?",
         "avoids": [],
         "also": []
        },
        {
         "es": "Todavía tengo dos preguntas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me quedan dos preguntas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Tengo dos dudas",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Me quedan dos dudas",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Tengo preguntas",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Tengo unas preguntas",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Tengo tres preguntas"
        },
        {
         "es": "No tengo preguntas"
        },
        {
         "es": "Tengo una pregunta"
        }
       ]
      }
     ],
     "react": {
      "es": "Dígame, para eso estoy.",
      "fr": "Dites-moi, je suis là pour ça."
     },
     "known": [
      "tener",
      "la pregunta"
     ],
     "fresh": [],
     "note": "Tests where the shortcut stops. A miss says nothing about -tion → -ción in other words. Tengo una duda is very common in Colombia and fully successful."
    },
    {
     "id": "tra-actual-1",
     "ask": "La tarifa actual es de treinta mil pesos.",
     "askFr": "Le tarif actuel est de trente mille pesos.",
     "cue": "Que dit l’employé ?",
     "model": "Le prix en ce moment",
     "focus": "actual",
     "tests": [
      "trap-en-actual"
     ],
     "supplied": [
      "trap-en-actual"
     ],
     "required": [
      "prix de maintenant"
     ],
     "alternatives": [],
     "transfer": [
      {
       "skill": "trap-en-actual",
       "lang": "fr",
       "from": "actuel",
       "to": [
        "actual",
        "actuel"
       ]
      }
     ],
     "goal": "Comprendre le prix annoncé",
     "task": "understand",
     "principle": "english",
     "stage": "discover",
     "limit": false,
     "also": [],
     "target": [],
     "choices": [
      "Le prix en ce moment",
      "Le prix réel",
      "Le prix de l’an dernier"
     ],
     "changed": [],
     "mistakes": [
      {
       "es": "Le prix réel",
       "skill": "trap-en-actual",
       "why": "Suis le français : actual = actuel. L’anglais « actual » se dit real."
      },
      {
       "es": "Le prix de l’an dernier",
       "skill": "trap-en-actual",
       "why": "Actual parle de maintenant."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-actual-1-v1",
       "changes": "le contraste",
       "react": {
        "es": "Sin sorpresas al final, se lo prometo.",
        "fr": "Pas de surprise à la fin, je vous le promets."
       },
       "ask": "El precio real es de treinta mil pesos.",
       "askFr": "Le vrai prix est de trente mille pesos.",
       "cue": "Que dit l’employé ?",
       "model": "Le prix réel",
       "choices": [
        "Le prix en ce moment",
        "Le prix réel",
        "Le prix de l’an dernier"
       ]
      }
     ],
     "react": {
      "es": "Y el paisaje va incluido.",
      "fr": "Et le paysage est compris."
     },
     "known": [
      "la tarifa"
     ],
     "fresh": [
      "actual"
     ],
     "note": "Here French helps and English misleads. Hide the French translation of the partner line until after the answer."
    }
   ]
  },
  {
   "id": "tra-laura",
   "topic": "Dans les transports",
   "title": "En route avec Laura",
   "setting": "Laura, une amie, voyage avec toi. Le bus part bientôt.",
   "held": false,
   "turns": [
    {
     "id": "tra-object-1",
     "ask": "¿Y el equipaje?",
     "askFr": "Et les bagages ?",
     "cue": "Je les ai avec moi.",
     "model": "Lo tengo conmigo.",
     "focus": "el equipaje",
     "tests": [
      "object",
      "pronoun-before"
     ],
     "supplied": [],
     "required": [
      "les bagages sont avec toi"
     ],
     "alternatives": [
      {
       "es": "Yo lo tengo conmigo",
       "avoids": [],
       "also": [
        "company"
       ]
      },
      {
       "es": "Tranquila, lo tengo conmigo",
       "avoids": [],
       "also": [
        "company"
       ]
      },
      {
       "es": "Lo tengo yo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Está conmigo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [
        "company"
       ]
      },
      {
       "es": "Tengo todo conmigo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [
        "company"
       ],
       "partial": true
      },
      {
       "es": "Aquí está",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Aquí lo tengo conmigo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Conmigo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Lo tengo acá conmigo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo tengo aquí conmigo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo llevo conmigo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo traigo conmigo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo lo llevo conmigo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Aquí lo tengo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo tengo aquí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo tengo acá",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo tenemos aquí con nosotros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Ya lo tengo conmigo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Aquí está conmigo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Está aquí conmigo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "El equipaje está conmigo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "El equipaje lo tengo yo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tengo el equipaje conmigo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Tengo mi equipaje conmigo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Tengo las maletas conmigo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Llevo el equipaje conmigo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Las maletas están conmigo",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Lo cargo yo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo llevo en la mano",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo tengo",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Está aquí",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Ya está",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "tener",
       "tense": "pres",
       "f": 0,
       "form": "tengo",
       "skill": null
      }
     ],
     "goal": "Rassurer Laura",
     "task": "reply",
     "principle": "object",
     "stage": "apply",
     "limit": false,
     "also": [
      "company"
     ],
     "target": [
      "lo"
     ],
     "changed": [
      {
       "es": "No lo tengo"
      },
      {
       "es": "No tengo equipaje"
      },
      {
       "es": "Lo tiene Laura"
      },
      {
       "es": "Está en el bus"
      },
      {
       "es": "Lo dejé en el hostal"
      },
      {
       "es": "Lo perdí"
      }
     ],
     "mistakes": [
      {
       "es": "Los tengo conmigo",
       "skill": "object",
       "why": "Les bagages, mais el equipaje, au singulier : lo tengo."
      },
      {
       "es": "Tengo lo conmigo",
       "skill": "pronoun-before",
       "why": "Devant le verbe conjugué : lo tengo."
      },
      {
       "es": "Lo tengo con mí",
       "skill": "company",
       "why": "Con + mí = conmigo."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-object-1-v1",
       "changes": "l’objet",
       "react": {
        "es": "Pesan mucho. ¡Parece que llevas piedras!",
        "fr": "Elles sont lourdes. On dirait que tu transportes des pierres !"
       },
       "ask": "¿Y las maletas?",
       "askFr": "Et les valises ?",
       "cue": "Je les ai avec moi.",
       "model": "Las tengo conmigo.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Las tengo aquí",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las tengo aquí conmigo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las tengo acá conmigo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Aquí las tengo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las tengo yo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo las tengo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las llevo conmigo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las traigo conmigo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Están conmigo",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Están aquí conmigo",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Las maletas están conmigo",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Tengo las maletas conmigo",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Tengo mis maletas conmigo",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Conmigo",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Las tengo",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Están aquí",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No las tengo"
        },
        {
         "es": "Las tiene Laura"
        },
        {
         "es": "Están en el bus"
        },
        {
         "es": "Las dejé en el hostal"
        }
       ]
      },
      {
       "id": "tra-object-1-v2",
       "changes": "l’objet et le lieu",
       "react": {
        "es": "Entonces cuida esa batería.",
        "fr": "Alors fais attention à ta batterie."
       },
       "ask": "¿Y los pasajes?",
       "askFr": "Et les billets ?",
       "cue": "Je les ai sur mon téléphone.",
       "model": "Los tengo en el celular.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Los tengo en mi celular",
         "avoids": [],
         "also": []
        },
        {
         "es": "Los tengo en el teléfono",
         "avoids": [],
         "also": []
        },
        {
         "es": "Los tengo en mi teléfono",
         "avoids": [],
         "also": []
        },
        {
         "es": "En el celular los tengo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Están en el celular",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Están en mi celular",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Están en mi teléfono",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Los llevo en el celular",
         "avoids": [],
         "also": []
        },
        {
         "es": "Tengo los pasajes en el celular",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Tengo los pasajes en mi teléfono",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "En el celular",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "En mi celular",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "En mi teléfono",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Aquí los tengo en el celular",
         "avoids": [],
         "also": []
        },
        {
         "es": "Los tengo",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Los tengo yo",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Aquí están",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Los tengo en la maleta"
        },
        {
         "es": "No los tengo"
        },
        {
         "es": "Los tiene Laura"
        },
        {
         "es": "Los tengo que imprimir"
        }
       ]
      }
     ],
     "react": {
      "es": "Perfecto. Una vez yo perdí una maleta entera.",
      "fr": "Parfait. Moi, une fois, j’ai perdu une valise entière."
     },
     "known": [
      "tener",
      "el equipaje",
      "conmigo"
     ],
     "fresh": []
    },
    {
     "id": "tra-subir-1",
     "ask": "Pueden subir por la puerta de atrás.",
     "askFr": "Vous pouvez monter par la porte arrière.",
     "cue": "Que faites-vous ?",
     "model": "On monte par la porte arrière",
     "focus": "subir",
     "tests": [
      "trap-fr-subir"
     ],
     "supplied": [
      "trap-fr-subir"
     ],
     "required": [
      "monter",
      "porte arrière"
     ],
     "alternatives": [],
     "goal": "Suivre la consigne du chauffeur",
     "task": "understand",
     "principle": "false-friends",
     "stage": "discover",
     "limit": false,
     "also": [],
     "target": [],
     "choices": [
      "On monte par la porte arrière",
      "On sort par la porte arrière",
      "On supporte l’attente derrière"
     ],
     "changed": [],
     "mistakes": [
      {
       "es": "On supporte l’attente derrière",
       "skill": "trap-fr-subir",
       "why": "Subir = monter, comme dans un bus."
      },
      {
       "es": "On sort par la porte arrière",
       "skill": "trap-fr-subir",
       "why": "Sortir se dit salir, descendre se dit bajar."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-subir-1-v1",
       "changes": "le contraste",
       "react": {
        "es": "Y no olviden sus maletas.",
        "fr": "Et n’oubliez pas vos valises."
       },
       "ask": "Pueden bajar por la puerta de atrás.",
       "askFr": "Vous pouvez descendre par la porte arrière.",
       "cue": "Que faites-vous ?",
       "model": "On descend par la porte arrière",
       "choices": [
        "On descend par la porte arrière",
        "On monte par la porte arrière",
        "On passe sous la porte arrière"
       ]
      }
     ],
     "react": {
      "es": "Con cuidado, el escalón es alto.",
      "fr": "Attention, la marche est haute."
     },
     "known": [
      "la puerta"
     ],
     "fresh": [
      "subir"
     ],
     "note": "Hide the French translation of the partner line until after the answer."
    },
    {
     "id": "tra-entender-1",
     "ask": "¿Qué dijo el conductor?",
     "askFr": "Qu’a dit le chauffeur ?",
     "cue": "Je l’ai entendu, mais je n’ai pas compris.",
     "model": "Lo oí, pero no entendí.",
     "focus": "entender",
     "tests": [
      "trap-fr-entendre"
     ],
     "supplied": [],
     "required": [
      "entendu",
      "pas compris",
      "action passée"
     ],
     "alternatives": [
      {
       "es": "Lo oí, pero no lo entendí",
       "avoids": [],
       "also": [
        "ending-ir-pret-0",
        "ending-er-pret-0",
        "object",
        "pronoun-before"
       ]
      },
      {
       "es": "Lo oí, pero no le entendí",
       "avoids": [],
       "also": [
        "ending-ir-pret-0",
        "ending-er-pret-0",
        "object",
        "pronoun-before"
       ]
      },
      {
       "es": "Lo escuché, pero no entendí",
       "avoids": [],
       "also": [
        "ending-ar-pret-0",
        "ending-er-pret-0",
        "object",
        "pronoun-before"
       ]
      },
      {
       "es": "Lo escuché, pero no le entendí",
       "avoids": [],
       "also": [
        "ending-ar-pret-0",
        "ending-er-pret-0",
        "object",
        "pronoun-before"
       ]
      },
      {
       "es": "Lo oí, pero no comprendí",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": [
        "ending-ir-pret-0",
        "ending-er-pret-0",
        "object",
        "pronoun-before"
       ]
      },
      {
       "es": "Lo oí, pero no entendí nada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo oí, pero no entendí lo que dijo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo oí, pero no entendí qué dijo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo oí hablar, pero no entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo oí, aunque no entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Oí, pero no entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Oí algo, pero no entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Oí al conductor, pero no entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Oí al conductor, pero no le entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Oí lo que dijo, pero no entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Oí, pero no entendí nada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Escuché, pero no entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Escuché, pero no entendí nada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo escuché, pero no lo entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo escuché, pero no entendí nada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo escuché, pero no entendí lo que dijo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Escuché al conductor, pero no entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Escuché al conductor, pero no le entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo alcancé a oír, pero no entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "No sé, lo oí, pero no entendí",
       "avoids": [],
       "also": []
      },
      {
       "es": "No entendí, pero lo oí",
       "avoids": [],
       "also": []
      },
      {
       "es": "No le entendí, pero lo oí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo escuché, pero no comprendí",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": []
      },
      {
       "es": "Lo oí, pero no comprendí nada",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": []
      },
      {
       "es": "Lo escuché, pero no comprendí nada",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": []
      },
      {
       "es": "Oí, pero no comprendí",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": []
      },
      {
       "es": "No entendí",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "No le entendí",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "No entendí nada",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "No comprendí",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Lo oí",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Lo escuché",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "oír",
       "tense": "pret",
       "f": 0,
       "form": "oí",
       "skill": "ending-ir-pret-0"
      },
      {
       "inf": "entender",
       "tense": "pret",
       "f": 0,
       "form": "entendí",
       "skill": "ending-er-pret-0"
      }
     ],
     "goal": "Expliquer que le son est passé, mais pas le sens",
     "task": "reply",
     "principle": "false-friends",
     "stage": "discover",
     "limit": false,
     "also": [
      "ending-ir-pret-0",
      "ending-er-pret-0",
      "object",
      "pronoun-before"
     ],
     "target": [
      "entendí"
     ],
     "changed": [
      {
       "es": "No sé"
      },
      {
       "es": "No lo oí"
      },
      {
       "es": "No oí nada"
      },
      {
       "es": "Lo entendí"
      },
      {
       "es": "Dijo que llegamos tarde"
      },
      {
       "es": "Lo oí y le entendí"
      }
     ],
     "mistakes": [
      {
       "es": "Lo entendí, pero no comprendí",
       "skill": "trap-fr-entendre",
       "why": "Entendre = oír. Entender = comprendre."
      }
     ],
     "notes": [],
     "uncertain": [
      {
       "es": "Lo oí, pero no entiendo",
       "why": "Correct si tu ne comprends toujours pas. Pour ce moment-là : entendí."
      }
     ],
     "variants": [
      {
       "id": "tra-entender-1-v1",
       "changes": "la personne",
       "react": {
        "es": "Pues ya somos dos.",
        "fr": "Eh bien, ça fait deux."
       },
       "ask": "¿Laura entendió?",
       "askFr": "Laura a compris ?",
       "cue": "Elle a entendu, mais elle n’a pas compris.",
       "model": "Oyó, pero no entendió.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Laura oyó, pero no entendió",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, oyó, pero no entendió",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo oyó, pero no entendió",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo oyó, pero no lo entendió",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo oyó, pero no le entendió",
         "avoids": [],
         "also": []
        },
        {
         "es": "Escuchó, pero no entendió",
         "avoids": [],
         "also": []
        },
        {
         "es": "Laura escuchó, pero no entendió",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo escuchó, pero no entendió",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo escuchó, pero no le entendió",
         "avoids": [],
         "also": []
        },
        {
         "es": "Oyó, pero no entendió nada",
         "avoids": [],
         "also": []
        },
        {
         "es": "Escuchó, pero no entendió nada",
         "avoids": [],
         "also": []
        },
        {
         "es": "Oyó, pero no comprendió",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": []
        },
        {
         "es": "Escuchó, pero no comprendió",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": []
        },
        {
         "es": "No, no entendió",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "No entendió",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Oyó",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, entendió"
        },
        {
         "es": "Entendió, pero no oyó"
        },
        {
         "es": "No oyó"
        },
        {
         "es": "Oí, pero no entendí"
        }
       ]
      },
      {
       "id": "tra-entender-1-v2",
       "changes": "le temps",
       "react": {
        "es": "Habla como si tuviera afán.",
        "fr": "Il parle comme s’il était pressé."
       },
       "ask": "¿Entiendes al conductor?",
       "askFr": "Tu comprends le chauffeur ?",
       "cue": "Je l’entends, mais je ne le comprends pas.",
       "model": "Lo oigo, pero no le entiendo.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Lo oigo, pero no lo entiendo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo oigo, pero no entiendo",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, lo oigo, pero no le entiendo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo escucho, pero no le entiendo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo escucho, pero no lo entiendo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo escucho, pero no entiendo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Oigo al conductor, pero no le entiendo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Oigo, pero no entiendo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Oigo lo que dice, pero no entiendo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Oigo lo que dice, pero no le entiendo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo oigo, pero no entiendo nada",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo oigo, pero no entiendo lo que dice",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo oigo, pero no le entiendo nada",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo escucho, pero no entiendo lo que dice",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo oigo, pero no lo comprendo",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": []
        },
        {
         "es": "Lo escucho, pero no lo comprendo",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": []
        },
        {
         "es": "No, no le entiendo",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "No le entiendo",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "No lo entiendo",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Lo oigo",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, le entiendo"
        },
        {
         "es": "No lo oigo"
        },
        {
         "es": "Le entiendo, pero no lo oigo bien"
        }
       ]
      }
     ],
     "react": {
      "es": "Yo tampoco. Habla más rápido que el bus.",
      "fr": "Moi non plus. Il parle plus vite que le bus."
     },
     "known": [
      "oír",
      "pero"
     ],
     "fresh": [
      "entender"
     ]
    },
    {
     "id": "tra-placement-2",
     "ask": "¿Tienes la dirección del hostal?",
     "askFr": "Tu as l’adresse de l’auberge ?",
     "cue": "Non, je dois la chercher.",
     "model": "No, tengo que buscarla.",
     "focus": "la dirección",
     "tests": [
      "infinitive",
      "object"
     ],
     "supplied": [],
     "required": [
      "pas encore",
      "obligation",
      "chercher l’adresse"
     ],
     "alternatives": [
      {
       "es": "No, la tengo que buscar",
       "avoids": [],
       "also": [
        "obligation"
       ]
      },
      {
       "es": "No, debo buscarla",
       "avoids": [],
       "also": [
        "ending-er-pres-0"
       ]
      },
      {
       "es": "No, la debo buscar",
       "avoids": [],
       "also": [
        "ending-er-pres-0"
       ]
      },
      {
       "es": "No, todavía no",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No, voy a buscar la dirección",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [
        "future",
        "article"
       ]
      },
      {
       "es": "No, todavía tengo que buscarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, tengo que buscarla todavía",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, todavía la tengo que buscar",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, tengo que ir a buscarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, necesito buscarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, la necesito buscar",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, voy a buscarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, la voy a buscar",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, me toca buscarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, hay que buscarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, tengo que encontrarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "No la tengo, tengo que buscarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "No la tengo, la tengo que buscar",
       "avoids": [],
       "also": []
      },
      {
       "es": "No la tengo, voy a buscarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "Todavía no, tengo que buscarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "Aún no, tengo que buscarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, tengo que buscarla en el celular",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, tengo que buscarla en internet",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, tengo que buscar la dirección",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "No, tengo que buscar la dirección del hostal",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "No, debo buscar la dirección",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "No, tengo que mirarla en el celular",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, tengo que buscarla en Google",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, la estoy buscando",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "No, estoy buscándola",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "No, ya la busco",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "No, ahora la busco",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "Tengo que buscarla",
       "avoids": [],
       "also": []
      },
      {
       "es": "La tengo que buscar",
       "avoids": [],
       "also": []
      },
      {
       "es": "No",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No, no la tengo",
       "avoids": [
        "infinitive"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No la tengo",
       "avoids": [
        "infinitive"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Todavía no",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": [],
       "partial": true
      }
     ],
     "goal": "Dire que ce n’est pas encore fait",
     "task": "reply",
     "principle": "placement",
     "stage": "apply",
     "limit": false,
     "also": [
      "obligation"
     ],
     "target": [
      "buscarla"
     ],
     "changed": [
      {
       "es": "Sí, la tengo"
      },
      {
       "es": "Sí, aquí está"
      },
      {
       "es": "No, la perdí"
      },
      {
       "es": "No, tengo que buscar el hostal"
      },
      {
       "es": "No, no tengo que buscarla"
      },
      {
       "es": "Sí, la busqué ayer"
      }
     ],
     "mistakes": [
      {
       "es": "No, tengo que la buscar",
       "skill": "infinitive",
       "why": "Pas au milieu : tengo que buscarla ou la tengo que buscar."
      },
      {
       "es": "No, tengo buscarla",
       "skill": "obligation",
       "why": "L’obligation se dit tener que : tengo que buscarla."
      },
      {
       "es": "No, tengo que buscarlo",
       "skill": "object",
       "why": "Bien placé. La dirección est féminin : buscarla."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-placement-2-v1",
       "changes": "l’objet et l’action",
       "react": {
        "es": "Hay una papelería en la esquina.",
        "fr": "Il y a une papeterie au coin de la rue."
       },
       "ask": "¿Tienes los pasajes?",
       "askFr": "Tu as les billets ?",
       "cue": "Non, je dois les imprimer.",
       "model": "No, tengo que imprimirlos.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "No, los tengo que imprimir",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, debo imprimirlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, los debo imprimir",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, todavía tengo que imprimirlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, tengo que imprimir los pasajes",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "No, me toca imprimirlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, hay que imprimirlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, necesito imprimirlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, los voy a imprimir",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, voy a imprimirlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, falta imprimirlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Todavía no, tengo que imprimirlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Tengo que imprimirlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Los tengo que imprimir",
         "avoids": [],
         "also": []
        },
        {
         "es": "No los tengo, tengo que imprimirlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "No",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No, todavía no",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No, no los tengo",
         "avoids": [
          "infinitive"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No, tengo que comprarlos"
        },
        {
         "es": "Sí, los imprimí ayer"
        },
        {
         "es": "Sí, los tengo en el celular"
        },
        {
         "es": "No, los perdí"
        }
       ]
      },
      {
       "id": "tra-placement-2-v2",
       "changes": "le verbe conjugué",
       "react": {
        "es": "Mejor ahora, que hay señal.",
        "fr": "Plutôt maintenant, tant qu’il y a du réseau."
       },
       "ask": "¿Y el mapa?",
       "askFr": "Et la carte ?",
       "cue": "On peut la télécharger. (el mapa)",
       "model": "Podemos descargarlo.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Lo podemos descargar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Se puede descargar",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Lo podemos bajar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Podemos bajarlo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Podemos descargarlo en el celular",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo podemos descargar en el celular",
         "avoids": [],
         "also": []
        },
        {
         "es": "Podemos bajarlo al celular",
         "avoids": [],
         "also": []
        },
        {
         "es": "Uno lo puede descargar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Puedes descargarlo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Podemos descargar el mapa",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Podemos bajar el mapa",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Es posible descargarlo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo descargamos",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Podemos descargarlo de internet",
         "avoids": [],
         "also": []
        },
        {
         "es": "Descargarlo",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Podemos imprimirlo"
        },
        {
         "es": "Podemos comprarlo"
        },
        {
         "es": "No podemos descargarlo"
        },
        {
         "es": "Lo perdí"
        },
        {
         "es": "Lo tengo aquí"
        }
       ]
      }
     ],
     "react": {
      "es": "Yo cuido las maletas mientras tanto.",
      "fr": "Je surveille les valises pendant ce temps."
     },
     "known": [
      "buscar",
      "la dirección",
      "tener que"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "tra-mente-1-later",
   "topic": "Dans les transports",
   "held": true,
   "turns": [
    {
     "id": "tra-mente-1",
     "ask": "El bus sale a las ocho.",
     "askFr": "Le bus part à huit heures.",
     "cue": "Il va directement à Salento ?",
     "model": "¿Va directamente a Salento?",
     "focus": "directo",
     "tests": [
      "mente"
     ],
     "supplied": [],
     "required": [
      "question",
      "le bus va à Salento",
      "sans correspondance"
     ],
     "alternatives": [
      {
       "es": "¿El bus va directamente a Salento?",
       "avoids": [],
       "also": [
        "destination"
       ]
      },
      {
       "es": "¿Llega directamente a Salento?",
       "avoids": [],
       "also": [
        "ending-ar-pres-2",
        "destination"
       ]
      },
      {
       "es": "¿Va directo a Salento?",
       "avoids": [
        "mente"
       ],
       "also": [
        "destination"
       ]
      },
      {
       "es": "¿Es directo?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Hay que hacer transbordo?",
       "avoids": [
        "mente"
       ],
       "also": [
        "obligation"
       ]
      },
      {
       "es": "¿El bus llega directamente a Salento?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿El bus va directamente hasta Salento?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Va directamente hasta Salento?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Este bus va directamente a Salento?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Va a Salento directamente?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Ese bus va directamente a Salento?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Se va directamente a Salento?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿El bus va directo a Salento?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Este bus va directo a Salento?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Va directo hasta Salento?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Llega directo a Salento?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿El bus es directo?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Es directo a Salento?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Es un bus directo?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Es un bus directo a Salento?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Es directo hasta Salento?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿El bus es directo a Salento?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿El viaje es directo?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Es un viaje directo?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Va derecho a Salento?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Va sin paradas hasta Salento?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Va a Salento sin paradas?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Hace paradas o va directo?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Hay que cambiar de bus?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Tengo que cambiar de bus?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Hace paradas antes de Salento?",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "¿Va a Salento?",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿El bus va a Salento?",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "mente",
       "lang": "es",
       "from": [
        "directo",
        "direct"
       ],
       "to": [
        "directamente",
        "directement"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "ir",
       "tense": "pres",
       "f": 2,
       "form": "va",
       "skill": null
      }
     ],
     "goal": "Vérifier qu’il n’y a pas de correspondance",
     "task": "ask",
     "principle": "mente",
     "stage": "later",
     "limit": false,
     "also": [
      "destination"
     ],
     "target": [
      "directamente"
     ],
     "changed": [
      {
       "es": "¿Va directamente a Armenia?"
      },
      {
       "es": "¿A qué hora llega a Salento?"
      },
      {
       "es": "¿De dónde sale el bus?"
      },
      {
       "es": "¿Sale de Salento?"
      },
      {
       "es": "¿Cuánto dura el viaje?"
      }
     ],
     "mistakes": [
      {
       "es": "¿Va directomente a Salento?",
       "skill": "mente",
       "why": "Passe par le féminin : directa → directamente."
      },
      {
       "es": "¿Va directamente en Salento?",
       "skill": "destination",
       "why": "La destination prend a : a Salento."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-mente-1-v1",
       "changes": "la précision",
       "react": {
        "es": "A las ocho en punto. Ni un minuto más.",
        "fr": "À huit heures pile. Pas une minute de plus."
       },
       "ask": "El bus sale a las ocho.",
       "askFr": "Le bus part à huit heures.",
       "cue": "Il part exactement à huit heures ?",
       "model": "¿Sale exactamente a las ocho?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿El bus sale exactamente a las ocho?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Sale a las ocho exactamente?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Exactamente a las ocho?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿A las ocho exactamente?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿A las ocho exactas?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿A las ocho en punto?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿Sale a las ocho en punto?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿El bus sale a las ocho en punto?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿Se va exactamente a las ocho?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Sale justo a las ocho?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿Sale precisamente a las ocho?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Parte exactamente a las ocho?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Sale puntual a las ocho?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿Es puntual?",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Sale a las ocho?",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿A las ocho?",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Sale exactamente a las nueve?"
        },
        {
         "es": "¿Llega exactamente a las ocho?"
        },
        {
         "es": "¿Sale tarde?"
        }
       ]
      },
      {
       "id": "tra-mente-1-v2",
       "changes": "l’arrêt",
       "react": {
        "es": "Sí, diez minutos, para un café.",
        "fr": "Oui, dix minutes, le temps d’un café."
       },
       "ask": "El bus sale a las ocho.",
       "askFr": "Le bus part à huit heures.",
       "cue": "Il s’arrête uniquement à Pereira ?",
       "model": "¿Para únicamente en Pereira?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿El bus para únicamente en Pereira?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Únicamente para en Pereira?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Para solamente en Pereira?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Solamente para en Pereira?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿El bus para solamente en Pereira?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Para solo en Pereira?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿Solo para en Pereira?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿El bus solo para en Pereira?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿Solo hace una parada en Pereira?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿Hace una sola parada en Pereira?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿Hace parada únicamente en Pereira?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Se detiene únicamente en Pereira?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Solo se detiene en Pereira?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿Únicamente en Pereira?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Solo en Pereira?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿La única parada es Pereira?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿La única parada es en Pereira?",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "¿Para en Pereira?",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Para únicamente en Armenia?"
        },
        {
         "es": "¿No para en Pereira?"
        },
        {
         "es": "¿Va únicamente a Pereira?"
        }
       ]
      }
     ],
     "react": {
      "es": "Hasta Salento, sin cambiar de bus.",
      "fr": "Jusqu’à Salento, sans changer de bus."
     },
     "known": [
      "directo",
      "ir"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "tra-mente-2-later",
   "topic": "Dans les transports",
   "held": true,
   "turns": [
    {
     "id": "tra-mente-2",
     "ask": "¿Viajas mucho?",
     "askFr": "Tu voyages beaucoup ?",
     "cue": "Oui, je voyage principalement pour le travail.",
     "model": "Sí, viajo principalmente por trabajo.",
     "focus": "principal",
     "tests": [
      "mente"
     ],
     "supplied": [],
     "required": [
      "toi",
      "voyager",
      "surtout pour le travail"
     ],
     "alternatives": [
      {
       "es": "Sí, principalmente viajo por trabajo",
       "avoids": [],
       "also": [
        "ending-ar-pres-0",
        "cause"
       ]
      },
      {
       "es": "Sí, principalmente por trabajo",
       "avoids": [],
       "also": [
        "cause"
       ]
      },
      {
       "es": "Sí, viajo sobre todo por trabajo",
       "avoids": [
        "mente"
       ],
       "also": [
        "ending-ar-pres-0",
        "cause"
       ]
      },
      {
       "es": "Sí, casi siempre viajo por trabajo",
       "avoids": [
        "mente"
       ],
       "also": [
        "ending-ar-pres-0",
        "cause"
       ]
      },
      {
       "es": "Sí, viajo por trabajo principalmente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, viajo mucho, principalmente por trabajo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, viajo principalmente por el trabajo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, viajo principalmente por mi trabajo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, principalmente para trabajar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, viajo principalmente para trabajar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, viajo principalmente por negocios",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, mayormente por trabajo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, viajo mayormente por trabajo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, generalmente viajo por trabajo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, normalmente viajo por trabajo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, viajo especialmente por trabajo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, sobre todo por trabajo",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, viajo mucho, sobre todo por trabajo",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, casi siempre por trabajo",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, en general por trabajo",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, viajo más que todo por trabajo",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, más que todo por trabajo",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, la mayoría de las veces por trabajo",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, más por trabajo que por placer",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, la mayoría de mis viajes son por trabajo",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, viajo por trabajo",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, por trabajo",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, por mi trabajo",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, viajo mucho",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, viajo mucho por trabajo",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "mente",
       "lang": "es",
       "from": [
        "principal",
        "principal"
       ],
       "to": [
        "principalmente",
        "principalement"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "viajar",
       "tense": "pres",
       "f": 0,
       "form": "viajo",
       "skill": "ending-ar-pres-0"
      }
     ],
     "goal": "Parler de tes voyages",
     "task": "reply",
     "principle": "mente",
     "stage": "later",
     "limit": false,
     "also": [
      "ending-ar-pres-0",
      "cause"
     ],
     "target": [
      "principalmente"
     ],
     "changed": [
      {
       "es": "No, viajo poco"
      },
      {
       "es": "Sí, viajo principalmente por mi familia"
      },
      {
       "es": "Sí, viajo principalmente en bus"
      },
      {
       "es": "No viajo por trabajo"
      },
      {
       "es": "Sí, viajo principalmente en vacaciones"
      }
     ],
     "mistakes": [
      {
       "es": "Sí, viajo principalamente por trabajo",
       "skill": "mente",
       "why": "Principal a une seule forme : principalmente."
      },
      {
       "es": "Sí, viajo principalemente por trabajo",
       "skill": "mente",
       "why": "Pars de l’adjectif espagnol principal : principalmente."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-mente-2-v1",
       "changes": "la fréquence",
       "react": {
        "es": "Entonces ya tienes silla favorita.",
        "fr": "Alors tu as déjà ton siège préféré."
       },
       "ask": "¿Viajas mucho?",
       "askFr": "Tu voyages beaucoup ?",
       "cue": "Oui, je voyage fréquemment. (frecuente)",
       "model": "Sí, viajo frecuentemente.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Sí, viajo con frecuencia",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, frecuentemente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, con frecuencia",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, viajo muy frecuentemente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, viajo a menudo",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, viajo seguido",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, viajo muy seguido",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, bastante seguido",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, viajo bastante",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, viajo mucho",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, siempre estoy viajando",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, viajo todo el tiempo",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, viajo muchas veces",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, mis viajes son frecuentes",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No, casi nunca viajo"
        },
        {
         "es": "Viajo raramente"
        },
        {
         "es": "Sí, viajo únicamente en diciembre"
        },
        {
         "es": "No, no viajo frecuentemente"
        }
       ]
      },
      {
       "id": "tra-mente-2-v2",
       "changes": "la raison",
       "react": {
        "es": "Claro, ¡en diciembre viaja todo el mundo!",
        "fr": "Bien sûr, en décembre, tout le monde voyage !"
       },
       "ask": "¿Viajas mucho?",
       "askFr": "Tu voyages beaucoup ?",
       "cue": "Non, je voyage uniquement en décembre.",
       "model": "No, viajo únicamente en diciembre.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "No, únicamente viajo en diciembre",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, únicamente en diciembre",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, viajo solamente en diciembre",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, solamente viajo en diciembre",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, solamente en diciembre",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, solo viajo en diciembre",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, viajo solo en diciembre",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, solo en diciembre",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, nada más en diciembre",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No viajo mucho, solo en diciembre",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No viajo mucho, únicamente en diciembre",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, viajo exclusivamente en diciembre",
         "avoids": [],
         "also": []
        },
        {
         "es": "Viajo únicamente en diciembre",
         "avoids": [],
         "also": []
        },
        {
         "es": "Solo en diciembre",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, viajo en diciembre",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No, no mucho",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, viajo mucho en diciembre"
        },
        {
         "es": "No, viajo únicamente en enero"
        },
        {
         "es": "No, no viajo en diciembre"
        }
       ]
      }
     ],
     "react": {
      "es": "Ojalá te paguen también el café.",
      "fr": "J’espère qu’on te paie aussi le café."
     },
     "known": [
      "viajar",
      "el trabajo"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "tra-agreement-1-later",
   "topic": "Dans les transports",
   "held": true,
   "turns": [
    {
     "id": "tra-agreement-1",
     "ask": "¿Qué ves por la ventana?",
     "askFr": "Que vois-tu par la fenêtre ?",
     "cue": "Des montagnes vertes et des maisons blanches.",
     "model": "Montañas verdes y casas blancas.",
     "focus": "las montañas, las casas",
     "tests": [
      "agreement"
     ],
     "supplied": [],
     "required": [
      "montagnes vertes",
      "maisons blanches"
     ],
     "alternatives": [
      {
       "es": "Veo montañas verdes y casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Unas montañas verdes y unas casas blancas",
       "avoids": [],
       "also": [
        "indefinite-plural"
       ]
      },
      {
       "es": "Hay montañas verdes y casas blancas",
       "avoids": [],
       "also": [
        "existence"
       ]
      },
      {
       "es": "Montañas y casas",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Se ven montañas verdes y casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Veo unas montañas verdes y unas casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Veo unas montañas verdes y casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Hay unas montañas verdes y unas casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Veo las montañas verdes y las casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Casas blancas y montañas verdes",
       "avoids": [],
       "also": []
      },
      {
       "es": "Veo casas blancas y montañas verdes",
       "avoids": [],
       "also": []
      },
      {
       "es": "Hay casas blancas y montañas verdes",
       "avoids": [],
       "also": []
      },
      {
       "es": "Montañas verdes con casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Veo montañas verdes con casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Montañas muy verdes y casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Veo muchas montañas verdes y casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Veo montañas verdes y casitas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Montañas verdes y casitas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Puedo ver montañas verdes y casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Estoy viendo montañas verdes y casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las montañas son verdes y las casas son blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las montañas verdes y las casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Unas montañas verdes y casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Cerros verdes y casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Veo cerros verdes y casas blancas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Montañas verdes",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Casas blancas",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Veo montañas verdes",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Veo casas blancas",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Veo montañas y casas",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Montañas",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Unas montañas muy lindas",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "goal": "Décrire le paysage à Laura",
     "task": "reply",
     "principle": "agreement",
     "stage": "later",
     "limit": false,
     "also": [],
     "target": [
      "verdes",
      "blancas"
     ],
     "changed": [
      {
       "es": "Montañas blancas y casas verdes"
      },
      {
       "es": "Un río y árboles"
      },
      {
       "es": "No veo nada"
      },
      {
       "es": "Montañas verdes y casas rojas"
      },
      {
       "es": "Montañas verdes y vacas blancas"
      }
     ],
     "mistakes": [
      {
       "es": "Montañas verdas y casas blancas",
       "skill": "agreement",
       "why": "Verde garde son e : verdes."
      },
      {
       "es": "Montañas verdes y casas blancos",
       "skill": "agreement",
       "why": "Las casas est féminin : blancas."
      },
      {
       "es": "Montañas verde y casas blanca",
       "skill": "agreement",
       "why": "Plusieurs choses, donc un s : verdes, blancas."
      }
     ],
     "notes": [
      {
       "es": "Verdes montañas y blancas casas",
       "why": "Compréhensible, très poétique. Au quotidien, la couleur suit le nom."
      }
     ],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-agreement-1-v1",
       "changes": "le paysage",
       "react": {
        "es": "Parece una postal.",
        "fr": "On dirait une carte postale."
       },
       "ask": "¿Qué ves por la ventana?",
       "askFr": "Que vois-tu par la fenêtre ?",
       "cue": "Des arbres hauts et une rivière brune. (alto, café)",
       "model": "Árboles altos y un río café.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Veo árboles altos y un río café",
         "avoids": [],
         "also": []
        },
        {
         "es": "Unos árboles altos y un río café",
         "avoids": [],
         "also": []
        },
        {
         "es": "Veo unos árboles altos y un río café",
         "avoids": [],
         "also": []
        },
        {
         "es": "Hay árboles altos y un río café",
         "avoids": [],
         "also": []
        },
        {
         "es": "Un río café y árboles altos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Veo un río café y árboles altos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Hay unos árboles altos y un río café",
         "avoids": [],
         "also": []
        },
        {
         "es": "Se ven árboles altos y un río café",
         "avoids": [],
         "also": []
        },
        {
         "es": "Árboles muy altos y un río café",
         "avoids": [],
         "also": []
        },
        {
         "es": "Árboles altos y un río marrón",
         "avoids": [],
         "also": []
        },
        {
         "es": "Veo árboles altos y un río marrón",
         "avoids": [],
         "also": []
        },
        {
         "es": "Árboles grandes y un río café",
         "avoids": [],
         "also": []
        },
        {
         "es": "Árboles altos y un río de color café",
         "avoids": [],
         "also": []
        },
        {
         "es": "Los árboles son altos y el río es café",
         "avoids": [],
         "also": []
        },
        {
         "es": "Árboles altos",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Un río café",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Árboles y un río",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Veo un río",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Árboles bajos y un río azul"
        },
        {
         "es": "Montañas altas y un río café"
        },
        {
         "es": "Árboles altos y una casa café"
        }
       ]
      },
      {
       "id": "tra-agreement-1-v2",
       "changes": "le nombre",
       "react": {
        "es": "Seguro que también nos están mirando.",
        "fr": "Ils nous regardent sûrement aussi."
       },
       "ask": "¿Qué ves por la ventana?",
       "askFr": "Que vois-tu par la fenêtre ?",
       "cue": "Une vache noire et des chevaux blancs.",
       "model": "Una vaca negra y unos caballos blancos.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Veo una vaca negra y unos caballos blancos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Una vaca negra y caballos blancos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Veo una vaca negra y caballos blancos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Hay una vaca negra y unos caballos blancos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Hay una vaca negra y caballos blancos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Unos caballos blancos y una vaca negra",
         "avoids": [],
         "also": []
        },
        {
         "es": "Caballos blancos y una vaca negra",
         "avoids": [],
         "also": []
        },
        {
         "es": "Veo caballos blancos y una vaca negra",
         "avoids": [],
         "also": []
        },
        {
         "es": "Se ven una vaca negra y unos caballos blancos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Una vaca negra con unos caballos blancos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Veo una vaca negra y varios caballos blancos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Una vaquita negra y unos caballos blancos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Una vaca negra",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Unos caballos blancos",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Una vaca y unos caballos",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Animales",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Una vaca blanca y unos caballos negros"
        },
        {
         "es": "Una vaca negra y un perro blanco"
        },
        {
         "es": "Una vaca negra y ovejas blancas"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Qué lindo! Voy a tomar una foto.",
      "fr": "Que c’est beau ! Je vais prendre une photo."
     },
     "known": [
      "la montaña",
      "la casa",
      "verde",
      "blanco"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "tra-agreement-2-later",
   "topic": "Dans les transports",
   "held": true,
   "turns": [
    {
     "id": "tra-agreement-2",
     "ask": "¿Te gusta viajar en bus?",
     "askFr": "Tu aimes voyager en bus ?",
     "cue": "Oui, mais je n’aime pas les longs voyages.",
     "model": "Sí, pero no me gustan los viajes largos.",
     "focus": "los viajes",
     "tests": [
      "gustar-number",
      "agreement"
     ],
     "supplied": [],
     "required": [
      "oui pour le bus",
      "non pour les longs voyages"
     ],
     "alternatives": [
      {
       "es": "Sí, pero los viajes largos no me gustan",
       "avoids": [],
       "also": [
        "plural",
        "trap-fr-large",
        "gustar",
        "negation"
       ]
      },
      {
       "es": "Sí me gusta, pero no me gustan los viajes largos",
       "avoids": [],
       "also": [
        "plural",
        "trap-fr-large",
        "gustar",
        "negation"
       ]
      },
      {
       "es": "Sí, pero a mí no me gustan los viajes largos",
       "avoids": [],
       "also": [
        "plural",
        "trap-fr-large",
        "gustar",
        "negation"
       ]
      },
      {
       "es": "Sí, pero prefiero los viajes cortos",
       "avoids": [
        "gustar-number"
       ],
       "also": [
        "plural"
       ],
       "partial": true
      },
      {
       "es": "Sí, pero no mucho tiempo",
       "avoids": [
        "gustar-number",
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, pero no me gustan los viajes muy largos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero los viajes largos no",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Sí, pero no los viajes largos",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Sí, me gusta, pero no los viajes largos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero no me gustan los trayectos largos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero no me gustan los recorridos largos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero no me gustan los viajes de muchas horas",
       "avoids": [
        "agreement"
       ],
       "also": []
      },
      {
       "es": "Sí, pero los viajes largos no me gustan mucho",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero no me gustan mucho los viajes largos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, aunque no me gustan los viajes largos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero odio los viajes largos",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Sí, pero detesto los viajes largos",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Sí, pero los viajes largos me cansan",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Sí, pero los viajes largos me aburren",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Sí, pero los viajes largos son aburridos",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Sí, pero no me gusta viajar muchas horas",
       "avoids": [
        "agreement"
       ],
       "also": []
      },
      {
       "es": "Sí, pero no me gusta hacer viajes largos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero no me gustan los viajes en bus muy largos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero no me gustan cuando son largos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero los viajes largos no me gustan para nada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero no me gustan los que son muy largos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, me gusta viajar en bus, pero no me gustan los viajes largos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero solo viajes cortos",
       "avoids": [
        "gustar-number"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, pero solo si es corto",
       "avoids": [
        "gustar-number"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No me gustan los viajes largos",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, me gusta",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, pero no mucho",
       "avoids": [
        "gustar-number",
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí",
       "avoids": [
        "gustar-number",
        "agreement"
       ],
       "also": [],
       "partial": true
      }
     ],
     "goal": "Nuancer : le bus oui, la durée non",
     "task": "reply",
     "principle": "agreement",
     "stage": "later",
     "limit": false,
     "also": [
      "plural",
      "trap-fr-large",
      "gustar",
      "negation"
     ],
     "target": [
      "gustan",
      "largos"
     ],
     "changed": [
      {
       "es": "Sí, me gustan los viajes largos"
      },
      {
       "es": "No, no me gusta"
      },
      {
       "es": "Sí, pero no me gustan los viajes cortos"
      },
      {
       "es": "Sí, pero prefiero el avión"
      },
      {
       "es": "Sí, pero no me gustan los buses viejos"
      }
     ],
     "mistakes": [
      {
       "es": "Sí, pero no me gusta los viajes largos",
       "skill": "gustar-number",
       "why": "Los viajes sont plusieurs : no me gustan."
      },
      {
       "es": "Sí, pero no gusto los viajes largos",
       "skill": "gustar",
       "why": "Ils ne me plaisent pas : no me gustan."
      },
      {
       "es": "Sí, pero no me gustan los viajes largas",
       "skill": "agreement",
       "why": "El viaje est masculin : largos."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-agreement-2-v1",
       "changes": "ce qui déplaît",
       "react": {
        "es": "Normal. Allá se siente cada hueco.",
        "fr": "Normal. Là-bas, on sent chaque trou de la route."
       },
       "ask": "¿Te gusta viajar en bus?",
       "askFr": "Tu aimes voyager en bus ?",
       "cue": "Oui, mais je n’aime pas les places arrière. (los asientos de atrás)",
       "model": "Sí, pero no me gustan los asientos de atrás.",
       "modelAvoids": [
        "agreement"
       ],
       "alternatives": [
        {
         "es": "Sí, pero los asientos de atrás no me gustan",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no los asientos de atrás",
         "avoids": [
          "gustar-number",
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero los asientos de atrás no",
         "avoids": [
          "gustar-number",
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, me gusta, pero no me gustan los asientos de atrás",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no me gustan las sillas de atrás",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no me gustan los puestos de atrás",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero los puestos de atrás no me gustan",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero a mí no me gustan los asientos de atrás",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no me gustan los asientos traseros",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, pero no me gusta sentarme atrás",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no me gusta ir atrás",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no me gusta la parte de atrás",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no me gustan mucho los asientos de atrás",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero odio los asientos de atrás",
         "avoids": [
          "gustar-number",
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero prefiero los asientos de adelante",
         "avoids": [
          "gustar-number",
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, pero prefiero ir adelante",
         "avoids": [
          "gustar-number",
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, me gusta",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí",
         "avoids": [
          "gustar-number",
          "agreement"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, me gustan los asientos de atrás"
        },
        {
         "es": "Sí, pero no me gustan los asientos de adelante"
        },
        {
         "es": "No, no me gusta"
        }
       ]
      },
      {
       "id": "tra-agreement-2-v2",
       "changes": "retour au singulier",
       "react": {
        "es": "Tiene muchas curvas, sí. Mejor mira lejos.",
        "fr": "Il y a beaucoup de virages, oui. Regarde plutôt au loin."
       },
       "ask": "¿Te gusta viajar en bus?",
       "askFr": "Tu aimes voyager en bus ?",
       "cue": "Oui, mais je n’aime pas cette route.",
       "model": "Sí, pero no me gusta esta carretera.",
       "modelAvoids": [
        "agreement"
       ],
       "alternatives": [
        {
         "es": "Sí, pero esta carretera no me gusta",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, me gusta, pero no me gusta esta carretera",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no me gusta esta vía",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero esta vía no me gusta",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero esta carretera no",
         "avoids": [
          "gustar-number",
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero a mí no me gusta esta carretera",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no me gusta esta ruta",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero esta ruta no me gusta",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no me gusta la carretera",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no me gusta mucho esta carretera",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no me gusta este camino",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, pero odio esta carretera",
         "avoids": [
          "gustar-number",
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, aunque no me gusta esta carretera",
         "avoids": [
          "agreement"
         ],
         "also": []
        },
        {
         "es": "Sí, me gusta",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí",
         "avoids": [
          "gustar-number",
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No me gusta esta carretera",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, me gusta esta carretera"
        },
        {
         "es": "Sí, pero no me gusta este bus"
        },
        {
         "es": "No, no me gusta"
        }
       ]
      }
     ],
     "react": {
      "es": "Te creo. Por eso traje música.",
      "fr": "Je te crois. C’est pour ça que j’ai apporté de la musique."
     },
     "known": [
      "el viaje",
      "largo"
     ],
     "fresh": [],
     "note": "The question shows gusta, so copying it gives the wrong number. Both variations are needed: one keeps gustan, one returns to gusta."
    }
   ]
  },
  {
   "id": "tra-endings-1-later",
   "topic": "Dans les transports",
   "held": true,
   "turns": [
    {
     "id": "tra-endings-1",
     "ask": "¿Cuándo podemos comprar los pasajes?",
     "askFr": "Quand peut-on acheter les billets ?",
     "cue": "Les guichets ouvrent à six heures.",
     "model": "Las taquillas abren a las seis.",
     "focus": "abrir",
     "tests": [
      "ending-ir-pres-4"
     ],
     "supplied": [],
     "required": [
      "les guichets ouvrent",
      "six heures"
     ],
     "alternatives": [
      {
       "es": "A las seis abren las taquillas",
       "avoids": [],
       "also": [
        "plural",
        "clock",
        "appointment"
       ]
      },
      {
       "es": "Las taquillas abren a las seis de la mañana",
       "avoids": [],
       "also": [
        "plural",
        "clock",
        "appointment"
       ]
      },
      {
       "es": "Abren a las seis",
       "avoids": [],
       "also": [
        "clock",
        "appointment"
       ]
      },
      {
       "es": "A las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": [
        "clock",
        "appointment"
       ]
      },
      {
       "es": "A partir de las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": [
        "clock"
       ]
      },
      {
       "es": "La taquilla abre a las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "Las taquillas se abren a las seis",
       "avoids": [],
       "also": []
      },
      {
       "es": "La taquilla la abren a las seis",
       "avoids": [],
       "also": []
      },
      {
       "es": "A las seis se abren las taquillas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las taquillas abren a las 6",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las taquillas abren a las seis en punto",
       "avoids": [],
       "also": []
      },
      {
       "es": "Abren a las seis de la mañana",
       "avoids": [],
       "also": []
      },
      {
       "es": "Abren las taquillas a las seis",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las ventanillas abren a las seis",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las taquillas están abiertas desde las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "Las taquillas están abiertas a partir de las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "Las taquillas abren desde las seis",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las taquillas abren a partir de las seis",
       "avoids": [],
       "also": []
      },
      {
       "es": "Desde las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "A las seis de la mañana",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "Podemos comprarlos a las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "Los podemos comprar a las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "Podemos comprarlos desde las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "Podemos comprar los pasajes a las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "A las seis, cuando abren las taquillas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Cuando abran las taquillas, a las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "Hay que esperar hasta las seis",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "Cuando abran las taquillas",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Cuando abran",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Por la mañana",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "abrir",
       "tense": "pres",
       "f": 4,
       "form": "abren",
       "skill": "ending-ir-pres-4"
      }
     ],
     "goal": "Donner l’heure d’ouverture",
     "task": "reply",
     "principle": "endings",
     "stage": "later",
     "limit": false,
     "also": [
      "plural",
      "clock",
      "appointment"
     ],
     "target": [
      "abren"
     ],
     "changed": [
      {
       "es": "Las taquillas abren a las siete"
      },
      {
       "es": "Las taquillas cierran a las seis"
      },
      {
       "es": "El bus sale a las seis"
      },
      {
       "es": "Ahora"
      },
      {
       "es": "Ayer"
      }
     ],
     "mistakes": [
      {
       "es": "Las taquillas abran a las seis",
       "skill": "ending-ir-pres-4",
       "why": "Abrir est en -ir : abren."
      },
      {
       "es": "Las taquillas abre a las seis",
       "skill": "ending-ir-pres-4",
       "why": "Il y a plusieurs guichets : abren."
      },
      {
       "es": "Las taquillas abrin a las seis",
       "skill": "ending-ir-pres-4",
       "why": "Le i reste seulement avec nosotros : abren."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-endings-1-v1",
       "changes": "le verbe",
       "react": {
        "es": "Entonces hay tiempo para un café.",
        "fr": "Alors on a le temps de prendre un café."
       },
       "ask": "¿Cuándo podemos comprar los pasajes?",
       "askFr": "Quand peut-on acheter les billets ?",
       "cue": "Ils vendent les billets à six heures.",
       "model": "Venden los pasajes a las seis.",
       "modelAvoids": [
        "ending-ir-pres-4"
       ],
       "alternatives": [
        {
         "es": "Los venden a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "A las seis venden los pasajes",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Venden los boletos a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Venden los tiquetes a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Ellos venden los pasajes a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Los pasajes los venden a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Se venden a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Los pasajes se venden a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Empiezan a vender a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Empiezan a vender los pasajes a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Los empiezan a vender a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Venden pasajes a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Venden los pasajes desde las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Los venden desde las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Venden los pasajes a partir de las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "A las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Desde las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        }
       ],
       "changed": [
        {
         "es": "Venden los pasajes a las siete"
        },
        {
         "es": "Compran los pasajes a las seis"
        },
        {
         "es": "Vendemos los pasajes a las seis"
        }
       ]
      },
      {
       "id": "tra-endings-1-v2",
       "changes": "la personne",
       "react": {
        "es": "¡Qué bien! Entonces no pierdo el bus.",
        "fr": "Super ! Alors je ne raterai pas le bus."
       },
       "ask": "¿Abren tarde ustedes?",
       "askFr": "Vous ouvrez tard ?",
       "cue": "Non, on ouvre à six heures.",
       "model": "No, abrimos a las seis.",
       "modelAvoids": [
        "ending-ir-pres-4"
       ],
       "alternatives": [
        {
         "es": "No, a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Abrimos a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No, nosotros abrimos a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No, abrimos a las seis de la mañana",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No, a las seis abrimos",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No, abrimos temprano, a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No, abrimos temprano",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No, a las seis ya estamos abiertos",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No, a las seis ya abrimos",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No, estamos abiertos desde las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No, abrimos desde las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No, siempre abrimos a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No, a las seis de la mañana",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No, abrimos la taquilla a las seis",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "No",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, abrimos a las diez"
        },
        {
         "es": "No, cerramos a las seis"
        },
        {
         "es": "No, abren a las seis"
        }
       ]
      }
     ],
     "react": {
      "es": "Perfecto, llegamos un poco antes.",
      "fr": "Parfait, on arrivera un peu avant."
     },
     "known": [
      "la taquilla",
      "abrir"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "tra-endings-2-later",
   "topic": "Dans les transports",
   "held": true,
   "turns": [
    {
     "id": "tra-endings-2",
     "ask": "¿Qué hiciste durante la parada?",
     "askFr": "Qu’as-tu fait pendant l’arrêt ?",
     "cue": "J’ai mangé une empanada et j’ai acheté de l’eau.",
     "model": "Comí una empanada y compré agua.",
     "focus": "comer, comprar",
     "tests": [
      "ending-er-pret-0",
      "ending-ar-pret-0"
     ],
     "supplied": [],
     "required": [
      "toi",
      "mangé une empanada",
      "acheté de l’eau",
      "actions passées"
     ],
     "alternatives": [
      {
       "es": "Yo comí una empanada y compré agua",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "Me comí una empanada y compré agua",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "Compré agua y comí una empanada",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "Me comí una empanada y compré un agua",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "Una empanada y agua",
       "avoids": [
        "ending-er-pret-0",
        "ending-ar-pret-0"
       ],
       "also": [
        "indefinite"
       ],
       "partial": true
      },
      {
       "es": "Compré agua y me comí una empanada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me compré un agua y comí una empanada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comí empanada y compré agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comí una empanada y compré una botella de agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me comí una empanada y compré una botella de agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comí una empanada y también compré agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comí una empanada y después compré agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Primero comí una empanada y luego compré agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Compré agua y también comí una empanada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Compré una botella de agua y me comí una empanada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comí una empanadita y compré agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me comí una empanadita y compré agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me comí una empanada y me compré un agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comer una empanada y comprar agua",
       "avoids": [
        "ending-er-pret-0",
        "ending-ar-pret-0"
       ],
       "also": []
      },
      {
       "es": "Fui a comer una empanada y a comprar agua",
       "avoids": [
        "ending-er-pret-0",
        "ending-ar-pret-0"
       ],
       "also": []
      },
      {
       "es": "Fui a comprar agua y me comí una empanada",
       "avoids": [
        "ending-ar-pret-0"
       ],
       "also": []
      },
      {
       "es": "Compré una empanada y agua, y me comí la empanada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comí una empanada y conseguí agua",
       "avoids": [
        "ending-ar-pret-0"
       ],
       "also": []
      },
      {
       "es": "Comí una empanada",
       "avoids": [
        "ending-ar-pret-0"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Me comí una empanada",
       "avoids": [
        "ending-ar-pret-0"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Compré agua",
       "avoids": [
        "ending-er-pret-0"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Compré una empanada y agua",
       "avoids": [
        "ending-er-pret-0"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Comí algo y compré agua",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Compré comida y agua",
       "avoids": [
        "ending-er-pret-0"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Comí",
       "avoids": [
        "ending-ar-pret-0"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "comer",
       "tense": "pret",
       "f": 0,
       "form": "comí",
       "skill": "ending-er-pret-0"
      },
      {
       "inf": "comprar",
       "tense": "pret",
       "f": 0,
       "form": "compré",
       "skill": "ending-ar-pret-0"
      }
     ],
     "goal": "Raconter deux actions terminées",
     "task": "reply",
     "principle": "endings",
     "stage": "later",
     "limit": false,
     "also": [
      "indefinite"
     ],
     "target": [
      "comí",
      "compré"
     ],
     "changed": [
      {
       "es": "Fui a la tienda"
      },
      {
       "es": "Comí una arepa y compré agua"
      },
      {
       "es": "Comí una empanada y compré jugo"
      },
      {
       "es": "Dormí"
      },
      {
       "es": "Fui al baño"
      },
      {
       "es": "No hice nada"
      },
      {
       "es": "Comimos una empanada y compramos agua"
      }
     ],
     "mistakes": [
      {
       "es": "Comé una empanada y compré agua",
       "skill": "ending-er-pret-0",
       "why": "Comer est en -er : comí."
      },
      {
       "es": "Como una empanada y compro agua",
       "skill": "ending-er-pret-0",
       "why": "C’est terminé : comí, compré."
      }
     ],
     "notes": [
      {
       "es": "He comido una empanada y he comprado agua",
       "why": "Correct. Pour une pause terminée, comí et compré sont très naturels en Colombie."
      }
     ],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-endings-2-v1",
       "changes": "la personne",
       "react": {
        "es": "¡Un café! Así sí vale la pena parar.",
        "fr": "Un café ! Là, ça vaut la peine de s’arrêter."
       },
       "ask": "¿Qué hicieron ustedes?",
       "askFr": "Qu’avez-vous fait ?",
       "cue": "On a marché et on a bu un café.",
       "model": "Caminamos y tomamos un café.",
       "modelAvoids": [
        "ending-er-pret-0",
        "ending-ar-pret-0"
       ],
       "alternatives": [
        {
         "es": "Caminamos y nos tomamos un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Caminamos un poco y tomamos un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Caminamos un rato y nos tomamos un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Nosotros caminamos y tomamos un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Tomamos un café y caminamos",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Nos tomamos un café y caminamos",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Caminamos y tomamos café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Caminamos y bebimos un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Caminamos y bebimos café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Dimos una vuelta y tomamos un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Dimos una vuelta y nos tomamos un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Dimos un paseo y tomamos un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Caminamos y nos tomamos un tinto",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Caminamos y tomamos tinto",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Caminamos y tomamos un cafecito",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Salimos a caminar y tomamos un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Caminar y tomar un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Caminamos",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Tomamos un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Nos tomamos un café",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Caminamos y comimos algo"
        },
        {
         "es": "Caminaron y tomaron un café"
        },
        {
         "es": "Descansamos y tomamos un café"
        },
        {
         "es": "Caminamos y tomamos agua"
        }
       ]
      },
      {
       "id": "tra-endings-2-v2",
       "changes": "les actions",
       "react": {
        "es": "¡Qué bonito! Seguro que ella te extraña.",
        "fr": "C’est gentil ! Tu lui manques sûrement."
       },
       "ask": "¿Qué hiciste durante la parada?",
       "askFr": "Qu’as-tu fait pendant l’arrêt ?",
       "cue": "J’ai appelé ma sœur et j’ai écrit un message.",
       "model": "Llamé a mi hermana y escribí un mensaje.",
       "modelAvoids": [
        "ending-er-pret-0"
       ],
       "alternatives": [
        {
         "es": "Llamé a mi hermana y escribí un mensajito",
         "avoids": [
          "ending-er-pret-0"
         ],
         "also": []
        },
        {
         "es": "Yo llamé a mi hermana y escribí un mensaje",
         "avoids": [
          "ending-er-pret-0"
         ],
         "also": []
        },
        {
         "es": "Escribí un mensaje y llamé a mi hermana",
         "avoids": [
          "ending-er-pret-0"
         ],
         "also": []
        },
        {
         "es": "Llamé a mi hermana y mandé un mensaje",
         "avoids": [
          "ending-er-pret-0"
         ],
         "also": []
        },
        {
         "es": "Llamé a mi hermana y envié un mensaje",
         "avoids": [
          "ending-er-pret-0"
         ],
         "also": []
        },
        {
         "es": "Hablé con mi hermana y escribí un mensaje",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Hablé con mi hermana y mandé un mensaje",
         "avoids": [
          "ending-er-pret-0"
         ],
         "also": []
        },
        {
         "es": "Llamé a mi hermana y luego escribí un mensaje",
         "avoids": [
          "ending-er-pret-0"
         ],
         "also": []
        },
        {
         "es": "Llamé a mi hermana y también escribí un mensaje",
         "avoids": [
          "ending-er-pret-0"
         ],
         "also": []
        },
        {
         "es": "Primero llamé a mi hermana y luego escribí un mensaje",
         "avoids": [
          "ending-er-pret-0"
         ],
         "also": []
        },
        {
         "es": "Llamar a mi hermana y escribir un mensaje",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Hice una llamada a mi hermana y escribí un mensaje",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": []
        },
        {
         "es": "Llamé a mi hermanita y escribí un mensaje",
         "avoids": [
          "ending-er-pret-0"
         ],
         "also": []
        },
        {
         "es": "Llamé a mi hermana",
         "avoids": [
          "ending-er-pret-0"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Escribí un mensaje",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Hablé con mi hermana",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Hice una llamada y escribí un mensaje",
         "avoids": [
          "ending-er-pret-0",
          "ending-ar-pret-0"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Llamé a mi mamá y escribí un mensaje"
        },
        {
         "es": "Llamé a mi hermana y leí un mensaje"
        },
        {
         "es": "Mi hermana me llamó"
        },
        {
         "es": "Llamamos a mi hermana y escribimos un mensaje"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Qué envidia! Yo dormí todo el tiempo.",
      "fr": "Quelle chance ! Moi, j’ai dormi tout le temps."
     },
     "known": [
      "comer",
      "comprar",
      "el agua"
     ],
     "fresh": [
      "una empanada"
     ],
     "note": "He comido is valid Spanish elsewhere. Suggest the local past, never mark it as wrong."
    }
   ]
  },
  {
   "id": "tra-cion-3-later",
   "topic": "Dans les transports",
   "held": true,
   "turns": [
    {
     "id": "tra-cion-3",
     "ask": "¿Ya está lista la reserva?",
     "askFr": "La réservation est prête ?",
     "cue": "Oui, j’ai reçu la confirmation.",
     "model": "Sí, recibí la confirmación.",
     "focus": "la confirmación",
     "tests": [
      "cion"
     ],
     "supplied": [],
     "required": [
      "oui",
      "confirmation reçue"
     ],
     "alternatives": [
      {
       "es": "Sí, ya recibí la confirmación",
       "avoids": [],
       "also": [
        "ending-ir-pret-0",
        "article"
       ]
      },
      {
       "es": "Sí, me llegó la confirmación",
       "avoids": [],
       "also": [
        "ending-ar-pret-2",
        "article"
       ]
      },
      {
       "es": "Sí, ya tengo la confirmación",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "Sí, ya me llegó la confirmación",
       "avoids": [],
       "also": [
        "ending-ar-pret-2",
        "article"
       ]
      },
      {
       "es": "Sí, me confirmaron",
       "avoids": [
        "cion"
       ],
       "also": [
        "ending-ar-pret-4"
       ]
      },
      {
       "es": "Sí, ya está",
       "avoids": [
        "cion"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, me enviaron la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, me mandaron la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, ya me mandaron la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, ya me enviaron la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, recibí la confirmación por correo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, recibí la confirmación de la reserva",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, tengo la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, aquí tengo la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, ya llegó la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, llegó la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, ya tengo confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, he recibido la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, ya he recibido la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, acabo de recibir la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, me acaba de llegar la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, me dieron la confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, recibí un correo de confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, me llegó el correo de confirmación",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, ya me confirmaron",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Sí, ya la confirmaron",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Sí, ya está confirmada",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Sí, está confirmada",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Sí, la reserva ya está confirmada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, ya está lista",
       "avoids": [
        "cion"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, está lista",
       "avoids": [
        "cion"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí",
       "avoids": [
        "cion"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, me llegó un correo",
       "avoids": [
        "cion"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "cion",
       "lang": "fr",
       "from": "confirmation",
       "to": [
        "la confirmación",
        "la confirmation"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "recibir",
       "tense": "pret",
       "f": 0,
       "form": "recibí",
       "skill": "ending-ir-pret-0"
      }
     ],
     "goal": "Rassurer Laura avec une preuve",
     "task": "reply",
     "principle": "cion",
     "stage": "later",
     "limit": false,
     "also": [
      "ending-ir-pret-0",
      "article"
     ],
     "target": [
      "confirmación"
     ],
     "changed": [
      {
       "es": "No, no recibí la confirmación"
      },
      {
       "es": "Sí, recibí una cancelación"
      },
      {
       "es": "Sí, envié la confirmación"
      },
      {
       "es": "No, todavía estoy esperando la confirmación"
      },
      {
       "es": "Sí, hice la reserva"
      }
     ],
     "mistakes": [
      {
       "es": "Sí, recibí la confirmation",
       "skill": "cion",
       "why": "-tion devient -ción : confirmación."
      },
      {
       "es": "Sí, recibé la confirmación",
       "skill": "ending-ir-pret-0",
       "why": "Recibir est en -ir : recibí."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-cion-3-v1",
       "changes": "le document",
       "react": {
        "es": "¡Qué bien! Eso era lo más difícil.",
        "fr": "Super ! C’était le plus difficile."
       },
       "ask": "¿Ya está lista la reserva?",
       "askFr": "La réservation est prête ?",
       "cue": "Oui, j’ai reçu l’autorisation.",
       "model": "Sí, recibí la autorización.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Sí, ya recibí la autorización",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, me llegó la autorización",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, ya me llegó la autorización",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, tengo la autorización",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, ya tengo la autorización",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, me dieron la autorización",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, ya me dieron la autorización",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, me enviaron la autorización",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, me mandaron la autorización",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, ya llegó la autorización",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, acabo de recibir la autorización",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, me autorizaron",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Sí, ya me autorizaron",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Sí, me dieron permiso",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Sí, ya tengo permiso",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Sí, ya está lista",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No, no recibí la autorización"
        },
        {
         "es": "Sí, recibí la confirmación"
        },
        {
         "es": "Sí, pedí la autorización"
        }
       ]
      },
      {
       "id": "tra-cion-3-v2",
       "changes": "la nouvelle",
       "react": {
        "es": "¡Ay, no! Bueno, buscamos otra opción.",
        "fr": "Oh non ! Bon, on cherche une autre solution."
       },
       "ask": "¿Ya está lista la reserva?",
       "askFr": "La réservation est prête ?",
       "cue": "Non, j’ai reçu une annulation. (cancelación)",
       "model": "No, recibí una cancelación.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "No, me llegó una cancelación",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, recibí la cancelación",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, me mandaron una cancelación",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, me enviaron una cancelación",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, recibí un correo de cancelación",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, recibí un mensaje de cancelación",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, tengo una cancelación",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, me llegó la cancelación",
         "avoids": [],
         "also": []
        },
        {
         "es": "Recibí una cancelación",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, la cancelaron",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "No, me la cancelaron",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "No, me cancelaron la reserva",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, cancelaron la reserva",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, está cancelada",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "No, la reserva fue cancelada",
         "avoids": [],
         "also": []
        },
        {
         "es": "No",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No, todavía no",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, recibí la confirmación"
        },
        {
         "es": "No, yo la cancelé"
        },
        {
         "es": "No, recibí una invitación"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Por fin! Ya puedo respirar.",
      "fr": "Enfin ! Je peux respirer."
     },
     "known": [
      "la reserva",
      "recibir"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "tra-probar-1-later",
   "topic": "Dans les transports",
   "held": true,
   "turns": [
    {
     "id": "tra-probar-1",
     "ask": "¡Llegamos a Salento! ¿Qué quieres hacer?",
     "askFr": "On est à Salento ! Tu veux faire quoi ?",
     "cue": "Je veux goûter la truite. (la trucha)",
     "model": "Quiero probar la trucha.",
     "focus": "la trucha",
     "tests": [
      "trap-fr-prouver"
     ],
     "supplied": [],
     "required": [
      "toi",
      "vouloir",
      "goûter la truite"
     ],
     "alternatives": [
      {
       "es": "Yo quiero probar la trucha",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "Me gustaría probar la trucha",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "Tengo ganas de probar la trucha",
       "avoids": [],
       "also": [
        "desire",
        "article"
       ]
      },
      {
       "es": "Quiero comer trucha",
       "avoids": [
        "trap-fr-prouver"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Quiero comerme una trucha",
       "avoids": [
        "trap-fr-prouver"
       ],
       "also": [
        "infinitive",
        "indefinite"
       ],
       "partial": true
      },
      {
       "es": "Quisiera probar la trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero probar trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero ir a probar la trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero probar la trucha de aquí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero probar la trucha de Salento",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero probar una trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero probar esa trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero probar la famosa trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me encantaría probar la trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustaría probar una trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Vamos a probar la trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tengo ganas de probar una trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tengo muchas ganas de probar la trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Probar la trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Probemos la trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a probar la trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero que probemos la trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Primero quiero probar la trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero almorzar y probar la trucha",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero saber a qué sabe la trucha",
       "avoids": [
        "trap-fr-prouver"
       ],
       "also": []
      },
      {
       "es": "Quiero degustar la trucha",
       "avoids": [
        "trap-fr-prouver"
       ],
       "also": []
      },
      {
       "es": "Quiero comer una trucha",
       "avoids": [
        "trap-fr-prouver"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Quiero comer la trucha",
       "avoids": [
        "trap-fr-prouver"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Vamos a comer trucha",
       "avoids": [
        "trap-fr-prouver"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Comer trucha",
       "avoids": [
        "trap-fr-prouver"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Me gustaría comer trucha",
       "avoids": [
        "trap-fr-prouver"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "querer",
       "tense": "pres",
       "f": 0,
       "form": "quiero",
       "skill": null
      }
     ],
     "goal": "Choisir une spécialité locale",
     "task": "reply",
     "principle": "false-friends",
     "stage": "later",
     "limit": false,
     "also": [
      "article"
     ],
     "target": [
      "probar"
     ],
     "changed": [
      {
       "es": "Quiero probar el café"
      },
      {
       "es": "Quiero cocinar la trucha"
      },
      {
       "es": "Quiero descansar"
      },
      {
       "es": "No quiero probar la trucha"
      },
      {
       "es": "Quiero pescar una trucha"
      }
     ],
     "mistakes": [],
     "notes": [
      {
       "es": "Quiero gustar la trucha",
       "why": "Rare dans ce sens. Au quotidien : probar."
      },
      {
       "es": "Quiero degustar de la trucha",
       "why": "Se comprend. Plus simple : probar la trucha."
      }
     ],
     "uncertain": [],
     "variants": [
      {
       "id": "tra-probar-1-v1",
       "changes": "la chose",
       "react": {
        "es": "El mejor del mundo, y no exagero.",
        "fr": "Le meilleur du monde, et je n’exagère pas."
       },
       "ask": "¡Llegamos a Salento! ¿Qué quieres hacer?",
       "askFr": "On est à Salento ! Tu veux faire quoi ?",
       "cue": "Je veux goûter le café d’ici.",
       "model": "Quiero probar el café de aquí.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Quiero probar el café de acá",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustaría probar el café de aquí",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quisiera probar el café de aquí",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero probar el café de Salento",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero probar el café local",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero probar el café de la región",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero probar el café que hacen aquí",
         "avoids": [],
         "also": []
        },
        {
         "es": "Tengo ganas de probar el café de aquí",
         "avoids": [],
         "also": []
        },
        {
         "es": "Vamos a probar el café de aquí",
         "avoids": [],
         "also": []
        },
        {
         "es": "Probar el café de aquí",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me encantaría probar el café de aquí",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero ir a probar el café de aquí",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero probar un café de aquí",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero degustar el café de aquí",
         "avoids": [
          "trap-fr-prouver"
         ],
         "also": []
        },
        {
         "es": "Quiero probar el café",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Quiero tomar café",
         "avoids": [
          "trap-fr-prouver"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Quiero tomarme un café",
         "avoids": [
          "trap-fr-prouver"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Quiero tomar un café de aquí",
         "avoids": [
          "trap-fr-prouver"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Quiero probar la trucha"
        },
        {
         "es": "Quiero comprar café"
        },
        {
         "es": "No quiero probar el café"
        }
       ]
      },
      {
       "id": "tra-probar-1-v2",
       "changes": "le sens",
       "react": {
        "es": "Dale, pero cuidado con las lomas.",
        "fr": "Vas-y, mais attention aux côtes."
       },
       "ask": "¡Llegamos a Salento! ¿Qué quieres hacer?",
       "askFr": "On est à Salento ! Tu veux faire quoi ?",
       "cue": "Je veux essayer ce vélo.",
       "model": "Quiero probar esta bicicleta.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Me gustaría probar esta bicicleta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quisiera probar esta bicicleta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero probar esta bici",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustaría probar esta bici",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero probar esta cicla",
         "avoids": [],
         "also": []
        },
        {
         "es": "Tengo ganas de probar esta bicicleta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a probar esta bicicleta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Probar esta bicicleta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero probar la bicicleta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero probar esa bicicleta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero ensayar esta bicicleta",
         "avoids": [
          "trap-fr-prouver"
         ],
         "also": []
        },
        {
         "es": "Quiero ensayar esta cicla",
         "avoids": [
          "trap-fr-prouver"
         ],
         "also": []
        },
        {
         "es": "Me encantaría probar esta bicicleta",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero dar una vuelta en esta bicicleta",
         "avoids": [
          "trap-fr-prouver"
         ],
         "also": []
        },
        {
         "es": "Quiero montar en bicicleta",
         "avoids": [
          "trap-fr-prouver"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Quiero comprar esta bicicleta"
        },
        {
         "es": "Quiero alquilar esta bicicleta"
        },
        {
         "es": "Quiero probar la trucha"
        },
        {
         "es": "Quiero probar este carro"
        }
       ]
      }
     ],
     "react": {
      "es": "Con patacón, es una maravilla.",
      "fr": "Avec du patacón, c’est une merveille."
     },
     "known": [
      "querer"
     ],
     "fresh": [
      "la trucha"
     ],
     "note": "Second variation: probar also means to try something out."
    }
   ]
  },
  {
   "id": "mkt-mercado",
   "topic": "Au marché",
   "title": "Au marché de Paloquemao",
   "setting": "Tu fais les courses pour ce soir. La vendeuse te vouvoie.",
   "held": false,
   "turns": [
    {
     "id": "mkt-agreement-1",
     "ask": "La manzana roja está a mil pesos.",
     "askFr": "La pomme rouge est à mille pesos.",
     "cue": "Et les pommes vertes ?",
     "model": "¿Y las manzanas verdes?",
     "focus": "las manzanas",
     "tests": [
      "plural",
      "agreement"
     ],
     "supplied": [],
     "required": [
      "question",
      "les pommes vertes, au pluriel"
     ],
     "alternatives": [
      {
       "es": "¿Y las verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuánto cuestan las manzanas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Y a cómo están las manzanas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Y estas?",
       "avoids": [
        "plural",
        "agreement"
       ],
       "also": [
        "demonstrative"
       ],
       "partial": true
      },
      {
       "es": "¿Y la verde?",
       "avoids": [
        "plural"
       ],
       "also": [
        "article"
       ],
       "partial": true
      },
      {
       "es": "¿Las verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Las verdes cuánto cuestan?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Las verdes a cómo?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Y a cómo las verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Y a cómo las manzanas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿A cómo están las verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Las manzanas verdes a cómo están?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuánto valen las manzanas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuánto valen las verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuánto cuestan las verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Y las manzanas verdes cuánto cuestan?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Las manzanas verdes cuánto valen?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿En cuánto están las manzanas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿En cuánto salen las manzanas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Qué precio tienen las manzanas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuál es el precio de las manzanas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Las manzanas verdes también están a mil pesos?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Las verdes también están a mil?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Las verdes valen lo mismo?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Las manzanas verdes son más caras?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Y las manzanitas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Y esas manzanas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Y estas manzanas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Y las otras, las verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Y a cuánto están las manzanas verdes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Y las otras?",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Y esas?",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Y las manzanas?",
       "avoids": [
        "agreement"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "¿Y la manzana verde?",
       "avoids": [
        "plural"
       ],
       "also": [],
       "partial": true
      }
     ],
     "goal": "Demander le prix des autres pommes",
     "task": "ask",
     "principle": "agreement",
     "stage": "discover",
     "limit": false,
     "also": [],
     "target": [
      "verdes"
     ],
     "changed": [
      {
       "es": "¿Y las manzanas amarillas?"
      },
      {
       "es": "¿Y las peras verdes?"
      },
      {
       "es": "¿Y las manzanas rojas?"
      },
      {
       "es": "Quiero las manzanas verdes"
      },
      {
       "es": "Las manzanas verdes no me gustan"
      }
     ],
     "mistakes": [
      {
       "es": "¿Y las manzanas verde?",
       "skill": "agreement",
       "why": "L’adjectif prend aussi le pluriel : verdes."
      },
      {
       "es": "¿Y las manzana verdes?",
       "skill": "plural",
       "why": "Le nom prend un s : las manzanas."
      },
      {
       "es": "¿Y las manzanas verdas?",
       "skill": "agreement",
       "why": "Verde garde son e : verdes."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-agreement-1-v1",
       "changes": "le fruit",
       "react": {
        "es": "Esos también a mil. ¡Para una buena limonada!",
        "fr": "Ceux-là aussi à mille. Pour une bonne limonade !"
       },
       "ask": "La manzana roja está a mil pesos.",
       "askFr": "La pomme rouge est à mille pesos.",
       "cue": "Et les citrons jaunes ?",
       "model": "¿Y los limones amarillos?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿Y los amarillos?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿A cómo están los limones amarillos?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Y a cómo los limones amarillos?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Los limones amarillos a cómo están?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuánto cuestan los limones amarillos?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuánto valen los limones amarillos?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Y los limones amarillos cuánto cuestan?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Los limones amarillos cuánto valen?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿En cuánto están los limones amarillos?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Qué precio tienen los limones amarillos?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Y esos limones amarillos?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Y estos limones amarillos?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Y los limones?",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Y el limón amarillo?",
         "avoids": [
          "plural"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Y los limones verdes?"
        },
        {
         "es": "¿Y los mangos amarillos?"
        },
        {
         "es": "Quiero los limones amarillos"
        }
       ]
      },
      {
       "id": "mkt-agreement-1-v2",
       "changes": "le fruit et le nombre",
       "react": {
        "es": "Esa está a cuatro mil. Una delicia.",
        "fr": "Celle-là est à quatre mille. Un délice."
       },
       "ask": "La manzana roja está a mil pesos.",
       "askFr": "La pomme rouge est à mille pesos.",
       "cue": "Et la papaye mûre ?",
       "model": "¿Y la papaya madura?",
       "modelAvoids": [
        "plural"
       ],
       "alternatives": [
        {
         "es": "¿A cómo está la papaya madura?",
         "avoids": [
          "plural"
         ],
         "also": []
        },
        {
         "es": "¿Y a cómo la papaya madura?",
         "avoids": [
          "plural"
         ],
         "also": []
        },
        {
         "es": "¿La papaya madura a cómo está?",
         "avoids": [
          "plural"
         ],
         "also": []
        },
        {
         "es": "¿Cuánto cuesta la papaya madura?",
         "avoids": [
          "plural"
         ],
         "also": []
        },
        {
         "es": "¿Cuánto vale la papaya madura?",
         "avoids": [
          "plural"
         ],
         "also": []
        },
        {
         "es": "¿Y la papaya madura cuánto cuesta?",
         "avoids": [
          "plural"
         ],
         "also": []
        },
        {
         "es": "¿La papaya madura cuánto vale?",
         "avoids": [
          "plural"
         ],
         "also": []
        },
        {
         "es": "¿En cuánto está la papaya madura?",
         "avoids": [
          "plural"
         ],
         "also": []
        },
        {
         "es": "¿Qué precio tiene la papaya madura?",
         "avoids": [
          "plural"
         ],
         "also": []
        },
        {
         "es": "¿Y esta papaya madura?",
         "avoids": [
          "plural"
         ],
         "also": []
        },
        {
         "es": "¿Y esa papaya madura?",
         "avoids": [
          "plural"
         ],
         "also": []
        },
        {
         "es": "¿Y la papaya?",
         "avoids": [
          "plural",
          "agreement"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Y la madura?",
         "avoids": [
          "plural"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Y la papaya verde?"
        },
        {
         "es": "¿Y el mango maduro?"
        },
        {
         "es": "Quiero una papaya madura"
        },
        {
         "es": "¿La papaya está madura?"
        }
       ]
      }
     ],
     "react": {
      "es": "Al mismo precio, y están crocantes.",
      "fr": "Au même prix, et elles sont croquantes."
     },
     "known": [
      "la manzana",
      "verde"
     ],
     "fresh": [
      "verdes"
     ]
    },
    {
     "id": "mkt-object-1",
     "ask": "Las fresas están muy dulces.",
     "askFr": "Les fraises sont très sucrées.",
     "cue": "Je les prends.",
     "model": "Las llevo.",
     "focus": "las fresas",
     "tests": [
      "object"
     ],
     "supplied": [
      "object"
     ],
     "required": [
      "tu prends les fraises"
     ],
     "alternatives": [
      {
       "es": "Me las llevo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, por favor",
       "avoids": [
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Llevo las fresas",
       "avoids": [
        "object"
       ],
       "also": [
        "ending-ar-pres-0",
        "plural"
       ]
      },
      {
       "es": "Las quiero",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las voy a llevar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me las voy a llevar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a llevarlas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a llevármelas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero llevarlas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero llevármelas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las compro",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las voy a comprar",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me las llevo todas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Deme las fresas",
       "avoids": [
        "object"
       ],
       "also": []
      },
      {
       "es": "Démelas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Dámelas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me llevo las fresas",
       "avoids": [
        "object"
       ],
       "also": []
      },
      {
       "es": "Quiero las fresas",
       "avoids": [
        "object"
       ],
       "also": []
      },
      {
       "es": "Compro las fresas",
       "avoids": [
        "object"
       ],
       "also": []
      },
      {
       "es": "Voy a llevar las fresas",
       "avoids": [
        "object"
       ],
       "also": []
      },
      {
       "es": "Entonces las llevo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Entonces me las llevo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Deme una libra",
       "avoids": [
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Llevo una libra",
       "avoids": [
        "object"
       ],
       "also": [],
       "partial": true
      }
     ],
     "goal": "Prendre les fraises",
     "task": "complete",
     "principle": "object",
     "stage": "discover",
     "limit": false,
     "also": [],
     "target": [
      "las"
     ],
     "prompt": "___ llevo.",
     "choices": [
      "Las",
      "Los",
      "Les"
     ],
     "changed": [
      {
       "es": "No las llevo"
      },
      {
       "es": "No, gracias"
      },
      {
       "es": "Las voy a probar"
      },
      {
       "es": "Son muy caras"
      },
      {
       "es": "¿Las puedo probar?"
      }
     ],
     "mistakes": [
      {
       "es": "Los llevo",
       "skill": "object",
       "why": "Las fresas est féminin : las llevo."
      },
      {
       "es": "Les llevo",
       "skill": "object",
       "why": "Les fraises sont le complément direct : las llevo."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-object-1-v1",
       "changes": "le produit",
       "react": {
        "es": "¡Muy bien! Le pongo uno de ñapa.",
        "fr": "Très bien ! Je vous en mets un en cadeau."
       },
       "ask": "Los mangos están muy dulces.",
       "askFr": "Les mangues sont très sucrées.",
       "cue": "Je les prends.",
       "model": "Los llevo.",
       "choices": [
        "Las",
        "Los",
        "Les"
       ],
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Me los llevo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Los quiero",
         "avoids": [],
         "also": []
        },
        {
         "es": "Los compro",
         "avoids": [],
         "also": []
        },
        {
         "es": "Los voy a llevar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me los voy a llevar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a llevarlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero llevarlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Démelos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Dámelos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Llevo los mangos",
         "avoids": [
          "object"
         ],
         "also": []
        },
        {
         "es": "Me llevo los mangos",
         "avoids": [
          "object"
         ],
         "also": []
        },
        {
         "es": "Quiero los mangos",
         "avoids": [
          "object"
         ],
         "also": []
        },
        {
         "es": "Entonces los llevo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Llevo dos",
         "avoids": [
          "object"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, por favor",
         "avoids": [
          "object"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No los llevo"
        },
        {
         "es": "No, gracias"
        },
        {
         "es": "¿Los puedo probar?"
        },
        {
         "es": "Son muy caros"
        }
       ]
      },
      {
       "id": "mkt-object-1-v2",
       "changes": "le nombre",
       "react": {
        "es": "¡Listo! Si quiere, se la pelo.",
        "fr": "C’est parti ! Si vous voulez, je vous l’épluche."
       },
       "ask": "La piña está muy dulce.",
       "askFr": "L’ananas est très sucré.",
       "cue": "Je le prends.",
       "model": "La llevo.",
       "choices": [
        "La",
        "Lo",
        "Le"
       ],
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Me la llevo",
         "avoids": [],
         "also": []
        },
        {
         "es": "La quiero",
         "avoids": [],
         "also": []
        },
        {
         "es": "La compro",
         "avoids": [],
         "also": []
        },
        {
         "es": "La voy a llevar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me la voy a llevar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a llevarla",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero llevarla",
         "avoids": [],
         "also": []
        },
        {
         "es": "Démela",
         "avoids": [],
         "also": []
        },
        {
         "es": "Dámela",
         "avoids": [],
         "also": []
        },
        {
         "es": "Llevo la piña",
         "avoids": [
          "object"
         ],
         "also": []
        },
        {
         "es": "Me llevo la piña",
         "avoids": [
          "object"
         ],
         "also": []
        },
        {
         "es": "Quiero la piña",
         "avoids": [
          "object"
         ],
         "also": []
        },
        {
         "es": "Entonces la llevo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, por favor",
         "avoids": [
          "object"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No la llevo"
        },
        {
         "es": "No, gracias"
        },
        {
         "es": "¿La puedo probar?"
        },
        {
         "es": "Es muy cara"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Buena elección! No van a llegar ni a la casa.",
      "fr": "Bon choix ! Elles n’arriveront même pas jusqu’à la maison."
     },
     "known": [
      "llevar"
     ],
     "fresh": [
      "las (pronom)"
     ],
     "note": "Las fresas is on screen, so this shows noticing, not recall. Mangues and ananas have the opposite gender in Spanish: that is the point of the variations."
    },
    {
     "id": "mkt-agreement-2",
     "ask": "¿Cómo quiere los aguacates?",
     "askFr": "Comment voulez-vous les avocats ?",
     "cue": "Mûrs, mais pas trop mous.",
     "model": "Maduros, pero no muy blandos.",
     "focus": "los aguacates",
     "tests": [
      "agreement"
     ],
     "supplied": [],
     "required": [
      "mûrs",
      "pas trop mous"
     ],
     "alternatives": [
      {
       "es": "Maduros, pero no demasiado blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Los quiero maduros, pero no muy blandos",
       "avoids": [],
       "also": [
        "object",
        "pronoun-before"
       ]
      },
      {
       "es": "Para comer hoy",
       "avoids": [
        "agreement"
       ],
       "also": [
        "purpose"
       ],
       "partial": true
      },
      {
       "es": "Los quiero maduros, pero no tan blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros, pero no tan blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros, pero que no estén muy blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros, pero que no estén tan blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros, pero no muy blanditos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduritos, pero no muy blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros, pero un poco duros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros, pero firmes",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros y no muy blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros, pero no blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros, pero no tan maduros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero aguacates maduros, pero no muy blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quiero que estén maduros, pero no muy blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Los prefiero maduros, pero no muy blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan maduros, pero no muy blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan maduros, pero no demasiado blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Los quiero maduros, pero no demasiado blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Que estén maduros, pero no muy blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Que estén maduros, pero no blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Bien maduros, pero no muy blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Ya maduros, pero no muy blandos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros, pero todavía un poco firmes",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros, pero no aguados",
       "avoids": [],
       "also": []
      },
      {
       "es": "Maduros",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Los quiero maduros",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Bien maduros",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "No muy blandos",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Que no estén muy blandos",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Listos para comer",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "goal": "Obtenir des avocats à point",
     "task": "reply",
     "principle": "agreement",
     "stage": "apply",
     "limit": false,
     "also": [],
     "target": [
      "maduros",
      "blandos"
     ],
     "changed": [
      {
       "es": "Verdes"
      },
      {
       "es": "Maduros y blandos"
      },
      {
       "es": "Maduros, pero no muy grandes"
      },
      {
       "es": "Duros, por favor"
      },
      {
       "es": "No muy maduros"
      }
     ],
     "mistakes": [
      {
       "es": "Maduro, pero no muy blando",
       "skill": "agreement",
       "why": "Il y en a plusieurs : maduros, blandos."
      },
      {
       "es": "Maduros, pero no muy blandas",
       "skill": "agreement",
       "why": "El aguacate est masculin : blandos."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-agreement-2-v1",
       "changes": "le fruit",
       "react": {
        "es": "Esta es perfecta para mañana.",
        "fr": "Celle-ci sera parfaite pour demain."
       },
       "ask": "¿Cómo quiere la papaya?",
       "askFr": "Comment voulez-vous la papaye ?",
       "cue": "Mûre, mais pas trop molle.",
       "model": "Madura, pero no muy blanda.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Madura, pero no demasiado blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "Madura, pero no tan blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "La quiero madura, pero no muy blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "La quiero madura, pero no demasiado blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero una papaya madura, pero no muy blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "Madura, pero que no esté muy blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "Que esté madura, pero no muy blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "Madura, pero no blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "Madura, no muy blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "Madura, pero firme",
         "avoids": [],
         "also": []
        },
        {
         "es": "Madurita, pero no muy blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta madura, pero no muy blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "La prefiero madura, pero no muy blanda",
         "avoids": [],
         "also": []
        },
        {
         "es": "Madura",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "La quiero madura",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "No muy blanda",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Que no esté muy blanda",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Verde"
        },
        {
         "es": "Madura y blanda"
        },
        {
         "es": "Madura, pero no muy grande"
        }
       ]
      },
      {
       "id": "mkt-agreement-2-v2",
       "changes": "le fruit et la qualité",
       "react": {
        "es": "Ah, para un buen ajiaco.",
        "fr": "Ah, pour un bon ajiaco."
       },
       "ask": "¿Cómo quiere las papas?",
       "askFr": "Comment voulez-vous les pommes de terre ?",
       "cue": "Petites et jaunes.",
       "model": "Pequeñas y amarillas.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Amarillas y pequeñas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las quiero pequeñas y amarillas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las quiero amarillas y pequeñas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero papas pequeñas y amarillas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quiero papas amarillas pequeñas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las prefiero pequeñas y amarillas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Que sean pequeñas y amarillas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Pequeñitas y amarillas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Chiquitas y amarillas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gustan pequeñas y amarillas",
         "avoids": [],
         "also": []
        },
        {
         "es": "De las pequeñas y amarillas",
         "avoids": [],
         "also": []
        },
        {
         "es": "De las amarillas pequeñas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Pequeñas",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Amarillas",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Las amarillas",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Papas criollas",
         "avoids": [
          "agreement"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Grandes y amarillas"
        },
        {
         "es": "Pequeñas y rojas"
        },
        {
         "es": "Fritas"
        }
       ]
      }
     ],
     "react": {
      "es": "Usted sí sabe de aguacates.",
      "fr": "Vous vous y connaissez en avocats."
     },
     "known": [
      "el aguacate"
     ],
     "fresh": [
      "maduro",
      "blando"
     ]
    },
    {
     "id": "mkt-probar-1",
     "ask": "¿Quiere probar la guayaba?",
     "askFr": "Vous voulez goûter la goyave ?",
     "cue": "Que te propose-t-elle ?",
     "model": "De goûter la goyave",
     "focus": "la guayaba",
     "tests": [
      "trap-fr-prouver"
     ],
     "supplied": [
      "trap-fr-prouver"
     ],
     "required": [
      "offre de goûter"
     ],
     "alternatives": [],
     "goal": "Comprendre ce que la vendeuse t’offre",
     "task": "understand",
     "principle": "false-friends",
     "stage": "discover",
     "limit": false,
     "also": [],
     "target": [],
     "choices": [
      "De goûter la goyave",
      "De prouver que c’est une goyave",
      "D’acheter la goyave"
     ],
     "changed": [],
     "mistakes": [
      {
       "es": "De prouver que c’est une goyave",
       "skill": "trap-fr-prouver",
       "why": "Avec un fruit, probar = goûter."
      },
      {
       "es": "D’acheter la goyave",
       "skill": "trap-fr-prouver",
       "why": "Acheter se dit comprar. Elle t’en offre un morceau."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-probar-1-v1",
       "changes": "le contraste",
       "react": {
        "es": "Hoy está barata.",
        "fr": "Elle n’est pas chère aujourd’hui."
       },
       "ask": "¿Quiere comprar la guayaba?",
       "askFr": "Vous voulez acheter la goyave ?",
       "cue": "Que te propose-t-elle ?",
       "model": "D’acheter la goyave",
       "choices": [
        "De goûter la goyave",
        "De prouver que c’est une goyave",
        "D’acheter la goyave"
       ]
      }
     ],
     "react": {
      "es": "Es gratis, y huele delicioso.",
      "fr": "C’est gratuit, et ça sent délicieusement bon."
     },
     "known": [
      "una guayaba",
      "querer"
     ],
     "fresh": [
      "probar"
     ],
     "note": "Hide the French translation of the partner line until after the answer."
    },
    {
     "id": "mkt-ente-1",
     "ask": "¿Una bolsa de naranjas?",
     "askFr": "Un sac d’oranges ?",
     "cue": "Oui, c’est suffisant.",
     "model": "Sí, es suficiente.",
     "focus": "suficiente",
     "tests": [
      "en-ent-ente"
     ],
     "supplied": [],
     "required": [
      "oui",
      "quantité suffisante"
     ],
     "alternatives": [
      {
       "es": "Es suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, una bolsa es suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, eso es suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, con eso basta",
       "avoids": [
        "en-ent-ente"
       ],
       "also": [
        "ending-ar-pres-2"
       ]
      },
      {
       "es": "Sí, nada más",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Sí, está bien así",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Con eso es suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Con una es suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, una es suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, con una bolsa es suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, así es suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, ya es suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, es más que suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, creo que es suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, es suficiente para mí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, es suficiente para nosotros",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, me parece suficiente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Con una bolsa basta",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Sí, con una basta",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Sí, basta",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Sí, con eso tengo",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Sí, con eso está bien",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Sí, eso es todo",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Así está bien",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Sí, con una bolsa está bien",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Sí, está bien",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Sí, con eso alcanza",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Sí, una bolsa alcanza",
       "avoids": [
        "en-ent-ente"
       ],
       "also": []
      },
      {
       "es": "Sí, una bolsa",
       "avoids": [
        "en-ent-ente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, por favor",
       "avoids": [
        "en-ent-ente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí",
       "avoids": [
        "en-ent-ente"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "en-ent-ente",
       "lang": "en",
       "from": "sufficient",
       "to": [
        "suficiente",
        "suffisant"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "ser",
       "tense": "pres",
       "f": 2,
       "form": "es",
       "skill": null
      }
     ],
     "goal": "Dire que cela te suffit",
     "task": "reply",
     "principle": "english",
     "stage": "apply",
     "limit": false,
     "also": [],
     "target": [
      "suficiente"
     ],
     "changed": [
      {
       "es": "No, no es suficiente"
      },
      {
       "es": "No, dos bolsas"
      },
      {
       "es": "Sí, y otra de limones"
      },
      {
       "es": "No quiero naranjas"
      }
     ],
     "mistakes": [
      {
       "es": "Sí, es suficient",
       "skill": "en-ent-ente",
       "why": "La fin est -ente : suficiente."
      },
      {
       "es": "Sí, es suficiento",
       "skill": "en-ent-ente",
       "why": "-ente ne change pas avec le genre : suficiente."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-ente-1-v1",
       "changes": "le jugement",
       "react": {
        "es": "¡Gracias! Llegaron esta mañana.",
        "fr": "Merci ! Elles sont arrivées ce matin."
       },
       "ask": "¿Qué tal las naranjas?",
       "askFr": "Comment sont les oranges ?",
       "cue": "Elles sont excellentes.",
       "model": "Son excelentes.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Excelentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Están excelentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las naranjas son excelentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las naranjas están excelentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Son realmente excelentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me parecen excelentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Están buenísimas",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "Son muy buenas",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "Están muy buenas",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "Muy buenas",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "Buenísimas",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "Están deliciosas",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "Están muy ricas",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "Muy ricas",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "Son buenas",
         "avoids": [
          "en-ent-ente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Buenas",
         "avoids": [
          "en-ent-ente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Son malas"
        },
        {
         "es": "Son caras"
        },
        {
         "es": "No son excelentes"
        },
        {
         "es": "Son diferentes"
        }
       ]
      },
      {
       "id": "mkt-ente-1-v2",
       "changes": "le nombre",
       "react": {
        "es": "¡Usted tiene buen ojo!",
        "fr": "Vous avez l’œil !"
       },
       "ask": "¿Los dos mangos son iguales?",
       "askFr": "Les deux mangues sont pareilles ?",
       "cue": "Non, elles sont différentes.",
       "model": "No, son diferentes.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Son diferentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "Diferentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, los mangos son diferentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, los dos son diferentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, los dos mangos son diferentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, son muy diferentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, son un poco diferentes",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, uno es diferente del otro",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, cada uno es diferente",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, es diferente",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, son distintos",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "No, los mangos son distintos",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "No son iguales",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "No, no son iguales",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "No, no son los mismos",
         "avoids": [
          "en-ent-ente"
         ],
         "also": []
        },
        {
         "es": "No",
         "avoids": [
          "en-ent-ente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, son iguales"
        },
        {
         "es": "Sí, no son diferentes"
        },
        {
         "es": "Son excelentes"
        },
        {
         "es": "No, son dulces"
        }
       ]
      }
     ],
     "react": {
      "es": "Listo. ¡Vuelva pronto!",
      "fr": "Voilà. Revenez vite !"
     },
     "known": [
      "la naranja"
     ],
     "fresh": [
      "suficiente"
     ]
    }
   ]
  },
  {
   "id": "mkt-andres",
   "topic": "Au marché",
   "title": "Cuisiner ce qu’on a acheté",
   "setting": "Andrés, un ami, reçoit du monde. Vous cuisinez ce que tu rapportes du marché.",
   "held": false,
   "turns": [
    {
     "id": "mkt-endings-1",
     "ask": "¿Quién hace qué?",
     "askFr": "Qui fait quoi ?",
     "cue": "Je coupe l’oignon et tu prépares la salade.",
     "model": "Yo corto la cebolla y tú preparas la ensalada.",
     "focus": "cortar, preparar",
     "tests": [
      "ending-ar-pres-0",
      "ending-ar-pres-1"
     ],
     "supplied": [],
     "required": [
      "toi, l’oignon",
      "Andrés, la salade"
     ],
     "alternatives": [
      {
       "es": "Corto la cebolla y tú preparas la ensalada",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "Yo corto la cebolla y preparas la ensalada",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "Yo corto la cebolla y tú haces la ensalada",
       "avoids": [
        "ending-ar-pres-1"
       ],
       "also": [
        "ending-er-pres-1",
        "article"
       ]
      },
      {
       "es": "La cebolla para mí y la ensalada para ti",
       "avoids": [
        "ending-ar-pres-0",
        "ending-ar-pres-1"
       ],
       "also": [
        "article",
        "after-prep"
       ],
       "partial": true
      },
      {
       "es": "Yo me encargo de la cebolla y tú de la ensalada",
       "avoids": [
        "ending-ar-pres-1"
       ],
       "also": [
        "article"
       ],
       "partial": true
      },
      {
       "es": "Yo corto la cebolla mientras tú preparas la ensalada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tú preparas la ensalada y yo corto la cebolla",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo corto cebolla y tú preparas la ensalada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo corto la cebolla y usted prepara la ensalada",
       "avoids": [
        "ending-ar-pres-1"
       ],
       "also": []
      },
      {
       "es": "Yo pico la cebolla y tú preparas la ensalada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo pico la cebolla y tú haces la ensalada",
       "avoids": [
        "ending-ar-pres-1"
       ],
       "also": []
      },
      {
       "es": "Tú haces la ensalada y yo corto la cebolla",
       "avoids": [
        "ending-ar-pres-1"
       ],
       "also": []
      },
      {
       "es": "Yo voy a cortar la cebolla y tú vas a preparar la ensalada",
       "avoids": [
        "ending-ar-pres-0",
        "ending-ar-pres-1"
       ],
       "also": []
      },
      {
       "es": "Voy a cortar la cebolla y tú vas a preparar la ensalada",
       "avoids": [
        "ending-ar-pres-0",
        "ending-ar-pres-1"
       ],
       "also": []
      },
      {
       "es": "Yo corto la cebolla y tú te encargas de la ensalada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo corto la cebolla y tú te ocupas de la ensalada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo corto las cebollas y tú preparas la ensalada",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo corto la cebolla y vos preparás la ensalada",
       "avoids": [
        "ending-ar-pres-1"
       ],
       "also": []
      },
      {
       "es": "Yo corto la cebolla",
       "avoids": [
        "ending-ar-pres-1"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Tú preparas la ensalada",
       "avoids": [
        "ending-ar-pres-0"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Yo la cebolla y tú la ensalada",
       "avoids": [
        "ending-ar-pres-0",
        "ending-ar-pres-1"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Yo hago la cebolla y tú la ensalada",
       "avoids": [
        "ending-ar-pres-0",
        "ending-ar-pres-1"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "cortar",
       "tense": "pres",
       "f": 0,
       "form": "corto",
       "skill": "ending-ar-pres-0"
      },
      {
       "inf": "preparar",
       "tense": "pres",
       "f": 1,
       "form": "preparas",
       "skill": "ending-ar-pres-1"
      }
     ],
     "goal": "Partager le travail à deux",
     "task": "reply",
     "principle": "endings",
     "stage": "apply",
     "limit": false,
     "also": [
      "article"
     ],
     "target": [
      "corto",
      "preparas"
     ],
     "changed": [
      {
       "es": "Yo preparo la ensalada y tú cortas la cebolla"
      },
      {
       "es": "Yo corto el tomate y tú preparas la ensalada"
      },
      {
       "es": "Yo corto la cebolla y tú lavas la ensalada"
      },
      {
       "es": "Tú cortas la cebolla y yo preparo la ensalada"
      },
      {
       "es": "Yo corto la cebolla y preparo la ensalada"
      }
     ],
     "mistakes": [
      {
       "es": "Yo corta la cebolla y tú preparas la ensalada",
       "skill": "ending-ar-pres-0",
       "why": "Avec yo, la fin est -o : corto."
      },
      {
       "es": "Yo corto la cebolla y tú preparo la ensalada",
       "skill": "ending-ar-pres-1",
       "why": "Avec tú, la fin est -as : preparas."
      }
     ],
     "notes": [],
     "uncertain": [
      {
       "es": "Yo corto la cebolla y tú prepara la ensalada",
       "why": "Prepara peut être un ordre correct (« toi, prépare »). Ne pas corriger sans demander."
      }
     ],
     "variants": [
      {
       "id": "mkt-endings-1-v1",
       "changes": "les tâches",
       "react": {
        "es": "¡Hecho! El arroz me queda buenísimo.",
        "fr": "Marché conclu ! Je réussis très bien le riz."
       },
       "ask": "¿Quién hace qué?",
       "askFr": "Qui fait quoi ?",
       "cue": "Je lave les tomates et tu cuisines le riz.",
       "model": "Yo lavo los tomates y tú cocinas el arroz.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Tú cocinas el arroz y yo lavo los tomates",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo lavo los tomates mientras tú cocinas el arroz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo lavo los tomates y usted cocina el arroz",
         "avoids": [
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Yo lavo los tomates y tú haces el arroz",
         "avoids": [
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Yo lavo los tomates y tú preparas el arroz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Tú haces el arroz y yo lavo los tomates",
         "avoids": [
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Yo lavo los tomates y tú te encargas del arroz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo voy a lavar los tomates y tú vas a cocinar el arroz",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Yo lavo los tomates",
         "avoids": [
          "ending-ar-pres-1"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Tú cocinas el arroz",
         "avoids": [
          "ending-ar-pres-0"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Yo los tomates y tú el arroz",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Yo cocino el arroz y tú lavas los tomates"
        },
        {
         "es": "Yo corto los tomates y tú cocinas el arroz"
        },
        {
         "es": "Yo lavo los tomates y cocino el arroz"
        }
       ]
      },
      {
       "id": "mkt-endings-1-v2",
       "changes": "les personnes",
       "react": {
        "es": "¡Qué buen equipo!",
        "fr": "Quelle bonne équipe !"
       },
       "ask": "¿Quién hace qué?",
       "askFr": "Qui fait quoi ?",
       "cue": "On coupe l’ail et Andrés prépare la sauce.",
       "model": "Nosotros cortamos el ajo y Andrés prepara la salsa.",
       "modelAvoids": [
        "ending-ar-pres-0",
        "ending-ar-pres-1"
       ],
       "alternatives": [
        {
         "es": "Cortamos el ajo y Andrés prepara la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Nosotros cortamos el ajo, Andrés prepara la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Andrés prepara la salsa y nosotros cortamos el ajo",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Nosotros picamos el ajo y Andrés prepara la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Picamos el ajo y Andrés prepara la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Nosotros cortamos el ajo y Andrés hace la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Cortamos el ajo y Andrés hace la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Nosotros picamos el ajo y Andrés hace la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Nosotras cortamos el ajo y Andrés prepara la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Nosotros cortamos el ajo mientras Andrés prepara la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Nosotros vamos a cortar el ajo y Andrés va a preparar la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Nosotros cortamos el ajo y Andrés se encarga de la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": []
        },
        {
         "es": "Nosotros cortamos el ajo",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Andrés prepara la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Nosotros el ajo y Andrés la salsa",
         "avoids": [
          "ending-ar-pres-0",
          "ending-ar-pres-1"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Nosotros preparamos la salsa y Andrés corta el ajo"
        },
        {
         "es": "Andrés corta el ajo y prepara la salsa"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Hecho! Pero no se vale llorar.",
      "fr": "Marché conclu ! Mais interdit de pleurer."
     },
     "known": [
      "la cebolla"
     ],
     "fresh": [
      "cortar",
      "preparar",
      "la ensalada"
     ]
    },
    {
     "id": "mkt-object-2",
     "ask": "¿Y los tomates?",
     "askFr": "Et les tomates ?",
     "cue": "Je les ai déjà lavées.",
     "model": "Ya los lavé.",
     "focus": "los tomates",
     "tests": [
      "object",
      "pronoun-before"
     ],
     "supplied": [],
     "required": [
      "tomates lavées",
      "par toi",
      "déjà fait"
     ],
     "alternatives": [
      {
       "es": "Los lavé ya",
       "avoids": [],
       "also": [
        "ending-ar-pret-0"
       ]
      },
      {
       "es": "Yo ya los lavé",
       "avoids": [],
       "also": [
        "ending-ar-pret-0"
       ]
      },
      {
       "es": "Ya los lavé yo",
       "avoids": [],
       "also": [
        "ending-ar-pret-0"
       ]
      },
      {
       "es": "Ya están lavados",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [
        "agreement"
       ]
      },
      {
       "es": "Ya lavé los tomates",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [
        "ending-ar-pret-0",
        "plural"
       ]
      },
      {
       "es": "Ya están listos",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [
        "agreement"
       ],
       "partial": true
      },
      {
       "es": "Ya los he lavado",
       "avoids": [],
       "also": []
      },
      {
       "es": "Los he lavado ya",
       "avoids": [],
       "also": []
      },
      {
       "es": "Los lavé",
       "avoids": [],
       "also": []
      },
      {
       "es": "Ya los lavé todos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Los tomates ya los lavé",
       "avoids": [],
       "also": []
      },
      {
       "es": "Los tomates los lavé ya",
       "avoids": [],
       "also": []
      },
      {
       "es": "Acabo de lavarlos",
       "avoids": [
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Los acabo de lavar",
       "avoids": [
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Ya los lavé hace un rato",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tranquilo, ya los lavé",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tranquila, ya los lavé",
       "avoids": [],
       "also": []
      },
      {
       "es": "Ya terminé de lavarlos",
       "avoids": [
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Ya lavé todos los tomates",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Los tomates ya están lavados",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Están lavados",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Ya están limpios",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Ya están limpiecitos",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Ya se lavaron",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": []
      },
      {
       "es": "Ya",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Listos",
       "avoids": [
        "object",
        "pronoun-before"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "lavar",
       "tense": "pret",
       "f": 0,
       "form": "lavé",
       "skill": "ending-ar-pret-0"
      }
     ],
     "goal": "Dire que c’est fait",
     "task": "reply",
     "principle": "object",
     "stage": "apply",
     "limit": false,
     "also": [
      "ending-ar-pret-0"
     ],
     "target": [
      "los"
     ],
     "changed": [
      {
       "es": "Los voy a lavar"
      },
      {
       "es": "Ya los corté"
      },
      {
       "es": "No los lavé"
      },
      {
       "es": "Ya los compré"
      },
      {
       "es": "Los lavó Andrés"
      },
      {
       "es": "Ya los lavamos"
      },
      {
       "es": "Todavía no los lavo"
      }
     ],
     "mistakes": [
      {
       "es": "Ya las lavé",
       "skill": "object",
       "why": "La tomate, mais el tomate : los lavé."
      },
      {
       "es": "Ya les lavé",
       "skill": "object",
       "why": "Pour une chose lavée : los."
      },
      {
       "es": "Ya lavé los",
       "skill": "pronoun-before",
       "why": "Devant le verbe conjugué : los lavé."
      },
      {
       "es": "Ya los lavó",
       "skill": "ending-ar-pret-0",
       "why": "Lavó, c’est lui ou elle. Pour toi : lavé."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-object-2-v1",
       "changes": "l’aliment",
       "react": {
        "es": "¡Eres una máquina!",
        "fr": "Tu es une vraie machine !"
       },
       "ask": "¿Y la lechuga?",
       "askFr": "Et la laitue ?",
       "cue": "Je l’ai déjà coupée.",
       "model": "Ya la corté.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "La corté ya",
         "avoids": [],
         "also": []
        },
        {
         "es": "Ya la he cortado",
         "avoids": [],
         "also": []
        },
        {
         "es": "La he cortado ya",
         "avoids": [],
         "also": []
        },
        {
         "es": "La corté",
         "avoids": [],
         "also": []
        },
        {
         "es": "La lechuga ya la corté",
         "avoids": [],
         "also": []
        },
        {
         "es": "Acabo de cortarla",
         "avoids": [
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "La acabo de cortar",
         "avoids": [
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Ya la piqué",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo ya la piqué",
         "avoids": [],
         "also": []
        },
        {
         "es": "Ya corté la lechuga",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Ya está cortada",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Ya está picada",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Ya está lista",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Ya está",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Ya la lavé"
        },
        {
         "es": "No la corté"
        },
        {
         "es": "La voy a cortar"
        },
        {
         "es": "Ya la cortó Andrés"
        }
       ]
      },
      {
       "id": "mkt-object-2-v2",
       "changes": "l’aliment et l’action",
       "react": {
        "es": "Con razón huele tan rico.",
        "fr": "Voilà pourquoi ça sent si bon."
       },
       "ask": "¿Y el arroz?",
       "askFr": "Et le riz ?",
       "cue": "Je l’ai déjà préparé.",
       "model": "Ya lo preparé.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Lo preparé ya",
         "avoids": [],
         "also": []
        },
        {
         "es": "Ya lo he preparado",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo he preparado ya",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo preparé",
         "avoids": [],
         "also": []
        },
        {
         "es": "El arroz ya lo preparé",
         "avoids": [],
         "also": []
        },
        {
         "es": "Acabo de prepararlo",
         "avoids": [
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Lo acabo de preparar",
         "avoids": [
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Ya lo hice",
         "avoids": [],
         "also": []
        },
        {
         "es": "Ya hice el arroz",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Ya preparé el arroz",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Ya cociné el arroz",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Ya lo cociné",
         "avoids": [],
         "also": []
        },
        {
         "es": "Ya está preparado",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Ya está hecho",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Ya está listo",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": []
        },
        {
         "es": "Ya está",
         "avoids": [
          "object",
          "pronoun-before"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Ya lo comí"
        },
        {
         "es": "No lo preparé"
        },
        {
         "es": "Lo voy a preparar"
        },
        {
         "es": "Ya lo preparó Andrés"
        },
        {
         "es": "Ya lo compré"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Qué rapidez! Te contrato.",
      "fr": "Quelle rapidité ! Je t’embauche."
     },
     "known": [
      "el tomate",
      "lavar",
      "ya"
     ],
     "fresh": []
    },
    {
     "id": "mkt-placement-1",
     "ask": "¿Qué hacemos con las papas?",
     "askFr": "Qu’est-ce qu’on fait des pommes de terre ?",
     "cue": "On va les faire au four.",
     "model": "Vamos a hacerlas al horno.",
     "focus": "las papas",
     "tests": [
      "infinitive",
      "object"
     ],
     "supplied": [],
     "required": [
      "nous",
      "action à venir",
      "cuisson au four"
     ],
     "alternatives": [
      {
       "es": "Las vamos a hacer al horno",
       "avoids": [],
       "also": [
        "future"
       ]
      },
      {
       "es": "Vamos a cocinarlas al horno",
       "avoids": [],
       "also": [
        "future"
       ]
      },
      {
       "es": "Vamos a hornearlas",
       "avoids": [],
       "also": [
        "future"
       ]
      },
      {
       "es": "Las vamos a hornear",
       "avoids": [],
       "also": [
        "future"
       ]
      },
      {
       "es": "Al horno",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Papas al horno",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Las hacemos al horno",
       "avoids": [
        "infinitive"
       ],
       "also": [
        "pronoun-before",
        "ending-er-pres-3"
       ]
      },
      {
       "es": "Vamos a hacerlas en el horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las vamos a hacer en el horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Vamos a prepararlas al horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las vamos a preparar al horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Vamos a prepararlas en el horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las vamos a cocinar al horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las vamos a cocinar en el horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Vamos a cocinarlas en el horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Vamos a meterlas al horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las vamos a meter al horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Vamos a ponerlas en el horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las vamos a poner en el horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Vamos a asarlas al horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las vamos a asar al horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Podemos hacerlas al horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las podemos hacer al horno",
       "avoids": [],
       "also": []
      },
      {
       "es": "Hagámoslas al horno",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "Las hacemos en el horno",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "Las horneamos",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "Las metemos al horno",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "Las ponemos en el horno",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "Las cocinamos al horno",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "Las preparamos al horno",
       "avoids": [
        "infinitive"
       ],
       "also": []
      },
      {
       "es": "En el horno",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Vamos a hacer papas al horno",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Vamos a hacer las papas al horno",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Vamos a hornear las papas",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Vamos a cocinar las papas al horno",
       "avoids": [
        "infinitive",
        "object"
       ],
       "also": []
      },
      {
       "es": "Vamos a hacerlas",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Vamos a cocinarlas",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Las vamos a cocinar",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "goal": "Choisir la cuisson",
     "task": "reply",
     "principle": "placement",
     "stage": "apply",
     "limit": false,
     "also": [
      "future"
     ],
     "target": [
      "hacerlas"
     ],
     "changed": [
      {
       "es": "Vamos a freírlas"
      },
      {
       "es": "Las vamos a freír"
      },
      {
       "es": "Vamos a cocinarlas en agua"
      },
      {
       "es": "No vamos a hacerlas al horno"
      },
      {
       "es": "Vamos a pelarlas"
      },
      {
       "es": "Vamos a hacer puré"
      }
     ],
     "mistakes": [
      {
       "es": "Vamos a las hacer al horno",
       "skill": "infinitive",
       "why": "Pas au milieu : vamos a hacerlas ou las vamos a hacer."
      },
      {
       "es": "Vamos a hacerlos al horno",
       "skill": "object",
       "why": "Bien placé. Las papas est féminin : hacerlas."
      },
      {
       "es": "Va a hacerlas al horno",
       "skill": "future",
       "why": "« On » veut dire « nous » : vamos a hacerlas."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-placement-1-v1",
       "changes": "l’aliment",
       "react": {
        "es": "Perfecto. Yo pongo el ajo y el limón.",
        "fr": "Parfait. Je m’occupe de l’ail et du citron."
       },
       "ask": "¿Qué hacemos con el pollo?",
       "askFr": "Qu’est-ce qu’on fait du poulet ?",
       "cue": "On va le faire au four.",
       "model": "Vamos a hacerlo al horno.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Lo vamos a hacer al horno",
         "avoids": [],
         "also": []
        },
        {
         "es": "Vamos a hacerlo en el horno",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo vamos a hacer en el horno",
         "avoids": [],
         "also": []
        },
        {
         "es": "Vamos a cocinarlo al horno",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo vamos a cocinar al horno",
         "avoids": [],
         "also": []
        },
        {
         "es": "Vamos a prepararlo al horno",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo vamos a preparar al horno",
         "avoids": [],
         "also": []
        },
        {
         "es": "Vamos a hornearlo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo vamos a hornear",
         "avoids": [],
         "also": []
        },
        {
         "es": "Vamos a asarlo al horno",
         "avoids": [],
         "also": []
        },
        {
         "es": "Vamos a meterlo al horno",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo hacemos al horno",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Lo metemos al horno",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Vamos a hacer el pollo al horno",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Vamos a hornear el pollo",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Al horno",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "En el horno",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Pollo al horno",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Vamos a hacerlo",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Vamos a cocinarlo",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Vamos a freírlo"
        },
        {
         "es": "Lo vamos a hacer a la parrilla"
        },
        {
         "es": "Vamos a cortarlo"
        }
       ]
      },
      {
       "id": "mkt-placement-1-v2",
       "changes": "le verbe conjugué",
       "react": {
        "es": "Esa idea me encanta.",
        "fr": "J’adore cette idée."
       },
       "ask": "¿Qué hacemos con los platos?",
       "askFr": "Qu’est-ce qu’on fait des assiettes ?",
       "cue": "On peut les laver demain.",
       "model": "Podemos lavarlos mañana.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Los podemos lavar mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Mañana los podemos lavar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Mañana podemos lavarlos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Se pueden lavar mañana",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Los lavamos mañana",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Mañana los lavamos",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Podemos lavar los platos mañana",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": []
        },
        {
         "es": "Los vamos a lavar mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Vamos a lavarlos mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lavémoslos mañana",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Podemos dejarlos para mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Los podemos dejar para mañana",
         "avoids": [],
         "also": []
        },
        {
         "es": "Los dejamos para mañana",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Dejémoslos para mañana",
         "avoids": [
          "infinitive"
         ],
         "also": []
        },
        {
         "es": "Podemos lavarlos",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Los podemos lavar",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Mañana",
         "avoids": [
          "infinitive",
          "object"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Podemos lavarlos ahora"
        },
        {
         "es": "Vamos a lavarlos hoy"
        },
        {
         "es": "No podemos lavarlos mañana"
        },
        {
         "es": "Podemos guardarlos mañana"
        }
       ]
      }
     ],
     "react": {
      "es": "Mmm, ya tengo hambre.",
      "fr": "Mmm, j’ai déjà faim."
     },
     "known": [
      "la papa",
      "vamos a"
     ],
     "fresh": [
      "al horno"
     ]
    },
    {
     "id": "mkt-mente-1",
     "ask": "¿Le pongo queso al mango?",
     "askFr": "Je mets du fromage avec la mangue ?",
     "cue": "Oui, ils vont parfaitement ensemble. (combinar)",
     "model": "Sí, combinan perfectamente.",
     "focus": "perfecto",
     "tests": [
      "mente"
     ],
     "supplied": [],
     "required": [
      "oui",
      "fromage et mangue vont très bien ensemble"
     ],
     "alternatives": [
      {
       "es": "Sí, se combinan perfectamente",
       "avoids": [],
       "also": [
        "ending-ar-pres-4"
       ]
      },
      {
       "es": "Combinan perfectamente",
       "avoids": [],
       "also": [
        "ending-ar-pres-4"
       ]
      },
      {
       "es": "Sí, van perfectamente juntos",
       "avoids": [],
       "also": [
        "agreement"
       ]
      },
      {
       "es": "Sí, combinan muy bien",
       "avoids": [
        "mente"
       ],
       "also": [
        "ending-ar-pres-4"
       ]
      },
      {
       "es": "Sí, quedan deliciosos juntos",
       "avoids": [
        "mente"
       ],
       "also": [
        "ending-ar-pres-4",
        "agreement"
       ]
      },
      {
       "es": "Sí, claro",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, el queso y el mango combinan perfectamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, quedan perfectamente juntos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, van perfectamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, juntos combinan perfectamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pegan perfectamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, se complementan perfectamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, combinan perfectamente juntos",
       "avoids": [],
       "also": []
      },
      {
       "es": "El mango y el queso combinan perfectamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, van muy bien juntos",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, quedan muy bien juntos",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, quedan perfectos juntos",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, son perfectos juntos",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, es una combinación perfecta",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, es la combinación perfecta",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Es una combinación perfecta",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, son la pareja perfecta",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, hacen una combinación perfecta",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, pegan muy bien",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, combinan súper bien",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, el mango con queso es perfecto",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Sí, combinan",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, van juntos",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, combinan bien",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, por favor",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, es rico",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "mente",
       "lang": "es",
       "from": [
        "perfecto",
        "parfait"
       ],
       "to": [
        "perfectamente",
        "parfaitement"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "combinar",
       "tense": "pres",
       "f": 4,
       "form": "combinan",
       "skill": "ending-ar-pres-4"
      }
     ],
     "goal": "Encourager un mélange surprenant",
     "task": "reply",
     "principle": "mente",
     "stage": "apply",
     "limit": false,
     "also": [
      "ending-ar-pres-4"
     ],
     "target": [
      "perfectamente"
     ],
     "changed": [
      {
       "es": "No, no combinan"
      },
      {
       "es": "Sí, me gusta el queso"
      },
      {
       "es": "No, gracias"
      },
      {
       "es": "No, sin queso"
      },
      {
       "es": "Sí, es perfectamente posible"
      }
     ],
     "mistakes": [
      {
       "es": "Sí, combinan perfectomente",
       "skill": "mente",
       "why": "Passe par le féminin : perfecta → perfectamente."
      }
     ],
     "notes": [],
     "uncertain": [
      {
       "es": "Sí, combina perfectamente",
       "why": "Correct si le sujet est le mélange. Avec les deux aliments : combinan."
      }
     ],
     "variants": [
      {
       "id": "mkt-mente-1-v1",
       "changes": "le sujet",
       "react": {
        "es": "Eso dicen todos, hasta que se quema.",
        "fr": "C’est ce que tout le monde dit, jusqu’à ce que ça brûle."
       },
       "ask": "¿Es difícil la receta?",
       "askFr": "La recette est difficile ?",
       "cue": "Non, ça se prépare facilement.",
       "model": "No, se prepara fácilmente.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "No, es fácil",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, se prepara muy fácilmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, se hace fácilmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Se prepara fácilmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, la receta se prepara fácilmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, se puede preparar fácilmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, uno la prepara fácilmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, es muy fácil",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, es fácil de preparar",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, es muy fácil de preparar",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, es fácil de hacer",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, es muy fácil de hacer",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, es fácil prepararla",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, se prepara con facilidad",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, es sencilla",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, es muy sencilla",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No, no es difícil",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No, para nada",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, es difícil"
        },
        {
         "es": "No, se prepara rápidamente"
        }
       ]
      },
      {
       "id": "mkt-mente-1-v2",
       "changes": "l’accord",
       "react": {
        "es": "¡Gracias! Es una receta de mi abuela.",
        "fr": "Merci ! C’est une recette de ma grand-mère."
       },
       "ask": "¿Te gusta la sopa?",
       "askFr": "Tu aimes la soupe ?",
       "cue": "Oui, elle est absolument délicieuse.",
       "model": "Sí, está absolutamente deliciosa.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Sí, es absolutamente deliciosa",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, la sopa está absolutamente deliciosa",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, absolutamente deliciosa",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, está completamente deliciosa",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, está realmente deliciosa",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, está deliciosa",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, está muy deliciosa",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, está riquísima",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, está buenísima",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, me encanta",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, me encanta, está deliciosa",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, está demasiado rica",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, está increíblemente deliciosa",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, me gusta",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, está rica",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, está buena",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No, está absolutamente horrible"
        },
        {
         "es": "No, no me gusta"
        },
        {
         "es": "Sí, pero está fría"
        },
        {
         "es": "Sí, el arroz está absolutamente delicioso"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Yo sabía! Mi abuela dice lo mismo.",
      "fr": "Je le savais ! Ma grand-mère dit pareil."
     },
     "known": [
      "el queso",
      "perfecto"
     ],
     "fresh": [
      "combinar",
      "perfectamente"
     ]
    },
    {
     "id": "mkt-vaso-1",
     "ask": "¿Falta algo en la mesa?",
     "askFr": "Il manque quelque chose sur la table ?",
     "cue": "Oui, il manque un verre.",
     "model": "Sí, falta un vaso.",
     "focus": "el vaso",
     "tests": [
      "trap-fr-vase"
     ],
     "supplied": [],
     "required": [
      "oui",
      "un verre manque"
     ],
     "alternatives": [
      {
       "es": "Falta un vaso",
       "avoids": [],
       "also": [
        "indefinite",
        "ending-ar-pres-2"
       ]
      },
      {
       "es": "Sí, un vaso",
       "avoids": [],
       "also": [
        "indefinite"
       ]
      },
      {
       "es": "Sí, nos falta un vaso",
       "avoids": [],
       "also": [
        "indefinite",
        "ending-ar-pres-2"
       ]
      },
      {
       "es": "Sí, falta algo para tomar agua",
       "avoids": [
        "trap-fr-vase"
       ],
       "also": [
        "ending-ar-pres-2",
        "purpose"
       ],
       "partial": true
      },
      {
       "es": "Sí, hace falta un vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Nos hace falta un vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, falta uno de los vasos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, falta otro vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, falta un vasito",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, falta el vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, falta mi vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, necesitamos un vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, necesitamos otro vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, necesito un vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, me falta un vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "No tengo vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, falta un vaso en la mesa",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, en la mesa falta un vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, falta poner un vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, nos falta poner un vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, hay que poner un vaso más",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, falta un vaso para el agua",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, creo que falta un vaso",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí",
       "avoids": [
        "trap-fr-vase"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, falta algo",
       "avoids": [
        "trap-fr-vase"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, falta uno",
       "avoids": [
        "trap-fr-vase"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "faltar",
       "tense": "pres",
       "f": 2,
       "form": "falta",
       "skill": "ending-ar-pres-2"
      }
     ],
     "goal": "Signaler ce qui manque",
     "task": "reply",
     "principle": "false-friends",
     "stage": "discover",
     "limit": false,
     "also": [
      "indefinite",
      "ending-ar-pres-2"
     ],
     "target": [
      "vaso"
     ],
     "changed": [
      {
       "es": "Sí, falta un florero",
       "why": "Un florero est un vase. Pour boire : un vaso."
      },
      {
       "es": "Sí, falta un plato"
      },
      {
       "es": "No, no falta nada"
      },
      {
       "es": "Sí, faltan dos vasos"
      },
      {
       "es": "Sí, falta una botella"
      },
      {
       "es": "Sí, falta un tenedor"
      },
      {
       "es": "No, hay un vaso"
      }
     ],
     "mistakes": [
      {
       "es": "Sí, falta un verre",
       "skill": "trap-fr-vase",
       "why": "Un verre pour boire se dit un vaso."
      },
      {
       "es": "Sí, faltan un vaso",
       "skill": "ending-ar-pres-2",
       "why": "Un seul verre : falta."
      }
     ],
     "notes": [],
     "uncertain": [
      {
       "es": "Sí, falta una copa",
       "why": "Correct pour un verre à pied, par exemple à vin. Demander lequel."
      }
     ],
     "variants": [
      {
       "id": "mkt-vaso-1-v1",
       "changes": "le nombre",
       "react": {
        "es": "Ya los traigo. ¡Cada vez somos más!",
        "fr": "Je les apporte. On est de plus en plus nombreux !"
       },
       "ask": "¿Falta algo en la mesa?",
       "askFr": "Il manque quelque chose sur la table ?",
       "cue": "Oui, il manque deux verres.",
       "model": "Sí, faltan dos vasos.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Dos vasos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, nos faltan dos vasos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, hacen falta dos vasos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, nos hacen falta dos vasos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, necesitamos dos vasos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Necesitamos dos vasos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, faltan dos vasitos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, faltan otros dos vasos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, necesitamos otros dos vasos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, necesitamos dos vasos más",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, todavía faltan dos vasos",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, hay que poner dos vasos más",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, faltan vasos",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, faltan dos",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, falta un vaso"
        },
        {
         "es": "Sí, faltan dos platos"
        },
        {
         "es": "No, no falta nada"
        }
       ]
      },
      {
       "id": "mkt-vaso-1-v2",
       "changes": "l’objet",
       "react": {
        "es": "Ya traigo uno. Nadie se queda sin cenar.",
        "fr": "J’en apporte une. Personne ne reste sans dîner."
       },
       "ask": "¿Falta algo en la mesa?",
       "askFr": "Il manque quelque chose sur la table ?",
       "cue": "Oui, il manque une assiette.",
       "model": "Sí, falta un plato.",
       "modelAvoids": [
        "trap-fr-vase"
       ],
       "alternatives": [
        {
         "es": "Falta un plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Un plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí, un plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí, nos falta un plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Nos falta un plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí, hace falta un plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí, nos hace falta un plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí, necesitamos un plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Necesitamos un plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí, falta otro plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí, falta un platico",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí, me falta un plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí, necesitamos otro plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí, hay que poner un plato más",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí, falta el plato",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": []
        },
        {
         "es": "Sí",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, falta algo",
         "avoids": [
          "trap-fr-vase"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, falta un vaso"
        },
        {
         "es": "Sí, faltan dos platos"
        },
        {
         "es": "No, no falta nada"
        }
       ]
      }
     ],
     "react": {
      "es": "Ay, sí. Ya traigo uno.",
      "fr": "Ah oui. J’en apporte un."
     },
     "known": [
      "la mesa"
     ],
     "fresh": [
      "el vaso"
     ]
    },
    {
     "id": "mkt-agreement-3",
     "ask": "¿Qué tal la comida colombiana?",
     "askFr": "Que penses-tu de la cuisine colombienne ?",
     "cue": "J’aime les arepas, mais je n’aime pas le mondongo.",
     "model": "Me gustan las arepas, pero no me gusta el mondongo.",
     "focus": "las arepas, el mondongo",
     "tests": [
      "gustar-number"
     ],
     "supplied": [],
     "required": [
      "tu aimes les arepas",
      "tu n’aimes pas le mondongo"
     ],
     "alternatives": [
      {
       "es": "A mí me gustan las arepas, pero no me gusta el mondongo",
       "avoids": [],
       "also": [
        "gustar",
        "plural",
        "article",
        "negation"
       ]
      },
      {
       "es": "Me gustan las arepas, pero el mondongo no me gusta",
       "avoids": [],
       "also": [
        "gustar",
        "plural",
        "article",
        "negation"
       ]
      },
      {
       "es": "Me gustan las arepas, pero el mondongo no",
       "avoids": [],
       "also": [
        "gustar",
        "plural",
        "article"
       ]
      },
      {
       "es": "Prefiero las arepas",
       "avoids": [
        "gustar-number"
       ],
       "also": [
        "plural"
       ],
       "partial": true
      },
      {
       "es": "Las arepas son ricas, pero el mondongo no",
       "avoids": [
        "gustar-number"
       ],
       "also": [
        "agreement",
        "plural",
        "article"
       ]
      },
      {
       "es": "Me gustan las arepas, pero no el mondongo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan las arepas, el mondongo no",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan mucho las arepas, pero no me gusta el mondongo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las arepas me gustan, pero el mondongo no",
       "avoids": [],
       "also": []
      },
      {
       "es": "Las arepas me gustan, pero el mondongo no me gusta",
       "avoids": [],
       "also": []
      },
      {
       "es": "A mí me gustan las arepas, pero el mondongo no",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan las arepas, aunque no me gusta el mondongo",
       "avoids": [],
       "also": []
      },
      {
       "es": "No me gusta el mondongo, pero me gustan las arepas",
       "avoids": [],
       "also": []
      },
      {
       "es": "El mondongo no me gusta, pero las arepas sí",
       "avoids": [],
       "also": []
      },
      {
       "es": "No me gusta el mondongo, pero las arepas sí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan las arepas y no me gusta el mondongo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan las arepas, pero no me gusta nada el mondongo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan las arepas, pero no me gusta mucho el mondongo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Bien, me gustan las arepas, pero no me gusta el mondongo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Rica, me gustan las arepas, pero no me gusta el mondongo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan las arepas, pero detesto el mondongo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gustan las arepas, pero odio el mondongo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me encantan las arepas, pero no me gusta el mondongo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me encantan las arepas, pero el mondongo no",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Amo las arepas, pero odio el mondongo",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Las arepas están muy buenas, pero el mondongo no",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Las arepas son deliciosas, pero el mondongo no",
       "avoids": [
        "gustar-number"
       ],
       "also": []
      },
      {
       "es": "Me gustan las arepas",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Me gustan mucho las arepas",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "No me gusta el mondongo",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Me gustan las arepas, pero no todo",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Muy rica",
       "avoids": [
        "gustar-number"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Me gusta",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "goal": "Dire ce que tu aimes et ce que tu n’aimes pas",
     "task": "reply",
     "principle": "agreement",
     "stage": "apply",
     "limit": false,
     "also": [
      "gustar",
      "plural",
      "article",
      "negation"
     ],
     "target": [
      "gustan",
      "gusta"
     ],
     "changed": [
      {
       "es": "Me gustan las arepas y el mondongo"
      },
      {
       "es": "No me gustan las arepas, pero me gusta el mondongo"
      },
      {
       "es": "Me gusta el mondongo, pero no las arepas"
      },
      {
       "es": "No me gusta"
      },
      {
       "es": "Me gustan las arepas, pero no me gusta el ajiaco"
      }
     ],
     "mistakes": [
      {
       "es": "Me gusta las arepas, pero no me gusta el mondongo",
       "skill": "gustar-number",
       "why": "Las arepas sont plusieurs : me gustan."
      },
      {
       "es": "Me gustan las arepas, pero no me gustan el mondongo",
       "skill": "gustar-number",
       "why": "El mondongo est seul : no me gusta."
      },
      {
       "es": "Yo gusto las arepas, pero no el mondongo",
       "skill": "gustar",
       "why": "Les arepas me plaisent : me gustan."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-agreement-3-v1",
       "changes": "les goûts",
       "react": {
        "es": "Entonces tu ajiaco va sin alcaparras.",
        "fr": "Alors ton ajiaco sera sans câpres."
       },
       "ask": "¿Qué tal la comida colombiana?",
       "askFr": "Que penses-tu de la cuisine colombienne ?",
       "cue": "J’aime l’ajiaco, mais je n’aime pas les câpres.",
       "model": "Me gusta el ajiaco, pero no me gustan las alcaparras.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Me gusta el ajiaco, pero no las alcaparras",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta el ajiaco, pero las alcaparras no",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta el ajiaco, pero las alcaparras no me gustan",
         "avoids": [],
         "also": []
        },
        {
         "es": "El ajiaco me gusta, pero las alcaparras no",
         "avoids": [],
         "also": []
        },
        {
         "es": "El ajiaco me gusta, pero no me gustan las alcaparras",
         "avoids": [],
         "also": []
        },
        {
         "es": "El ajiaco sí me gusta, pero las alcaparras no",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta mucho el ajiaco, pero no me gustan las alcaparras",
         "avoids": [],
         "also": []
        },
        {
         "es": "A mí me gusta el ajiaco, pero no me gustan las alcaparras",
         "avoids": [],
         "also": []
        },
        {
         "es": "No me gustan las alcaparras, pero me gusta el ajiaco",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me encanta el ajiaco, pero no me gustan las alcaparras",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me encanta el ajiaco, pero las alcaparras no",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Me gusta el ajiaco, pero odio las alcaparras",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta el ajiaco sin alcaparras",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta el ajiaco",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "No me gustan las alcaparras",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Muy rica",
         "avoids": [
          "gustar-number"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Me gustan las alcaparras, pero no me gusta el ajiaco"
        },
        {
         "es": "Me gusta el ajiaco con alcaparras"
        },
        {
         "es": "No me gusta el ajiaco"
        }
       ]
      },
      {
       "id": "mkt-agreement-3-v2",
       "changes": "la personne",
       "react": {
        "es": "Entonces le guardamos dos.",
        "fr": "Alors on lui en garde deux."
       },
       "ask": "¿Y a tu hermana?",
       "askFr": "Et ta sœur ?",
       "cue": "Elle aime les empanadas.",
       "model": "A ella le gustan las empanadas.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Le gustan las empanadas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Le gustan mucho las empanadas",
         "avoids": [],
         "also": []
        },
        {
         "es": "A mi hermana le gustan las empanadas",
         "avoids": [],
         "also": []
        },
        {
         "es": "A ella le gustan mucho las empanadas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las empanadas le gustan",
         "avoids": [],
         "also": []
        },
        {
         "es": "A mi hermana le encantan las empanadas",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Le encantan las empanadas",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "A ella le encantan las empanadas",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Le fascinan las empanadas",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Ella ama las empanadas",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "Las empanadas",
         "avoids": [
          "gustar-number"
         ],
         "also": []
        },
        {
         "es": "A ella también le gusta",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Le gusta la comida colombiana",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No le gustan las empanadas"
        },
        {
         "es": "Me gustan las empanadas"
        },
        {
         "es": "Le gustan las arepas"
        },
        {
         "es": "A mi hermano le gustan las empanadas"
        }
       ]
      }
     ],
     "react": {
      "es": "Normal. El mondongo no es para todo el mundo.",
      "fr": "Normal. Le mondongo, ce n’est pas pour tout le monde."
     },
     "known": [
      "una arepa"
     ],
     "fresh": [
      "el mondongo"
     ],
     "note": "Needs both numbers in one reply, so neither gusta nor gustan alone can win. El mondongo no is a natural ellipsis and demonstrates gustan only."
    },
    {
     "id": "mkt-endings-2",
     "ask": "¿Qué hacen tus papás los domingos?",
     "askFr": "Que font tes parents le dimanche ?",
     "cue": "Ils mangent ensemble et partagent un dessert.",
     "model": "Comen juntos y comparten un postre.",
     "focus": "comer, compartir",
     "tests": [
      "ending-er-pres-4",
      "ending-ir-pres-4"
     ],
     "supplied": [],
     "required": [
      "tes parents",
      "manger ensemble",
      "partager un dessert"
     ],
     "alternatives": [
      {
       "es": "Mis papás comen juntos y comparten un postre",
       "avoids": [],
       "also": [
        "indefinite",
        "agreement"
       ]
      },
      {
       "es": "Ellos comen juntos y comparten un postre",
       "avoids": [],
       "also": [
        "indefinite",
        "agreement"
       ]
      },
      {
       "es": "Almuerzan juntos y comparten un postre",
       "avoids": [
        "ending-er-pres-4"
       ],
       "also": [
        "indefinite",
        "agreement"
       ]
      },
      {
       "es": "Comer juntos y compartir un postre",
       "avoids": [
        "ending-er-pres-4",
        "ending-ir-pres-4"
       ],
       "also": [
        "agreement",
        "indefinite"
       ]
      },
      {
       "es": "Ellos comen juntos y comparten el postre",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comen juntos y se comparten un postre",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comen juntos y comparten algún postre",
       "avoids": [],
       "also": []
      },
      {
       "es": "Los domingos comen juntos y comparten un postre",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comen juntos los domingos y comparten un postre",
       "avoids": [],
       "also": []
      },
      {
       "es": "Siempre comen juntos y comparten un postre",
       "avoids": [],
       "also": []
      },
      {
       "es": "Mis padres comen juntos y comparten un postre",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comen juntos y luego comparten un postre",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comen juntos y después comparten un postre",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comen juntos y comparten un postrecito",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comen los dos juntos y comparten un postre",
       "avoids": [],
       "also": []
      },
      {
       "es": "Comparten un postre y comen juntos",
       "avoids": [],
       "also": []
      },
      {
       "es": "Mis papás almuerzan juntos y comparten un postre",
       "avoids": [
        "ending-er-pres-4"
       ],
       "also": []
      },
      {
       "es": "Cenan juntos y comparten un postre",
       "avoids": [
        "ending-er-pres-4"
       ],
       "also": []
      },
      {
       "es": "Suelen comer juntos y compartir un postre",
       "avoids": [
        "ending-er-pres-4",
        "ending-ir-pres-4"
       ],
       "also": []
      },
      {
       "es": "Salen a comer juntos y comparten un postre",
       "avoids": [
        "ending-er-pres-4"
       ],
       "also": []
      },
      {
       "es": "Van a comer juntos y comparten un postre",
       "avoids": [
        "ending-er-pres-4"
       ],
       "also": []
      },
      {
       "es": "Comen juntos",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Mis papás comen juntos",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Comparten un postre",
       "avoids": [
        "ending-er-pres-4"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Almuerzan juntos",
       "avoids": [
        "ending-er-pres-4",
        "ending-ir-pres-4"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Comen y comparten un postre",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Comen un postre",
       "avoids": [
        "ending-ir-pres-4"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "comer",
       "tense": "pres",
       "f": 4,
       "form": "comen",
       "skill": "ending-er-pres-4"
      },
      {
       "inf": "compartir",
       "tense": "pres",
       "f": 4,
       "form": "comparten",
       "skill": "ending-ir-pres-4"
      }
     ],
     "goal": "Raconter une habitude de famille",
     "task": "reply",
     "principle": "endings",
     "stage": "apply",
     "limit": false,
     "also": [
      "indefinite",
      "agreement"
     ],
     "target": [
      "comen",
      "comparten"
     ],
     "changed": [
      {
       "es": "Comen juntos y preparan un postre"
      },
      {
       "es": "Comen solos"
      },
      {
       "es": "Comen juntos y comparten un café"
      },
      {
       "es": "Comemos juntos y compartimos un postre"
      },
      {
       "es": "Descansan"
      },
      {
       "es": "Trabajan"
      }
     ],
     "mistakes": [
      {
       "es": "Comen juntos y compartin un postre",
       "skill": "ending-ir-pres-4",
       "why": "Avec ellos, les verbes en -ir finissent en -en : comparten."
      },
      {
       "es": "Come juntos y comparte un postre",
       "skill": "ending-er-pres-4",
       "why": "Ils sont deux : comen, comparten."
      },
      {
       "es": "Coman juntos y compartan un postre",
       "skill": "ending-er-pres-4",
       "why": "Ces formes servent à donner un ordre. Pour une habitude : comen y comparten."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-endings-2-v1",
       "changes": "les personnes",
       "react": {
        "es": "Entonces el domingo voy a tu casa.",
        "fr": "Alors dimanche, je viens chez toi."
       },
       "ask": "¿Qué hacen ustedes los domingos?",
       "askFr": "Que faites-vous le dimanche ?",
       "cue": "On cuisine et on partage le repas.",
       "model": "Cocinamos y compartimos la comida.",
       "modelAvoids": [
        "ending-er-pres-4",
        "ending-ir-pres-4"
       ],
       "alternatives": [
        {
         "es": "Nosotros cocinamos y compartimos la comida",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Cocinamos juntos y compartimos la comida",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Cocinamos y compartimos el almuerzo",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Cocinamos y compartimos la cena",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Cocinamos y comemos juntos",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Cocinamos y almorzamos juntos",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Preparamos la comida y la compartimos",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Hacemos la comida y la compartimos",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Cocinamos y luego compartimos la comida",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Los domingos cocinamos y compartimos la comida",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Siempre cocinamos y compartimos la comida",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Cocinar y compartir la comida",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Hacemos de comer y compartimos la comida",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Cocinamos",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Compartimos la comida",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Cocinamos juntos",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Cocinan y comparten la comida"
        },
        {
         "es": "Cocinamos y vendemos la comida"
        },
        {
         "es": "Compramos comida y la compartimos"
        },
        {
         "es": "Descansamos"
        }
       ]
      },
      {
       "id": "mkt-endings-2-v2",
       "changes": "le verbe",
       "react": {
        "es": "Ese es mi domingo ideal.",
        "fr": "C’est mon dimanche idéal."
       },
       "ask": "¿Qué hacen tus papás los domingos?",
       "askFr": "Que font tes parents le dimanche ?",
       "cue": "Ils lisent et boivent du café.",
       "model": "Leen y beben café.",
       "modelAvoids": [
        "ending-ir-pres-4"
       ],
       "alternatives": [
        {
         "es": "Mis papás leen y beben café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Ellos leen y beben café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leen y toman café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leen y se toman un café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leen y beben un café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Mis papás leen y toman café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leen y toman tinto",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leen y se toman un tinto",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Beben café y leen",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Toman café y leen",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Ellos leen y toman café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Los domingos leen y beben café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leen un libro y beben café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leen el periódico y toman café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leen mientras beben café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leen mientras toman café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leer y beber café",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leer y tomar café",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": []
        },
        {
         "es": "Leen",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Beben café",
         "avoids": [
          "ending-ir-pres-4"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Toman café",
         "avoids": [
          "ending-er-pres-4",
          "ending-ir-pres-4"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Leen y beben té"
        },
        {
         "es": "Escriben y beben café"
        },
        {
         "es": "Leemos y bebemos café"
        },
        {
         "es": "Comen y beben café"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Qué ternura! Así quiero llegar a viejo.",
      "fr": "C’est adorable ! C’est comme ça que je veux vieillir."
     },
     "known": [
      "comer",
      "el postre"
     ],
     "fresh": [
      "compartir"
     ],
     "note": "Learned from -ar verbs while running. The new part is -er and -ir sharing -en."
    }
   ]
  },
  {
   "id": "mkt-actual-1-later",
   "topic": "Au marché",
   "held": true,
   "turns": [
    {
     "id": "mkt-actual-1",
     "ask": "Este barrio es famoso. ¿Vives cerca?",
     "askFr": "Ce quartier est connu. Tu habites près d’ici ?",
     "cue": "Oui, actuellement, j’habite ici.",
     "model": "Sí, actualmente vivo aquí.",
     "focus": "actualmente",
     "tests": [
      "trap-en-actual"
     ],
     "supplied": [],
     "required": [
      "oui",
      "toi",
      "habiter ici",
      "en ce moment"
     ],
     "alternatives": [
      {
       "es": "Sí, actualmente vivo acá",
       "avoids": [],
       "also": [
        "ending-ir-pres-0",
        "mente"
       ]
      },
      {
       "es": "Sí, vivo aquí actualmente",
       "avoids": [],
       "also": [
        "ending-ir-pres-0",
        "mente"
       ]
      },
      {
       "es": "Sí, ahora vivo aquí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": [
        "ending-ir-pres-0"
       ]
      },
      {
       "es": "Sí, por ahora vivo aquí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": [
        "ending-ir-pres-0"
       ]
      },
      {
       "es": "Sí, en este momento vivo aquí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": [
        "ending-ir-pres-0"
       ]
      },
      {
       "es": "Sí, actualmente vivo en este barrio",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, actualmente vivo por aquí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, actualmente vivo cerca",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, vivo acá actualmente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, aquí vivo actualmente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, actualmente estoy viviendo aquí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, estoy viviendo aquí actualmente",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, actualmente vivo aquí en el barrio",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, mi casa actual está aquí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, ahora vivo acá",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, ahora mismo vivo aquí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, hoy en día vivo aquí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, vivo aquí ahora",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, en este momento vivo acá",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, estoy viviendo aquí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, ahora estoy viviendo aquí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, ahora vivo en este barrio",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, por el momento vivo aquí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, en estos momentos vivo aquí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, de momento vivo aquí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, por ahora vivo acá",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, en la actualidad vivo aquí",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, vivo aquí en este momento",
       "avoids": [
        "trap-en-actual"
       ],
       "also": []
      },
      {
       "es": "Sí, vivo aquí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, vivo acá",
       "avoids": [
        "trap-en-actual"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, vivo en este barrio",
       "avoids": [
        "trap-en-actual"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, aquí vivo",
       "avoids": [
        "trap-en-actual"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, vivo cerca",
       "avoids": [
        "trap-en-actual"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí",
       "avoids": [
        "trap-en-actual"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "trap-en-actual",
       "lang": "fr",
       "from": "actuellement",
       "to": [
        "actualmente",
        "actuellement"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "vivir",
       "tense": "pres",
       "f": 0,
       "form": "vivo",
       "skill": "ending-ir-pres-0"
      }
     ],
     "goal": "Dire où tu vis en ce moment",
     "task": "reply",
     "principle": "english",
     "stage": "later",
     "limit": false,
     "also": [
      "ending-ir-pres-0",
      "mente"
     ],
     "target": [
      "actualmente"
     ],
     "changed": [
      {
       "es": "Sí, en realidad vivo aquí",
       "why": "En realidad veut dire « en fait ». Pour « en ce moment » : actualmente."
      },
      {
       "es": "Antes vivía aquí"
      },
      {
       "es": "No, vivo lejos"
      },
      {
       "es": "Actualmente vivo lejos"
      },
      {
       "es": "Sí, trabajo aquí"
      },
      {
       "es": "Siempre viví aquí"
      }
     ],
     "mistakes": [],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-actual-1-v1",
       "changes": "le contraste",
       "react": {
        "es": "Entonces, un café antes del viaje.",
        "fr": "Alors, un café avant le trajet."
       },
       "ask": "Este barrio es famoso. ¿Vives cerca?",
       "askFr": "Ce quartier est connu. Tu habites près d’ici ?",
       "cue": "En fait, j’habite loin.",
       "model": "En realidad vivo lejos.",
       "modelAvoids": [
        "trap-en-actual"
       ],
       "alternatives": [
        {
         "es": "En realidad, vivo muy lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "No, en realidad vivo lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "En realidad yo vivo lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "Vivo lejos en realidad",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "La verdad, vivo lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "La verdad es que vivo lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "No, la verdad vivo lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "De hecho, vivo lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "No, de hecho vivo lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "Realmente vivo lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "No, realmente vivo lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "En realidad no vivo cerca",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "En realidad mi casa está lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "En realidad mi casa queda lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "En realidad vivo lejos de aquí",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "La verdad es que vivo lejos de aquí",
         "avoids": [
          "trap-en-actual"
         ],
         "also": []
        },
        {
         "es": "No, vivo lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Vivo lejos",
         "avoids": [
          "trap-en-actual"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No, no vivo cerca",
         "avoids": [
          "trap-en-actual"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Actualmente vivo lejos"
        },
        {
         "es": "En realidad vivo cerca"
        },
        {
         "es": "Sí, vivo aquí"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Qué suerte! Yo vivo al otro lado de la ciudad.",
      "fr": "Quelle chance ! Moi, j’habite à l’autre bout de la ville."
     },
     "known": [
      "vivir",
      "aquí"
     ],
     "fresh": [],
     "note": "Actualmente is already in Ruleta (Les faux amis)."
    }
   ]
  },
  {
   "id": "mkt-mente-2-later",
   "topic": "Au marché",
   "held": true,
   "turns": [
    {
     "id": "mkt-mente-2",
     "ask": "¿Comes carne?",
     "askFr": "Tu manges de la viande ?",
     "cue": "Non, je mange seulement du poisson.",
     "model": "No, como solamente pescado.",
     "focus": "solo",
     "tests": [
      "mente"
     ],
     "supplied": [],
     "required": [
      "non à la viande",
      "seulement du poisson"
     ],
     "alternatives": [
      {
       "es": "No, solamente como pescado",
       "avoids": [],
       "also": [
        "ending-er-pres-0"
       ]
      },
      {
       "es": "No, yo solamente como pescado",
       "avoids": [],
       "also": [
        "ending-er-pres-0"
       ]
      },
      {
       "es": "No, como únicamente pescado",
       "avoids": [],
       "also": [
        "ending-er-pres-0"
       ]
      },
      {
       "es": "No, únicamente como pescado",
       "avoids": [],
       "also": [
        "ending-er-pres-0"
       ]
      },
      {
       "es": "No, solo como pescado",
       "avoids": [
        "mente"
       ],
       "also": [
        "ending-er-pres-0"
       ]
      },
      {
       "es": "No, solo pescado",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Solamente como pescado",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, solamente pescado",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, únicamente pescado",
       "avoids": [],
       "also": []
      },
      {
       "es": "No como carne, solamente pescado",
       "avoids": [],
       "also": []
      },
      {
       "es": "No como carne, solamente como pescado",
       "avoids": [],
       "also": []
      },
      {
       "es": "No como carne, únicamente pescado",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, exclusivamente pescado",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, como exclusivamente pescado",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, sólo como pescado",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "No, como solo pescado",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Solo como pescado",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "Solo pescado",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "No como carne, solo pescado",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "No como carne, solo como pescado",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "No, nada más como pescado",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "No, nada más pescado",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "No, pescado nada más",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "No, no como sino pescado",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "No, solo como pescado, no carne",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "No, pescado solamente",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, la única carne que como es el pescado",
       "avoids": [
        "mente"
       ],
       "also": []
      },
      {
       "es": "No, como pescado",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No, pero como pescado",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No, prefiero el pescado",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No, no como carne",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No",
       "avoids": [
        "mente"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "mente",
       "lang": "es",
       "from": [
        "solo",
        "seul"
       ],
       "to": [
        "solamente",
        "seulement"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "comer",
       "tense": "pres",
       "f": 0,
       "form": "como",
       "skill": "ending-er-pres-0"
      }
     ],
     "goal": "Expliquer ton régime",
     "task": "reply",
     "principle": "mente",
     "stage": "later",
     "limit": false,
     "also": [
      "ending-er-pres-0"
     ],
     "target": [
      "solamente"
     ],
     "changed": [
      {
       "es": "Sí, como carne y pescado"
      },
      {
       "es": "No, solamente como pollo"
      },
      {
       "es": "No, solamente como verduras"
      },
      {
       "es": "No, no como pescado"
      },
      {
       "es": "Sí, solamente como carne"
      }
     ],
     "mistakes": [
      {
       "es": "No, como solomente pescado",
       "skill": "mente",
       "why": "Passe par le féminin : sola → solamente."
      },
      {
       "es": "No, como seulement pescado",
       "skill": "mente",
       "why": "Seul se dit solo : sola → solamente."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-mente-2-v1",
       "changes": "la fréquence",
       "react": {
        "es": "Entonces hoy puede ser el día.",
        "fr": "Alors c’est peut-être le jour."
       },
       "ask": "¿Comes carne?",
       "askFr": "Tu manges de la viande ?",
       "cue": "Oui, mais occasionnellement. (ocasional)",
       "model": "Sí, pero ocasionalmente.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Sí, ocasionalmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, pero como carne ocasionalmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, como carne ocasionalmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, pero solo ocasionalmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, pero la como ocasionalmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, pero solo de vez en cuando",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, pero de vez en cuando",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, de vez en cuando",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, pero a veces",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, a veces",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, pero poco",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no mucho",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, pero pocas veces",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no muy seguido",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, pero en ocasiones",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí, pero no con frecuencia",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "Sí",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, como carne",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No, nunca"
        },
        {
         "es": "No, no como carne"
        },
        {
         "es": "Sí, frecuentemente"
        },
        {
         "es": "Sí, todos los días"
        },
        {
         "es": "Sí, siempre"
        }
       ]
      },
      {
       "id": "mkt-mente-2-v2",
       "changes": "la raison",
       "react": {
        "es": "Aquí vas a ser feliz. Mira cuántas hay.",
        "fr": "Tu vas être bien ici. Regarde tout ce qu’il y a."
       },
       "ask": "¿Comes carne?",
       "askFr": "Tu manges de la viande ?",
       "cue": "Non, généralement je mange des légumes.",
       "model": "No, generalmente como verduras.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Generalmente como verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, como verduras generalmente",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, generalmente verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, generalmente como vegetales",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, generalmente solo como verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, normalmente como verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, usualmente como verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, habitualmente como verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "No como carne, generalmente como verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, por lo general como verduras",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, en general como verduras",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, casi siempre como verduras",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, suelo comer verduras",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, más que todo como verduras",
         "avoids": [
          "mente"
         ],
         "also": []
        },
        {
         "es": "No, como verduras",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No, prefiero las verduras",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No, no como carne",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No",
         "avoids": [
          "mente"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Sí, generalmente como carne"
        },
        {
         "es": "No, generalmente como pescado"
        },
        {
         "es": "No, nunca como verduras"
        }
       ]
      }
     ],
     "react": {
      "es": "Entonces hoy hay trucha para ti.",
      "fr": "Alors aujourd’hui, il y a de la truite pour toi."
     },
     "known": [
      "comer",
      "solo"
     ],
     "fresh": [
      "el pescado"
     ],
     "note": "Solo is the everyday choice, so many learners will avoid -mente here. Follow up later instead of insisting."
    }
   ]
  },
  {
   "id": "mkt-placement-2-later",
   "topic": "Au marché",
   "held": true,
   "turns": [
    {
     "id": "mkt-placement-2",
     "ask": "¿Y el ají?",
     "askFr": "Et la sauce piquante ?",
     "cue": "Je n’en mange jamais. (« je ne le mange jamais »)",
     "model": "Nunca lo como.",
     "focus": "el ají",
     "tests": [
      "pronoun-before",
      "object"
     ],
     "supplied": [],
     "required": [
      "toi",
      "jamais",
      "manger de l’ají"
     ],
     "alternatives": [
      {
       "es": "No lo como nunca",
       "avoids": [],
       "also": [
        "negation",
        "ending-er-pres-0"
       ]
      },
      {
       "es": "Yo nunca lo como",
       "avoids": [],
       "also": [
        "negation",
        "ending-er-pres-0"
       ]
      },
      {
       "es": "No, nunca lo como",
       "avoids": [],
       "also": [
        "negation",
        "ending-er-pres-0"
       ]
      },
      {
       "es": "Nunca como ají",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": [
        "negation",
        "ending-er-pres-0"
       ]
      },
      {
       "es": "No, gracias",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No como picante",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": [
        "negation",
        "ending-er-pres-0"
       ],
       "partial": true
      },
      {
       "es": "No, no lo como nunca",
       "avoids": [],
       "also": []
      },
      {
       "es": "Nunca me lo como",
       "avoids": [],
       "also": []
      },
      {
       "es": "No me lo como nunca",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo jamás lo como",
       "avoids": [],
       "also": []
      },
      {
       "es": "No lo como jamás",
       "avoids": [],
       "also": []
      },
      {
       "es": "No lo como",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo no lo como",
       "avoids": [],
       "also": []
      },
      {
       "es": "El ají nunca lo como",
       "avoids": [],
       "also": []
      },
      {
       "es": "El ají no lo como nunca",
       "avoids": [],
       "also": []
      },
      {
       "es": "Nunca le pongo",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": []
      },
      {
       "es": "Nunca le echo",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": []
      },
      {
       "es": "Nunca le pongo ají",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": []
      },
      {
       "es": "Nunca le echo ají a la comida",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": []
      },
      {
       "es": "No, nunca como ají",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": []
      },
      {
       "es": "No como ají nunca",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": []
      },
      {
       "es": "No como ají",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": []
      },
      {
       "es": "Jamás como ají",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": []
      },
      {
       "es": "Nunca lo uso",
       "avoids": [],
       "also": []
      },
      {
       "es": "No, no me gusta",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No me gusta el ají",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Es muy picante",
       "avoids": [
        "pronoun-before",
        "object"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "comer",
       "tense": "pres",
       "f": 0,
       "form": "como",
       "skill": "ending-er-pres-0"
      }
     ],
     "goal": "Refuser poliment",
     "task": "reply",
     "principle": "placement",
     "stage": "later",
     "limit": false,
     "also": [
      "negation",
      "ending-er-pres-0"
     ],
     "target": [
      "lo"
     ],
     "changed": [
      {
       "es": "Siempre lo como"
      },
      {
       "es": "A veces lo como"
      },
      {
       "es": "Sí, por favor"
      },
      {
       "es": "Lo como todos los días"
      },
      {
       "es": "Nunca lo compro"
      },
      {
       "es": "No lo tengo"
      }
     ],
     "mistakes": [
      {
       "es": "Nunca como lo",
       "skill": "pronoun-before",
       "why": "Devant le verbe conjugué : nunca lo como."
      },
      {
       "es": "No como lo nunca",
       "skill": "pronoun-before",
       "why": "Entre no et le verbe : no lo como nunca."
      },
      {
       "es": "Nunca la como",
       "skill": "object",
       "why": "La sauce, mais el ají : lo como."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-placement-2-v1",
       "changes": "l’aliment",
       "react": {
        "es": "Entonces me das las tuyas.",
        "fr": "Alors tu me donnes les tiennes."
       },
       "ask": "¿Y las aceitunas?",
       "askFr": "Et les olives ?",
       "cue": "Je ne les mange jamais.",
       "model": "Nunca las como.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "No las como nunca",
         "avoids": [],
         "also": []
        },
        {
         "es": "No, nunca las como",
         "avoids": [],
         "also": []
        },
        {
         "es": "Nunca me las como",
         "avoids": [],
         "also": []
        },
        {
         "es": "No me las como nunca",
         "avoids": [],
         "also": []
        },
        {
         "es": "Jamás las como",
         "avoids": [],
         "also": []
        },
        {
         "es": "No las como",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las aceitunas nunca las como",
         "avoids": [],
         "also": []
        },
        {
         "es": "Nunca como aceitunas",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": []
        },
        {
         "es": "No, nunca como aceitunas",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": []
        },
        {
         "es": "No como aceitunas",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": []
        },
        {
         "es": "No como aceitunas nunca",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": []
        },
        {
         "es": "No, no me gustan",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No me gustan las aceitunas",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Siempre las como"
        },
        {
         "es": "A veces las como"
        },
        {
         "es": "Me encantan las aceitunas"
        },
        {
         "es": "Nunca las compro"
        }
       ]
      },
      {
       "id": "mkt-placement-2-v2",
       "changes": "l’action et la fréquence",
       "react": {
        "es": "Así se siente mejor el sabor.",
        "fr": "Comme ça, on sent mieux le goût."
       },
       "ask": "¿Y el café?",
       "askFr": "Et le café ?",
       "cue": "Je le bois toujours sans sucre.",
       "model": "Siempre lo tomo sin azúcar.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Lo tomo siempre sin azúcar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo tomo sin azúcar siempre",
         "avoids": [],
         "also": []
        },
        {
         "es": "Siempre me lo tomo sin azúcar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me lo tomo siempre sin azúcar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Siempre lo bebo sin azúcar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo bebo siempre sin azúcar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Siempre sin azúcar",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": []
        },
        {
         "es": "El café siempre lo tomo sin azúcar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Siempre tomo café sin azúcar",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": []
        },
        {
         "es": "Siempre tomo el café sin azúcar",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": []
        },
        {
         "es": "Tomo el café siempre sin azúcar",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": []
        },
        {
         "es": "Nunca le pongo azúcar",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": []
        },
        {
         "es": "Nunca le echo azúcar",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": []
        },
        {
         "es": "Nunca lo tomo con azúcar",
         "avoids": [],
         "also": []
        },
        {
         "es": "Siempre lo tomo sin dulce",
         "avoids": [],
         "also": []
        },
        {
         "es": "Siempre lo tomo amargo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo tomo sin azúcar",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Sin azúcar",
         "avoids": [
          "pronoun-before",
          "object"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Siempre lo tomo",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Siempre lo tomo con azúcar"
        },
        {
         "es": "Nunca lo tomo sin azúcar"
        },
        {
         "es": "Siempre lo tomo con leche"
        },
        {
         "es": "No tomo café"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Más para mí, entonces!",
      "fr": "Ça en fait plus pour moi, alors !"
     },
     "known": [
      "el ají",
      "comer",
      "nunca"
     ],
     "fresh": [],
     "note": "French « en » has no single Spanish equivalent, so the cue also gives the literal sentence."
    }
   ]
  },
  {
   "id": "mkt-idad-1-later",
   "topic": "Au marché",
   "held": true,
   "turns": [
    {
     "id": "mkt-idad-1",
     "ask": "¿Qué te gusta de este mercado?",
     "askFr": "Qu’est-ce qui te plaît dans ce marché ?",
     "cue": "La variété des fruits.",
     "model": "La variedad de frutas.",
     "focus": "la variedad",
     "tests": [
      "idad"
     ],
     "supplied": [],
     "required": [
      "variété",
      "des fruits"
     ],
     "alternatives": [
      {
       "es": "Que hay mucha variedad de frutas",
       "avoids": [],
       "also": [
        "existence"
       ]
      },
      {
       "es": "Me gusta la variedad de frutas",
       "avoids": [],
       "also": [
        "article",
        "gustar"
       ]
      },
      {
       "es": "La variedad de las frutas",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "La gran variedad de frutas",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "Que hay muchas frutas",
       "avoids": [
        "idad"
       ],
       "also": [
        "existence"
       ],
       "partial": true
      },
      {
       "es": "Las frutas",
       "avoids": [
        "idad"
       ],
       "also": [
        "plural"
       ],
       "partial": true
      },
      {
       "es": "Su variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "La variedad en frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "La variedad de fruta",
       "avoids": [],
       "also": []
      },
      {
       "es": "La variedad de las frutas, me encanta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gusta mucho la variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me encanta la variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo que más me gusta es la variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Lo que me gusta es la variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gusta que haya variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gusta que haya mucha variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gusta la variedad de las frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Tiene mucha variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Hay mucha variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Hay una gran variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Que tiene mucha variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Que tienen mucha variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Que hay una gran variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "La cantidad y la variedad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "La diversidad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "La diversidad de las frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "La gran diversidad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me gusta la diversidad de frutas",
       "avoids": [],
       "also": []
      },
      {
       "es": "Que las frutas son muy variadas",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Que hay frutas de todo tipo",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Que hay todo tipo de frutas",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Que hay toda clase de frutas",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Hay frutas de todas las clases",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Que hay muchos tipos de frutas",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Que hay muchas frutas diferentes",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Hay muchas frutas diferentes",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Las diferentes frutas",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "Todas las frutas que hay",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "La variedad",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Me gustan las frutas",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Hay muchas frutas",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Que hay de todo",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "La fruta",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "idad",
       "lang": "fr",
       "from": "variété",
       "to": [
        "la variedad",
        "la variété"
       ]
      }
     ],
     "goal": "Donner ta raison",
     "task": "reply",
     "principle": "idad",
     "stage": "later",
     "limit": false,
     "also": [
      "article"
     ],
     "target": [
      "variedad"
     ],
     "changed": [
      {
       "es": "La variedad de verduras"
      },
      {
       "es": "La calidad de las frutas"
      },
      {
       "es": "El precio de las frutas"
      },
      {
       "es": "Los precios"
      },
      {
       "es": "La gente"
      },
      {
       "es": "Nada"
      }
     ],
     "mistakes": [
      {
       "es": "La varieté de frutas",
       "skill": "idad",
       "why": "-té devient -dad : variedad."
      },
      {
       "es": "El variedad de frutas",
       "skill": "article",
       "why": "Les noms en -dad sont féminins : la variedad."
      },
      {
       "es": "La varietad de frutas",
       "skill": "idad",
       "why": "Avec un d : variedad."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-idad-1-v1",
       "changes": "la raison",
       "react": {
        "es": "Llegan del campo cada mañana.",
        "fr": "Elles arrivent de la campagne chaque matin."
       },
       "ask": "¿Qué te gusta de este mercado?",
       "askFr": "Qu’est-ce qui te plaît dans ce marché ?",
       "cue": "La qualité des légumes.",
       "model": "La calidad de las verduras.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Me gusta la calidad de las verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "La calidad de verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "La calidad de los vegetales",
         "avoids": [],
         "also": []
        },
        {
         "es": "La calidad de sus verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me encanta la calidad de las verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo que más me gusta es la calidad de las verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "La buena calidad de las verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "La excelente calidad de las verduras",
         "avoids": [],
         "also": []
        },
        {
         "es": "Que las verduras son de buena calidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las verduras son de buena calidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Que las verduras son de calidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Que tienen verduras de buena calidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las verduras de buena calidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Que las verduras son muy buenas",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que las verduras son muy frescas",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "La calidad",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Las verduras",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "La variedad de verduras"
        },
        {
         "es": "La calidad de las frutas"
        },
        {
         "es": "El precio de las verduras"
        },
        {
         "es": "La cantidad de verduras"
        }
       ]
      },
      {
       "id": "mkt-idad-1-v2",
       "changes": "la raison",
       "react": {
        "es": "¡Y el que vive cerca siempre llega tarde!",
        "fr": "Et celui qui habite à côté arrive toujours en retard !"
       },
       "ask": "¿Qué te gusta de este mercado?",
       "askFr": "Qu’est-ce qui te plaît dans ce marché ?",
       "cue": "La proximité. (cercanía)",
       "model": "La cercanía.",
       "modelAvoids": [
        "idad"
       ],
       "alternatives": [
        {
         "es": "Me gusta la cercanía",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que está cerca",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que queda cerca",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que es cerca",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que está muy cerca",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que queda muy cerca",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que está cerca de mi casa",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Que queda cerca de mi casa",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Está cerca",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Queda cerca",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Está cerca de mi casa",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Queda cerca de mi casa",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "La proximidad",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me gusta que esté cerca",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Me gusta que quede cerca",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Lo que más me gusta es la cercanía",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Lo cerca que está",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Lo cerca que queda",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "Su cercanía",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "La cercanía a mi casa",
         "avoids": [
          "idad"
         ],
         "also": []
        }
       ],
       "changed": [
        {
         "es": "La variedad"
        },
        {
         "es": "Que está lejos"
        },
        {
         "es": "Los precios"
        },
        {
         "es": "La cercanía de la gente"
        }
       ]
      }
     ],
     "react": {
      "es": "Sí, y hay unas que ni yo conozco.",
      "fr": "Oui, et il y en a que je ne connais même pas."
     },
     "known": [
      "la fruta"
     ],
     "fresh": [],
     "note": "Second variation is a planned counterexample: proximidad exists, but cercanía is the everyday word. Accept proximidad."
    }
   ]
  },
  {
   "id": "mkt-idad-2-later",
   "topic": "Au marché",
   "held": true,
   "turns": [
    {
     "id": "mkt-idad-2",
     "ask": "Bienvenidos, ¿qué van a pedir?",
     "askFr": "Bienvenue, qu’allez-vous commander ?",
     "cue": "Quelle est la spécialité de la maison ?",
     "model": "¿Cuál es la especialidad de la casa?",
     "focus": "la especialidad",
     "tests": [
      "idad"
     ],
     "supplied": [],
     "required": [
      "question",
      "spécialité",
      "de la maison"
     ],
     "alternatives": [
      {
       "es": "¿Y cuál es la especialidad de la casa?",
       "avoids": [],
       "also": [
        "article",
        "question"
       ]
      },
      {
       "es": "¿Cuál es la especialidad?",
       "avoids": [],
       "also": [
        "article",
        "question"
       ]
      },
      {
       "es": "¿Cuál es la especialidad de este restaurante?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuál es la especialidad del restaurante?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuál es la especialidad de ustedes?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuál es su especialidad?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Qué especialidad tienen?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Qué especialidad tiene la casa?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Tienen alguna especialidad?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Tienen una especialidad de la casa?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuáles son las especialidades de la casa?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuáles son las especialidades?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿La especialidad de la casa cuál es?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuál es la especialidad aquí?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuál es la especialidad de aquí?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Nos puede decir cuál es la especialidad de la casa?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Me puede decir cuál es la especialidad de la casa?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Me dice cuál es la especialidad de la casa?",
       "avoids": [],
       "also": []
      },
      {
       "es": "Quisiera saber cuál es la especialidad de la casa",
       "avoids": [],
       "also": []
      },
      {
       "es": "Primero, ¿cuál es la especialidad de la casa?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿La especialidad de la casa?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Cuál es el plato especial de la casa?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Cuál es el plato típico de la casa?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Cuál es el plato de la casa?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Qué plato es típico de la casa?",
       "avoids": [
        "idad"
       ],
       "also": []
      },
      {
       "es": "¿Tienen algo especial?",
       "avoids": [
        "idad"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "idad",
       "lang": "fr",
       "from": "spécialité",
       "to": [
        "la especialidad",
        "la spécialité"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "ser",
       "tense": "pres",
       "f": 2,
       "form": "es",
       "skill": null
      }
     ],
     "goal": "Demander quoi choisir",
     "task": "ask",
     "principle": "idad",
     "stage": "later",
     "limit": false,
     "also": [
      "article",
      "question"
     ],
     "target": [
      "especialidad"
     ],
     "changed": [
      {
       "es": "¿Qué nos recomienda?"
      },
      {
       "es": "¿Cuál es el mejor plato?"
      },
      {
       "es": "¿Qué es la especialidad de la casa?",
       "why": "Tu demandes une définition. Pour savoir quel plat : cuál es."
      },
      {
       "es": "¿Cuál es la especialidad del día?"
      },
      {
       "es": "¿Cuál es el plato del día?"
      },
      {
       "es": "¿Qué hay para tomar?"
      },
      {
       "es": "¿Nos trae la carta?"
      },
      {
       "es": "¿Cuánto cuesta la especialidad de la casa?"
      },
      {
       "es": "Quiero la especialidad de la casa"
      },
      {
       "es": "Queremos dos ajiacos"
      }
     ],
     "mistakes": [
      {
       "es": "¿Cuál es la specialidad de la casa?",
       "skill": null,
       "why": "-dad est bon. Un mot espagnol ne commence pas par sp- : especialidad."
      },
      {
       "es": "¿Cuál es la especialité de la casa?",
       "skill": "idad",
       "why": "-té devient -dad : especialidad."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-idad-2-v1",
       "changes": "la question",
       "react": {
        "es": "Bastante. Nadie se va con hambre.",
        "fr": "Pas mal. Personne ne repart avec la faim."
       },
       "ask": "Bienvenidos, ¿qué van a pedir?",
       "askFr": "Bienvenue, qu’allez-vous commander ?",
       "cue": "Quelle quantité de riz y a-t-il ?",
       "model": "¿Qué cantidad de arroz hay?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿Cuál es la cantidad de arroz?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Qué cantidad de arroz trae?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Qué cantidad de arroz viene?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Qué cantidad de arroz tiene?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Qué cantidad de arroz sirven?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Qué cantidad de arroz tienen?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuánto arroz hay?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Cuánto arroz trae?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Cuánto arroz viene?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Cuánto arroz sirven?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Cuánto arroz tiene?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Hay mucho arroz?",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Trae mucho arroz?",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Qué cantidad hay?",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Cuánto hay?",
         "avoids": [
          "idad"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Hay arroz?"
        },
        {
         "es": "¿Qué cantidad de papa hay?"
        },
        {
         "es": "¿Cuánto cuesta el arroz?"
        },
        {
         "es": "¿Qué tipo de arroz hay?"
        }
       ]
      },
      {
       "id": "mkt-idad-2-v2",
       "changes": "le lieu",
       "react": {
        "es": "El ajiaco, sin duda.",
        "fr": "L’ajiaco, sans aucun doute."
       },
       "ask": "Bienvenidos, ¿qué van a pedir?",
       "askFr": "Bienvenue, qu’allez-vous commander ?",
       "cue": "Quelle est la spécialité de la région ?",
       "model": "¿Cuál es la especialidad de la región?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿Cuál es la especialidad regional?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuál es la especialidad de esta región?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuál es la especialidad de acá?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuáles son las especialidades de la región?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuál es la especialidad de la zona?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Qué especialidad tiene la región?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿La especialidad de la región cuál es?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿La especialidad de la región?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Tienen alguna especialidad de la región?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Me puede decir cuál es la especialidad de la región?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Cuál es el plato típico de la región?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Cuál es la comida típica de la región?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Qué plato es típico de la región?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Qué es lo típico de la región?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Qué es típico de aquí?",
         "avoids": [
          "idad"
         ],
         "also": []
        },
        {
         "es": "¿Cuál es la especialidad?",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Cuál es la especialidad del día?"
        },
        {
         "es": "¿Cuál es el plato del día?"
        },
        {
         "es": "Quiero la especialidad de la región"
        }
       ]
      }
     ],
     "react": {
      "es": "El ajiaco. La receta es de mi mamá.",
      "fr": "L’ajiaco. C’est la recette de ma mère."
     },
     "known": [
      "la casa",
      "cuál"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "mkt-idad-3-later",
   "topic": "Au marché",
   "held": true,
   "turns": [
    {
     "id": "mkt-idad-3",
     "ask": "¡Gracias por venir, amigos!",
     "askFr": "Merci d’être venus, les amis !",
     "cue": "Santé !",
     "model": "¡Salud!",
     "focus": "la salud",
     "tests": [
      "idad"
     ],
     "supplied": [
      "idad"
     ],
     "required": [
      "trinquer"
     ],
     "alternatives": [],
     "goal": "Lever ton verre",
     "task": "choose",
     "principle": "idad",
     "stage": "later",
     "limit": true,
     "also": [],
     "target": [
      "salud"
     ],
     "choices": [
      "¡Salud!",
      "¡Sanidad!",
      "¡Santidad!"
     ],
     "changed": [],
     "mistakes": [
      {
       "es": "¡Sanidad!",
       "skill": "idad",
       "why": "Sanidad, c’est le service de santé. Pour trinquer : ¡salud!"
      },
      {
       "es": "¡Santidad!",
       "skill": "idad",
       "why": "Tu viens d’appeler Andrés « Sa Sainteté ». Pour trinquer : ¡salud!"
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-idad-3-v1",
       "changes": "la situation",
       "react": {
        "es": "Gracias. Es la pimienta.",
        "fr": "Merci. C’est le poivre."
       },
       "ask": "¡Achís!",
       "askFr": "Atchoum !",
       "cue": "À tes souhaits !",
       "model": "¡Salud!",
       "choices": [
        "¡Salud!",
        "¡Sanidad!",
        "¡Santidad!"
       ]
      }
     ],
     "react": {
      "es": "¡Y que se repita!",
      "fr": "Et qu’on recommence !"
     },
     "known": [
      "el amigo"
     ],
     "fresh": [
      "¡salud!"
     ],
     "note": "Shows where the shortcut stops. A choice shows recognition only."
    }
   ]
  },
  {
   "id": "mkt-cion-1-later",
   "topic": "Au marché",
   "held": true,
   "turns": [
    {
     "id": "mkt-cion-1",
     "ask": "Yo compro las bebidas. ¿Y tú?",
     "askFr": "J’achète les boissons. Et toi ?",
     "cue": "Je m’occupe de la décoration.",
     "model": "Yo me encargo de la decoración.",
     "focus": "la decoración",
     "tests": [
      "cion"
     ],
     "supplied": [],
     "required": [
      "toi",
      "responsable",
      "de la décoration"
     ],
     "alternatives": [
      {
       "es": "Me encargo de la decoración",
       "avoids": [],
       "also": [
        "article",
        "reflexive",
        "ending-ar-pres-0"
       ]
      },
      {
       "es": "Yo me ocupo de la decoración",
       "avoids": [],
       "also": [
        "article",
        "reflexive",
        "ending-ar-pres-0"
       ]
      },
      {
       "es": "Yo hago la decoración",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "Yo decoro la mesa",
       "avoids": [
        "cion"
       ],
       "also": [
        "ending-ar-pres-0",
        "article"
       ],
       "partial": true
      },
      {
       "es": "Yo pongo las flores",
       "avoids": [
        "cion"
       ],
       "also": [
        "plural"
       ],
       "partial": true
      },
      {
       "es": "De la decoración me encargo yo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo me encargo de la decoración de la casa",
       "avoids": [],
       "also": []
      },
      {
       "es": "La decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "La decoración la hago yo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo, la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a hacer la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo voy a hacer la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a encargarme de la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me voy a encargar de la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me voy a ocupar de la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Voy a ocuparme de la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo me hago cargo de la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me hago cargo de la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Soy responsable de la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo soy el encargado de la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo soy la encargada de la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Estoy a cargo de la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "A mí me toca la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Me toca la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo pongo la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo compro la decoración",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Yo arreglo la decoración",
       "avoids": [],
       "also": []
      },
      {
       "es": "Yo decoro",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Yo voy a decorar",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Voy a decorar",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Me encargo de decorar",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Yo me encargo de decorar",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Me toca decorar",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Yo pongo los adornos",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "Yo me encargo de las flores",
       "avoids": [
        "cion"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Yo decoro las mesas",
       "avoids": [
        "cion"
       ],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "cion",
       "lang": "fr",
       "from": "décoration",
       "to": [
        "la decoración",
        "la décoration"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "encargar",
       "tense": "pres",
       "f": 0,
       "form": "encargo",
       "skill": "ending-ar-pres-0"
      }
     ],
     "goal": "Prendre une tâche",
     "task": "reply",
     "principle": "cion",
     "stage": "later",
     "limit": false,
     "also": [
      "article",
      "reflexive",
      "ending-ar-pres-0"
     ],
     "target": [
      "decoración"
     ],
     "changed": [
      {
       "es": "Yo compro la comida"
      },
      {
       "es": "Yo me encargo de la música"
      },
      {
       "es": "Yo no hago nada"
      },
      {
       "es": "Tú te encargas de la decoración"
      },
      {
       "es": "Yo me encargo de la invitación"
      }
     ],
     "mistakes": [
      {
       "es": "Yo me encargo de la decoration",
       "skill": "cion",
       "why": "-tion devient -ción : decoración."
      },
      {
       "es": "Yo me encargo del decoración",
       "skill": "article",
       "why": "Les noms en -ción sont féminins : de la decoración."
      },
      {
       "es": "Yo encargo de la decoración",
       "skill": "reflexive",
       "why": "S’occuper de = encargarse de : me encargo."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-cion-1-v1",
       "changes": "la tâche",
       "react": {
        "es": "¡Ojo, que no se pegue!",
        "fr": "Attention, qu’il n’attache pas !"
       },
       "ask": "Yo compro las bebidas. ¿Y tú?",
       "askFr": "J’achète les boissons. Et toi ?",
       "cue": "Je m’occupe de la préparation du riz.",
       "model": "Me encargo de la preparación del arroz.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Yo me ocupo de la preparación del arroz",
         "avoids": [],
         "also": []
        },
        {
         "es": "La preparación del arroz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo hago la preparación del arroz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me toca la preparación del arroz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a encargarme de la preparación del arroz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me voy a encargar de la preparación del arroz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Estoy a cargo de la preparación del arroz",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me encargo de preparar el arroz",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Yo me encargo de preparar el arroz",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Me ocupo de preparar el arroz",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Yo preparo el arroz",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Preparo el arroz",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Yo hago el arroz",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Voy a preparar el arroz",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Yo cocino el arroz",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Me encargo de hacer el arroz",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Yo me encargo del arroz",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Me encargo del arroz",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Me encargo de la preparación",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Yo cocino",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Me encargo de la decoración"
        },
        {
         "es": "Yo compro el arroz"
        },
        {
         "es": "Me encargo de la preparación del postre"
        }
       ]
      },
      {
       "id": "mkt-cion-1-v2",
       "changes": "la tâche",
       "react": {
        "es": "No olvides a los vecinos.",
        "fr": "N’oublie pas les voisins."
       },
       "ask": "Yo compro las bebidas. ¿Y tú?",
       "askFr": "J’achète les boissons. Et toi ?",
       "cue": "Je m’occupe des invitations.",
       "model": "Me encargo de las invitaciones.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Yo me ocupo de las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo hago las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Hago las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo mando las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo envío las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a enviar las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a mandar las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me toca hacer las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me tocan las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Voy a encargarme de las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Me voy a encargar de las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Estoy a cargo de las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo escribo las invitaciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Yo invito a la gente",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Me encargo de invitar a la gente",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Yo escribo a los amigos",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Me encargo de la decoración"
        },
        {
         "es": "Yo compro las bebidas"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Perfecto! Pero sin globos, por favor.",
      "fr": "Parfait ! Mais sans ballons, s’il te plaît."
     },
     "known": [
      "comprar"
     ],
     "fresh": [
      "encargarse de"
     ]
    }
   ]
  },
  {
   "id": "mkt-cion-2-later",
   "topic": "Au marché",
   "held": true,
   "turns": [
    {
     "id": "mkt-cion-2",
     "ask": "¡Qué rico está el ajiaco!",
     "askFr": "L’ajiaco est délicieux !",
     "cue": "Tu veux une autre portion ?",
     "model": "¿Quieres otra porción?",
     "focus": "la porción",
     "tests": [
      "cion"
     ],
     "supplied": [],
     "required": [
      "offre",
      "une autre portion"
     ],
     "alternatives": [
      {
       "es": "¿Tú quieres otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te sirvo otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres más?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Te sirvo más?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Quieres repetir?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Quiere otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres otra porcioncita?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Quieres otra porción de ajiaco?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres una porción más?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Una porción más?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te gustaría otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te doy otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te traigo otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te provoca otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Deseas otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres comer otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres comerte otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres que te sirva otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Le sirvo otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te puedo servir otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te apetece otra porción?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te doy una porción más?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Te sirvo una porción más?",
       "avoids": [],
       "also": []
      },
      {
       "es": "¿Quieres otro plato?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Te sirvo otro plato?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Quieres otro poquito?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Quieres un poco más?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Quieres un poquito más?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Te sirvo un poco más?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Te doy más?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Quieres más ajiaco?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Quieres repetir ajiaco?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Te provoca repetir?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Más?",
       "avoids": [
        "cion"
       ],
       "also": []
      },
      {
       "es": "¿Quieres una porción?",
       "avoids": [],
       "also": [],
       "partial": true
      }
     ],
     "transfer": [
      {
       "skill": "cion",
       "lang": "fr",
       "from": "portion",
       "to": [
        "la porción",
        "la portion"
       ]
      }
     ],
     "verbs": [
      {
       "inf": "querer",
       "tense": "pres",
       "f": 1,
       "form": "quieres",
       "skill": null
      }
     ],
     "goal": "Resservir ton invité",
     "task": "ask",
     "principle": "cion",
     "stage": "later",
     "limit": false,
     "also": [],
     "target": [
      "porción"
     ],
     "changed": [
      {
       "es": "¿Quieres la receta?"
      },
      {
       "es": "¿Quieres otra bebida?"
      },
      {
       "es": "Quiero otra porción"
      },
      {
       "es": "¿Me das otra porción?"
      },
      {
       "es": "¿Quieres postre?"
      },
      {
       "es": "No hay más porciones"
      }
     ],
     "mistakes": [
      {
       "es": "¿Quieres otra portion?",
       "skill": "cion",
       "why": "-tion devient -ción : porción."
      },
      {
       "es": "¿Quieres una otra porción?",
       "skill": null,
       "why": "Une autre = otra, sans una."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-cion-2-v1",
       "changes": "la question",
       "react": {
        "es": "Sí, pero no tan pequeña.",
        "fr": "Oui, mais pas si petite."
       },
       "ask": "¡Qué rico está el ajiaco!",
       "askFr": "L’ajiaco est délicieux !",
       "cue": "Tu veux une petite portion ?",
       "model": "¿Quieres una porción pequeña?",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "¿Quieres una pequeña porción?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Una porción pequeña?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Una pequeña porción?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quiere una porción pequeña?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Te sirvo una porción pequeña?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Te doy una porción pequeña?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Te gustaría una porción pequeña?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quieres una porcioncita?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Te sirvo una porcioncita?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Una porcioncita?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Quieres una porción chiquita?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Te provoca una porción pequeña?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Deseas una porción pequeña?",
         "avoids": [],
         "also": []
        },
        {
         "es": "¿Quieres un poquito?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Quieres un poco?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Te sirvo un poquito?",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "¿Quieres una porción?",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "¿Te sirvo una porción?",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "¿Quieres una porción grande?"
        },
        {
         "es": "¿Quieres otra porción?"
        },
        {
         "es": "Quiero una porción pequeña"
        }
       ]
      },
      {
       "id": "mkt-cion-2-v2",
       "changes": "le nombre",
       "react": {
        "es": "Una para ti y una para mí.",
        "fr": "Une pour toi et une pour moi."
       },
       "ask": "¡Qué rico está el ajiaco!",
       "askFr": "L’ajiaco est délicieux !",
       "cue": "Il reste deux portions.",
       "model": "Quedan dos porciones.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Todavía quedan dos porciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Aún quedan dos porciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Hay dos porciones más",
         "avoids": [],
         "also": []
        },
        {
         "es": "Todavía hay dos porciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quedan dos porciones más",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quedan dos porciones de ajiaco",
         "avoids": [],
         "also": []
        },
        {
         "es": "Nos quedan dos porciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Todavía nos quedan dos porciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sobran dos porciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sobraron dos porciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quedaron dos porciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Solo quedan dos porciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Hay dos porciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quedan otras dos porciones",
         "avoids": [],
         "also": []
        },
        {
         "es": "Quedan dos platos",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Todavía quedan dos platos",
         "avoids": [
          "cion"
         ],
         "also": []
        },
        {
         "es": "Todavía queda",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Quedan dos",
         "avoids": [
          "cion"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Quedan porciones",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Queda una porción"
        },
        {
         "es": "Faltan dos porciones"
        },
        {
         "es": "No quedan porciones"
        },
        {
         "es": "Quiero dos porciones"
        }
       ]
      }
     ],
     "react": {
      "es": "¡Yo nunca le digo que no a un ajiaco!",
      "fr": "Je ne dis jamais non à un ajiaco !"
     },
     "known": [
      "querer",
      "otro"
     ],
     "fresh": []
    }
   ]
  },
  {
   "id": "mkt-entender-1-later",
   "topic": "Au marché",
   "held": true,
   "turns": [
    {
     "id": "mkt-entender-1",
     "ask": "La música está muy dura. ¿Me oyes?",
     "askFr": "La musique est très forte. Tu m’entends ?",
     "cue": "Oui, je t’entends, mais je ne comprends pas la recette.",
     "model": "Sí, te oigo, pero no entiendo la receta.",
     "focus": "la receta",
     "tests": [
      "trap-fr-entendre"
     ],
     "supplied": [],
     "required": [
      "oui, tu l’entends",
      "tu ne comprends pas",
      "la recette"
     ],
     "alternatives": [
      {
       "es": "Te oigo, pero no entiendo la receta",
       "avoids": [],
       "also": [
        "article"
       ]
      },
      {
       "es": "Sí, te escucho, pero no entiendo la receta",
       "avoids": [],
       "also": [
        "ending-ar-pres-0",
        "article"
       ]
      },
      {
       "es": "Sí, te oigo, pero no comprendo la receta",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": [
        "ending-er-pres-0",
        "article"
       ]
      },
      {
       "es": "Sí, pero la receta es difícil",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": [
        "article"
       ],
       "partial": true
      },
      {
       "es": "Sí, te oigo, pero no le entiendo a la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te oigo, pero no entiendo esta receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te oigo, pero no entiendo nada de la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te oigo bien, pero no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te oigo, pero la receta no la entiendo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te oigo, aunque no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te oigo, lo que no entiendo es la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te oigo, es que no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, pero no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, claro que te oigo, pero no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te escucho bien, pero no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te estoy oyendo, pero no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te estoy escuchando, pero no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te puedo oír, pero no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, puedo oírte, pero no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, lo oigo, pero no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, le oigo, pero no entiendo la receta",
       "avoids": [],
       "also": []
      },
      {
       "es": "No entiendo la receta, pero sí te oigo",
       "avoids": [],
       "also": []
      },
      {
       "es": "Sí, te escucho, pero no comprendo la receta",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": []
      },
      {
       "es": "Sí, te oigo",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, te escucho",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "No entiendo la receta",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, pero no entiendo",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí, te oigo, pero no entiendo",
       "avoids": [],
       "also": [],
       "partial": true
      },
      {
       "es": "Sí",
       "avoids": [
        "trap-fr-entendre"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "oír",
       "tense": "pres",
       "f": 0,
       "form": "oigo",
       "skill": null
      },
      {
       "inf": "entender",
       "tense": "pres",
       "f": 0,
       "form": "entiendo",
       "skill": null
      }
     ],
     "goal": "Séparer le son et le sens",
     "task": "reply",
     "principle": "false-friends",
     "stage": "later",
     "limit": false,
     "also": [
      "article"
     ],
     "target": [
      "entiendo"
     ],
     "changed": [
      {
       "es": "Sí, te entiendo, pero no comprendo la receta",
       "why": "Tu dis « je te comprends ». Je t’entends = te oigo."
      },
      {
       "es": "No, no te oigo"
      },
      {
       "es": "No te oigo y no entiendo la receta"
      },
      {
       "es": "Sí, te oigo y entiendo la receta"
      },
      {
       "es": "Entiendo la receta, pero no te oigo"
      },
      {
       "es": "Sí, te oigo, pero no tengo la receta"
      },
      {
       "es": "Sí, te oigo, pero no me gusta la receta"
      }
     ],
     "mistakes": [
      {
       "es": "Sí, te oigo, pero no entendo la receta",
       "skill": null,
       "why": "Le e devient ie : entiendo."
      }
     ],
     "notes": [],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-entender-1-v1",
       "changes": "ce qui échappe",
       "react": {
        "es": "No te pierdes de mucho, es malísimo.",
        "fr": "Tu ne rates pas grand-chose, elle est nulle."
       },
       "ask": "La música está muy dura. ¿Me oyes?",
       "askFr": "La musique est très forte. Tu m’entends ?",
       "cue": "Oui, je t’entends, mais je ne comprends pas la blague. (el chiste)",
       "model": "Sí, te oigo, pero no entiendo el chiste.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Sí, te escucho, pero no entiendo el chiste",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, te oigo, pero no entendí el chiste",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, te oigo, pero no le entiendo al chiste",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, te oigo bien, pero no entiendo el chiste",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, pero no entiendo el chiste",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, pero no entendí el chiste",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, te oigo, aunque no entiendo el chiste",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, te oigo, pero no entiendo tu chiste",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, te oigo, pero no comprendo el chiste",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": []
        },
        {
         "es": "Sí, te escucho, pero no comprendo el chiste",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": []
        },
        {
         "es": "No entiendo el chiste, pero sí te oigo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Sí, te oigo",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "No entiendo el chiste",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "Sí, te oigo, pero no entiendo",
         "avoids": [],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "No, no te oigo"
        },
        {
         "es": "Entiendo el chiste, pero no te oigo"
        },
        {
         "es": "Sí, te oigo, pero no entiendo la receta"
        },
        {
         "es": "Sí, te oigo, pero no me gusta el chiste"
        }
       ]
      },
      {
       "id": "mkt-entender-1-v2",
       "changes": "l’inverse",
       "react": {
        "es": "¡Entonces le bajo a la música!",
        "fr": "Alors je baisse la musique !"
       },
       "ask": "La música está muy dura. ¿Me oyes?",
       "askFr": "La musique est très forte. Tu m’entends ?",
       "cue": "Je comprends tout, mais je ne t’entends pas bien.",
       "model": "Entiendo todo, pero no te oigo bien.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Entiendo todo, pero no te escucho bien",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo entiendo todo, pero no te oigo bien",
         "avoids": [],
         "also": []
        },
        {
         "es": "Te entiendo todo, pero no te oigo bien",
         "avoids": [],
         "also": []
        },
        {
         "es": "Entiendo todo, aunque no te oigo bien",
         "avoids": [],
         "also": []
        },
        {
         "es": "Entiendo todo, pero no te oigo muy bien",
         "avoids": [],
         "also": []
        },
        {
         "es": "Lo entiendo todo, pero no te escucho bien",
         "avoids": [],
         "also": []
        },
        {
         "es": "No te oigo bien, pero entiendo todo",
         "avoids": [],
         "also": []
        },
        {
         "es": "No te oigo bien, pero lo entiendo todo",
         "avoids": [],
         "also": []
        },
        {
         "es": "No te escucho bien, pero entiendo todo",
         "avoids": [],
         "also": []
        },
        {
         "es": "Todo lo entiendo, pero no te oigo bien",
         "avoids": [],
         "also": []
        },
        {
         "es": "Entiendo todo, pero te oigo mal",
         "avoids": [],
         "also": []
        },
        {
         "es": "Comprendo todo, pero no te oigo bien",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": []
        },
        {
         "es": "Lo comprendo todo, pero no te oigo bien",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": []
        },
        {
         "es": "No te oigo bien",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Entiendo todo",
         "avoids": [],
         "also": [],
         "partial": true
        },
        {
         "es": "No, no te oigo bien",
         "avoids": [
          "trap-fr-entendre"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Te oigo bien, pero no entiendo todo"
        },
        {
         "es": "No entiendo nada"
        },
        {
         "es": "Te oigo bien"
        },
        {
         "es": "No entiendo todo, pero te oigo bien"
        }
       ]
      }
     ],
     "react": {
      "es": "Yo tampoco. Por eso seguimos el olor.",
      "fr": "Moi non plus. C’est pour ça qu’on suit l’odeur."
     },
     "known": [
      "oír"
     ],
     "fresh": [
      "la receta"
     ]
    }
   ]
  },
  {
   "id": "mkt-largo-1-later",
   "topic": "Au marché",
   "held": true,
   "turns": [
    {
     "id": "mkt-largo-1",
     "ask": "¿Por qué no compraste las arepas?",
     "askFr": "Pourquoi n’as-tu pas acheté les arepas ?",
     "cue": "La file était très longue.",
     "model": "La fila era muy larga.",
     "focus": "la fila",
     "tests": [
      "trap-fr-large"
     ],
     "supplied": [],
     "required": [
      "la file",
      "très longue",
      "passé"
     ],
     "alternatives": [
      {
       "es": "Porque la fila era muy larga",
       "avoids": [],
       "also": [
        "agreement",
        "article"
       ]
      },
      {
       "es": "La fila estaba muy larga",
       "avoids": [],
       "also": [
        "agreement",
        "article",
        "ending-ar-impf-2"
       ]
      },
      {
       "es": "Porque la fila estaba muy larga",
       "avoids": [],
       "also": [
        "agreement",
        "article",
        "ending-ar-impf-2"
       ]
      },
      {
       "es": "Había mucha gente",
       "avoids": [
        "trap-fr-large"
       ],
       "also": [
        "agreement"
       ],
       "partial": true
      },
      {
       "es": "Había mucha fila",
       "avoids": [
        "trap-fr-large"
       ],
       "also": [
        "agreement"
       ]
      },
      {
       "es": "Había una fila muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "Porque había una fila muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "La fila era demasiado larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "La fila estaba demasiado larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "Porque la fila era demasiado larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "La fila era larguísima",
       "avoids": [],
       "also": []
      },
      {
       "es": "La fila estaba larguísima",
       "avoids": [],
       "also": []
      },
      {
       "es": "Porque la fila era larguísima",
       "avoids": [],
       "also": []
      },
      {
       "es": "Era muy larga la fila",
       "avoids": [],
       "also": []
      },
      {
       "es": "Estaba muy larga la fila",
       "avoids": [],
       "also": []
      },
      {
       "es": "Porque estaba muy larga la fila",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es que la fila era muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es que la fila estaba muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es que había una fila muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "Es que había una fila larguísima",
       "avoids": [],
       "also": []
      },
      {
       "es": "La fila era muy muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "La fila era bastante larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "Había una fila larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "Había una cola muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "La cola era muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "La cola estaba muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "Porque la cola era muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "La fila era tan larga que no las compré",
       "avoids": [],
       "also": []
      },
      {
       "es": "No las compré porque la fila era muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "Por la fila tan larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "Por la fila, era muy larga",
       "avoids": [],
       "also": []
      },
      {
       "es": "Porque había mucha fila",
       "avoids": [
        "trap-fr-large"
       ],
       "also": []
      },
      {
       "es": "Es que había mucha fila",
       "avoids": [
        "trap-fr-large"
       ],
       "also": []
      },
      {
       "es": "Había demasiada fila",
       "avoids": [
        "trap-fr-large"
       ],
       "also": []
      },
      {
       "es": "Porque había demasiada fila",
       "avoids": [
        "trap-fr-large"
       ],
       "also": []
      },
      {
       "es": "La fila era enorme",
       "avoids": [
        "trap-fr-large"
       ],
       "also": []
      },
      {
       "es": "Había una fila enorme",
       "avoids": [
        "trap-fr-large"
       ],
       "also": []
      },
      {
       "es": "Por la fila",
       "avoids": [
        "trap-fr-large"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Había fila",
       "avoids": [
        "trap-fr-large"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Porque había fila",
       "avoids": [
        "trap-fr-large"
       ],
       "also": [],
       "partial": true
      },
      {
       "es": "Estaba lleno",
       "avoids": [
        "trap-fr-large"
       ],
       "also": [],
       "partial": true
      }
     ],
     "verbs": [
      {
       "inf": "ser",
       "tense": "impf",
       "f": 2,
       "form": "era",
       "skill": null
      }
     ],
     "goal": "Te justifier",
     "task": "reply",
     "principle": "false-friends",
     "stage": "later",
     "limit": false,
     "also": [
      "agreement",
      "article"
     ],
     "target": [
      "larga"
     ],
     "changed": [
      {
       "es": "La fila era muy corta"
      },
      {
       "es": "No había fila"
      },
      {
       "es": "La calle era muy larga"
      },
      {
       "es": "Las arepas eran muy caras"
      },
      {
       "es": "No había arepas"
      },
      {
       "es": "Se me olvidó"
      }
     ],
     "mistakes": [
      {
       "es": "La fila era muy longa",
       "skill": "trap-fr-large",
       "why": "Long se dit largo, longue se dit larga."
      },
      {
       "es": "La fila era muy largo",
       "skill": "agreement",
       "why": "La fila est féminin : larga."
      }
     ],
     "notes": [
      {
       "es": "La fila era muy grande",
       "why": "Compréhensible. Pour la longueur : larga."
      }
     ],
     "uncertain": [],
     "variants": [
      {
       "id": "mkt-largo-1-v1",
       "changes": "la chose",
       "react": {
        "es": "Hiciste bien. Hay un puente más adelante.",
        "fr": "Tu as bien fait. Il y a un pont un peu plus loin."
       },
       "ask": "¿Por qué no cruzaste?",
       "askFr": "Pourquoi n’as-tu pas traversé ?",
       "cue": "La rue était très large.",
       "model": "La calle era muy ancha.",
       "modelAvoids": [
        "trap-fr-large"
       ],
       "alternatives": [
        {
         "es": "Porque la calle era muy ancha",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "La calle es muy ancha",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "Porque la calle es muy ancha",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "La calle estaba muy ancha",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "La calle era demasiado ancha",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "Porque la calle era demasiado ancha",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "Era una calle muy ancha",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "Porque era una calle muy ancha",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "Es que la calle era muy ancha",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "La calle era anchísima",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "Era muy ancha la calle",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "Porque era muy ancha la calle",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "La vía era muy ancha",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "La avenida era muy ancha",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "La calle era muy amplia",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "Por la calle",
         "avoids": [
          "trap-fr-large"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "La calle era muy grande",
         "avoids": [
          "trap-fr-large"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "La calle era muy larga"
        },
        {
         "es": "La calle era muy estrecha"
        },
        {
         "es": "Había muchos carros"
        },
        {
         "es": "La fila era muy larga"
        }
       ]
      },
      {
       "id": "mkt-largo-1-v2",
       "changes": "le nombre",
       "react": {
        "es": "Volvemos más tarde, entonces.",
        "fr": "On revient plus tard, alors."
       },
       "ask": "¿Por qué no compraste las arepas?",
       "askFr": "Pourquoi n’as-tu pas acheté les arepas ?",
       "cue": "Les files étaient très longues.",
       "model": "Las filas eran muy largas.",
       "modelAvoids": [],
       "alternatives": [
        {
         "es": "Porque las filas eran muy largas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las filas estaban muy largas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Porque las filas estaban muy largas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Había filas muy largas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Porque había filas muy largas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las filas eran demasiado largas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las filas eran larguísimas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Es que las filas eran muy largas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Eran muy largas las filas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Las colas eran muy largas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Porque las colas eran muy largas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Había unas filas muy largas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Había unas filas larguísimas",
         "avoids": [],
         "also": []
        },
        {
         "es": "Había mucha fila",
         "avoids": [
          "trap-fr-large"
         ],
         "also": []
        },
        {
         "es": "Por las filas",
         "avoids": [
          "trap-fr-large"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Había filas",
         "avoids": [
          "trap-fr-large"
         ],
         "also": [],
         "partial": true
        },
        {
         "es": "Había mucha gente",
         "avoids": [
          "trap-fr-large"
         ],
         "also": [],
         "partial": true
        }
       ],
       "changed": [
        {
         "es": "Las filas eran muy cortas"
        },
        {
         "es": "No había filas"
        },
        {
         "es": "Las arepas eran muy caras"
        }
       ]
      }
     ],
     "react": {
      "es": "Por una arepa, yo espero hasta mañana.",
      "fr": "Pour une arepa, moi, j’attends jusqu’à demain."
     },
     "known": [
      "la fila"
     ],
     "fresh": []
    }
   ]
  }
 ],
 "principles": [
  {
   "id": "mente",
   "title": "Dire comment on fait",
   "app": "lesson:mente",
   "lenses": [
    2
   ],
   "skills": {
    "mente": "Former un adverbe en -mente"
   },
   "probe": {
    "cue": "lent → lentement. Et « tranquille → tranquillement » en espagnol ?",
    "given": "tranquilo",
    "model": "tranquilamente"
   },
   "teach": [
    "Mets l’adjectif au féminin, puis ajoute -mente. Rápido → rápida → rápidamente.",
    "L’accent écrit de l’adjectif reste."
   ],
   "limit": "Sans féminin différent, ajoute -mente directement : fácil → fácilmente. « Bien » reste bien. À l’oral, despacio et con cuidado sont souvent plus courants.",
   "repair": {
    "contrast": [
     "lento → lenta → lentamente",
     "rápido → rápida → rápidamente",
     "fácil → fácilmente"
    ],
    "tries": [
     {
      "cue": "clairement (claro)",
      "model": "claramente"
     },
     {
      "cue": "normalement (normal)",
      "model": "normalmente"
     },
     {
      "cue": "rarement (raro)",
      "model": "raramente"
     }
    ]
   }
  },
  {
   "id": "agreement",
   "title": "Accorder",
   "app": "grammar:agreement",
   "lenses": [
    5
   ],
   "skills": {
    "article": "El ou la",
    "plural": "Los ou las",
    "agreement": "Accorder l’adjectif",
    "gustar-number": "Gusta ou gustan"
   },
   "probe": {
    "cue": "Les oranges sont chères.",
    "model": "Las naranjas son caras."
   },
   "teach": [
    "L’article et l’adjectif s’accordent avec le nom, en genre et en nombre. La manzana roja → las manzanas rojas.",
    "Avec gustar, ce qui plaît commande le verbe. Me gusta el café → me gustan los mangos."
   ],
   "limit": "Verde ou grande ne changent pas au féminin, seulement au pluriel. Une action reste au singulier : me gusta correr.",
   "repair": {
    "contrast": [
     "la manzana roja → las manzanas rojas",
     "la manzana verde → las manzanas verdes",
     "me gusta el mango → me gustan los mangos"
    ],
    "tries": [
     {
      "cue": "les chemises blanches (la camisa, blanco)",
      "model": "las camisas blancas"
     },
     {
      "cue": "J’aime les fraises.",
      "model": "Me gustan las fresas."
     },
     {
      "cue": "les sacs lourds (la bolsa, pesado)",
      "model": "las bolsas pesadas"
     }
    ]
   }
  },
  {
   "id": "object",
   "title": "Choisir lo, la, los ou las",
   "app": "grammar:object",
   "lenses": [
    6
   ],
   "skills": {
    "object": "Choisir lo, la, los ou las"
   },
   "probe": {
    "cue": "Le fromage ? Je le veux.",
    "given": "el queso, quiero",
    "model": "Lo quiero."
   },
   "teach": [
    "Choisis le pronom selon le genre et le nombre du nom espagnol. El pan → lo, la leche → la, los huevos → los, las uvas → las.",
    "« Les » et « l’ » cachent le genre en français. Retrouve d’abord le nom espagnol."
   ],
   "limit": "Le genre peut changer d’une langue à l’autre. La montre se dit el reloj, donc lo.",
   "repair": {
    "contrast": [
     "la montre → el reloj → lo",
     "la tomate → el tomate → lo",
     "les lunettes → las gafas → las"
    ],
    "tries": [
     {
      "cue": "La carte (el mapa) ? Je la veux.",
      "model": "Lo quiero."
     },
     {
      "cue": "Les clés (las llaves) ? Je les veux.",
      "model": "Las quiero."
     }
    ]
   }
  },
  {
   "id": "placement",
   "title": "Placer le pronom",
   "app": "grammar:infinitive",
   "lenses": [
    6
   ],
   "skills": {
    "infinitive": "Pronom avec un infinitif",
    "pronoun-before": "Placer le pronom devant le verbe"
   },
   "probe": {
    "cue": "Je veux le voir. (el partido)",
    "model": "Quiero verlo."
   },
   "teach": [
    "Avec querer, poder, ir a ou tener que + infinitif, deux places : quiero comprarlo ou lo quiero comprar.",
    "Le français le met au milieu. Ici, l’espagnol ne le fait jamais."
   ],
   "limit": "Dans une phrase simple, il va devant le verbe conjugué : lo compro, no lo compro. Un ordre positif fait l’inverse : cómpralo.",
   "repair": {
    "contrast": [
     "je veux le voir → quiero verlo",
     "je veux le voir → lo quiero ver",
     "je le vois → lo veo"
    ],
    "tries": [
     {
      "cue": "Je veux l’acheter. (el mapa)",
      "model": "Quiero comprarlo."
     },
     {
      "cue": "Je vais les laver. (las uvas)",
      "model": "Voy a lavarlas."
     }
    ]
   }
  },
  {
   "id": "endings",
   "title": "Conjuguer un verbe jamais vu",
   "app": "verbs",
   "lenses": [
    3
   ],
   "skills": {},
   "probe": {
    "cue": "Je nage, tu nages. (nadar)",
    "model": "Nado, nadas."
   },
   "teach": [
    "La fin du verbe dit qui agit. Hablo, hablas, habla, hablamos, hablan.",
    "Garde ces fins pour trotar, entrenar, estirar… En -er et -ir, le a devient e : comes, abres."
   ],
   "limit": "« On » se dit souvent avec nosotros : on mange → comemos. En -ir, nosotros garde le i : abrimos.",
   "repair": {
    "contrast": [
     "yo descanso · tú descansas · ella descansa",
     "comer → comemos",
     "abrir → abrimos"
    ],
    "tries": [
     {
      "cue": "Tu cuisines. (cocinar)",
      "model": "Cocinas."
     },
     {
      "cue": "On vend. (vender)",
      "model": "Vendemos."
     },
     {
      "cue": "Ils reçoivent. (recibir)",
      "model": "Reciben."
     }
    ]
   }
  },
  {
   "id": "idad",
   "title": "De -té à -dad",
   "app": "lesson:idad",
   "lenses": [
    2,
    8
   ],
   "skills": {
    "idad": "Passer de -té à -dad"
   },
   "probe": {
    "cue": "la curiosité",
    "model": "la curiosidad"
   },
   "teach": [
    "Beaucoup de noms en -té finissent en -dad. Activité → la actividad. Le début peut changer : sécurité → seguridad."
   ],
   "limit": "Ces noms sont féminins. C’est un pari, pas une garantie. Santé se dit salud, été se dit verano.",
   "repair": {
    "contrast": [
     "activité → la actividad",
     "université → la universidad",
     "santé → la salud"
    ],
    "tries": [
     {
      "cue": "la réalité",
      "model": "la realidad"
     },
     {
      "cue": "la capacité",
      "model": "la capacidad"
     }
    ]
   }
  },
  {
   "id": "cion",
   "title": "De -tion à -ción",
   "app": "lesson:cion",
   "lenses": [
    2,
    8
   ],
   "skills": {
    "cion": "Passer de -tion à -ción"
   },
   "probe": {
    "cue": "la conversation",
    "model": "la conversación"
   },
   "teach": [
    "Beaucoup de noms en -tion finissent en -ción. Invitation → la invitación."
   ],
   "limit": "Ces noms sont féminins. Question se dit pregunta, addition se dit cuenta au restaurant. Au pluriel, l’accent disparaît : invitaciones.",
   "repair": {
    "contrast": [
     "invitation → la invitación",
     "conversation → la conversación",
     "question → la pregunta"
    ],
    "tries": [
     {
      "cue": "la réaction",
      "model": "la reacción"
     },
     {
      "cue": "l’attention",
      "model": "la atención"
     }
    ]
   }
  },
  {
   "id": "false-friends",
   "title": "Les mots qui trompent",
   "app": "words",
   "lenses": [
    1,
    8
   ],
   "skills": {
    "trap-fr-large": "Largo · long",
    "trap-fr-subir": "Subir · monter",
    "trap-fr-entendre": "Entender · comprendre",
    "trap-fr-vase": "Vaso · verre",
    "trap-fr-prouver": "Probar · goûter, essayer"
   },
   "probe": null,
   "teach": [
    "Certains mots ressemblent au français, mais leur sens courant est différent. La situation tranche."
   ],
   "limit": "Aucune règle ici. Probar peut aussi vouloir dire prouver : probar su inocencia.",
   "repair": {
    "contrast": [
     "largo = long · ancho = large",
     "subir = monter · sufrir = subir (souffrir)",
     "entender = comprendre · oír = entendre",
     "vaso = verre · florero = vase",
     "probar un fruit = goûter · probar un vélo = essayer"
    ],
    "tries": []
   }
  },
  {
   "id": "english",
   "title": "S’aider de l’anglais",
   "app": null,
   "lenses": [
    8,
    1
   ],
   "skills": {
    "en-ant-ante": "Passer de -ant à -ante",
    "en-ent-ente": "Passer de -ent à -ente",
    "trap-en-actual": "Actual · actuel"
   },
   "probe": {
    "cue": "important, différent",
    "model": "importante, diferente"
   },
   "teach": [
    "-ant et -ent deviennent souvent -ante et -ente. Important → importante. L’orthographe peut changer : different → diferente, avec un seul f."
   ],
   "limit": "Ces adjectifs ne changent pas au féminin. Méfie-toi du sens : actual = actuel, jamais « réel ».",
   "repair": {
    "contrast": [
     "important → importante",
     "different → diferente",
     "actual (anglais) → real"
    ],
    "tries": [
     {
      "cue": "patient",
      "model": "paciente"
     },
     {
      "cue": "constant",
      "model": "constante"
     }
    ]
   }
  }
 ]
};
