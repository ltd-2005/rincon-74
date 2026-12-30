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

FIRST = 31  # numbering continues after the 30 site photos

EDGE = ("EDGE TO EDGE: the artwork fills the whole square canvas to all four edges. No border, white frame, mat, rounded corners, drop shadow, "
        "jewel case, CD, vinyl sleeve or mock-up around it, no photo of a printed cover, no watermark or corner logo.")
AVOID = ("Avoid: ANY text, letters, numerals, words, captions, logos, signs, stamps, labels, barcodes, pseudo-letters or letter-like marks anywhere, "
         "a plain template layout, mirrored or perfectly symmetrical layouts, a subject dead centre, matching pairs, tidy rows, stock-photo gloss, "
         "the teal-and-orange AI look, plastic CGI skin, extra fingers, record label logos, parental advisory badges, faces, portraits, photographed people.")

# slug: (style, signature effect, image, composition, silhouette people or None). No cover carries any text.
C = {
 'luz-de-carburo': (
  "Modern Spanish flamenco, 2004 independent label: moody night photography on grainy 35mm film, raw and intimate.",
  "Long-exposure light painting: a moving carbide flame leaves loose looping trails of blue-white light with soft orange edges that float over the dark scene like a drawn guitar line.",
  "A carbide miner's lamp with a small blue-white flame standing on a rough concrete floor at night, a flamenco guitar lying on its side behind it, half lost in darkness, a coiled cable, sparks of dust in the air.",
  "Low camera at floor level, the lamp in the lower left third, the guitar running diagonally out of the top right edge, the light trails looping across the upper middle in uneven, hand-drawn strokes.",
  None),
 'rumba-del-parallel': (
  "1998 Barcelona rumba catalana, a punk-meets-party DIY sleeve: photocopied and hand-assembled, loud and joyful.",
  "Torn-paper collage: strips of saturated point-and-shoot flash photos torn on rough diagonals and layered, with real paper fibres at the torn edges, glue shine, halftone dots and a few scraps of plain coloured paper.",
  "Strips showing confetti on a bar dance floor, an open Spanish guitar case on a chair, a ceiling fan blurred under flash, and a flat black cut-paper silhouette of a dancer with a flared skirt, all in hot oranges and browns.",
  "Strips running on a steep diagonal from bottom left to top right, overlapping unevenly; the dancer silhouette small at the upper right, cut by the edge.",
  "one flat cut-paper dancer silhouette, entirely black, no face or detail."),
 'solea-para-un-patio-vacio': (
  "Classic 1987 Spanish heritage flamenco reissue: sober, dignified, black-and-white documentary photography on heavy warm ivory paper.",
  "In-camera double exposure: the dark round sound hole and rosette of a flamenco guitar is layered over an empty sunlit courtyard, so the courtyard appears inside the circle and fades out around it; a blind-embossed ornamental border-less relief in the paper catches raking light.",
  "An empty whitewashed courtyard in Jerez with a single rush-seated chair, a potted geranium, a tiled well and a hard diagonal shadow across the wall, seen through the guitar's sound hole.",
  "The sound-hole circle sits low and left of centre and is cut by the bottom edge; pale ivory paper texture fills the top third.",
  None),
 'bulerias-en-la-azotea': (
  "Modern 2023 self-released Spanish album: risograph print in two inks (mustard and deep brown) with visible ink grain and slight misregistration.",
  "A hand-cut stencil sprayed through onto a white bedsheet hanging on a washing line: the stencilled shape is an abstract burst of dots and dashes, bent by the folds of the sheet, with overspray speckles; no letters.",
  "A Barcelona rooftop terrace with washing lines, sheets lifting in the wind, TV antennas, a cajón drum beside a plastic chair, a church dome far away.",
  "Seen from a low corner of the roof, the stencilled sheet billowing across the upper right, washing lines cutting diagonally, the cajón lower left.",
  None),
 'calor-de-agosto': (
  "1999 Barcelona Balearic house, club-flyer design of the late 90s: overexposed, sun-bleached colour film with a translucent orange gel.",
  "Heat-haze distortion: a wavy mirage warps the horizon and the lower half of the picture as if the beach is melting in the heat; a glossy inflatable orange vinyl lilo shaped like a sun lies on the sand with real seams and creases.",
  "A beach umbrella and the inflatable sun-shaped lilo on an almost empty city beach at midday, burnt-white sand, a flat sea, a distant chimney stack.",
  "High wide view, the umbrella in the left third, the inflatable lying at an angle across the lower right, large areas of empty sand, horizon above the middle and bent by the haze.",
  None),
 'platja-del-bogatell-540': (
  "Modern 2021 Catalan ambient field-recording album: quiet art-book design, vast empty space, soft and minimal.",
  "Long-exposure seascape where the sea turns to mist, with a wavy drawn line made by a finger in the wet sand in the foreground, half washed away by a thin sheet of foam.",
  "Bogatell beach at dawn: misty smooth sea, a barely visible horizon, a single gull low over the water, wet sand reflecting the pale sky.",
  "The horizon low at about a third from the bottom, the drawn line in the lower left, the gull in the upper left third, the rest calm empty sky.",
  None),
 'sargantana': (
  "Modern 2017 Catalan electronic album: optical-art print, hypnotic and precise but hand-pulled.",
  "Op-art moiré: hundreds of fine wavy contour lines in moss green and near-black ripple across the whole square like lizard scales, and a lizard's silhouette is cut out of the line field so the lines bend and flow around its body.",
  "A small lizard shape climbing up the frame, its long tail curling, defined only by the rippling lines around it, with a sun-yellow dot like an eye.",
  "The lizard rising from the lower left toward the upper right on a curve, the line field bulging around it, never mirrored.",
  None),
 'aire-acondicionado': (
  "2008 Spanish electronic pop: digital-age design with glitch art, cool and slightly broken.",
  "Pixel sorting and datamosh glitch: bands of pixels smear downward from an air-conditioning unit like dripping condensation, with RGB channel shift and a few blocky compression squares as a deliberate effect.",
  "An old air-conditioning unit on a pale blue apartment façade with closed blinds, a drip of water falling, a cable running off the edge.",
  "Three-quarter view, the unit left of centre and turned slightly away, glitch streaks running down the right two thirds.",
  None),
 'night-ferry-to-palma': (
  "Classic 1988 European jazz label: cool, atmospheric night photography, deep blue and silver.",
  "Long exposure from the moving ferry: the wake is a smooth silver trail and the distant lights of Palma stretch into soft streaks; the steel hull is weathered white paint with rust streaks running through it, like a stencilled sign that has lost all its letters.",
  "The side of a night ferry's steel hull and rail at an angle, the curving white wake below, a distant coastline of lights, a lifebuoy hanging crooked.",
  "The hull running diagonally from the lower left to the upper right, the wake curving off the right edge, the lifebuoy in the lower left third.",
  "one tiny dark deck-officer silhouette far along the rail, a flat shape with no detail."),
 'le-bleu-de-minuit': (
  "Classic 1993 French jazz: a deep cyanotype print, the real sun-print process, in Prussian blue and white.",
  "Cyanotype with hand-brushed emulsion covering the whole sheet, brush streaks and uneven exposure visible, objects printed as white silhouettes with soft edges.",
  "White silhouettes of a saxophone, a coffee cup and a window frame with a crescent moon, as if laid on the paper in sunlight.",
  "The saxophone silhouette crossing diagonally on the right, the window and moon cropped by the upper left corner, the cup small at the bottom.",
  None),
 'carrer-blai-3am': (
  "Modern 2019 Catalan jazz trio: cinematic night street photography with rain and soft bokeh.",
  "Shot through a rain-covered window: the street behind is a blur of warm bokeh, and a fingertip has drawn a few wavy lines and a small moon in the condensation on the glass, with drips running down from them.",
  "A rain-soaked Barcelona street at 3 a.m., bar signs as soft coloured bokeh (no readable words), wet cobbles reflecting light, a tiny silhouette of a street sweeper far down the street.",
  "The finger-drawn moon in the upper left of the glass, drips running toward the bottom, the brightest bokeh in the lower right third.",
  "a street sweeper far down the street as a tiny dark silhouette, blurred by the wet glass, no detail."),
 'second-set-unreleased': (
  "Classic 1984 private-press jazz tape later issued on CD: a worn, faded blue-grey card sleeve, archival and personal.",
  "Scanned worn card with coffee rings, scuffs and a small water stain filling the whole square; a black-and-white snapshot of an empty jazz stage is taped on with yellowed tape and a few torn blank paper slips.",
  "The snapshot shows a small club stage with a piano, a drum kit and a microphone under a spotlight, no people.",
  "The snapshot taped slightly crooked in the lower left, a torn blank slip near the top right, wide areas of worn blue-grey card. The worn card itself fills the whole canvas edge to edge, with no background around it.",
  None),
 'midnight-expressway': (
  "Classic 1983 Japanese city pop: smooth airbrush illustration, gradient night sky, glossy cars and sodium lights.",
  "Real neon tube glow: a thin pink neon crescent moon and a neon road line glow like glass tubes, their light reflecting on the glossy bonnet of the car and as halos in the night air.",
  "An elevated Tokyo expressway at night curving past glowing office towers, red tail-lights streaking away, a white coupé in the foreground lane, a thin neon crescent moon.",
  "The road sweeping from the bottom left to the upper right, the coupé in the lower right third, the neon moon floating at an angle in the upper left.",
  None),
 'pool-side-memory': (
  "Classic 1985 Japanese pop: crisp summer photography, bright turquoise and white.",
  "Seen through moving water: tiny mosaic tiles on the bottom of a swimming pool are warped by ripples and bright caustic light patterns that dance across the whole frame.",
  "The bottom and side of an empty outdoor pool from above, rippling water, a floating pink inflatable ring casting a soft shadow, a ladder's edge.",
  "A diagonal band of caustic light across the middle, the ring in the upper right third, the ladder cut by the left edge.",
  None),
 'neon-typhoon': (
  "Classic 1987 Japanese big-band city pop: bold poster photography of a rainy neon street, saturated magenta and cyan.",
  "Rain-smeared long exposure: neon signs streak into vertical lines of magenta and cyan, rain drops caught in flash, the whole wet crossing reflecting everything in a broken puddle.",
  "A rainy Shibuya side street at night with abstract neon shapes (no readable words), umbrellas in motion blur as dark silhouettes, a wet crossing reflecting everything.",
  "A dynamic diagonal from the lower left, a large glowing neon swirl in the upper right, its reflection broken in the puddle at the bottom.",
  "a few umbrellas crossing in motion blur as dark abstract silhouettes, no heads or faces visible."),
 'natsu-no-tegami': (
  "Classic 1980 Japanese folk-pop: soft watercolour on cream cold-pressed paper, gentle and nostalgic.",
  "Watercolour blooms and granulation with a real pressed sunflower petal and a blank postage stamp collaged onto the paper.",
  "A watercolour of an open window with a lace curtain lifting in a breeze, a sunflower in a glass bottle on the sill, a blank envelope on the sill, sea glimpsed outside.",
  "The window frame cut by the left and top edges, the bottle right of centre, the envelope tilted at the lower left.",
  None),
 'montserrat-vespers': (
  "Modern 2016 sacred choral album: refined contemporary classical design, misty and luminous.",
  "Double exposure: the jagged rock towers of Montserrat in fog appear inside the silhouette of an open choir book, with god rays through cloud and a thin shimmer of silver foil on the rock edges.",
  "Montserrat's serrated peaks rising out of morning fog, a monastery roof barely visible, light rays falling through cloud.",
  "The book silhouette tilted and offset to the right, the peaks rising inside it toward the upper left, fog filling the bottom.",
  None),
 'goldberg-in-gracia': (
  "Modern 2020 harpsichord album: quiet lockdown mood in muted green, art photography.",
  "Hand embroidery: a loose pattern of thick cream cotton thread stitches (a looping wave line and a few small stars) sewn onto a billowing linen curtain, the stitches and loose thread ends visible, the curtain soft with motion blur from the breeze.",
  "A harpsichord beside open balcony doors with long linen curtains blowing inward, a Gràcia street and a neighbour's balcony plants outside, afternoon light on the parquet.",
  "The harpsichord entering from the left edge, the embroidered curtain billowing across the right half, the open balcony in the right third.",
  None),
 'madrigali-per-la-notte': (
  "Classic 2014 Italian early-music album: candlelit chiaroscuro still life in the manner of an old master painting.",
  "Candlelight on real gold leaf: an ornamental gilded vine and a large illuminated initial-like flourish (pure ornament, no letter shapes) glow on the page of an open part-book where the flame catches it; deep velvet blacks with a fine craquelure-like texture.",
  "A single candle burning on a dark wooden table beside an open part-book with blank staves, a lute lying on velvet, a glass of red wine catching the flame.",
  "Candle in the right third, the part-book angled toward the lower left with the gilded ornament, darkness filling the top half.",
  None),
 'melodies-du-soir': (
  "Modern 2018 French art-song album: soft dusk photography, mauve and violet, elegant.",
  "In-camera double exposure of white anemones over a violet dusk sky, with a patch of iridescent holographic foil that shifts from pink to green across the sky.",
  "A tall window at dusk with a sheer curtain, white anemones in a vase on a piano, the sky violet, the lamp just switched on.",
  "The anemones large and soft in the lower left, the window edge down the right third, the foil patch floating mid right.",
  None),
}

