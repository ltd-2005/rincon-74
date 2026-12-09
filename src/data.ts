// All copy and data for the site lives here.
// Photo slots are referenced by key; see docs/image-prompts.md for every key.

export const shop = {
  name: 'Rincón 74',
  long: 'Rincón 74',
  street: 'Carrer del Roser 31',
  area: 'Poble-sec',
  postcode: '08004 Barcelona',
  phone: '+34 934 41 72 08',
  email: 'hola@rincon74.cat',
  since: 1997,
  metro: 'Poble Sec (L3), exit Carrer de Blai',
  hours: [
    { d: 'Monday', short: 'Mon', open: null, close: null },
    { d: 'Tuesday', short: 'Tue', open: '11:00', close: '20:30' },
    { d: 'Wednesday', short: 'Wed', open: '11:00', close: '20:30' },
    { d: 'Thursday', short: 'Thu', open: '11:00', close: '23:00' },
    { d: 'Friday', short: 'Fri', open: '11:00', close: '20:30' },
    { d: 'Saturday', short: 'Sat', open: '10:30', close: '21:00' },
    { d: 'Sunday', short: 'Sun', open: '12:00', close: '15:00' },
  ] as { d: string; short: string; open: string | null; close: string | null }[],
};

export type Track = [title: string, time: string];
export interface Album {
  slug: string; title: string; artist: string; year: number; coll: string;
  label: string; price: number; used?: boolean; tone: string; ink: string;
  note: string; by: string; tracks: Track[]; hidden?: string; native?: string; lang: string;
}

export interface Collection {
  slug: string; name: string; sub: string; genres: string; titles: number;
  rack: string; curator: string; img: string; tone: string;
  lead: string; body: string[]; start: string;
}

export const collections: Collection[] = [
  {
    slug: 'duende', name: 'Duende', sub: 'Flamenco, rumba catalana, copla',
    genres: 'Flamenco · rumba', titles: 1840, rack: 'Racks 1-4, by the door',
    curator: 'quim', img: 'duende-rack-by-the-door', tone: '#6B3A2E',
    lead: 'Cante jondo next to the rumba that was born four streets from here.',
    body: [
      'Duende is the oldest section in the shop and still the one we argue about most. It runs from field recordings made in Jerez patios in the 1960s to the rumba catalana that came out of Gràcia and the Paral·lel, then on to the young cantaoras who record in their bedrooms and press 300 copies.',
      'Quim files it by singer rather than guitarist, which annoys exactly half of our regulars. If you are new to it, start with the green cards: they mark the records we would play to someone who thinks they do not like flamenco.',
    ],
    start: 'Start with Remedios Lucena, Luz de Carburo.',
  },
  {
    slug: 'nit-electrica', name: 'Nit Elèctrica', sub: 'Electronic, Balearic, ambient',
    genres: 'Electronic · ambient', titles: 2210, rack: 'Racks 9-13, under the stairs',
    curator: 'bruno', img: 'nit-electrica-booth-at-night', tone: '#2F3D4A',
    lead: 'Music for 5 a.m. on the Bogatell and for the bus home after.',
    body: [
      'Barcelona had a strange, wonderful electronic scene in the late nineties that mostly lived on CD-R and on discs pressed for one festival weekend. We bought boxes of them from closing distributors and never stopped.',
      'Nit Elèctrica covers Balearic and ambient records, Spanish techno, the quieter side of IDM and a shelf of field-recording albums that are, honestly, mostly the sea. Every disc in this section is playable in booth 3, which has the best subwoofer in the building.',
    ],
    start: 'Start with Mar Brava, Calor de Agosto.',
  },
  {
    slug: 'hora-azul', name: 'Hora Azul', sub: 'Jazz, modal, spiritual',
    genres: 'Jazz', titles: 2630, rack: 'Racks 5-8, back wall',
    curator: 'montse', img: 'hora-azul-back-wall-racks', tone: '#2C3A5C',
    lead: 'Modal, spiritual and after-hours jazz, with a soft spot for Catalan players.',
    body: [
      'Montse started buying jazz for the shop because nobody else in Poble-sec would, and the section grew into the biggest wall we have. It leans toward modal and spiritual records, European labels from the seventies and the Barcelona players who recorded live in clubs that no longer exist.',
      'Reissues sit next to first pressings with a small paper slip explaining the difference. If a mastering is worse than the original, the slip says so.',
    ],
    start: 'Start with Abel Mirandés Quartet, Night Ferry to Palma.',
  },
  {
    slug: 'importacion', name: 'Importación', sub: 'Japanese pressings, city pop, OBI strips',
    genres: 'City pop · J-imports', titles: 1175, rack: 'Glass cabinet, by the counter',
    curator: 'bruno', img: 'importacion-glass-cabinet', tone: '#8A5A6E',
    lead: 'Japanese pressings with their OBI strips intact, bought in Osaka twice a year.',
    body: [
      'Japanese CD pressings are famous for good mastering, bonus tracks and the paper OBI strip that wraps the spine. Bruno flies to Osaka every spring and autumn with an empty suitcase and comes back with about 400 discs.',
      'The section is mostly city pop and eighties studio records, with a growing shelf of Japanese jazz and ambient. Discs with a damaged OBI are priced lower and marked with a small orange dot.',
    ],
    start: 'Start with Yoko Hanazawa, Midnight Expressway.',
  },
  {
    slug: 'camara', name: 'Cámara', sub: 'Classical, early music, choral',
    genres: 'Classical', titles: 3020, rack: 'Upstairs, the quiet room',
    curator: 'montse', img: 'camara-quiet-room-upstairs', tone: '#4D5A3F',
    lead: 'Early music, choirs and chamber records, filed by composer and played upstairs.',
    body: [
      'Classical lives upstairs, where the floor is wood and the street noise drops away. It is filed by composer, then by performer, and every box set is opened so you can check the booklets before you buy.',
      'We are strongest in early music, Catalan composers and choral records. Ask Montse about recordings made in Montserrat or Santa Maria del Mar and plan to stay for a while.',
    ],
    start: 'Start with Escolania Nova, Montserrat Vespers.',
  },
];

