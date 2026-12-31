"""Everything a person had to write by hand: anchor words, 40 noun questions in two languages, and which anchors say yes.
Anchors are ordinary words chosen before looking at the challenge or retest files."""
ANCHORS = dict(l.split('=') for l in """la manzana=la pomme|el pan=le pain|la sopa=la soupe|el agua=l’eau|el vino=le vin|la leche=le lait
la mesa=la table|la silla=la chaise|la cama=le lit|la puerta=la porte|la ventana=la fenêtre|la botella=la bouteille|la caja=la boîte
la llave=la clé|el cuchillo=le couteau|el martillo=le marteau|la camisa=la chemise|el zapato=la chaussure|el libro=le livre
la carta=la lettre|el periódico=le journal|la película=le film|la canción=la chanson|la guitarra=la guitare|el teléfono=le téléphone
la nevera=le réfrigérateur|el carro=la voiture|el avión=l’avion|la escuela=l’école|la playa=la plage|el mercado=le marché
la montaña=la montagne|el médico=le médecin|la hermana=la sœur|el turista=le touriste|el perro=le chien|el pájaro=l’oiseau
el árbol=l’arbre|la rosa=la rose|la mano=la main|la rodilla=le genou|el lunes=le lundi|la noche=la nuit|la boda=le mariage
el fútbol=le football|la natación=la natation|la lluvia=la pluie|la nieve=la neige|la alegría=la joie|el miedo=la peur
la gripe=la grippe|el francés=le français|el pasaporte=le passeport|el problema=le problème|la idea=l’idée|la libertad=la liberté
el color=la couleur|el billete=le billet|la arena=le sable|la reunión=la réunion""".replace('\n','|').split('|'))

