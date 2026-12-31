"""Shared affordances compiled at authoring time, independent of consumer."""

# role -> affordance, ES/FR action, possible condition, speaker's reason
FRAMES = {
    "wear": (
        "garment",
        "ponerme",
        "mettre",
        "mañana llueve",
        "demain il pleut",
        "quiero cambiar de ropa",
        "je veux changer de tenue",
    ),
    "carry": (
        "portable",
        "llevar",
        "emporter",
        "salimos temprano",
        "on part tôt",
        "me puede servir",
        "ça peut servir",
    ),
    "eat": (
        "food",
        "comer",
        "manger",
        "paramos aquí",
        "on s’arrête ici",
        "tengo hambre",
        "j’ai faim",
    ),
    "drink": (
        "liquid",
        "tomar",
        "prendre",
        "paramos a descansar",
        "on fait une pause",
        "tengo sed",
        "j’ai soif",
    ),
    "ride": (
        "passenger",
        "tomar",
        "prendre",
        "vamos al centro",
        "on va au centre",
        "queda lejos",
        "c’est loin",
    ),
    "consult": (
        "orientation",
        "consultar",
        "consulter",
        "nos perdemos",
        "on se perd",
        "necesito orientarme",
        "je dois me repérer",
    ),
    "visit": (
        "destination",
        "visitar",
        "visiter",
        "tengo tiempo",
        "j’ai le temps",
        "quiero conocer la zona",
        "je veux découvrir le coin",
    ),
    "photograph": (
        "visible",
        "fotografiar",
        "photographier",
        "hay luz",
        "il y a de la lumière",
        "quiero un recuerdo",
        "je veux un souvenir",
    ),
    "talk": (
        "speaker",
        "hablar con",
        "parler avec",
        "hay un problema",
        "il y a un problème",
        "necesito ayuda",
        "j’ai besoin d’aide",
    ),
    "read": (
        "readable",
        "leer",
        "lire",
        "tengo un rato",
        "j’ai un moment",
        "quiero saber más",
        "je veux en savoir plus",
    ),
    "activity": (
        "intentional",
        "",
        "",
        "salgo temprano del trabajo",
        "je quitte le travail tôt",
        "tengo tiempo",
        "j’ai le temps",
    ),
    "duration": (
        "span",
        "caminar durante",
        "marcher pendant",
        "no llueve",
        "il ne pleut pas",
        "quiero entrenar",
        "je veux m’entraîner",
    ),
    "pain": (
        "anatomy",
        "me duele",
        "j’ai mal",
        "sigue el dolor",
        "la douleur continue",
        "necesito descansar",
        "je dois me reposer",
    ),
}
SPECIAL = {
    ("topical", "wear"): (
        "skin-care",
        "tengo tiempo",
        "j’ai le temps",
        "quiero cuidarme",
        "je veux prendre soin de moi",
    ),
    ("warm", "wear"): (
        "insulation",
        "hace frío",
        "il fait froid",
        "quiero abrigarme",
        "je veux rester au chaud",
    ),
    ("boots", "wear"): (
        "foot-cover",
        "mañana llueve",
        "demain il pleut",
        "quiero protegerme los pies",
        "je veux protéger mes pieds",
    ),
    ("rainGear", "carry"): (
        "shelter",
        "mañana llueve",
        "demain il pleut",
        "no quiero mojarme",
        "je ne veux pas me mouiller",
    ),
    ("guide", "carry"): (
        "orientation",
        "salimos de excursión",
        "on part en excursion",
        "necesito orientarme",
        "je dois me repérer",
    ),
}


def bind(f):
    """Recoverable projection to the task contract. No spelling or topic lookup."""
    edges = {}
    for role, value in f["roles"].items():
        if value and role in FRAMES:
            prop, a, b, c, d, e, g = FRAMES[role]
            prop, c, d, e, g = SPECIAL.get((f["kind"], role), (prop, c, d, e, g))
            edges[role] = dict(
                action=[a, b], property=prop, condition=[c, d], reason=[e, g]
            )
    return dict(f, edges=edges)
