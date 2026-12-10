"""Album cover data and prompt builder, used by write-prompts.py.
The covers are written into docs/image-prompts.md after the site photos."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / 'src' / 'data.ts').read_text()

ALB = {}
for m in re.finditer(r"\{ slug: '([a-z0-9-]+)', title: '((?:[^'\\]|\\.)+)',(?: native: '([^']+)',)? artist: '((?:[^'\\]|\\.)+)', year: (\d+),.*?tone: '(#\w+)', ink: '(#\w+)'.*?lang: '([^']+)'", src):
    slug, title, native, artist, year, tone, ink, lang = m.groups()
    ALB[slug] = dict(title=title.replace("\\'", "'"), native=native, artist=artist.replace("\\'", "'"), year=int(year), tone=tone, ink=ink, lang=lang)

FIRST = 41  # numbering continues after the 40 site photos

EDGE = ("EDGE TO EDGE: the artwork fills the whole square canvas to all four edges. No border, white frame, mat, rounded corners, drop shadow, "
        "jewel case, CD, vinyl sleeve or mock-up around it, no photo of a printed cover, no watermark or corner logo.")
AVOID = ("Avoid: a plain text box, a title simply typed over a photo in a default font, generic template layouts, mirrored or perfectly symmetrical layouts, "
         "a subject dead centre, matching pairs, tidy rows, stock-photo gloss, the teal-and-orange AI look, "
         "plastic CGI skin, extra fingers, warped lettering, misspelt or invented words, any text other than the lettering given, record label logos, barcodes, "
         "parental advisory badges, faces, portraits, blurred faces.")
NOTEXT = ("The lettering is part of each design (neon, embroidery, foil, sand, stencil), so regenerate until the spelling is right. If your model still cannot spell it, "
          "generate without lettering (replace the LETTERING section with \"no text anywhere\") and add the title in an editor with the same treatment, "
          "for example a neon or foil layer style.")

# slug: (style, signature effect, image, composition, lettering, people or None)
C = {
 'luz-de-carburo': (
  "Modern Spanish flamenco, 2004 independent label: moody night photography on grainy 35mm film, raw and intimate.",
  "Long-exposure light painting: the title is drawn in the air by a moving carbide flame, so the letters are glowing blue-white light trails with soft orange edges, floating over the dark scene.",
  "A carbide miner's lamp with a small blue-white flame standing on a rough concrete floor at night, a flamenco guitar lying on its side behind it, half lost in darkness, a coiled cable, sparks of dust in the air.",
  "Low camera at floor level, the lamp in the lower left third, the guitar running diagonally out of the top right edge, the glowing light-trail title looping across the upper middle in uneven, hand-drawn strokes.",
  "Title \"Luz de Carburo\" written as upright joined handwriting made of glowing light trails, slightly uneven like a real long exposure; artist \"Remedios Lucena\" small, in a thin upright grotesque, scratched into the concrete at the bottom left like graffiti.",
  None),
 'rumba-del-parallel': (
  "1998 Barcelona rumba catalana, a punk-meets-party DIY sleeve: photocopied and hand-assembled, loud and joyful.",
  "Torn-paper collage: three strips of saturated point-and-shoot flash photos torn on rough diagonals and layered, with real paper fibres at the torn edges, a little glue shine and halftone dots.",
  "Strips showing confetti on a bar dance floor, an open Spanish guitar case on a chair, and a ceiling fan blurred under flash, all in hot oranges and browns.",
  "Strips running on a steep diagonal from bottom left to top right, overlapping unevenly; the cut-out title tumbling down the right side.",
  "Title \"Rumba del Paral·lel\" in ransom-note cut-out letters, each letter clipped from a different old poster or magazine (different sizes, colours and typefaces, all upright), glued slightly crooked; keep the middle dot in Paral·lel. Artist \"Los Primos Clotet\" typed on a strip of label tape across the top left.",
  "two dancers' legs and shoes only, cropped at the knees, mid-step, in one of the photo strips."),
 'solea-para-un-patio-vacio': (
  "Classic 1987 Spanish heritage flamenco reissue: sober, dignified, black-and-white documentary photography on heavy warm ivory paper.",
  "In-camera double exposure: the dark round sound hole and rosette of a flamenco guitar is layered over an empty sunlit courtyard, so the courtyard appears inside the circle and fades out around it. The title is blind-embossed into the paper and inked only in parts, so the raised letters catch a raking light.",
  "An empty whitewashed courtyard in Jerez with a single rush-seated chair, a potted geranium, a tiled well and a hard diagonal shadow across the wall, seen through the guitar's sound hole.",
  "The sound-hole circle sits low and left of centre and is cut by the bottom edge; pale ivory paper texture fills the top third for the lettering.",
  "Title \"Soleá para un patio vacío\" in an upright high-contrast Didone serif, blind-embossed and partly inked in dark brown, set across the top left; artist \"Agustín Moreno «El Brasa»\" in small letterpressed capitals with a real ink bite beneath it.",
  None),
 'bulerias-en-la-azotea': (
  "Modern 2023 self-released Spanish album: risograph print in two inks (mustard and deep brown) with visible ink grain and slight misregistration.",
  "The title is spray-painted through a hand-cut stencil onto a white bedsheet hanging on a washing line, so the wind folds the sheet and bends the letters; overspray speckles around them.",
  "A Barcelona rooftop terrace with washing lines, sheets lifting in the wind, TV antennas, a cajón drum beside a plastic chair, a church dome far away.",
  "Seen from a low corner of the roof, the lettered sheet billowing across the upper right, washing lines cutting diagonally, the cajón lower left.",
  "Title \"Bulerías en la azotea\" in chunky upright stencil capitals with stencil bridges, spray-painted in brown on the folding sheet; artist \"Carmen Escudero Trío\" hand-stamped small with a rubber stamp on a peg-held tea towel at the bottom right.",
  None),
 'copla-de-madrugada': (
  "Classic 1984 Spanish copla reissue of a big orchestral record: glamorous, theatrical studio still life with warm gel lighting.",
  "Real gold-foil hot stamping with embossing: the title is pressed into the paper in shining gold that catches a spotlight, with tiny foil breaks; a heavy red velvet theatre curtain is parted in the image.",
  "A black lace fan half open on a grand piano lid, a red carnation, a glass of sherry and a pearl necklace, framed by a parted red velvet curtain, the piano reflecting a warm amber spotlight.",
  "Close three-quarter view, the curtain falling down the left third, the fan entering from the left, the carnation just right of centre, deep shadow at the top for the foil title.",
  "Title \"Copla de madrugada\" in an upright engraved Didone with ornamental swash serifs (not italic), stamped in real embossed gold foil across the upper third; artist \"Pilar Ordóñez\" in spaced gold capitals beneath, on a slightly different line.",
  None),
 'nuits-de-saint-jacques': (
  "1991 French gypsy rumba, the look of a small Perpignan label: warm early-90s colour night photography printed as a red-and-black duotone.",
  "The title is a real hand-painted ghost sign on the old wall above a doorway, flaking and lit by the yellow street lamp, part of the scene rather than laid over it.",
  "A narrow street in the Saint-Jacques quarter of Perpignan at night: a guitar leaning on a doorstep under a yellow street lamp, laundry overhead, a scooter parked crookedly.",
  "From down the street, the doorway in the right third, the ghost sign stretching across the wall in the upper half, the lamp flaring softly at the top left.",
  "Title \"Nuits de Saint-Jacques\" as a faded hand-painted sign in heavy upright slab-serif capitals, peeling white paint on the plaster; artist \"Los Gitanos de Sant Jaume\" painted smaller beneath in red, part of the same old sign.",
  "a guitarist sitting on the doorstep seen from behind and the side, head bowed over the guitar, no face visible."),
 'calor-de-agosto': (
  "1999 Barcelona Balearic house, club-flyer design of the late 90s: overexposed, sun-bleached colour film with a translucent orange gel.",
  "Heat-haze distortion: a wavy mirage warps the horizon and the bottom of the title, as if the letters are melting in the heat; the title is a chunky, glossy inflatable pool-toy shape lying on the sand, with real vinyl seams and creases.",
  "A beach umbrella and an inflatable lilo on an almost empty city beach at midday, burnt-white sand, a flat sea, a distant chimney stack.",
  "High wide view, the umbrella in the left third, the inflatable title lying at an angle across the lower right, large areas of empty sand, horizon above the middle and bent by the haze.",
  "Title \"Calor de Agosto\" shaped as a real inflatable orange vinyl word lying on the sand, upright letters, glossy with seams and a valve; artist \"Mar Brava\" small in a wide light techno sans, tracked out, in the top right corner, slightly wavy from the heat.",
  None),
 'platja-del-bogatell-540': (
  "Modern 2021 Catalan ambient field-recording album: quiet art-book design, vast empty space, soft and minimal.",
  "Long-exposure seascape where the sea turns to mist, with the title written by a finger into the wet sand in the foreground, the first letters already half washed away by a thin sheet of foam.",
  "Bogatell beach at dawn: misty smooth sea, a barely visible horizon, a single gull low over the water, wet sand reflecting the pale sky.",
  "The horizon low at about a third from the bottom, the written sand in the lower left, the gull in the upper left third, the rest calm empty sky.",
  "Title \"Platja del Bogatell, 5:40\" written in the wet sand in upright handwritten capitals, partly erased by foam; artist \"Nuria Sabaté\" in a very small light upright grotesque in pale grey-blue in the bottom right.",
  None),
 'spiaggia-elettrica': (
  "Classic 1984 Italo disco: airbrushed sci-fi beach illustration with chrome highlights, the bold optimism of mid-80s Italian dance labels.",
  "Chrome 3D lettering with a hot pink neon rim light and a single starburst glint; a laser beam slices across the sky and reflects in the wet sand.",
  "An airbrushed Adriatic beach at night with a chrome-trunked palm tree, a glowing pink wave, striped beach umbrellas in a broken uneven line, a laser beam across the sky.",
  "Low horizon, the palm in the left third leaning, the laser crossing diagonally to the top right, the chrome title arching slightly across the upper third.",
  "Title \"Spiaggia Elettrica\" in upright bevelled chrome block letters reflecting a sunset gradient, with a pink neon outline and a star glint on one letter; artist \"Lucia Ferrante\" in small upright neon-blue capitals at the bottom left.",
  None),
 'sargantana': (
  "Modern 2017 Catalan electronic album: optical-art print, hypnotic and precise but hand-pulled.",
  "Op-art moiré: hundreds of fine wavy contour lines in moss green and near-black ripple across the whole square like lizard scales, and a lizard's silhouette is cut out of the line field so the lines bend and flow around its body.",
  "A small lizard shape climbing up the frame, its long tail curling, defined only by the rippling lines around it, with a sun-yellow dot like an eye.",
  "The lizard rising from the lower left toward the upper right on a curve, the line field bulging around it, never mirrored.",
  "Title \"Sargantana\" set along one of the wavy contour lines so it rides the ripple, in an upright bold grotesque in near-black; artist \"Ferran Coll\" small along another line near the bottom right.",
  None),
 'tarde-larga-en-formentera': (
  "1996 Balearic chill-out compilation: sun-faded colour film with warm light leaks and a soft lens-flare halo.",
  "Real film light leaks burning orange and red into the right edge, with dust and a soft halo; the title is spelt out from smooth white pebbles and dried seaweed laid on pale sand, seen from above.",
  "A white Formentera beach from above at sunset, long shadows of the pebbles, a corner of a straw hat and a towel, a thin line of turquoise water at the top.",
  "Top-down, the pebble title laid on a gentle diagonal across the middle, the hat entering from the bottom left, the water across the top edge.",
  "Title \"Tarde larga en Formentera\" laid out in upright letters made of white pebbles and dark seaweed, each letter a little uneven; artist \"Balneario Sound System\" as a small typed caption burnt into the light leak at the bottom right.",
  None),
 'aire-acondicionado': (
  "2008 Spanish electronic pop: digital-age design with glitch art, cool and slightly broken.",
  "Pixel sorting and datamosh glitch: bands of pixels smear downward from an air-conditioning unit like dripping condensation, with RGB channel shift and a few blocky compression squares as a deliberate effect.",
  "An old air-conditioning unit on a pale blue apartment façade with closed blinds, a drip of water falling, a cable running off the edge.",
  "Three-quarter view, the unit left of centre and turned slightly away, glitch streaks running down the right two thirds.",
  "Title \"Aire Acondicionado\" in an upright bitmap pixel font in white, partly torn by the glitch so a few letters shift sideways but stay readable; artist \"Pol Soler & Les Persianes\" small in the same pixel font at the top right.",
  None),
 'night-ferry-to-palma': (
  "Classic 1988 European jazz label: cool, atmospheric night photography, deep blue and silver.",
  "Long exposure from the moving ferry: the wake is a smooth silver trail and the distant lights of Palma stretch into soft streaks; the title is painted in big white stencil letters on the ship's rusty steel hull, with rust streaks running through the paint.",
  "The side of a night ferry's steel hull and rail at an angle, the curving white wake below, a distant coastline of lights, a lifebuoy hanging crooked.",
  "The hull running diagonally from the lower left to the upper right, the stencil title along it in perspective, the wake curving off the right edge.",
  "Title \"Night Ferry to Palma\" in upright white stencil capitals painted on the hull, weathered and rust-streaked, seen in perspective; artist \"Abel Mirandés Quartet\" in small white stencil letters on the lifebuoy.",
  None),
 'slow-tiles': (
  "Classic 1982 modernist jazz cover: Bauhaus geometry meets Barcelona hydraulic tiles, crisp and graphic.",
  "A floor of patterned cement tiles where a few tiles have slid, rotated and lifted out of the grid, casting real shadows; the letters of the title are built from fragments of tile pattern, like a mosaic.",
  "Worn hydraulic cement tiles in slate blue, cream and rust, seen from straight above in soft daylight, a few tiles chipped, one cracked.",
  "Most of the grid slightly askew, the displaced tiles drifting toward the upper right, the mosaic title stepping down the left side.",
  "Title \"Slow Tiles\" built from cut tile fragments in an upright geometric style, inlaid into the floor; artist \"Rosalind Achterberg\" in a small upright geometric sans-serif, printed on one lifted tile in the lower right.",
  None),
 'le-bleu-de-minuit': (
  "Classic 1993 French jazz: a deep cyanotype print, the real sun-print process, in Prussian blue and white.",
  "Cyanotype with hand-brushed emulsion covering the whole sheet, brush streaks and uneven exposure visible, objects printed as white silhouettes with soft edges; the title is huge stacked letters cropped by the edges.",
  "White silhouettes of a saxophone, a coffee cup and a window frame with a crescent moon, as if laid on the paper in sunlight.",
  "Huge stacked title letters cropped off the left and bottom edges, the saxophone silhouette crossing diagonally on the right.",
  "Title \"Le Bleu de minuit\" in huge upright condensed sans-serif capitals, stacked on three lines and cropped by the edges, printed white in the cyanotype; artist \"Camille Arnaud Trio\" small in typewriter letters at the top right.",
  None),
 'carrer-blai-3am': (
  "Modern 2019 Catalan jazz trio: cinematic night street photography with rain and soft bokeh.",
  "Shot through a rain-covered window: the street behind is a blur of warm bokeh, and the title is written by a fingertip in the condensation on the glass, with drips running down from the letters.",
  "A rain-soaked Barcelona street at 3 a.m., bar signs as soft coloured bokeh, wet cobbles reflecting light, a street sweeper far down the street.",
  "The written title in the upper left of the glass, drips running toward the bottom, the brightest bokeh in the lower right third.",
  "Title \"Carrer Blai, 3 a.m.\" written in upright handwritten capitals in the condensation; artist \"Joan Fité Trio\" written smaller beneath it, a drop running through it.",
  "a street sweeper far down the street seen from behind, tiny and blurred by the wet glass."),
 'psalms-for-low-brass': (
  "1986 spiritual jazz: bold Afro-modernist screen print, flat shapes in earthy ochre, black and cream with a hand-pulled texture.",
  "Circular type and screen-print layering: the title spirals out of the bell of a tuba drawn as concentric shapes, with ink overprint where colours overlap and slight registration shift.",
  "Abstract flat shapes suggesting the bells of tubas and trombones as overlapping circles and curves, one small window shape of light.",
  "The largest bell low and right, cut by the edges, the spiral of text unwinding up and to the left.",
  "Title \"Psalms for Low Brass\" set in a spiral of upright bold sans-serif capitals following the curve of the bell; artist \"Okonjo Brass Choir\" in vertical upright capitals running down the left edge.",
  None),
 'second-set-unreleased': (
  "Classic 1984 private-press jazz tape later issued on CD: a worn, faded blue-grey card sleeve, archival and personal.",
  "Scanned worn card with coffee rings, scuffs and a small water stain filling the whole square; a black-and-white snapshot of an empty jazz stage is taped on with yellowed tape, and the title is typed on a separate slip.",
  "The snapshot shows a small club stage with a piano, a drum kit and a microphone under a spotlight, no people.",
  "The snapshot taped slightly crooked in the lower left, the typed slip near the top right, wide areas of worn blue-grey card. The worn card itself fills the whole canvas edge to edge, with no background around it.",
  "Title \"Second Set, Unreleased\" typed on a typewriter on a torn strip of off-white paper taped on; artist \"Marta Elias\" stamped in faded red ink beneath it.",
  None),
 'midnight-expressway': (
  "Classic 1983 Japanese city pop: smooth airbrush illustration, gradient night sky, glossy cars and sodium lights.",
  "Real neon tube lettering glowing pink, with the glow reflecting on the glossy bonnet of the car and halos in the night air.",
  "An elevated Tokyo expressway at night curving past glowing office towers, red tail-lights streaking away, a white coupé in the foreground lane, a thin crescent moon.",
  "The road sweeping from the bottom left to the upper right, the coupé in the lower right third, the neon title floating at an angle in the upper left.",
  "Title \"Midnight Expressway\" as thin pink neon tube lettering, upright, with the glass tubes and mounting clips visible; \"真夜中のハイウェイ\" in small white neon beneath it; artist \"Yoko Hanazawa\" small in white capitals at the bottom right.",
  None),
 'sea-breeze-telephone': (
  "Classic 1981 Japanese summer pop: bright pastel illustration with clean airbrushed gradients.",
  "Skywriting: a small biplane writes the title in puffy white smoke letters across the turquoise sky, the letters starting to drift and soften in the breeze; a coiled telephone cord stretches across the sea like a horizon.",
  "A turquoise sea under a pale sky, a red rotary telephone sitting on a white seaside railing, its cord stretching out across the water, a sailboat far away.",
  "The telephone in the lower left on the railing, the cord sweeping to the right edge, the skywritten title arching across the upper half.",
  "Title \"Sea Breeze Telephone\" written in puffy white smoke letters in the sky, upright and readable; artist \"Akira Tomita & The Coastline\" small in navy upright capitals along the bottom right.",
  None),
 'pool-side-memory': (
  "Classic 1985 Japanese pop: crisp summer photography, bright turquoise and white.",
  "Seen through moving water: the title is laid in small mosaic tiles on the bottom of a swimming pool and is warped by ripples and bright caustic light patterns.",
  "The bottom and side of an empty-of-people outdoor pool from above, rippling water, a floating pink inflatable ring casting a soft shadow, a ladder's edge.",
  "The mosaic title running diagonally across the middle, the ring in the upper right third, the ladder cut by the left edge.",
  "Title \"Pool Side Memory\" in upright mosaic-tile lettering in deep blue on the pool floor, rippled by the water; artist \"Kaori Minase\" in small white upright capitals printed on the edge of the inflatable ring.",
  None),
 'neon-typhoon': (
  "Classic 1987 Japanese big-band city pop: bold poster photography of a rainy neon street, saturated magenta and cyan.",
  "Rain-smeared long exposure: neon signs streak into vertical lines of colour, rain drops caught in flash, and the title is a real neon sign half flickering, its reflection broken in a puddle.",
  "A rainy Shibuya side street at night with neon signs (no readable words except the title), umbrellas in motion blur, a wet crossing reflecting everything.",
  "A dynamic diagonal from the lower left, the neon title sign hanging in the upper right, its reflection broken in the puddle at the bottom.",
  "Title \"Neon Typhoon\" as a real magenta and cyan neon sign, upright letters, one letter flickering dimmer; artist \"Shibuya Twilight Orchestra\" in small white upright capitals along the bottom edge, slightly wet-smeared.",
  "a few people under umbrellas crossing in motion blur, seen from behind, umbrellas hiding their heads."),
 'natsu-no-tegami': (
  "Classic 1980 Japanese folk-pop: soft watercolour on cream cold-pressed paper, gentle and nostalgic.",
  "Watercolour blooms and granulation with a real pressed sunflower petal and a stamp collaged onto the paper; the title is brush-written by hand on the envelope in the scene.",
  "A watercolour of an open window with a lace curtain lifting in a breeze, a sunflower in a glass bottle on the sill, an envelope on the sill, sea glimpsed outside.",
  "The window frame cut by the left and top edges, the bottle right of centre, the envelope with the title tilted at the lower left.",
  "Title \"夏の手紙\" brush-written vertically in warm brown ink on the envelope; romanised \"Natsu no Tegami\" and artist \"Junko Aoyagi\" in small upright pencil handwriting at the bottom right.",
  None),
 'kanransha-radio': (
  "Classic 1984 Japanese new wave: Memphis-style graphic design with translucent coloured gels and bold geometry.",
  "Overlapping translucent coloured gel shapes (coral, mint, yellow) where overlaps make new colours; the Ferris wheel doubles as a radio tuning dial with a red needle, and the title runs around its rim as circular type.",
  "A Ferris wheel drawn as a radio dial with numbers like a frequency scale, gondolas as small coloured squares, a squiggle and confetti shapes in the sky.",
  "The wheel's hub in the lower right, the rim running off the right and bottom edges, the circular title following the rim, the needle pointing up to the left.",
  "Title \"観覧車ラジオ\" in bold upright katakana and kanji around the wheel's rim; romanised \"Kanransha Radio\" and artist \"Plastic Sakura\" small in an upright rounded sans-serif in the upper left.",
  None),
 'montserrat-vespers': (
  "Modern 2016 sacred choral album: refined contemporary classical design, misty and luminous.",
  "Double exposure: the jagged rock towers of Montserrat in fog appear inside the silhouette of an open choir book, with god rays through cloud; the title is printed in silver foil that shimmers.",
  "Montserrat's serrated peaks rising out of morning fog, a monastery roof barely visible, light rays falling through cloud.",
  "The book silhouette tilted and offset to the right, the peaks rising inside it toward the upper left, fog filling the bottom.",
  "Title \"Montserrat Vespers\" in an upright light Roman serif in real silver foil across the upper left; artist \"Escolania Nova\" in small spaced capitals beneath, debossed.",
  None),
 'sonatas-for-a-small-room': (
  "Modern 2012 intimate piano album: warm interior photography with soft natural light.",
  "A real camera-obscura effect: the street outside is projected upside down across the room's wall and onto the piano through a small hole in the shutter, soft and colourful; the title is gold-leaf lettering on the piano's fallboard.",
  "A small room with an upright piano, closed wooden shutters with one pinhole, the upside-down street image on the wall: trees, a balcony, a passing bus.",
  "The piano entering from the left edge at an angle, the projected street filling the upper right, the gilded fallboard title catching light lower left.",
  "Title \"Sonatas for a Small Room\" in upright gold-leaf old-style serif letters on the piano fallboard, slightly worn; artist \"Elisenda Grau\" in small gold letters beneath it.",
  None),
 'goldberg-in-gracia': (
  "Modern 2020 harpsichord album: quiet lockdown mood in muted green, art photography.",
  "Hand embroidery: the title is stitched in thick cream cotton thread onto a billowing linen curtain, the stitches and loose thread ends visible, the curtain soft with motion blur from the breeze.",
  "A harpsichord beside open balcony doors with long linen curtains blowing inward, a Gràcia street and a neighbour's balcony plants outside, afternoon light on the parquet.",
  "The harpsichord entering from the left edge, the embroidered curtain billowing across the right half, the open balcony in the right third.",
  "Title \"Goldberg in Gràcia\" embroidered in upright serif capitals in cream thread on the curtain, slightly distorted by its folds; artist \"Pau Riera\" stitched smaller beneath it.",
  None),
 'cant-dels-ocells-variations': (
  "2009 Catalan string quartet: contemporary hand-pulled multi-colour linocut in olive green, cream and a touch of gold ink.",
  "Real linocut texture with carving marks, ink starvation and three colour layers slightly out of register; the lettering is carved into the same block, so the letters carry the same cut marks.",
  "Small birds lifting from bare branches, one bird flying away alone, five branch lines that read faintly like a musical stave.",
  "Branches entering from the bottom left, birds scattered unevenly toward the upper right, one escaping off the edge.",
  "Title \"Cant dels Ocells, Variations\" carved as upright cut-letter capitals in dark olive at the top left on two lines; artist \"Quartet Collserola\" carved small at the bottom right in gold ink.",
  None),
 'madrigali-per-la-notte': (
  "Classic 2014 Italian early-music album: candlelit chiaroscuro still life in the manner of an old master painting.",
  "Candlelight on real gold leaf: the title is hand-gilded on the page of an open part-book in the scene, the gilding glowing where the flame catches it; deep velvet blacks with a fine craquelure-like texture.",
  "A single candle burning on a dark wooden table beside an open part-book, a lute lying on velvet, a glass of red wine catching the flame.",
  "Candle in the right third, the part-book angled toward the lower left with the gilded title, darkness filling the top half.",
  "Title \"Madrigali per la notte\" hand-gilded in upright Renaissance Roman capitals with a large illuminated initial M on the open book; artist \"Ensemble Ombra\" in small spaced capitals painted in faded red on the same page.",
  None),
 'melodies-du-soir': (
  "Modern 2018 French art-song album: soft dusk photography, mauve and violet, elegant.",
  "In-camera double exposure of white anemones over a violet dusk sky; the title is printed in iridescent holographic foil that shifts from pink to green.",
  "A tall window at dusk with a sheer curtain, white anemones in a vase on a piano, the sky violet, the lamp just switched on.",
  "The anemones large and soft in the lower left, the window edge down the right third, the foil title floating mid right.",
  "Title \"Mélodies du soir\" in an upright refined Didone serif in iridescent holographic foil, mid right; artist \"Anna Vilaró\" in small capitals beneath in pale cream. Keep the accent on the é.",
  None),
}

COVER_REAL = ("REALISM: it must look like a real CD booklet front from {year}, made by a real designer and photographer of that time and scanned at high resolution: "
              "any photographic element is a real photograph with natural lens character, real depth-of-field falloff and true film or sensor grain; "
              "any illustration looks hand-made with real paint, ink, airbrush or print texture; every effect is a real physical, photographic or print technique "
              "(neon glass, foil stamping, embossing, embroidery, stencil spray, light painting, double exposure, cyanotype, linocut, collage, glitch) shown with true "
              "material detail; a faint, even paper and print texture of the period across the whole surface. No plastic or waxy surfaces, no over-smoothed gradients, "
              "no CGI sheen, no oversharpening halos, no HDR glow, no warped straight lines, no melted or duplicated objects.")
COVER_Q = ("QUALITY: high resolution, crisp detail that holds up at 100% zoom, clean edges on the lettering, no upscaling artefacts, "
           "no compression blocks, no banding in gradients. It must still read as one strong shape when shown as small as 54 pixels.")


def order():
    return [s for s in ALB if s in C]


def people_count():
    return sum(1 for v in C.values() if v[5])


def table_rows(first):
    rows = []
    for i, slug in enumerate(order(), first):
        a = ALB[slug]
        rows.append(f"| {i} | `{i}-cover-{slug}.jpg` | {a['title']}, {a['artist']} | {a['year']} | {a['lang']} |")
    return rows


def sections(first):
    out = []
    for i, slug in enumerate(order(), first):
        a = ALB[slug]
        style, effect, image, comp, typ, people = C[slug]
        ppl = (f"PEOPLE: {people} No face is visible at all, not even in profile, and never a blurred face." if people else "PEOPLE: no people anywhere.")
        native = f" (Japanese title {a['native']})" if a['native'] else ""
        prompt = (f"A square 1:1 album cover, 3000 x 3000 pixels, for \"{a['title']}\"{native} by {a['artist']}, released in {a['year']}. "
                  f"An artistic, one-of-a-kind cover with a special treatment, not a template. STYLE: {style} SIGNATURE EFFECT: {effect} "
                  f"IMAGE: {image} COMPOSITION: {comp} Off-axis and unevenly balanced, never mirrored, the main shape off the centre line, "
                  f"with small real imperfections (a crooked object, uneven light, a worn edge). "
                  f"COLOUR: led by {a['tone']} with {a['ink']} for the lettering and highlights, in a tight palette. "
                  f"LETTERING: {typ} The lettering is part of the artwork, not a box or a caption: correctly spelt, every accent kept, upright (never italic), "
                  f"made with the treatment described. "
                  f"{ppl} {COVER_REAL.format(year=a['year'])} {COVER_Q} {EDGE} "
                  f"Output: aspect ratio 1:1, 3000 x 3000 pixels, highest quality, believable as a real printed CD booklet front from {a['year']}. {AVOID}")
        out += ["", f"### {i}. cover-{slug}",
                f"{a['title']}, {a['artist']}, {a['year']}. Language: {a['lang']}. Generate at 1:1 (3000 x 3000). Midjourney: add `--ar 1:1 --style raw`.",
                "", "```text", prompt, "```"]
    return out


assert not [s for s in ALB if s not in C] and not [s for s in C if s not in ALB], 'cover list out of step with src/data.ts'