const T = (s: string): Track[] => s.split('|').map((x) => {
  const [a, b] = x.split('~');
  return [a.trim(), b.trim()] as Track;
});

export const albums: Album[] = [
  // Duende
  { slug: 'luz-de-carburo', title: 'Luz de Carburo', artist: 'Remedios Lucena', year: 2004, coll: 'duende', label: 'Sello Candil', price: 16, tone: '#B4532E', ink: '#F2E3D0', by: 'quim', lang: 'Spanish',
    note: 'Recorded in one night in a garage in Hospitalet. Her voice cracks on the fourth track and she kept it. So did we.',
    tracks: T('Carburo ~ 4:12|Soleá de la Torrassa ~ 6:40|Tangos del pan ~ 3:55|La Grieta ~ 5:21|Alegrías para Encarna ~ 4:48|Seguiriya sin luz ~ 7:02|Nana del Riu ~ 3:30|Bulería final ~ 4:16') },
  { slug: 'rumba-del-parallel', title: 'Rumba del Paral·lel', artist: 'Los Primos Clotet', year: 1998, coll: 'duende', label: 'Discos Arrels', price: 9, used: true, tone: '#D08A2C', ink: '#2A1810', by: 'quim', lang: 'Spanish and Catalan',
    note: 'Rumba catalana from three cousins who played weddings on our street for twenty years. Clap along, everyone else does.',
    tracks: T('Paral·lel ~ 3:20|La Mollera ~ 2:58|Ventilador de techo ~ 3:41|Dime Montse ~ 3:12|Ventanas abiertas ~ 4:05|Rumba del Roser ~ 3:33|Gitanos de Gràcia ~ 3:48|Adiós, hasta el jueves ~ 2:51') },
  { slug: 'solea-para-un-patio-vacio', title: 'Soleá para un patio vacío', artist: 'Agustín Moreno "El Brasa"', year: 1987, coll: 'duende', label: 'Columna Sur', price: 14, tone: '#5A3A2A', ink: '#E7D7C2', by: 'quim', lang: 'Spanish',
    note: 'Just voice and guitar in a courtyard in Jerez, birds included. The 2019 remaster finally lets you hear them.',
    tracks: T('Patio ~ 6:12|Soleá apolá ~ 7:48|Cal y sombra ~ 5:30|Martinete ~ 3:59|Para mi madre ~ 6:25|Vacío ~ 8:10') },
  { slug: 'bulerias-en-la-azotea', title: 'Bulerías en la azotea', artist: 'Carmen Escudero Trío', year: 2023, coll: 'duende', label: 'Autoeditado', price: 15, tone: '#C9A15A', ink: '#2B1F14', by: 'montse', lang: 'Spanish',
    note: 'A trio that plays our Thursday sessions. Recorded on a rooftop in Sant Antoni, and you can hear a neighbour hanging washing.',
    tracks: T('Azotea ~ 4:01|Bulería del tendedero ~ 3:46|Tanguillo ~ 3:22|Agua de la Font ~ 5:10|Las antenas ~ 4:37|Carmen se despide ~ 4:55') },
  { slug: 'copla-de-madrugada', title: 'Copla de madrugada', artist: 'Pilar Ordóñez', year: 1984, coll: 'duende', label: 'Hispavox Oeste', price: 11, used: true, tone: '#7A2E3A', ink: '#F0D9C8', by: 'montse', lang: 'Spanish',
    note: 'Our best-selling used disc four years running. Copla with a forty-piece orchestra, recorded the year she came back from Mexico.',
    tracks: T('Madrugada ~ 3:44|Ojos de aceituna ~ 3:12|La Lola del puerto ~ 3:58|Romance de la luna nueva ~ 4:20|Tatuaje en la sombra ~ 3:36|Te esperé en la estación ~ 4:02|Coplas del naranjo ~ 3:19|Amanece ~ 3:40') },
  { slug: 'nuits-de-saint-jacques', title: 'Nuits de Saint-Jacques', artist: 'Los Gitanos de Sant Jaume', year: 1991, coll: 'duende', label: 'Disques Têt', price: 13, tone: '#9A6B4E', ink: '#F3E6D6', by: 'quim', lang: 'French and Catalan',
    note: 'Gypsy rumba from the Saint-Jacques quarter of Perpignan, sung in French, Catalan and Caló. The other side of the border, played the same way.',
    tracks: T('Nuits de Saint-Jacques ~ 3:40|La Place du Puig ~ 3:12|Rumba pour Mireille ~ 4:05|Tramuntana ~ 3:28|Les Mains du Sud ~ 4:22|Adieu Perpignan ~ 3:55') },
  // Nit Elèctrica
  { slug: 'calor-de-agosto', title: 'Calor de Agosto', artist: 'Mar Brava', year: 1999, coll: 'nit-electrica', label: 'Platja Records', price: 12, used: true, tone: '#E07A4F', ink: '#1F2A36', by: 'bruno', lang: 'Spanish',
    note: 'Balearic house from a Barcelona duo who only ever pressed 1,500 copies. We have bought most of the surviving ones.',
    tracks: T('Agosto ~ 6:30|Persianas ~ 5:48|Calor ~ 7:12|Terrassa ~ 6:01|Siesta digital ~ 8:20|Bogatell ~ 5:44|Ventolera ~ 6:55') },
  { slug: 'platja-del-bogatell-540', title: 'Platja del Bogatell, 5:40', artist: 'Nuria Sabaté', year: 2021, coll: 'nit-electrica', label: 'Sorra', price: 15, tone: '#6E8FA3', ink: '#102028', by: 'bruno', lang: 'Catalan',
    note: 'One hour of the beach at dawn, slowly turned into music. Nuria plays the listening room on 17 December.',
    tracks: T('5:40 ~ 11:02|Gavines ~ 8:15|Escombriaires ~ 9:30|Primer sol ~ 14:44|6:41 ~ 12:08') },
  { slug: 'spiaggia-elettrica', title: 'Spiaggia Elettrica', artist: 'Lucia Ferrante', year: 1984, coll: 'nit-electrica', label: 'Disco Riviera', price: 14, used: true, tone: '#3E6B5E', ink: '#E2EFE8', by: 'bruno', lang: 'Italian and English',
    note: 'Italo disco from Rimini with drum machines, a vocoder and a chorus in broken English. Bruno found a sealed box of them in Milan.',
    tracks: T('Spiaggia Elettrica ~ 5:40|Night Signal ~ 4:52|Ombrellone ~ 4:18|Lucia in Love ~ 5:05|Radio Adriatica ~ 4:44|Ultima Onda ~ 6:30') },
  { slug: 'sargantana', title: 'Sargantana', artist: 'Ferran Coll', year: 2017, coll: 'nit-electrica', label: 'Sorra', price: 14, tone: '#8FA35A', ink: '#1E2414', by: 'montse', lang: 'Catalan',
    note: 'Ambient pieces named after lizards he saw on walks in the Garraf. Gentle, odd and very good for reading.',
    tracks: T('Sargantana ~ 7:20|Dragó ~ 6:44|Llangardaix ~ 9:02|Pedra calenta ~ 5:30|Garraf ~ 10:15') },
  { slug: 'tarde-larga-en-formentera', title: 'Tarde larga en Formentera', artist: 'Balneario Sound System', year: 1996, coll: 'nit-electrica', label: 'Platja Records', price: 18, tone: '#D9B26E', ink: '#2A1E10', by: 'bruno', lang: 'Spanish',
    note: 'The original pressing with the sand-coloured tray. Chill-out before it got a bad name.',
    tracks: T('Salinas ~ 7:50|La Mola ~ 6:22|Tarde larga ~ 9:40|Faro ~ 5:58|Cala Saona ~ 8:12|Vuelta en barca ~ 6:30') },
  { slug: 'aire-acondicionado', title: 'Aire Acondicionado', artist: 'Pol Soler & Les Persianes', year: 2008, coll: 'nit-electrica', label: 'Fábrica Fría', price: 11, tone: '#5A7FA8', ink: '#E8F0F8', by: 'laia', lang: 'Spanish',
    note: 'Synth pop about heat waves in a flat with no air. Laia plays it every July and no one is allowed to complain.',
    tracks: T('Aire ~ 3:48|Tercer piso ~ 4:02|Persianas abajo ~ 3:30|Ola de calor ~ 4:18|Nevera abierta ~ 3:55|Aire acondicionado ~ 5:06') },
  // Hora Azul
  { slug: 'night-ferry-to-palma', title: 'Night Ferry to Palma', artist: 'Abel Mirandés Quartet', year: 1988, coll: 'hora-azul', label: 'Blau Records', price: 17, tone: '#22385F', ink: '#E6ECF5', by: 'montse', lang: 'Instrumental',
    note: 'Recorded live on the overnight ferry, engines and all. The 2014 reissue adds two takes nobody knew existed.',
    tracks: T('Departure, 23:30 ~ 9:12|Deck Two ~ 7:40|Balearic Sea ~ 11:05|Cabin 14 ~ 6:28|Arrival, 7:15 ~ 8:50') },
  { slug: 'slow-tiles', title: 'Slow Tiles', artist: 'Rosalind Achterberg', year: 1982, coll: 'hora-azul', label: 'Nordwind', price: 15, tone: '#5C7C8A', ink: '#F0F4F2', by: 'montse', lang: 'Instrumental',
    note: 'A Dutch pianist who lived in the Eixample for a year and wrote a suite about its floor tiles. It sounds exactly like that.',
    tracks: T('Hydraulic ~ 6:10|Diagonal Pattern ~ 8:04|Cement Flowers ~ 5:45|Grout ~ 3:20|Slow Tiles ~ 10:30') },
  { slug: 'le-bleu-de-minuit', title: 'Le Bleu de minuit', artist: 'Camille Arnaud Trio', year: 1993, coll: 'hora-azul', label: 'Label Pigalle', price: 12, used: true, tone: '#3B4B6B', ink: '#DCE3EE', by: 'montse', lang: 'French',
    note: 'A Paris piano trio with a singer on three tracks, recorded in a club cellar off rue Blanche. Smoky in the good way.',
    tracks: T('Le Bleu de minuit ~ 7:22|Rue Blanche ~ 6:15|Pluie sur Pigalle ~ 5:48|Dernier métro ~ 8:30|Je t\'attendrai ~ 4:50') },
  { slug: 'carrer-blai-3am', title: 'Carrer Blai, 3 a.m.', artist: 'Joan Fité Trio', year: 2019, coll: 'hora-azul', label: 'Blau Records', price: 14, tone: '#2E2A44', ink: '#EDE6D8', by: 'quim', lang: 'Catalan',
    note: 'A piano trio from our own neighbourhood, recorded after closing in a bar on Carrer de Blai. They play here on 7 January.',
    tracks: T('Last Pintxo ~ 5:20|Blai ~ 6:44|Persiana a mig tancar ~ 7:12|Tres de la matinada ~ 8:05|Escombraries ~ 4:30|Cap a casa ~ 6:18') },
  { slug: 'psalms-for-low-brass', title: 'Psalms for Low Brass', artist: 'Okonjo Brass Choir', year: 1986, coll: 'hora-azul', label: 'Meridian', price: 19, tone: '#7A5A2A', ink: '#F5E9D4', by: 'montse', lang: 'Instrumental',
    note: 'Spiritual jazz for eight tubas, trombones and one very patient drummer, recorded in a Lagos church hall. Play it loud in booth 3.',
    tracks: T('Psalm 1 ~ 9:40|Psalm 23, Low ~ 12:05|Lament for Lagos ~ 8:22|Psalm 150 ~ 10:48') },
  { slug: 'second-set-unreleased', title: 'Second Set, Unreleased', artist: 'Marta Elias', year: 1984, coll: 'hora-azul', label: 'Arxiu Blau', price: 16, tone: '#4F6A8F', ink: '#F2F4F8', by: 'montse', lang: 'English and Catalan',
    note: 'A tape found in a club cellar in 2009. Marta sings standards in Catalan, and the audience talks through one of them.',
    tracks: T('Tard ~ 5:12|Night and Day (en català) ~ 4:48|Plou ~ 6:30|Blue in Green ~ 5:55|La darrera ~ 7:20') },
  // Importación
  { slug: 'midnight-expressway', title: 'Midnight Expressway', native: '真夜中のハイウェイ', artist: 'Yoko Hanazawa', year: 1983, coll: 'importacion', label: 'Kaze Records', price: 24, tone: '#1E2C5A', ink: '#F7D9E3', by: 'bruno', lang: 'English and Japanese',
    note: 'The record that started our Japanese cabinet. First pressing, OBI intact, and the bass line on track two is perfect.',
    tracks: T('Tunnel Lights ~ 4:20|Midnight Expressway ~ 5:02|Tollgate Love ~ 4:15|Blue Taillights ~ 4:48|Exit 7 ~ 3:56|Morning Interchange ~ 6:10'), hidden: 'Pit Stop (hidden) ~ 2:40' },
  { slug: 'sea-breeze-telephone', title: 'Sea Breeze Telephone', artist: 'Akira Tomita & The Coastline', year: 1981, coll: 'importacion', label: 'Kaze Records', price: 21, tone: '#5BA3B5', ink: '#0F2830', by: 'bruno', lang: 'English and Japanese',
    note: 'Summer pop recorded in winter in a Tokyo studio. The phone ringing at the start of side two is a real phone.',
    tracks: T('Sea Breeze ~ 4:02|Telephone ~ 4:30|Coastline Drive ~ 3:58|Surf Radio ~ 4:12|Pay Phone in July ~ 5:20|Goodbye Beach ~ 4:44') },
  { slug: 'pool-side-memory', title: 'Pool Side Memory', artist: 'Kaori Minase', year: 1985, coll: 'importacion', label: 'Shiosai', price: 19, tone: '#7FC1C9', ink: '#24313A', by: 'bruno', lang: 'English and Japanese',
    note: 'Airy, glossy and impossible to find outside Japan until a box of them turned up in Osaka last spring.',
    tracks: T('Pool Side ~ 4:10|Lemon Soda ~ 3:48|Diving Board ~ 4:22|Memory ~ 5:01|Chlorine Blue ~ 3:56|Last Swim ~ 4:40') },
  { slug: 'neon-typhoon', title: 'Neon Typhoon', artist: 'Shibuya Twilight Orchestra', year: 1987, coll: 'importacion', label: 'Shiosai', price: 18, tone: '#C64B7A', ink: '#FFF0F5', by: 'laia', lang: 'English and Japanese',
    note: 'Big band city pop with a horn section that does not let up. Laia rebuilt the shop amp after playing it too loud.',
    tracks: T('Typhoon Warning ~ 4:30|Neon Rain ~ 4:55|Umbrella Dance ~ 3:42|Eye of the Storm ~ 6:10|Clear Sky Monday ~ 4:20') },
  { slug: 'natsu-no-tegami', title: 'Natsu no Tegami', native: '夏の手紙', artist: 'Junko Aoyagi', year: 1980, coll: 'importacion', label: 'Kaze Records', price: 16, used: true, tone: '#E8B04B', ink: '#2A2010', by: 'bruno', lang: 'Japanese',
    note: 'The title means "summer letter". A soft, sunny record with strings that sound like afternoon light. The OBI has a small tear, hence the price.',
    tracks: T('Haikei, Natsu ~ 3:52|Ehagaki ~ 4:10|Kitte ~ 3:20|Aoi Fūtō ~ 4:45|Natsu no Tegami ~ 5:12|Henji ~ 4:30') },
  { slug: 'kanransha-radio', title: 'Kanransha Radio', native: '観覧車ラジオ', artist: 'Plastic Sakura', year: 1984, coll: 'importacion', label: 'Shiosai', price: 17, tone: '#E58C8A', ink: '#2B1418', by: 'bruno', lang: 'Japanese',
    note: 'Synth pop from a band that made two albums and vanished. The title means "Ferris wheel radio". This is the good one.',
    tracks: T('Kanransha no Ue ~ 4:02|Radio Gondola ~ 4:20|Wataame Noise ~ 3:50|Yoru no Yūenchi ~ 4:48|Kanransha Radio ~ 5:30') },
  // Cámara
  { slug: 'montserrat-vespers', title: 'Montserrat Vespers', artist: 'Escolania Nova', year: 2016, coll: 'camara', label: 'Sant Jordi Classics', price: 18, tone: '#6B7A5A', ink: '#F2F2E8', by: 'montse', lang: 'Latin and Catalan',
    note: 'A young choir recorded in the basilica at Montserrat. The echo lasts six seconds and they let every one of them ring.',
    tracks: T('Deus in adiutorium ~ 3:40|Psalm 109 ~ 7:22|Virolai ~ 5:10|Magnificat ~ 9:48|Salve Regina ~ 6:30|Ave Maris Stella ~ 5:05') },
  { slug: 'sonatas-for-a-small-room', title: 'Sonatas for a Small Room', artist: 'Elisenda Grau', year: 2012, coll: 'camara', label: 'Sant Jordi Classics', price: 15, tone: '#8A7A6A', ink: '#FAF4EC', by: 'montse', lang: 'Instrumental',
    note: 'Soler sonatas played on an old upright in a flat in Gràcia. Close, warm and a little creaky, like the piano.',
    tracks: T('Sonata in D minor ~ 6:12|Sonata in F sharp ~ 5:40|Fandango ~ 10:30|Sonata in G ~ 4:55|Sonata in C minor ~ 7:08') },
  { slug: 'goldberg-in-gracia', title: 'Goldberg in Gràcia', artist: 'Pau Riera', year: 2020, coll: 'camara', label: 'Arxiu Blau', price: 20, tone: '#3F4A3A', ink: '#E9EDE2', by: 'montse', lang: 'Instrumental',
    note: 'Bach on harpsichord, recorded during the 2020 lockdown with the balcony doors open. The street is part of the music.',
    tracks: T('Aria ~ 4:12|Variations 1-10 ~ 19:40|Variations 11-20 ~ 21:05|Variations 21-30 ~ 24:30|Aria da capo ~ 4:20') },
  { slug: 'cant-dels-ocells-variations', title: 'Cant dels Ocells, Variations', artist: 'Quartet Collserola', year: 2009, coll: 'camara', label: 'Sant Jordi Classics', price: 14, tone: '#A3B08A', ink: '#1E2416', by: 'quim', lang: 'Catalan',
    note: 'Twelve composers each write a variation on the old Catalan carol. The quartet plays them like a conversation.',
    tracks: T('Tema ~ 3:20|Variació Puig ~ 5:12|Variació Serra ~ 4:40|Variació Albó ~ 6:05|Variació Roig ~ 5:30|Tema, de nou ~ 3:45') },
  { slug: 'madrigali-per-la-notte', title: 'Madrigali per la notte', artist: 'Ensemble Ombra', year: 2014, coll: 'camara', label: 'Columna Sur', price: 16, tone: '#4A5560', ink: '#EEF1F3', by: 'montse', lang: 'Italian',
    note: 'Five voices from Ferrara sing Monteverdi and Gesualdo by candlelight. Gesualdo still sounds like the future.',
    tracks: T('Ecco mormorar l\'onde ~ 4:30|Moro, lasso ~ 3:52|Sì ch\'io vorrei morire ~ 3:40|Io pur respiro ~ 4:05|Notte, che nel tuo seno ~ 5:12') },
  { slug: 'melodies-du-soir', title: 'Mélodies du soir', artist: 'Anna Vilaró', year: 2018, coll: 'camara', label: 'Arxiu Blau', price: 15, tone: '#7A5A6A', ink: '#F6EEF2', by: 'montse', lang: 'French and Catalan',
    note: 'Fauré and Mompou sung by a mezzo with a voice like a lamp being turned down. Our gift-wrap favourite.',
    tracks: T('Après un rêve ~ 3:10|Combat del somni ~ 4:42|Clair de lune ~ 3:05|Damunt de tu només les flors ~ 3:30|Les Berceaux ~ 3:12|Cançó de bressol ~ 3:48') },
];