COVER_REAL = ("REALISM: it must look like a real CD booklet front from {year}, made by a real designer and photographer of that time and scanned at high resolution: "
              "any photographic element is a real photograph with natural lens character, real depth-of-field falloff and true film or sensor grain; "
              "any illustration looks hand-made with real paint, ink, airbrush or print texture; every effect is a real physical, photographic or print technique "
              "(neon glass, foil, embroidery, stencil spray, light painting, double exposure, cyanotype, collage, glitch) shown with true "
              "material detail; a faint, even paper and print texture of the period across the whole surface. No plastic or waxy surfaces, no over-smoothed gradients, "
              "no CGI sheen, no oversharpening halos, no HDR glow, no warped straight lines, no melted or duplicated objects.")
COVER_Q = ("QUALITY: high resolution, crisp detail that holds up at 100% zoom, clean edges, no upscaling artefacts, "
           "no compression blocks, no banding in gradients. It must still read as one strong shape when shown as small as 54 pixels.")


def order():
    return [s for s in ALB if s in C]


def people_count():
    return sum(1 for v in C.values() if v[4])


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
        style, effect, image, comp, people = C[slug]
        ppl = (f"PEOPLE: only {people} It is drawn abstractly as a silhouette, never a photographed person, with no face and no full-body figure." if people else "PEOPLE: no people anywhere, not even as silhouettes.")
        native = f" (Japanese title {a['native']})" if a['native'] else ""
        prompt = (f"A square 1:1 album cover artwork, 3000 x 3000 pixels, for an album called \"{a['title']}\"{native} by {a['artist']}, released in {a['year']} (the names are only for your understanding; do not write them on the image). "
                  f"An artistic, one-of-a-kind cover with a special treatment, not a template, and with no text at all. STYLE: {style} SIGNATURE EFFECT: {effect} "
                  f"IMAGE: {image} COMPOSITION: {comp} Off-axis and unevenly balanced, never mirrored, the main shape off the centre line, "
                  f"with small real imperfections (a crooked object, uneven light, a worn edge). "
                  f"COLOUR: led by {a['tone']} with {a['ink']} for the highlights, in a tight palette. "
                  f"NO TEXT: absolutely no text of any kind anywhere on the cover: no title, no artist name, no letters, numerals, words, signs, labels, stamps, captions "
                  f"or letter-like marks; the artwork is purely visual and the title and artist are shown by the website, not on the picture. "
                  f"{ppl} {COVER_REAL.format(year=a['year'])} {COVER_Q} {EDGE} "
                  f"Output: aspect ratio 1:1, 3000 x 3000 pixels, highest quality, believable as a real printed CD booklet front from {a['year']}. {AVOID}")
        out += ["", f"### {i}. cover-{slug}",
                f"{a['title']}, {a['artist']}, {a['year']}. Language: {a['lang']}. Generate at 1:1 (3000 x 3000). Midjourney: add `--ar 1:1 --style raw`.",
                "", "```text", prompt, "```"]
    return out


assert not [s for s in ALB if s not in C] and not [s for s in C if s not in ALB], 'cover list out of step with src/data.ts'
