"""Find short bilingual Tatoeba examples for private review. See docs/CONTEXT-SOURCES.md."""
import argparse
import bz2
import collections
import json
import os
from pathlib import Path
import re

# Whole words in both languages reduce ambiguous single-language matches.
TOPICS = {
    'cafe': ('café cafés tinto té leche azúcar desayuno almuerzo restaurante menú propina camarero camarera cuenta taza vaso agua pan jugo cerveza',
             'café cafés thé lait sucre déjeuner restaurant menu pourboire serveur serveuse addition tasse verre eau pain jus bière'),
    'transport': ('bus autobús autobuses tren metro avión taxi estación aeropuerto bicicleta billete boleto pasaje',
                  'bus autobus train métro avion taxi gare station aéroport vélo billet ticket'),
    'directions': ('calle avenida izquierda derecha esquina dirección cerca lejos recto camino mapa',
                   'rue avenue gauche droite coin adresse direction près proche loin droit devant chemin carte plan'),
    'family': ('familia padre madre papá mamá padres hermano hermana hermanos abuela abuelo hijo hija hijos tío tía primo prima',
               'famille père mère papa maman parents frère sœur soeur frères fils fille enfants oncle tante cousin cousine'),
    'travel': ('viajar viajo viajamos viaje viajes vacaciones hotel hoteles maleta equipaje pasaporte turista turistas vuelo reserva playa',
               'voyager voyage voyages vacances hôtel hôtels valise bagages passeport touriste touristes vol réservation plage'),
    'feelings': ('feliz triste cansado cansada nervioso nerviosa miedo alegre contento contenta preocupado preocupada tranquilo tranquila',
                 'heureux heureuse triste fatigué fatiguée nerveux nerveuse peur joyeux joyeuse content contente inquiet inquiète calme tranquille'),
    'opinions': ('creo pienso parece opinión acuerdo gusta gustan prefiero encanta',
                 'crois pense semble avis opinion accord aime aimes préfères préfère adore'),
    'running': ('correr corro corre corres corremos corriendo maratón trotar trote',
                'courir cours court courons courant marathon jogging'),
    'gym': ('gimnasio entrenar entreno entrenamiento ejercicios pesas musculación',
            'gymnase gym salle entraîner entraîne entraînement exercices poids musculation'),
    'hiking': ('excursión senderismo sendero montaña montañas caminata escalar',
               'excursion randonnée balade sentier montagne montagnes escalader'),
    'dance': ('bailar bailo bailas baila bailando baile bailamos bailarín bailarina danza',
              'danser danse danses dansons dansant danseur danseuse'),
    'music': ('música musical canción canciones cantar canta canto guitarra piano concierto músicos músico',
              'musique musical chanson chansons chanter chante chant guitare piano concert musiciens musicien'),
    'dating': ('novia novio enamorado enamorada cita romántica pareja enamoré',
               'copain copine amoureux amoureuse amour rendez romantique couple fiancé fiancée'),
    'culture': ('museo museos teatro arte exposición festival cultura cultural carnaval tradiciones',
                'musée musées théâtre art exposition festival culture culturel carnaval traditions'),
    'montreal': ('montreal montréal', 'montréal montreal'),
    'housing': ('alquiler apartamento apartamentos alquilar vivienda piso inquilino mudanza residencia',
                'loyer appartement appartements louer logement étage locataire déménagement résidence'),
    'urbanism': ('barrio barrios parque parques tráfico transporte ciclovía acera puente plazas urbanismo edificios',
                 'quartier quartiers parc parcs trafic circulation transport piste trottoir pont places urbanisme immeubles bâtiments'),
    'history': ('historia histórico histórica siglo siglos independencia revolución imperio antigüedad',
                'histoire historique siècle siècles indépendance révolution empire antiquité'),
}
BLOCK = set('vosotros vosotras os sois estáis tenéis queréis podéis habéis vuestro vuestra vuestros vuestras tom mary marie john boston japon tokio matar mató muerto muerte morir odio guerra droga drogas suicidio arma pistola sexo puta mierda tuer mort morte mourir déteste guerre drogue drogues suicide arme pistolet sexe merde putain'.split())


def lines(path):
    with bz2.open(path, 'rt', encoding='utf-8') as stream:
        for line in stream:
            yield line.rstrip('\r\n').split('\t')


def sentences(folder, lang):
    index = collections.defaultdict(set)
    for topic, keywords in TOPICS.items():
        for word in keywords[0 if lang == 'spa' else 1].split():
            index[word].add(topic)
    result = {}
    for key, code, text, author, *_ in lines(folder / lang):
        if code != lang or author.strip() in ('', r'\N') or not 3 <= len(text.split()) <= (8 if lang == 'spa' else 12):
            continue
        if re.search(r'[\d@<>/]|www\.|https?:', text):
            continue
        words = set(re.findall(r'\w+', text.casefold()))
        if words & BLOCK:
            continue
        topics = {tag for word in words for tag in index.get(word, ())}
        if topics:
            result[key] = (topics, dict(id=key, text=text, author=author,
                                        url='https://tatoeba.org/en/sentences/show/' + key))
    return result


def mine(folder, output):
    es, fr = sentences(folder, 'spa'), sentences(folder, 'fra')
    counts = collections.Counter()
    seen = set()
    for a, b in lines(folder / 'pairs'):
        if a not in es or b not in fr or (a, b) in seen:
            continue
        topics = sorted(es[a][0] & fr[b][0])
        if not topics:
            continue
        seen.add((a, b))
        counts.update(topics)
        if output:
            row = dict(es=es[a][1], fr=fr[b][1], tags=topics, source='Tatoeba',
                       defaultLicense='CC BY 2.0 FR', status='review meaning and licenses')
            output.write(json.dumps(row, ensure_ascii=False) + '\n')
    print(len(seen), 'pairs,', len({a for a, _ in seen}), 'Spanish IDs')
    for topic in TOPICS:
        print(topic, counts[topic])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--out', type=Path, help='New private JSONL file outside this checkout')
    args = parser.parse_args()
    if args.out:
        if Path(__file__).resolve().parents[1] in args.out.resolve().parents:
            parser.error('Keep review files outside the checkout')
        with open(args.out, 'x', encoding='utf-8', opener=lambda path, flags: os.open(path, flags, 0o600)) as out:
            mine(args.folder, out)
    else:
        mine(args.folder, None)