export const albumBy = (slug: string) => albums.find((a) => a.slug === slug)!;

// The cases floating in the hero, in depth order (back to front).
export const heroCases = ['slow-tiles', 'calor-de-agosto', 'luz-de-carburo', 'midnight-expressway', 'montserrat-vespers', 'sea-breeze-telephone', 'carrer-blai-3am'];

// New arrivals for the shop grid.
export const arrivals = ['bulerias-en-la-azotea', 'platja-del-bogatell-540', 'pool-side-memory', 'carrer-blai-3am', 'goldberg-in-gracia', 'rumba-del-parallel', 'neon-typhoon', 'psalms-for-low-brass', 'melodies-du-soir', 'sargantana'];

export const alsoRacked = ['Soul', 'Hip hop', 'Krautrock', 'Fado', 'Tropicália', 'Metal', 'Soundtracks', 'Children\'s', 'Chanson', 'Afrobeat', 'Shoegaze', 'Bolero', 'K-pop', 'Cumbia', 'Reggae', 'Punk', 'Gospel', 'Cançó', 'Blues', 'Bossa nova'];

export interface Service {
  slug: string; name: string; en: string; short: string; price: string; img: string; img2: string;
  tone: string; lead: string; steps: [string, string][]; facts: [string, string][]; form?: 'booth' | 'repair' | 'archive' | 'trade' | 'box';
}

