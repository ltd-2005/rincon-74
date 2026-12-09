"""Writes docs/cover-prompts.md: one diffusion prompt per album cover.
Run: python3 scripts/write-cover-prompts.py"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / 'src' / 'data.ts').read_text()

ALB = {}
for m in re.finditer(r"\{ slug: '([a-z0-9-]+)', title: '((?:[^'\\]|\\.)+)',(?: native: '([^']+)',)? artist: '((?:[^'\\]|\\.)+)', year: (\d+),.*?tone: '(#\w+)', ink: '(#\w+)'.*?lang: '([^']+)'", src):
    slug, title, native, artist, year, tone, ink, lang = m.groups()
    ALB[slug] = dict(title=title.replace("\\'", "'"), native=native, artist=artist.replace("\\'", "'"), year=int(year), tone=tone, ink=ink, lang=lang)

FIRST = 39  # numbering continues after the 38 site photos

EDGE = ("EDGE TO EDGE: the artwork fills the whole square canvas to all four edges. No border, white frame, mat, rounded corners, drop shadow, "
        "jewel case, CD, vinyl sleeve or mock-up around it, no photo of a printed cover, no watermark or corner logo.")
AVOID = ("Avoid: mirrored or perfectly symmetrical layouts, a subject dead centre, matching pairs, tidy rows, stock-photo gloss, the teal-and-orange AI look, "
         "plastic CGI skin, extra fingers, warped lettering, misspelt or invented words, any text other than the lettering given, record label logos, barcodes, "
         "parental advisory badges, faces, portraits, blurred faces.")
NOTEXT = ("If your model cannot spell reliably, generate without lettering (replace the TYPE section with \"no text anywhere\") "
          "and set the title yourself in an editor, in the face and position described.")

# slug: (design language for its year, image, composition, type, people or None)
C = {
 'luz-de-carburo': (
  "2004 Spanish independent flamenco release: grainy 35mm film photography, art-directed by a small Barcelona label, matte paper feel.",
  "A carbide miner's lamp burning with a small blue-white flame on a rough concrete garage floor at night, a flamenco guitar lying on its side behind it, half in darkness, a coiled extension cable.",
  "Low camera at floor level, the lamp in the lower left third, the guitar running diagonally out of the top right edge, a lot of black space.",
  "Title \"Luz de Carburo\" and artist \"Remedios Lucena\" in a small, upright, condensed grotesque, off-white, set flush left in the top left corner, title above artist, the artist a little smaller.",
  None),
 'rumba-del-parallel': (
  "1998 Barcelona rumba catalana CD: saturated point-and-shoot flash photography, a little overexposed, hand-made graphic design with a coloured block.",
  "A wedding party's dance floor in a Poble-sec bar seen from knee height: spilled confetti, a Spanish guitar case open on a chair, a ceiling fan blurred above, bottles of cava on a table.",
  "Tilted about eight degrees, the guitar case lower right, the fan cut by the top edge.",
  "Title \"Rumba del Paral·lel\" in big chunky rounded sans-serif letters stacked on two lines in warm yellow, bottom left; artist \"Los Primos Clotet\" small in white along the top edge, right aligned. The middle dot in Paral·lel must be kept.",
  "two dancers' legs and shoes only, cropped at the knees, moving."),
 'solea-para-un-patio-vacio': (
  "1987 Spanish traditional flamenco LP-to-CD transfer: sober documentary black-and-white photograph printed on a warm ivory ground, classic heritage label layout.",
  "An empty whitewashed courtyard in Jerez with a single rush-seated chair, a potted geranium, a tiled well and a hard diagonal shadow across the wall.",
  "Photograph placed as a rectangle in the lower two thirds, offset to the right, the chair left of the photo's centre.",
  "Title \"Soleá para un patio vacío\" in an upright high-contrast Didone serif in dark brown on the ivory band at the top, artist \"Agustín Moreno «El Brasa»\" below it in small capitals.",
  None),
 'bulerias-en-la-azotea': (
  "2023 self-released Spanish album: contemporary risograph print look in two inks (warm mustard and deep brown), visible ink grain and slight misregistration.",
  "A Barcelona rooftop terrace with washing lines, sheets blowing, TV antennas and a cajón drum left beside a plastic chair, the dome of a church far away.",
  "Seen from a low corner of the roof, washing lines cutting diagonally across the square, the cajón lower left.",
  "Title \"Bulerías en la azotea\" hand-lettered in upright rounded brush capitals in brown, wrapping along the curve of a sheet top right; artist \"Carmen Escudero Trío\" small in the bottom right corner.",
  None),
 'copla-de-madrugada': (
  "1984 Spanish copla CD reissue of a big orchestral record: glossy studio still life, warm gel lighting, gold foil lettering, elegant and a little theatrical.",
  "A black lace fan half open on a grand piano lid, a red carnation, a glass of sherry and a pearl necklace, the piano reflecting a warm amber spotlight.",
  "Close three-quarter view, the fan entering from the left edge, the carnation just right of centre, deep shadow at the top.",
  "Title \"Copla de madrugada\" in an upright gold engraved script-like serif (not italic) across the upper third, artist \"Pilar Ordóñez\" in spaced gold capitals beneath.",
  None),
 'nuits-de-saint-jacques': (
  "1991 French regional gypsy rumba CD: early-90s colour photography with a warm cast, simple bold typography in a red band, the look of a small Perpignan label.",
  "A narrow street in the Saint-Jacques quarter of Perpignan at night, a guitar leaning on a doorstep under a yellow street lamp, laundry overhead, a scooter parked crookedly.",
  "From down the street, the doorway in the right third, the street lamp flaring softly top left.",
  "Title \"Nuits de Saint-Jacques\" in a heavy upright slab serif, white, on a red horizontal band across the lower quarter; artist \"Los Gitanos de Sant Jaume\" in small white capitals above the band.",
  "a guitarist sitting on the doorstep seen from behind and the side, head bowed over the guitar, no face visible."),
 'calor-de-agosto': (
  "1999 Barcelona Balearic house CD: late-90s club flyer design, bright heat-haze colour photography, a translucent orange overlay, tiny technical type.",
  "A beach umbrella and an inflatable lilo on an almost empty city beach at midday, the sand burnt white, the sea flat, a distant chimney stack.",
  "High wide view, the umbrella in the left third, large areas of empty sand, horizon above the middle.",
  "Title \"Calor de Agosto\" in a wide, light, upright techno sans-serif in small white capitals, tracked out, top right; artist \"Mar Brava\" below in the same face, smaller.",
  None),
 'platja-del-bogatell-540': (
  "2021 Catalan ambient field-recording album: quiet contemporary art-book design, one soft-focus photograph, a lot of empty space, uncoated paper feel.",
  "The sea and sky at dawn at Bogatell beach, a single gull low over the water, the horizon barely visible in haze.",
  "Horizon placed low at about one third from the bottom, the gull in the upper left third, nothing else.",
  "Title \"Platja del Bogatell, 5:40\" and artist \"Nuria Sabaté\" in a small, light, upright grotesque in pale grey-blue, bottom right, two lines, very small.",
  None),
 'spiaggia-elettrica': (
  "1984 Italo disco 12-inch-style CD: airbrushed sci-fi beach illustration, chrome highlights, neon grid, the bold optimism of mid-80s Italian dance labels.",
  "An airbrushed Adriatic beach at night with a chrome palm tree, a glowing pink wave, striped beach umbrellas in a neat-but-broken line, a laser beam across the sky.",
  "Low horizon, the chrome palm in the left third leaning, the laser crossing diagonally to the top right.",
  "Title \"Spiaggia Elettrica\" in upright chrome 3D block lettering with a pink glow, across the upper third; artist \"Lucia Ferrante\" in small upright neon-blue capitals bottom left.",
  None),
 'sargantana': (
  "2017 Catalan ambient release: natural-history illustration meets modern design, gouache on textured paper, generous margins of paper colour.",
  "A gouache painting of a small green wall lizard on a sun-warmed limestone rock with dry grass and a few rosemary sprigs from the Garraf hills.",
  "The rock enters from the bottom right corner, the lizard placed off-axis on its upper edge, plenty of blank paper top left.",
  "Title \"Sargantana\" in a small upright humanist sans-serif in dark green, top left; artist \"Ferran Coll\" beneath in grey.",
  None),
 'tarde-larga-en-formentera': (
  "1996 Spanish chill-out compilation-style CD: sun-bleached colour photograph, soft pastel grade, a translucent white type panel, mid-90s Ibiza design.",
  "A whitewashed stone wall with a blue wooden door, a bicycle leaning on it, salt flats behind turning pink in late afternoon light.",
  "The door in the right third, bicycle partly cut by the right edge, salt flats in a band across the lower third.",
  "Title \"Tarde larga en Formentera\" in an upright thin rounded sans-serif in sand brown, on a semi-transparent white strip near the top; artist \"Balneario Sound System\" small beneath.",
  None),
 'aire-acondicionado': (
  "2008 Spanish indie synth-pop album: flat graphic design with one bold photograph, slightly cool digital colour, playful and dry.",
  "A white portable air conditioner in a hot flat with closed wooden blinds, light leaking through the slats, a wilting plant, a half-melted ice lolly in a glass.",
  "Three-quarter view, the air conditioner left of centre and turned slightly away, blinds filling the background.",
  "Title \"Aire Acondicionado\" in an upright bold grotesque in pale blue, stacked in two lines lower right; artist \"Pol Soler & Les Persianes\" small in white top left.",
  None),
 'night-ferry-to-palma': (
  "1988 European jazz label CD: cool documentary photograph with deep blue night tones, strict modernist layout with a thin rule and lots of blank space.",
  "The stern deck of an overnight ferry at sea, a white railing, a lifebuoy without lettering, the wake glowing faintly under deck lights, Barcelona's lights tiny on the horizon.",
  "Photo bleeds off the bottom and right, the railing running diagonally, the lifebuoy upper right.",
  "Artist \"Abel Mirandés Quartet\" and title \"Night Ferry to Palma\" in a small upright Swiss-style grotesque in white, top left, separated by a thin rule.",
  None),
 'slow-tiles': (
  "1982 Dutch jazz piano CD: overhead photograph turned into a strong graphic pattern, muted colour, sparse modernist typography.",
  "A Barcelona hydraulic cement floor tile pattern in faded teal, grey and cream, one tile cracked, a coffee cup ring and a single piano key lying on it.",
  "Straight down but rotated about 14 degrees so the grid runs diagonally, the cracked tile lower left, the piano key upper right.",
  "Title \"Slow Tiles\" and artist \"Rosalind Achterberg\" in a small upright geometric sans-serif in dark grey on a cream rectangle placed in the top right corner.",
  None),
 'le-bleu-de-minuit': (
  "1993 French jazz CD on a small Paris label: grainy black-and-white club photograph tinted midnight blue, elegant French typography.",
  "The corner of a cramped jazz cellar: an upright bass leaning on a brick wall, a stool, a glass of red wine on the piano, cigarette smoke in a spotlight beam.",
  "The bass in the left third leaning, the light beam slanting from the top right.",
  "Title \"Le Bleu de minuit\" in an upright classic French Garalde serif in pale blue, set large across the lower third; artist \"Camille Arnaud Trio\" in small capitals above it.",
  None),
 'carrer-blai-3am': (
  "2019 Barcelona piano trio album: contemporary night street photograph, gentle film emulation, typography in a clean modern grotesque.",
  "Carrer de Blai at 3 a.m.: bar shutters half down with warm light under them, empty pintxo plates on a terrace table, a street sweeper's wet trail shining on the paving.",
  "From the middle of the street at an angle, the lit shutter in the right third, the wet trail leading in from the bottom left.",
  "Artist \"Joan Fité Trio\" and title \"Carrer Blai, 3 a.m.\" in white upright grotesque, small, bottom left, two lines.",
  "a street sweeper far down the street seen from behind, tiny in the frame."),
 'psalms-for-low-brass': (
  "1986 spiritual jazz CD: bold Afro-modernist graphic design, flat screen-printed shapes, earthy ochre, black and cream.",
  "Abstract flat shapes suggesting the bells of tubas and trombones as overlapping circles and curves, with a hand-printed texture and one small cross-like window shape of light.",
  "The largest circle cut by the left edge, the shapes stepping up toward the top right, uneven spacing.",
  "Title \"Psalms for Low Brass\" in heavy upright woodtype capitals in cream, stacked on three lines bottom right; artist \"Okonjo Brass Choir\" small along the top edge.",
  None),
 'second-set-unreleased': (
  "1984 archival live jazz release: a found reel-to-reel tape box aesthetic, worn cardboard, stamped and typed labels, a slightly faded colour photograph taped on.",
  "A small faded photograph of a dim jazz club stage with a microphone stand and a piano, taped at an angle onto a worn tape-box texture with a coffee stain.",
  "Photograph tilted about 6 degrees, placed lower left, tape pieces at uneven corners.",
  "Title \"Second Set, Unreleased\" typed in an upright typewriter face on a paper label top right; artist \"Marta Elias\" rubber-stamped in faded red below it.",
  None),
 'midnight-expressway': (
  "1983 Japanese city pop CD: smooth airbrush illustration with gradient night sky, glossy cars and sodium lights, the polished look of early-80s Japanese record art.",
  "An elevated Tokyo expressway at night curving past glowing office towers, red tail-lights streaking away, a white coupé in the foreground lane, a thin crescent moon.",
  "The road sweeps in from the bottom left and curves away to the upper right; the coupé in the lower right third.",
  "Title \"Midnight Expressway\" in a thin upright neon-pink sans-serif in the upper left, with \"真夜中のハイウェイ\" in small white Japanese type beneath it; artist \"Yoko Hanazawa\" in small capitals bottom right.",
  None),
 'sea-breeze-telephone': (
  "1981 Japanese summer pop CD: airbrushed resort illustration, crisp turquoise and white, palm shadows, the clean summer graphics of early-80s Japan.",
  "A white seaside telephone booth on a promenade with its receiver hanging off the hook, a palm tree's shadow across it, a turquoise sea and a sailboat.",
  "The booth in the left third at an angle, the receiver cord swinging, horizon in the upper third.",
  "Title \"Sea Breeze Telephone\" in upright rounded white capitals with a turquoise shadow, upper right; artist \"Akira Tomita & The Coastline\" small along the bottom edge.",
  None),
 'pool-side-memory': (
  "1985 Japanese city pop CD: airbrush illustration of a hotel pool, flat pastel colour, hard sunlight and long shadows.",
  "An empty hotel swimming pool seen from the diving board, a deck chair, a glass of lemon soda with a striped straw, pale tiles and wobbling light lines under the water.",
  "From the board looking down and to the right, the pool edge diagonal, the glass in the lower left corner.",
  "Title \"Pool Side Memory\" in an upright thin geometric sans-serif in navy, upper left; artist \"Kaori Minase\" small beneath in the same face.",
  None),
 'neon-typhoon': (
  "1987 Japanese big-band city pop CD: bold poster illustration of a rainy neon street, saturated magenta and cyan, a dynamic diagonal composition.",
  "Rain lashing a Shinjuku side street at night, neon signs as blank glowing shapes with no characters, umbrellas turned inside out, puddles reflecting magenta.",
  "Strong diagonal rain from top left, a broken umbrella in the right third, reflections filling the lower third.",
  "Title \"Neon Typhoon\" in an upright bold condensed sans-serif in white, slanting upward on a diagonal (upright letters, rotated baseline), lower left; artist \"Shibuya Twilight Orchestra\" small top right.",
  "a few passers-by seen from behind holding umbrellas, far away and small."),
 'natsu-no-tegami': (
  "1980 Japanese folk-pop CD: soft watercolour illustration on cream paper, gentle and nostalgic, airy layout with handwritten-style Japanese.",
  "A watercolour of an open window with a lace curtain lifting in a breeze, a sunflower in a glass bottle on the sill, an envelope with a stamp and no writing, sea glimpsed outside.",
  "The window frame cut by the left and top edges, the bottle placed right of centre on the sill.",
  "Title \"夏の手紙\" in a soft upright brush-style Japanese typeface, vertical, along the right edge in warm brown; romanised \"Natsu no Tegami\" and artist \"Junko Aoyagi\" small in the bottom left.",
  None),
 'kanransha-radio': (
  "1984 Japanese synth-pop CD: flat geometric graphic design with grid paper texture, pastel pink and black, early-80s technopop style.",
  "A Ferris wheel drawn as clean geometric lines against a pink dusk sky, one gondola replaced by a small transistor radio, little radio waves drawn as arcs.",
  "The wheel's centre placed in the lower right, the rim running off the right and bottom edges, the radio gondola at about ten o'clock.",
  "Title \"観覧車ラジオ\" in a bold upright geometric Japanese typeface in black across the top left; romanised \"Kanransha Radio\" and artist \"Plastic Sakura\" in small upright sans-serif beneath.",
  None),
 'montserrat-vespers': (
  "2016 classical choral release: serene contemporary art photography, very restrained classical-label layout, lots of air.",
  "The jagged rock peaks of Montserrat at dusk wrapped in low cloud, the basilica tiny and lit far below, soft rose and grey-green light.",
  "Peaks filling the right two thirds, rising unevenly, a long empty sky top left.",
  "Title \"Montserrat Vespers\" in an upright light classical serif in white, small, top left; artist \"Escolania Nova\" beneath in small capitals.",
  None),
 'sonatas-for-a-small-room': (
  "2012 intimate classical piano album: warm interior photograph, soft natural light, discreet type on a paper-toned band.",
  "An old upright piano in a small Gràcia flat with a cardigan over the stool, a lamp, sheet music with blank pages and a cup of tea, a balcony door half open.",
  "Three-quarter view from a corner, the piano in the left half at an angle, the balcony light from the right.",
  "Title \"Sonatas for a Small Room\" in an upright old-style serif in dark brown on a narrow paper-toned band along the bottom; artist \"Elisenda Grau\" at the right end of the band.",
  None),
 'goldberg-in-gracia': (
  "2020 classical harpsichord album: modern art photography with a muted green grade, quiet lockdown mood, minimal type.",
  "A harpsichord beside open balcony doors with long curtains moving, a Gràcia street and a neighbour's balcony plants outside, afternoon light on the parquet.",
  "The harpsichord entering from the left edge, the open balcony in the right third, curtain blowing inward.",
  "Title \"Goldberg in Gràcia\" in an upright light transitional serif in off-white, top right; artist \"Pau Riera\" beneath.",
  None),
 'cant-dels-ocells-variations': (
  "2009 Catalan string quartet album: contemporary printmaking look, linocut texture in olive green and cream, a folk motif made modern.",
  "A linocut of small birds lifting from bare branches, one bird flying away from the group, a faint musical stave drawn as five branch lines.",
  "Branches entering from the bottom left, birds scattered unevenly toward the upper right, one escaping off the edge.",
  "Title \"Cant dels Ocells, Variations\" in an upright cut-paper style sans-serif in dark olive, top left on two lines; artist \"Quartet Collserola\" small bottom right.",
  None),
 'madrigali-per-la-notte': (
  "2014 Italian early-music album: chiaroscuro still life in the manner of a candlelit painting, deep shadows, rich velvet blacks, refined classical layout.",
  "A single candle burning on a dark wooden table beside open part-books with blank pages, a lute lying on velvet, a glass of red wine catching the flame.",
  "Candle in the right third, part-books angled toward the lower left, darkness filling the top half.",
  "Title \"Madrigali per la notte\" in an upright Renaissance-style roman serif in warm ivory, top left; artist \"Ensemble Ombra\" in small spaced capitals below.",
  None),
 'melodies-du-soir': (
  "2018 French art-song album: soft dusk photograph through a window, gentle mauve tones, elegant contemporary classical design.",
  "A tall window at dusk with a sheer curtain, a vase of white anemones on a piano, the lamp just switched on, the sky violet outside.",
  "The vase lower left, the window's edge running down the right third, the lamp glow at the top left.",
  "Title \"Mélodies du soir\" in an upright refined Didone serif in pale cream, mid right; artist \"Anna Vilaró\" in small capitals beneath. Keep the accent on the é.",
  None),
}

out = ["# Rincón 74: album cover prompts", "",
       f"{len(C)} prompts for the fictional albums sold on the site, written for a diffusion model (Midjourney, Flux, Ideogram, Imagen, SDXL and similar). "
       "Each one stands alone. They span 1980 to 2023 and six languages, and each asks for the design language of its own year and country, so the covers look like they came from different labels and decades rather than one generator.",
       "",
       "## File names",
       f"Numbers continue from the photo prompts, so the covers run {FIRST} to {FIRST + len(C) - 1}. Save each one in `public/img/` as its number, a hyphen and `cover-` plus the album key, for example `{FIRST}-cover-luz-de-carburo.jpg`. The site ignores the number. Once a cover is in place, the title printed on the plain coloured case disappears and the cover shows instead.",
       "",
       "## Size and crop",
       "Square, 3000 x 3000 pixels, saved as JPG or WebP. Covers appear as small as 54 pixels on collection cards and as large as about 500 pixels on album pages, so each prompt asks for one strong shape that still reads tiny.",
       "",
       "## Lettering",
       "Real covers carry their title, so every prompt includes exact lettering, always upright (never italic). Text models such as Ideogram, Imagen, Flux and Midjourney v7 usually spell it right; check every letter, accent, the Catalan middle dot (l·l) and the Japanese characters before saving. " + NOTEXT,
       "",
       "## People and faces",
       "No faces anywhere, as with the site photos. " + f"{sum(1 for v in C.values() if v[4])} covers include people, always from behind, cropped or far away.",
       "",
       "| No. | File name | Album | Year | Language |",
       "| --- | --- | --- | --- | --- |"]
order = [s for s in ALB if s in C]
for i, slug in enumerate(order, FIRST):
    a = ALB[slug]
    out.append(f"| {i} | `{i}-cover-{slug}.jpg` | {a['title']}, {a['artist']} | {a['year']} | {a['lang']} |")
out += ["", "---"]
for i, slug in enumerate(order, FIRST):
    a = ALB[slug]
    era, image, comp, typ, people = C[slug]
    ppl = (f"PEOPLE: {people} No face is visible at all, not even in profile, and never a blurred face." if people else "PEOPLE: no people anywhere.")
    prompt = (f"Square album cover artwork for \"{a['title']}\" by {a['artist']}, released in {a['year']}. DESIGN LANGUAGE: {era} "
              f"IMAGE: {image} COMPOSITION: {comp} Off-axis and unevenly balanced, with small real imperfections (a crooked object, uneven light, a worn edge). "
              f"COLOUR: led by {a['tone']} with {a['ink']} for the lettering and highlights; keep the palette to three or four colours. "
              f"TYPE: {typ} The lettering is crisp, correctly spelt, upright and set like professional record-sleeve typography. "
              f"{ppl} {EDGE} Output: 1:1, 3000 x 3000 pixels, highest quality, believable as a real printed CD booklet front from {a['year']}. {AVOID}")
    out += ["", f"### {i}. cover-{slug}", f"{a['title']}, {a['artist']}, {a['year']}. Language: {a['lang']}. Generate at 1:1 (3000 x 3000). Midjourney: add `--ar 1:1 --style raw`.", "", "```text", prompt, "```"]
out.append("")
dst = ROOT / 'docs' / 'cover-prompts.md'
dst.write_text("\n".join(out))
missing = [s for s in ALB if s not in C]
print(dst, len(order), 'missing:', missing, 'unknown:', [s for s in C if s not in ALB])
