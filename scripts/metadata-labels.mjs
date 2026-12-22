// Source domains are broad topic tags, never permission to fill a sentence.
// Each code is specific to one Wiktionary meaning in metadata-source.json.
const domains={
  'Nature|Animaux':'ornithology Oiseaux;mammalogy Mammifères;zoology Zoologie;ichthyology Poissons;entomology Entomologie;malacology Mollusques;herpetology Herpétologie;falconry Fauconnerie',
  'Nature|Végétaux':'botany Botanique;forestry Sylviculture;mycology Mycologie;phycology Algues;horticulture Horticulture',
  'Nature|Environnement':'ecology Écologie;biogeography Biogéographie;meteorology Météorologie;climatology Climatologie;hydrology Hydrologie;glaciology Glaciologie;hydrography Hydrographie;oceanography Océanographie;geography Géographie;cartography Cartographie',
  'Sciences|Terre et espace':'astronomy Astronomie;astrophysics Astrophysique;geology Géologie;petrography Pétrographie;volcanology Volcanologie;pedology Pédologie;mineralogy Minéralogie;paleontology Paléontologie',
  'Sciences|Matière':'chemistry Chimie;biochemistry Biochimie;electricity Électricité;electromagnetism Électromagnétisme;thermodynamics Thermodynamique;metallurgy Métallurgie;colorimetry Colorimétrie;science Sciences générales',
  'Sciences|Mesures et calcul':'metrology Métrologie;mathematics Mathématiques;statistics Statistiques;geometry Géométrie;logic Logique;arithmetic Arithmétique;topology Topologie;time Temps',
  'Sciences|Vie':'biology Biologie;bacteriology Bactériologie;parasitology Parasitologie;virology Virologie;embryology Embryologie;histology Histologie;taxonomy Taxonomie',
  'Sport et santé|Corps':'anatomy Anatomie;physiology Physiologie;sexuality Sexualité',
  'Sport et santé|Santé':'medicine Médecine;pharmacology Pharmacologie;dentistry Soins dentaires;psychiatry Psychiatrie;psychoanalysis Psychanalyse;psychology Psychologie;surgery Chirurgie;ophthalmology Ophtalmologie;neurology Neurologie;oncology Oncologie;pathology Pathologie;dermatology Dermatologie',
  'Sport et santé|Sports':'sports Sport;soccer Football;cycling Cyclisme;equestrianism Équitation;golf Golf;swimming Natation;baseball Baseball;basketball Basket;martial-arts Arts martiaux;boxing Boxe;bodybuilding Culturisme;fencing Escrime',
  'Vie quotidienne|Loisirs':'fishing Pêche;hunting Chasse;bullfighting Tauromachie;philately Philatélie;numismatics Numismatique;chess Échecs;billiards Billard;games Jeux;gambling Jeux de hasard',
  'Vie quotidienne|Maison':'furniture Mobilier;construction Construction;architecture Architecture;masonry Maçonnerie;carpentry Menuiserie',
  'Vie quotidienne|Tenue':'clothing Vêtements;sewing Couture;textiles Textiles;weaving Tissage;jewelry Bijoux;hairdressing Coiffure',
  'Vie quotidienne|Métiers':'agriculture Agriculture;beekeeping Apiculture;crafts Artisanat;education Éducation;management Gestion;mechanical Mécanique;machining Usinage;technical Technique',
  'Repas et boissons|Alimentation':'beverages Boissons;oenology Œnologie;cuisine Cuisine;cooking Cuisson;food Aliments',
  'Voyage|Transports':'transport Transports;railways Chemin de fer;automobile Automobile;nautical Navigation;aeronautics Aéronautique;aviation Aviation;astronautics Astronautique;tourism Tourisme',
  'Achats et services|Économie':'commerce Commerce;finance Finance;taxation Fiscalité;money Monnaie;accounting Comptabilité;capitalism Capitalisme',
  'Communication|Technologies':'computing Informatique;Internet Internet;cryptography Cryptographie;programming Programmation;technology Technologie;telecommunications Télécommunications;telephony Téléphonie;SMS SMS',
  'Communication|Langues':'linguistic Linguistique;sociolinguistics Sociolinguistique;phonology Phonologie;lexicography Lexicographie;dialectology Dialectologie;grammar Grammaire',
  'Communication|Médias':'media Médias;journalism Journalisme;television Télévision;editing Édition;typography Typographie',
  'Culture|Arts':'art Art;arts Arts visuels;film Cinéma;photography Photographie;engraving Gravure;calligraphy Calligraphie;comics Bande dessinée;literature Littérature;narratology Narratologie;poetry Poésie',
  'Musique et danse|Spectacles':'music Musique;dance Danse;theater Théâtre;performing-arts Arts de la scène;circus Cirque;juggling Jonglage',
  'Culture|Croyances':'religion Religion;Catholicism Catholicisme;Christianity Christianisme;Protestantism Protestantisme;Islam Islam;Sufism Soufisme;mythology Mythologie;occultism Occultisme;alchemy Alchimie;astrology Astrologie',
  'Culture|Sciences humaines':'history Histoire;sociology Sociologie;anthropology Anthropologie;philosophy Philosophie;ethnology Ethnologie;archeology Archéologie;paleography Paléographie;heraldry Héraldique;vexillology Drapeaux',
  'Société|Vie publique':'politics Politique;diplomacy Diplomatie;law Droit;military Armée;police Police;artillery Artillerie;fortification Fortifications;fascism Fascisme;anarchism Anarchisme;monarchy Monarchie;nobility Noblesse;feminism Féminisme',
};
export const sourcePaths=new Map(Object.entries(domains).flatMap(([prefix,items])=>items.split(';').map(term=>{
  const [code,...words]=term.split(' ');
  return [code,[...prefix.split('|'),words.join(' ')]];
})));

const hints={};
function hintsFor(category, pairs) {
  for(const pair of pairs.split('|')) hints[pair]=category;
}
hintsFor('Mammifères','jirafa girafe|elefante éléphant|perro chien|gato chat|caballo cheval|león lion|tigre tigre|oso ours|vaca vache|conejo lapin|cebra zèbre|delfín dauphin|ballena baleine|zorro renard|lobo loup|perrito chiot|cerdo cochon|oveja mouton|mono singe');
hintsFor('Oiseaux','pato canard|águila aigle|gallina poule|paloma pigeon|pingüino manchot|búho hibou|pájaro oiseau|colibrí colibri');
hintsFor('Insectes','abeja abeille|mosquito moustique|hormiga fourmi|mariposa papillon|mosca mouche');
hintsFor('Animaux','serpiente serpent|tortuga tortue|pez poisson|rana grenouille|tiburón requin|cocodrilo crocodile');
hintsFor('Boissons','cerveza bière|vino vin|leche lait|limonada limonade|té thé|jugo jus');
hintsFor('Paysages','lago lac|playa plage|isla île|río rivière|río fleuve|volcán volcan|colina colline');
hintsFor('Haut du corps','mano main|codo coude|cuello cou|pecho poitrine|cabeza tête|brazo bras');
hintsFor('Jambes et pieds','muslo cuisse|talón talon|rodilla genou|tobillo cheville|pie pied');

export {hints};