export const services: Service[] = [
  {
    slug: 'sala-descolta', name: 'Sala d\'Escolta', en: 'Listening room and café', img: 'listening-booths-afternoon', img2: 'cafe-counter-cortado', tone: '#6A4A3A',
    short: 'Six booths with open-back headphones and a café that makes a proper cortado. Bring any disc from the racks.',
    price: 'Free with a coffee, otherwise €4 an hour',
    lead: 'Six booths, one long table and a café counter at the back. Take any disc off the racks, sit down and play it all the way through before you decide.',
    steps: [['Pick your discs', 'Up to five at a time, from anywhere in the shop.'], ['Take a booth', 'Ask at the counter or book ahead for Saturdays.'], ['Order something', 'Coffee, tea, vermut after 6 p.m. and Bruno\'s olive oil cake.'], ['Buy or put back', 'Leave unwanted discs on the returns trolley. We refile them.']],
    facts: [['Booths', '6, booth 3 has the subwoofer'], ['Headphones', 'Open-back, cleaned between guests'], ['Café', 'Tue-Sun, until 30 min before closing'], ['Bookings', 'Saturdays only, up to 2 hours']],
    form: 'booth',
  },
  {
    slug: 'el-taller', name: 'El Taller', en: 'Repair bench', img: 'repair-bench-open-player', img2: 'disc-resurfacing-machine', tone: '#3E4A52',
    short: 'Scratched discs resurfaced, cracked cases replaced, CD players and portables opened and fixed.',
    price: 'Resurfacing €4 a disc, player check €15',
    lead: 'Laia\'s bench sits in the window so you can watch. She resurfaces scratched discs, replaces broken cases and trays, and repairs CD players, changers and portables back to the late eighties.',
    steps: [['Bring it in', 'Discs, players or both. No appointment needed.'], ['Free look', 'Laia tells you on the spot if it can be saved.'], ['Quote', 'A written price before any work starts.'], ['Collect', 'Discs same day, players usually within ten days.']],
    facts: [['Disc resurfacing', '€4, or €30 for ten'], ['New jewel case', '€1.20, slimline €0.80'], ['Player diagnosis', '€15, taken off the repair'], ['Warranty', 'Six months on repairs']],
    form: 'repair',
  },
  {
    slug: 'archivo', name: 'Archivo', en: 'Collection archiving', img: 'archive-shelves-with-drives', img2: 'booklet-scanning-desk', tone: '#4A5A4A',
    short: 'Your discs copied to lossless files with full tags and scanned booklets, then handed back exactly as they came.',
    price: '€0.90 a disc, minimum 50',
    lead: 'We copy your collection to lossless FLAC with accurate tags, scan the booklets and trays at 600 dpi and hand everything back on a drive, with the discs untouched in their original order.',
    steps: [['Drop off', 'Boxes are fine. We count and photograph them in front of you.'], ['Rip and check', 'Every disc is verified against an online database of checksums.'], ['Scan', 'Covers, booklets, trays and OBI strips.'], ['Hand back', 'Discs plus a drive or a download link.']],
    facts: [['Format', 'FLAC, with MP3 copies on request'], ['Scans', '600 dpi, every page'], ['Turnaround', 'About 300 discs a week'], ['Drive', 'Bring your own or buy one at cost']],
    form: 'archive',
  },
  {
    slug: 'intercambio', name: 'Intercambio', en: 'Trade-ins', img: 'trade-in-boxes-on-counter', img2: 'sorting-used-discs', tone: '#7A6A4A',
    short: 'Bring the discs you no longer play. Take credit for the shop or cash on the day.',
    price: '40% of resale in credit, 30% in cash',
    lead: 'We buy most discs in good condition, and some in bad condition if they are rare enough. Quim or Montse goes through them with you at the counter and makes an offer on the spot.',
    steps: [['Bring them in', 'Weekdays before 6 p.m. are quietest.'], ['We sort', 'Every disc is checked for scratches and booklets.'], ['Offer', 'Credit or cash, your choice, no pressure.'], ['Keep the rest', 'Anything we cannot use goes back with you or to donation.']],
    facts: [['Store credit', '40% of our resale price'], ['Cash', '30% of our resale price'], ['Big collections', 'We visit homes in Barcelona'], ['Not bought', 'Promo discs and burned CD-Rs']],
    form: 'trade',
  },
  {
    slug: 'la-caja', name: 'La Caja', en: 'Monthly box', img: 'monthly-box-wrapped', img2: 'handwritten-cards-on-table', tone: '#8A4A3A',
    short: 'Three discs a month chosen for you, each with a handwritten card about why.',
    price: '€39 a month, pause any time',
    lead: 'Tell us what you already love and what you cannot stand. Every month one of us picks three discs for you, writes a card for each one and wraps the box in old concert posters.',
    steps: [['Fill in the card', 'Five favourite records, two you hate.'], ['We pick', 'A different member of staff each month.'], ['Collect or post', 'Pick up in the shop or we post it within Spain.'], ['Swap', 'Already own one? Bring it back for another.']],
    facts: [['Price', '€39 a month, postage €4.50'], ['Discs', 'Three, at least one used'], ['Swaps', 'Free, within 30 days'], ['Pause', 'Any time, no fees']],
    form: 'box',
  },
  {
    slug: 'sesiones', name: 'Sesiones del Roser', en: 'Thursday sessions', img: 'thursday-session-crowd', img2: 'small-stage-after-show', tone: '#2E2430',
    short: 'Small concerts and listening clubs between the racks every Thursday night.',
    price: '€6-10, usually with a drink',
    lead: 'On Thursdays we push the racks to the walls and make room for about 60 people. Some weeks a band plays, some weeks we play one album front to back and talk about it after.',
    steps: [['Check the list', 'Sessions are announced four weeks ahead.'], ['Reserve', 'Ask at the counter or by phone.'], ['Arrive at 20:00', 'Music starts at 20:30, ends by 22:30.'], ['Stay', 'The shop stays open until 23:00 on Thursdays.']],
    facts: [['Capacity', 'About 60 standing, 24 seated'], ['Doors', '20:00'], ['Tickets', 'At the counter or by phone'], ['Access', 'Step-free ground floor']],
  },
];