# id: (Spanish question, French question, anchors that say yes, anchors that say no)
Q = {l.split('#')[0].strip(): tuple(x.strip() for x in l.split('#')[1:]) for l in """
person#¿Es una persona?#Est-ce une personne ?#el médico,la hermana,el turista#el perro,la mano,la escuela,la carta
animal#¿Es un animal?#Est-ce un animal ?#el perro,el pájaro#el médico,la rosa,la leche,la rodilla
food#¿Se come?#Est-ce que ça se mange ?#la manzana,el pan,la sopa#el vino,la rosa,la mesa,el mercado
drink#¿Se bebe?#Est-ce que ça se boit ?#el agua,el vino,la leche#el pan,la botella,la lluvia,la arena
plant#¿Es una planta o una parte de una planta?#Est-ce une plante ou une partie de plante ?#el árbol,la rosa,la manzana#el pan,el pájaro,la mesa,la montaña
place#¿Es un lugar adonde se puede ir?#Est-ce un lieu où l’on peut aller ?#la escuela,la playa,el mercado,la montaña#la mesa,la boda,el avión,la llave
building#¿Es un edificio o un local cerrado?#Est-ce un bâtiment ou un local fermé ?#la escuela,el mercado#la playa,la caja,la montaña,la puerta
vehicle#¿Sirve para viajar de un lugar a otro?#Est-ce un moyen de transport ?#el carro,el avión#la silla,el pasaporte,la playa,el zapato
clothing#¿Es ropa, calzado o algo que se lleva puesto?#Est-ce un vêtement ou quelque chose qu’on porte sur soi ?#la camisa,el zapato#la cama,la llave,la mano,la caja
body#¿Es una parte del cuerpo?#Est-ce une partie du corps ?#la mano,la rodilla#la camisa,la hermana,la gripe,la silla
thing#¿Es un objeto físico que se puede tocar?#Est-ce un objet physique qu’on peut toucher ?#la mesa,la llave,el pan,el libro#la idea,el lunes,la alegría,la reunión
portable#¿Se puede llevar en la mano o en una bolsa?#Peut-on le porter à la main ou dans un sac ?#la llave,el libro,la manzana,la botella#el carro,la playa,la cama,el miedo
tool#¿Es un instrumento o utensilio para hacer algo?#Est-ce un outil ou un ustensile pour faire quelque chose ?#el cuchillo,el martillo,la llave,el teléfono#la manzana,la rodilla,la playa,la rosa
furniture#¿Es un mueble?#Est-ce un meuble ?#la mesa,la silla,la cama#la puerta,el carro,la botella,la escuela
device#¿Funciona con electricidad o batería?#Est-ce que ça marche à l’électricité ou sur batterie ?#el teléfono,la nevera#la silla,el cuchillo,el libro,la guitarra
container#¿Se puede llenar de cosas o de líquido?#Peut-on le remplir de choses ou de liquide ?#la botella,la caja,la nevera#el cuchillo,el pan,la canción,la rodilla
opens#¿Se puede abrir y cerrar?#Peut-on l’ouvrir et le fermer ?#la puerta,la ventana,la caja,el libro#la manzana,la silla,la rosa,el martillo
readable#¿Se puede leer?#Peut-on le lire ?#el libro,la carta,el periódico#la canción,la mesa,la llave,la sopa
listen#¿Se puede escuchar?#Peut-on l’écouter ?#la canción,la guitarra#la silla,el libro,el pan,el color
watch#¿Es un espectáculo o programa que se mira?#Est-ce un spectacle ou un programme qu’on regarde ?#la película,el fútbol#la mesa,el libro,la gripe,la manzana
buyable#¿Se compra en una tienda?#Est-ce que ça s’achète dans un magasin ?#la camisa,el pan,la silla,el libro#la hermana,el lunes,la lluvia,la idea
breaks#¿Se puede romper o dañar?#Peut-on le casser ou l’abîmer ?#la botella,el teléfono,la silla,la ventana#el agua,el lunes,la alegría,el francés
washable#¿Es normal lavarlo?#Est-il normal de le laver ?#la camisa,el carro,la mano,la manzana#la carta,el vino,la película,la noche
cookable#¿Se prepara en la cocina?#Est-ce que ça se prépare dans une cuisine ?#la sopa,el pan#la botella,el árbol,la mesa,el vino
time#¿Es un momento, un día o un período?#Est-ce un moment, un jour ou une période ?#el lunes,la noche#la película,la playa,la lluvia,el problema
event#¿Es un evento al que se asiste?#Est-ce un événement auquel on assiste ?#la boda,la reunión#la escuela,el libro,el lunes,el médico
activity#¿Es una actividad o un deporte que se practica?#Est-ce une activité ou un sport qu’on pratique ?#el fútbol,la natación#la boda,el teléfono,la gripe,la playa
weather#¿Es un fenómeno del tiempo o del cielo?#Est-ce un phénomène météo ou du ciel ?#la lluvia,la nieve#el agua,la montaña,la arena,el lunes
feeling#¿Es un sentimiento o un estado de ánimo?#Est-ce un sentiment ou un état d’esprit ?#la alegría,el miedo#la gripe,la idea,la hermana,la libertad
illness#¿Es una enfermedad, un dolor o un problema de salud?#Est-ce une maladie, une douleur ou un problème de santé ?#la gripe#el médico,la mano,el miedo,el problema
language#¿Es un idioma?#Est-ce une langue ?#el francés#el turista,la carta,la idea,el libro
document#¿Es un documento o papel oficial?#Est-ce un document ou un papier officiel ?#el pasaporte,el billete#la canción,la película,la caja,la puerta
music#¿Es un instrumento musical?#Est-ce un instrument de musique ?#la guitarra#la canción,el teléfono,el martillo,la botella
mass#¿Es una sustancia que se mide, no se cuenta?#Est-ce une matière qui se mesure et ne se compte pas ?#el agua,la leche,la arena#la mesa,la manzana,el perro,la caja
big#¿Es más grande que una persona?#Est-ce plus grand qu’une personne ?#el carro,la montaña,la escuela,el avión#la llave,la manzana,el pájaro,la mano
job#¿Es una profesión?#Est-ce un métier ?#el médico#la hermana,el turista,la escuela,el libro
relative#¿Es un familiar o alguien cercano?#Est-ce un proche ou un membre de la famille ?#la hermana#el médico,el turista,el perro,la mano
abstract#¿Es algo abstracto que no se puede tocar?#Est-ce quelque chose d’abstrait, qu’on ne peut pas toucher ?#la idea,la libertad,el problema#la mesa,el agua,el médico,la playa
sayable#¿Es algo que se dice, se escribe o se explica?#Est-ce quelque chose qu’on dit, écrit ou explique ?#la idea,el problema,la carta#la mesa,la playa,el pan,el perro
losable#¿Es normal perderlo por accidente?#Est-il normal de le perdre par accident ?#la llave,el pasaporte,el teléfono,el billete#la playa,la nevera,la montaña,la sopa
""".strip().splitlines()}

def noun_header(q, lang='es'):
    es, fr, yes, no = Q[q]; yes, no = yes.split(','), no.split(',')
    y, n = {'es': (' sí', ' no'), 'fr': (' oui', ' non')}[lang]
    seq = []
    while yes or no:                                # spread the yes answers through the no answers
        if no: seq.append((no.pop(0), n))
        if yes: seq.append((yes.pop(0), y))
    s = {'es': 'Contesta sí o no.\n' + es, 'fr': 'Réponds par oui ou non.\n' + fr}[lang] + '\n'
    return s + ''.join(noun_item(w, ANCHORS[w], lang)[:-0 or None] + a + '\n' for w, a in seq)

def noun_item(es, fr, lang='es'):
    return f'{es} ({fr}) →' if lang == 'es' else f'{fr} ({es}) →'
OPT = {'es': (' sí', ' no'), 'fr': (' oui', ' non')}