export interface Session { date: string; day: string; month: string; title: string; who: string; kind: string; price: string; time: string; img: string; tone: string; }
export const sessions: Session[] = [
  { date: '2026-12-10', day: '10', month: 'Dec', title: 'Bulerías en la azotea, live', who: 'Carmen Escudero Trío', kind: 'Concert', price: '€8 with a drink', time: '20:30', img: 'session-flamenco-trio-between-racks', tone: '#6B3A2E' },
  { date: '2026-12-17', day: '17', month: 'Dec', title: 'Dawn, played at night', who: 'Nuria Sabaté', kind: 'Ambient set in the listening room', price: '€6', time: '21:00', img: 'session-ambient-set-low-light', tone: '#2F3D4A' },
  { date: '2027-01-07', day: '07', month: 'Jan', title: 'Three in the morning, at eight', who: 'Joan Fité Trio', kind: 'Concert', price: '€10', time: '20:30', img: 'session-piano-trio-upright', tone: '#2C3A5C' },
  { date: '2027-01-14', day: '14', month: 'Jan', title: 'Midnight Expressway, front to back', who: 'Listening club with Bruno', kind: 'Listening club', price: 'Free', time: '20:30', img: 'session-listening-club-chairs', tone: '#8A5A6E' },
];

export interface Person { slug: string; name: string; role: string; since: number; bio: string; pick: string; img: string; tone: string; }
export const people: Person[] = [
  { slug: 'montse', name: 'Montse Vidal', role: 'Co-founder, jazz and classical', since: 1997, img: 'montse-jazz-wall-with-ladder', tone: '#3B4B6B',
    bio: 'Former sound engineer at a Badalona studio. Opened the shop with Quim with 800 discs from her own shelves and has never sold the first one.', pick: 'night-ferry-to-palma' },
  { slug: 'quim', name: 'Quim Arrebola', role: 'Co-founder, flamenco and trade-ins', since: 1997, img: 'quim-counter-with-ledger', tone: '#6B3A2E',
    bio: 'Spent eleven years hosting a late-night rumba show on neighbourhood radio. Knows every price in the shop without looking and is right about most of them.', pick: 'rumba-del-parallel' },
  { slug: 'laia', name: 'Laia Vidal', role: 'El Taller, repairs and archiving', since: 2015, img: 'laia-soldering-at-bench', tone: '#3E4A52',
    bio: 'Montse\'s niece. Trained in electronics, joined for a summer and stayed. Has repaired over 4,000 players and keeps a jar of every failed laser.', pick: 'aire-acondicionado' },
  { slug: 'bruno', name: 'Bruno Okafor Sanz', role: 'Café, electronic and Japanese imports', since: 2012, img: 'bruno-espresso-machine-morning', tone: '#2F3D4A',
    bio: 'Born in Lagos, raised in Sants. Runs the café and the Osaka buying trips, and decides what plays in the shop until 2 p.m.', pick: 'midnight-expressway' },
  { slug: 'ines', name: 'Inés Calvo', role: 'Editor of Pista Oculta', since: 2019, img: 'ines-writing-at-long-table', tone: '#7A5A6A',
    bio: 'Music journalist who came in to interview Montse and ended up editing the shop magazine. Writes most mornings at the long table in the café.', pick: 'melodies-du-soir' },
];
export const personBy = (s: string) => people.find((p) => p.slug === s)!;

export interface Article {
  slug: string; title: string; dek: string; kind: string; by: string; date: string; read: string;
  img: string; tone: string; body: (string | { quote: string; who: string } | { img: string; cap: string; tone: string; ratio: string })[];
}

export const articles: Article[] = [
  {
    slug: 'the-bench-in-the-window', kind: 'Feature', by: 'Inés Calvo', date: '2 Dec 2026', read: '9 min',
    title: 'The bench in the window', img: 'feature-laia-bench-from-street', tone: '#3E4A52',
    dek: 'Laia Vidal has repaired more than 4,000 CD players. We spent a week watching her work and asked why anyone still brings them in.',
    body: [
      'At ten past eleven on a Tuesday, a man in a cycling jacket puts a silver Technics changer on the counter and says, a little embarrassed, that it was his father\'s. Laia Vidal lifts the lid, looks for about four seconds and tells him it is the belt. Eleven euros, Thursday.',
      'Her bench is in the shop window, which was Montse\'s idea. People stop on the pavement to watch her work, and some of them come in. A surprising number come back a week later with a player of their own.',
      { quote: 'Nobody makes a laser like the ones from 1991. If I can keep one running, that is one less in a skip.', who: 'Laia Vidal' },
      'Most of what she sees is simple: perished belts, dirty lenses, a tray gear with one broken tooth. The hard part is parts. Laia keeps eleven drawers of salvaged mechanisms, labelled by model in her own shorthand, and buys dead players by the box from house clearances in the Baix Llobregat.',
      { img: 'feature-drawers-of-salvaged-parts', cap: 'Eleven drawers of salvaged lasers, gears and belts, labelled by model.', tone: '#5A5048', ratio: '3/2' },
      'Why do people still bring them in? The answers she hears most often are about sound, about owning things and about not wanting a phone in the middle of dinner. The answer she gives herself is shorter. It works, and it can keep working.',
      'By Friday the Technics is back on the counter. The man in the cycling jacket presses play on a disc he brought with him, listens to the first ten seconds and puts his hand flat on the lid for a moment before he pays.',
    ],
  },
  {
    slug: 'twelve-hidden-tracks', kind: 'List', by: 'Quim Arrebola', date: '24 Nov 2026', read: '6 min',
    title: 'Twelve discs that keep a secret after the silence', img: 'hidden-tracks-stack-of-discs', tone: '#2E2430',
    dek: 'The hidden track was the CD\'s best joke. Here are the ones worth waiting for, and how long you have to wait.',
    body: [
      'For about ten years, from the early nineties, bands loved hiding a song after minutes of silence at the end of a disc. Sometimes it was a joke, sometimes it was the best thing on the record. This magazine is named after them.',
      'Our rule for this list: the wait has to be worth it. Midnight Expressway by Yoko Hanazawa hides a two-minute instrumental 90 seconds after the last track ends, and it is the loosest, happiest thing on the album.',
      { quote: 'If a customer brings a disc back saying the last track is broken, it usually is not.', who: 'Quim Arrebola' },
      'The full list is pinned by the counter, with the wait times written in pencil. Ask and we will play any of them in booth 1, skipping the silence for you.',
    ],
  },
  {
    slug: 'a-field-guide-to-obi-strips', kind: 'Guide', by: 'Bruno Okafor Sanz', date: '12 Nov 2026', read: '5 min',
    title: 'A field guide to OBI strips', img: 'obi-strips-fanned-out', tone: '#8A5A6E',
    dek: 'The thin paper band on a Japanese CD tells you the price, the date and sometimes the whole story. How to read one.',
    body: [
      'An OBI is the paper strip wrapped around the left edge of a Japanese CD. It carries the title, a short sales line, the catalogue number and the original price in yen. Collectors care about it because it is the first thing to get lost.',
      'Look at the price first. A 3,200 yen OBI usually means a first pressing from the mid eighties, when CDs were a luxury. A 1,800 yen strip often means a budget reissue, which can still sound excellent.',
      { img: 'obi-strip-detail-on-spine', cap: 'Catalogue number and price on the spine side of the strip.', tone: '#B07A8A', ratio: '3/2' },
      'Then check the edges. Sun fading shows on the spine side first. A small tear does not change how a record sounds, which is why we sell those discs for less and keep them in the same cabinet.',
    ],
  },
  {
    slug: 'rumba-walk-poble-sec', kind: 'Walk', by: 'Quim Arrebola', date: '29 Oct 2026', read: '8 min',
    title: 'Rumba catalana, four streets from the shop', img: 'poble-sec-street-evening', tone: '#6B3A2E',
    dek: 'A walk from the Paral·lel to Carrer del Roser past the bars, dance halls and doorways where the music grew up.',
    body: [
      'Start on the Paral·lel, where the old theatres and dance halls once kept the street awake until morning. Walk up Carrer de Blai and listen: on a warm evening someone is usually playing a guitar with the ventilador strum, the quick down-up that drives a rumba.',
      'Turn onto Carrer de Margarit, then into Carrer del Roser. Los Primos Clotet rehearsed in a first-floor flat at number 18 for most of the nineties. The neighbours complained, then started coming to the weddings.',
      { quote: 'Every rumba record we sell was played at a wedding on this street at least once.', who: 'Quim Arrebola' },
      { img: 'roser-balcony-guitar-and-laundry', cap: 'Carrer del Roser on a Saturday, where the nineties rehearsals spilled onto the balconies.', tone: '#7A4A38', ratio: '3/2' },
      'Finish at the shop. Ask for the rumba box under the counter and we will play the whole walk back to you in order.',
    ],
  },
  {
    slug: 'how-to-clean-a-disc', kind: 'How-to', by: 'Laia Vidal', date: '15 Oct 2026', read: '4 min',
    title: 'How to clean a disc without making it worse', img: 'cleaning-a-disc-microfibre', tone: '#4A5A4A',
    dek: 'Straight lines, from the centre out, and never with your shirt. Laia\'s five-minute method.',
    body: [
      'Most skipping discs are dirty, not damaged. Before you bring one to the bench, try this.',
      'Hold the disc by the edges. Breathe on the shiny side, then wipe with a clean microfibre cloth in straight lines from the centre hole to the edge, never in circles. A circular scratch follows the data and confuses the laser. A straight one crosses it and usually does not matter.',
      'For sticky marks, use a drop of water with a little washing-up liquid, then rinse and dry the same way. No alcohol on the label side, ever: on most discs the data sits just under the printed label, not under the clear side.',
      { quote: 'Your shirt is the worst cloth in the house. It is full of grit.', who: 'Laia Vidal' },
    ],
  },
  {
    slug: 'nuria-sabate-interview', kind: 'Interview', by: 'Inés Calvo', date: '1 Oct 2026', read: '7 min',
    title: 'Nuria Sabaté recorded the beach for a year', img: 'bogatell-beach-dawn', tone: '#6E8FA3',
    dek: 'Before she plays the listening room on 17 December, we asked her why every track is named after a time of day.',
    body: [
      'Nuria Sabaté went to the Bogatell beach at 5:40 every morning for a year with two microphones and a flask of coffee. The result is one of the best-selling discs in Nit Elèctrica, which surprised everyone, including her.',
      { quote: 'At 5:40 the city has not decided what kind of day it is yet. I wanted to keep that moment.', who: 'Nuria Sabaté' },
      { img: 'nuria-recording-at-the-waterline', cap: 'Two microphones, a flask and the same patch of sand, every morning for a year.', tone: '#8FA3AE', ratio: '3/2' },
      'She builds each piece from the raw recording, slowing gulls and street sweepers down until they turn into chords. Nothing on the record is a synthesiser, though almost everyone assumes it is.',
      'On 17 December she will play a new piece in the listening room, made from the sound of the shop itself during one Saturday. We have been told not to sweep beforehand.',
    ],
  },
];

export const nav = [
  { id: 'colecciones', label: 'Collections' },
  { id: 'la-casa', label: 'The house' },
  { id: 'tienda', label: 'Shop' },
  { id: 'revista', label: 'Magazine' },
  { id: 'visita', label: 'Visit' },
];
