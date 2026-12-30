"""Writes docs/image-prompts.md: the 30 site photos (batches below), then the 20 album covers from covers.py. 50 images in all.
Run: python3 scripts/write-prompts.py"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import covers  # noqa: E402

STYLE = ("Documentary interior photography for a small independent music shop, shot on a full-frame camera with a 35mm or 50mm prime, "
         "natural and practical light only (window light, warm tungsten lamps, a little daylight bounce), true-to-life colour with gentle contrast, "
         "fine natural grain, slightly lifted blacks, soft highlight roll-off. Believable as a real photograph taken by a person on a real day in Barcelona, "
         "never the glossy teal-and-orange 8k AI look.")
EDGE = ("EDGE TO EDGE: the photograph fills the whole canvas to all four edges, with no border, frame, mat, rounded corners, drop shadow, letterbox bars, "
        "vignette box, watermark, logo, sparkle or text in any corner, and it is never a photo of a printed or framed picture.")
AVOID = ("Avoid: readable text, letters, signage, posters with words, brand names, logos, watermarks, borders or frames of any kind, CGI or 3D-render look, "
         "oversaturation, HDR, heavy vignetting, lens flare, tilted verticals, mirrored halves, centred subjects, matching pairs, tidy rows, one-point "
         "straight-on views, a catalogue-perfect look, faces, portraits, blurred faces, AI artefacts such as melted hands or warped CD cases. "
         "CD spines and covers are blank colour blocks or turned away so no lettering shows.")

COLL_CROP = ("a 4:5 card on the main page that keeps the middle 53% of the width, a wide page header about 2:1 on desktop that keeps the middle 73% "
             "of the height, and a tall page header about 3:5 on phones that keeps only the middle 40% of the width (the tightest crop)")
HOUSE_CROP = ("a tall sticky picture about 6:7 on desktop that keeps the middle 57% of the width, the full 3:2 frame on phones, a page header about 2:1 "
              "on desktop that keeps the middle 73% of the height, and a tall page header about 3:5 on phones that keeps only the middle 40% of the width (the tightest crop)")
PILL_CROP = ("a tiny rounded pill about 2.5:1 set inside the home headline \"We opened in 1997, when everyone said the compact disc was the future\", "
             "keeping the middle 60% of the height; it is only about 90 pixels wide, so one bold, simple subject in the middle band")
REAL = ("REALISM: a real, unretouched photograph, not a render: authentic materials with honest wear (scuffed wood, hairline scratches on jewel cases, "
        "dust in the light, a frayed cable, fingerprints on glass), natural depth-of-field falloff from a real lens, faint chromatic aberration "
        "toward the edges, true sensor grain as at ISO 400 to 1600, slightly uneven white balance between mixed light sources, physically correct "
        "shadows and reflections. No plastic or waxy surfaces, no over-smoothing, no airbrushed look, no oversharpening halos, no HDR glow, no fake "
        "bokeh discs, no impossible geometry, no duplicated objects, no warped straight lines or melted details.")
QUAL = ("QUALITY: high resolution, tack sharp where focused, fine detail that holds up at 100% zoom, the look of a RAW file from a modern "
        "full-frame camera, no upscaling artefacts, no compression blocks, no banding in the shadows.")
NOPEOPLE = "PEOPLE: no people anywhere in the frame."

def ppl(s):
    return ("PEOPLE: " + s + " Nobody faces the camera and no face is visible at all, not even in profile and never blurred; the person is seen from behind, "
            "cropped at the chest or shoulders, and never in a full-body shot.")

# key, title, used on, generate ratio, size, crops, tightest crop note, subject, composition, light, colour (top,bottom), people(None or text)
S = [
 ("shop-interior-at-dusk", "Shop interior at dusk", "home hero background, full screen and darkened, with the huge shop name and 3D jewel cases, CDs and vinyl records floating over it; also the photo fill inside the big footer wordmark", "16:9", "5760 x 3240",
  "full-screen 16:9 on desktop and a tall 9:19.5 phone crop that keeps only the middle quarter of the width; the whole frame sits under very large text and floating 3D jewel cases, CDs and vinyl records, and it zooms in about 12% as you scroll, so keep it calm, with no busy detail in the centre third",
  "The inside of Rincón 74, a narrow CD shop in Poble-sec, Barcelona, at dusk: long wooden racks packed with CDs in jewel cases, a worn patterned hydraulic-tile floor, a high ceiling with a few warm pendant lamps, a glass cabinet glowing at the back, a doorway to a listening room with an amber light inside.",
  "Shot from slightly left of the aisle at standing height, looking diagonally down the shop so the racks recede to the right; the brightest lamp sits just right of centre, an unmade corner with a stack of boxes on the left edge.",
  "Warm tungsten lamps inside, cool blue dusk from the shop window at the far end, deep shadows between racks.",
  ("#4a3a3c", "#2a2128"), None),
 ("storefront-carrer-del-roser", "Shop front on Carrer del Roser", "small inline pill in the home manifesto headline (a pill about 2.5:1, tiny)", "3:2", "6000 x 4000",
  PILL_CROP,
  "The shop front of a small CD shop in a narrow Poble-sec street: a green-painted roll-up shutter half raised, a wooden door, a warm-lit window full of CD cases seen as small colour squares, a potted plant on the step, plain stone wall around it.",
  "Angled view from across the street and a little to the right, the lit window slightly left of centre, the shutter cutting diagonally across the top.",
  "Early evening, the window glowing warm against a blue-grey street.",
  ("#7a5a48", "#5a4438"), None),
 ("open-jewel-case-on-counter", "An open jewel case on the counter", "small inline pill in the home manifesto headline (a pill about 2.5:1, tiny)", "3:2", "6000 x 4000",
  PILL_CROP,
  "A clear CD jewel case lying open on a worn wooden counter, the iridescent disc lifted slightly out of the dark tray, the inside of the booklet showing a plain warm colour with no print.",
  "Close, from a three-quarter angle above, the case turned about 20 degrees off square and placed a little right of centre, a coffee ring and a pencil at the left edge.",
  "Soft window light from the left catching a rainbow sheen on the disc.",
  ("#b08a6a", "#8a6a50"), None),
 ("duende-rack-by-the-door", "Duende, the flamenco racks by the door", "Duende collection card (4:5) and the Duende page header (about 2:1 on desktop, tall 3:5 on phones)", "3:2", "6000 x 4000",
  COLL_CROP,
  "Wooden CD racks by the shop door holding flamenco and rumba discs, a Spanish guitar on a stand leaning slightly, a pair of worn flamenco shoes on the lower shelf, a hand-painted wooden divider card with no lettering.",
  "From low and to the left, the guitar just right of centre, racks running off the left edge at an angle.",
  "Late afternoon sun through the door glass laying warm stripes across the racks.",
  ("#6b3a2e", "#4a2820"), None),
 ("nit-electrica-booth-at-night", "Nit Elèctrica, a listening booth at night", "Nit Elèctrica collection card (4:5) and its page header (about 2:1 on desktop, tall 3:5 on phones)", "3:2", "6000 x 4000",
  COLL_CROP,
  "A small wooden listening booth under the shop stairs: a compact CD player and a little amplifier with a single glowing indicator, closed-back headphones hanging on a hook, a padded stool, a stack of electronic CDs.",
  "Seen through the open booth door from a step back and to the right, the player sitting left of centre, the door frame cutting the right edge.",
  "Night, lit only by a small blue-white desk lamp and the amber glow of the amp.",
  ("#2f3d4a", "#1e2830"), None),
 ("hora-azul-back-wall-racks", "Hora Azul, the jazz wall", "Hora Azul collection card (4:5) and its page header (about 2:1 on desktop, tall 3:5 on phones)", "3:2", "6000 x 4000",
  COLL_CROP,
  "The back wall of the shop, floor-to-ceiling shelves of jazz CDs as dense blue and black colour bands, a wooden library ladder resting on a rail, a small upright bass case standing in the corner.",
  "From the side at about 40 degrees, the ladder slightly right of centre and leaning, shelves receding to the left.",
  "Blue hour light from a high window mixing with one warm lamp.",
  ("#2c3a5c", "#1e2a44"), None),
 ("importacion-glass-cabinet", "Importación, the Japanese cabinet", "Importación collection card (4:5) and its page header (about 2:1 on desktop, tall 3:5 on phones)", "3:2", "6000 x 4000",
  COLL_CROP,
  "A glass display cabinet by the counter holding Japanese CDs, each with a paper OBI strip along the spine in pastel pink, cream and pale blue, a small lucky cat figure, a folded paper bag from Osaka with no print.",
  "From a three-quarter angle, the cabinet's corner just left of centre, reflections in the glass, one door slightly ajar.",
  "Soft daylight plus a warm strip light inside the cabinet.",
  ("#8a5a6e", "#6a4454"), None),
 ("camara-quiet-room-upstairs", "Cámara, the quiet room upstairs", "Cámara collection card (4:5) and its page header (about 2:1 on desktop, tall 3:5 on phones)", "3:2", "6000 x 4000",
  COLL_CROP,
  "An upstairs room with old wooden floorboards, shelves of classical box sets, a reading chair with a blanket over its arm, a pair of open-back headphones on the seat, a tall window with a half-closed wooden shutter.",
  "From the doorway, low and off to the left, the chair slightly right of centre and angled away.",
  "Afternoon light through the shutter slats laying bars across the floor.",
  ("#4d5a3f", "#36402c"), None),
 ("listening-booths-afternoon", "The listening booths in the afternoon", "The house section: tall sticky picture on desktop (about 6:7), full 3:2 picture on phones, and the Sala d'Escolta page header (about 2:1 on desktop, tall 3:5 on phones)", "3:2", "6000 x 4000",
  HOUSE_CROP,
  "A run of small wooden listening booths of slightly different widths along one wall, each with a headphone hook and a little shelf, one door half open and one booth light off; two customers sit in booths listening with headphones on.",
  "From behind and to the side down the row, the nearest booth just left of centre, booths uneven and one door half open.",
  "Warm afternoon light with booth lamps glowing.",
  ("#6a4a3a", "#4a3428"), "two customers seen from behind with headphones on, shoulders and the backs of their heads only."),
 ("cafe-counter-cortado", "A cortado on the café counter", "Sala d'Escolta page, second picture (4:5)", "4:5", "4000 x 5000",
  "the full 4:5 frame",
  "A small glass of cortado and a slice of olive oil cake on a marble café counter at the back of the record shop, an espresso machine out of focus behind, a few CDs stacked beside the cup.",
  "Close and from the side, the glass placed right of centre, the counter edge running diagonally.",
  "Morning window light from the left.",
  ("#8a6a54", "#5a4434"), None),
 ("repair-bench-open-player", "The repair bench with an open CD player", "The house section: tall sticky picture on desktop (about 6:7), full 3:2 picture on phones, and El Taller page header (about 2:1 on desktop, tall 3:5 on phones)", "3:2", "6000 x 4000",
  HOUSE_CROP,
  "A repair bench in a shop window: a vintage silver CD player with its lid off showing the laser mechanism, small screwdrivers, a magnifying lamp, a tray of tiny gears and rubber belts, a soldering iron in its stand.",
  "From above at about 50 degrees, the open player slightly left of centre and turned off square, tools scattered unevenly.",
  "Daylight from the shop window plus the cool ring of the magnifier lamp.",
  ("#3e4a52", "#2a3238"), None),
 ("disc-resurfacing-machine", "Disc resurfacing machine", "El Taller page, second picture (4:5)", "4:5", "4000 x 5000",
  "the full 4:5 frame",
  "A compact disc resurfacing machine with its lid open, a CD on the spindle, a few discs waiting in a rack beside it, a spray bottle and a folded microfibre cloth.",
  "Low three-quarter view, the machine right of centre, cloth at the bottom left edge.",
  "Even daylight with a rainbow sheen on the discs.",
  ("#4a5a62", "#2e3a40"), None),
 ("archive-shelves-with-drives", "Archive shelves and drives", "The house section: tall sticky picture on desktop (about 6:7), full 3:2 picture on phones, and Archivo page header (about 2:1 on desktop, tall 3:5 on phones)", "3:2", "6000 x 4000",
  HOUSE_CROP,
  "A back-room table with three different external CD drives at uneven spacing (one turned at an angle, one with its tray open), tangled cables, a laptop turned away from the camera, cardboard boxes of a customer's CDs labelled only with coloured tape.",
  "From the side at table height, the drives running unevenly on a diagonal, the nearest one left of centre.",
  "Cool daylight with one warm desk lamp.",
  ("#4a5a4a", "#323e32"), None),
 ("booklet-scanning-desk", "Scanning a CD booklet", "Archivo page, second picture (4:5)", "4:5", "4000 x 5000",
  "the full 4:5 frame",
  "A flatbed scanner with its lid raised and an unfolded CD booklet lying on the glass, printed side down so no text shows, a stack of booklets beside it.",
  "From above at an angle, the scanner off centre to the right.",
  "The scanner's light bar glowing green-white, room light soft.",
  ("#5a6a5a", "#3a463a"), None),
 ("trade-in-boxes-on-counter", "Trade-in boxes on the counter", "The house section: tall sticky picture on desktop (about 6:7), full 3:2 picture on phones, and Intercambio page header (about 2:1 on desktop, tall 3:5 on phones)", "3:2", "6000 x 4000",
  HOUSE_CROP,
  "Two cardboard boxes of different sizes full of used CDs on the shop counter, a few cases fanned out, an old ledger and a pencil, a small handwritten price slip turned face down.",
  "Three-quarter view from the customer side, boxes left of centre and one tilted, the counter edge on a diagonal.",
  "Warm late-morning light.",
  ("#7a6a4a", "#544832"), None),
 ("sorting-used-discs", "Sorting used discs", "Intercambio page, second picture (4:5)", "4:5", "4000 x 5000",
  "the full 4:5 frame",
  "Used CDs sorted into small piles on a wooden table by condition, a few discs out of their cases showing the iridescent side, a jeweller's loupe.",
  "From above at about 60 degrees, piles uneven and off centre.",
  "Daylight from a side window.",
  ("#8a7a5a", "#5e5238"), None),
 ("monthly-box-wrapped", "La Caja, wrapped", "The house section: tall sticky picture on desktop (about 6:7), full 3:2 picture on phones, and La Caja page header (about 2:1 on desktop, tall 3:5 on phones)", "3:2", "6000 x 4000",
  HOUSE_CROP,
  "A small box wrapped in an old colourful concert poster turned inside out so only abstract colour shows, tied with string, three CD cases and a blank handwritten-style card beside it.",
  "Three-quarter view, the box right of centre and slightly askew.",
  "Soft daylight on a warm wooden table.",
  ("#8a4a3a", "#5e3228"), None),
 ("handwritten-cards-on-table", "Cards waiting to be written", "La Caja page, second picture (4:5)", "4:5", "4000 x 5000",
  "the full 4:5 frame",
  "Small blank cream cards in a loose spread on a table with a fountain pen and three CD cases, the writing side blank or turned away.",
  "From above at a slight angle, the spread off centre to the left.",
  "Gentle window light.",
  ("#9a6a54", "#6a4636"), None),
 ("thursday-session-crowd", "A Thursday session", "The house section: tall sticky picture on desktop (about 6:7), full 3:2 picture on phones, and Sesiones del Roser page header (about 2:1 on desktop, tall 3:5 on phones)", "3:2", "6000 x 4000",
  HOUSE_CROP,
  "A small crowd of about thirty people standing between CD racks pushed against the walls, watching a duo play at the far end of the shop.",
  "From the back of the crowd at shoulder height, the musicians small and right of centre, heads and shoulders of the audience in the foreground.",
  "Warm stage lamps at the far end, the crowd in soft shadow.",
  ("#2e2430", "#1e1820"), "a crowd seen from behind, backs of heads and shoulders only; the musicians far away, seen from the side as dark shapes against the stage lamp, with no facial features visible."),
 ("small-stage-after-show", "The small stage after the show", "Sesiones del Roser page, second picture (4:5)", "4:5", "4000 x 5000",
  "the full 4:5 frame",
  "A tiny corner stage after a concert: a guitar on a stand, a microphone stand, empty folding chairs out of line, a glass of vermut left on a speaker.",
  "Low three-quarter view, the guitar left of centre.",
  "One warm lamp still on, the rest dim.",
  ("#3a2e3a", "#241c24"), None),
 ("session-flamenco-trio-between-racks", "Flamenco trio between the racks", "Sessions list, 10 December card (4:3)", "4:3", "5600 x 4200",
  "a 4:3 card in the Thursday sessions list, the same shape on desktop and phones",
  "A flamenco trio playing between CD racks: a guitarist seated, a singer standing, a dancer mid-turn with a ruffled skirt flaring, in a narrow shop.",
  "From the side at a distance, the dancer just right of centre, guitarist partly hidden by a rack on the left.",
  "Warm lamp light with motion blur on the skirt.",
  ("#6b3a2e", "#3e2219"), "three performers seen from the side and behind at a distance; turned heads show only hair, no faces."),
 ("session-ambient-set-low-light", "Ambient set in low light", "Sessions list, 17 December card (4:3)", "4:3", "5600 x 4200",
  "a 4:3 card in the Thursday sessions list, the same shape on desktop and phones",
  "A small table with a mixer, a portable recorder and a pair of headphones set up in the listening room, cushions on the floor, cables trailing.",
  "Low angle from the floor, the table right of centre.",
  "Deep blue light with a single warm lamp.",
  ("#2f3d4a", "#1a242c"), None),
 ("session-piano-trio-upright", "An upright piano in the shop", "Sessions list, 7 January card (4:3)", "4:3", "5600 x 4200",
  "a 4:3 card in the Thursday sessions list, the same shape on desktop and phones",
  "An old upright piano squeezed between CD racks, lid open, a double bass lying on its side nearby and a small drum kit partly visible.",
  "Three-quarter view, the piano left of centre and slightly out of square.",
  "Warm evening lamps.",
  ("#2c3a5c", "#1c2640"), None),
 ("session-listening-club-chairs", "Chairs set out for listening club", "Sessions list, 14 January card (4:3)", "4:3", "5600 x 4200",
  "a 4:3 card in the Thursday sessions list, the same shape on desktop and phones",
  "Mismatched chairs in a loose, broken arc facing two wooden hi-fi speakers of different sizes (one on a stand, one on the floor) and a CD player on a low table, a few empty glasses on the floor.",
  "From behind the last chair, the speakers right of centre.",
  "Soft pink-amber lamp light.",
  ("#8a5a6e", "#5a3a48"), None),
 ("feature-laia-bench-from-street", "The bench in the window, from the street", "Pista Oculta feature on the main page (3:2) and the story header (16:9)", "3:2", "6000 x 4000",
  "a 3:2 picture and a 16:9 header keeping the middle 84% of the height",
  "Looking in through the shop window from the pavement at a repair bench with a magnifying lamp and a CD player opened up, a person working at it seen from behind.",
  "From outside at an angle, window reflections of the street over part of the glass, the bench left of centre.",
  "Overcast daylight outside, warm lamp inside.",
  ("#3e4a52", "#283036"), "one person at the bench seen from behind, shoulders and back only."),
 ("hidden-tracks-stack-of-discs", "A stack of discs", "Pista Oculta story header (full-width 16:9 picture at the top of the story; the magazine list itself is text only)", "16:9", "5760 x 3240",
  "the full 16:9 frame on desktop and phones",
  "A leaning stack of bare CDs without cases on a dark surface, the top disc catching a rainbow, one disc offset from the rest.",
  "Low angle close, the stack just left of centre, leaning.",
  "One hard side light from the right in a dark room.",
  ("#2e2430", "#1a141c"), None),
 ("obi-strips-fanned-out", "OBI strips fanned out", "Pista Oculta story header (full-width 16:9 picture at the top of the story; the magazine list itself is text only)", "16:9", "5760 x 3240",
  "the full 16:9 frame on desktop and phones",
  "Japanese CD cases fanned out on a table, each wrapped with a paper OBI strip in pastel colours, the strips plain with no readable print.",
  "From above at an angle, the fan curving off the left edge, the densest part right of centre.",
  "Soft daylight.",
  ("#8a5a6e", "#b07a8a"), None),
 ("poble-sec-street-evening", "Poble-sec street in the evening", "Pista Oculta story header (full-width 16:9 picture at the top of the story; the magazine list itself is text only)", "16:9", "5760 x 3240",
  "the full 16:9 frame on desktop and phones",
  "A narrow sloping street in Poble-sec, Barcelona: balconies with plants and laundry, a bar's terrace with a few tables, Montjuïc's trees at the top of the hill, two people walking uphill.",
  "Looking up the slope from the side of the street, the vanishing point right of centre.",
  "Warm evening light on the upper floors, the street in shade.",
  ("#6b3a2e", "#3e2a26"), "two people walking away up the hill, small in the frame, seen from behind."),
 ("cleaning-a-disc-microfibre", "Cleaning a disc", "Pista Oculta story header (full-width 16:9 picture at the top of the story; the magazine list itself is text only)", "16:9", "5760 x 3240",
  "the full 16:9 frame on desktop and phones",
  "A CD lying on a folded grey microfibre cloth beside a small dish of soapy water and a second clean cloth, on a wooden table.",
  "From above at about 50 degrees, the disc right of centre.",
  "Soft daylight with a rainbow on the disc.",
  ("#4a5a4a", "#30382f"), None),
 ("bogatell-beach-dawn", "Bogatell beach at dawn", "Pista Oculta story header (full-width 16:9 picture at the top of the story; the magazine list itself is text only)", "16:9", "5760 x 3240",
  "the full 16:9 frame on desktop and phones",
  "Bogatell beach in Barcelona at 5:40 a.m.: empty sand with tracks from a cleaning tractor, a portable recorder on a small tripod near the waterline, calm sea, a few gulls.",
  "Low near the sand, the recorder left of centre, the horizon slightly above the middle.",
  "Pale blue pre-dawn light with a thin warm band at the horizon.",
  ("#6e8fa3", "#a8b4b0"), None),
 ("feature-drawers-of-salvaged-parts", "Drawers of salvaged parts", "Inside the bench story, full-width picture (3:2)", "3:2", "6000 x 4000",
  "the full 3:2 frame",
  "A wooden cabinet of small open drawers holding salvaged CD laser units, gears and rubber belts, one drawer pulled further out than the others.",
  "Three-quarter view, the open drawer right of centre.",
  "Window light from the left.",
  ("#5a5048", "#3a342e"), None),
 ("obi-strip-detail-on-spine", "OBI strip on a spine", "Inside the OBI story, full-width picture (3:2)", "3:2", "6000 x 4000",
  "the full 3:2 frame",
  "Macro of a Japanese CD case edge with a pale pink paper OBI strip wrapped around the spine, a small tear at its edge, no readable print.",
  "Macro at an angle, the strip running diagonally, the tear right of centre.",
  "Soft raking daylight showing the paper texture.",
  ("#b07a8a", "#8a5a6e"), None),
 ("montse-jazz-wall-with-ladder", "Montse's corner of the jazz wall", "Team section, one of five 4:5 tiles in a row (about 250 pixels wide on desktop, full width on phones)", "4:5", "4000 x 5000",
  "the full 4:5 frame; it must read at about 250 pixels wide, so one clear subject",
  "A tall section of jazz shelves with a library ladder, a small stack of CDs waiting to be filed on a rung, a cardigan hanging on the ladder.",
  "From the side, the ladder in the middle third leaning slightly, shelves cut by the right edge.",
  "Blue-hour window light with one warm lamp.",
  ("#3b4b6b", "#24304a"), None),
 ("quim-counter-with-ledger", "Quim's counter", "Team section, one of five 4:5 tiles in a row (about 250 pixels wide on desktop, full width on phones)", "4:5", "4000 x 5000",
  "the full 4:5 frame; it must read at about 250 pixels wide, so one clear subject",
  "The shop counter seen up close: an old cash register, an open ledger with blank pages, a small radio, a glass of coffee, a rumba CD stack.",
  "From the side at counter height, the radio in the middle third.",
  "Warm late-afternoon light.",
  ("#6b3a2e", "#44241c"), None),
 ("laia-soldering-at-bench", "Laia at the bench", "Team section, one of five 4:5 tiles in a row (about 250 pixels wide on desktop, full width on phones)", "4:5", "4000 x 5000",
  "the full 4:5 frame; it must read at about 250 pixels wide, so one clear subject",
  "A woman in a work apron at a repair bench soldering inside a CD player, a thin wisp of solder smoke rising, a magnifying lamp beside her.",
  "From behind her right shoulder, the smoke and the iron in the middle third.",
  "Cool magnifier light with warm room light behind.",
  ("#3e4a52", "#262e34"), "one woman seen from behind over her shoulder, the back of her head and shoulders only."),
 ("bruno-espresso-machine-morning", "Bruno's espresso machine", "Team section, one of five 4:5 tiles in a row (about 250 pixels wide on desktop, full width on phones)", "4:5", "4000 x 5000",
  "the full 4:5 frame; it must read at about 250 pixels wide, so one clear subject",
  "A small chrome espresso machine on the café counter, steam rising from the wand, two cups warming on top, a stack of Japanese CDs at the end of the counter.",
  "Three-quarter view, the steam in the middle third.",
  "Early morning light from the street door.",
  ("#2f3d4a", "#1c252e"), None),
 ("ines-writing-at-long-table", "Inés at the long table", "Team section, one of five 4:5 tiles in a row (about 250 pixels wide on desktop, full width on phones)", "4:5", "4000 x 5000",
  "the full 4:5 frame; it must read at about 250 pixels wide, so one clear subject",
  "A woman writing in a notebook at a long wooden café table in the shop, a cup and a pile of CDs beside her, racks behind.",
  "From behind and to her left at a distance, her shoulder and the notebook in the middle third.",
  "Soft morning window light.",
  ("#7a5a6a", "#4e3a44"), "one woman seen from behind at a distance, hair and shoulders only."),
 ("share-image", "Share image", "the link preview when the site is shared (1200 x 630); name the file 38-share-image.jpg", "1.91:1", "2400 x 1260",
  "the whole 1.91:1 frame; keep the left 40% calm for the shop name added later",
  "Two different CD jewel cases on the shop counter, one standing at an angle and one lying flat and slightly crooked, with racks softly out of focus behind, one disc lying iridescent side up.",
  "Low three-quarter view, the cases right of centre, uneven and slightly crooked.",
  "Warm lamp light with a cool window edge.",
  ("#4a3a3c", "#2c2330"), None),
 ("roser-balcony-guitar-and-laundry", "Balconies on Carrer del Roser", "Inside the rumba walk story, full-width picture (3:2)", "3:2", "6000 x 4000",
  "the full 3:2 frame",
  "Looking up at first- and second-floor balconies on a narrow Poble-sec street: wrought-iron railings with peeling green paint, laundry on a line, potted geraniums, a Spanish guitar leaning against a balcony door left half open, a folding chair beside it, a rolled-up blind.",
  "From the pavement on the opposite side, looking up at about 35 degrees, the guitar balcony just right of centre and cut by nothing, the building edge running off the left side at a slant.",
  "Late Saturday afternoon sun raking across the facade, warm on the stone, the street below in shade.",
  ("#7a4a38", "#4e3228"), None),
 ("nuria-recording-at-the-waterline", "Recording at the waterline", "Inside the Nuria Sabaté interview, full-width picture (3:2)", "3:2", "6000 x 4000",
  "the full 3:2 frame",
  "A woman sitting on the sand of Bogatell beach in Barcelona before sunrise, wearing a thick jumper and big closed-back headphones, a small stereo pair of microphones on a low stand in front of her, a steel coffee flask and a canvas bag beside her, calm sea, a street sweeper's lights far along the promenade.",
  "From behind and to her left at a distance of a few metres, low near the sand, her shoulders and the microphones slightly left of centre, the horizon a little above the middle and tilted by nothing.",
  "Pale blue pre-dawn light with the first thin warm band on the horizon, no direct sun yet.",
  ("#8fa3ae", "#b8b4a8"), "one woman seen from behind at a few metres, the back of her head, headphones and shoulders only.")
]


# ---- Revision of 2026-12-30: exactly 50 images (30 photos + 20 covers), only 3 photos with people. ----
# Photos kept, in batch order; some slots now reuse a photo that already exists (extra "used on" and crop text below).
BATCHES = [
 ("The shop front and the hero", "Same shop, same warm tungsten lamps against cool dusk. Make the hero first and use it as the reference for the rest.",
  ["shop-interior-at-dusk", "storefront-carrer-del-roser", "open-jewel-case-on-counter", "share-image"]),
 ("The five collections", "Same racks, floor tiles and wood as the hero; each room has its own light colour.",
  ["duende-rack-by-the-door", "nit-electrica-booth-at-night", "hora-azul-back-wall-racks", "importacion-glass-cabinet", "camara-quiet-room-upstairs"]),
 ("The house services", "Same shop interior and counter wood, daytime to evening light.",
  ["listening-booths-afternoon", "repair-bench-open-player", "archive-shelves-with-drives", "trade-in-boxes-on-counter", "monthly-box-wrapped", "thursday-session-room"]),
 ("The team", "Five tall tiles that read at 250 pixels wide, one clear subject each, same shop and same grain.",
  ["montse-jazz-wall-with-ladder", "quim-counter-with-ledger", "laia-soldering-at-bench", "bruno-espresso-machine-morning", "ines-writing-at-long-table"]),
 ("Pista Oculta: things on tables", "Close, quiet tabletop and bench pictures with the same raking daylight.",
  ["feature-laia-bench-from-street", "feature-drawers-of-salvaged-parts", "hidden-tracks-stack-of-discs", "obi-strips-fanned-out", "obi-strip-detail-on-spine", "cleaning-a-disc-microfibre"]),
 ("Pista Oculta: out in Barcelona", "Street and shore, no people, warm evening and pale dawn light.",
  ["poble-sec-street-evening", "roser-balcony-guitar-and-laundry", "bogatell-beach-dawn", "nuria-recording-at-the-waterline"]),
]
KEEP = [k for b in BATCHES for k in b[2]]
assert len(KEEP) == 30 and len(set(KEEP)) == 30
EXTRA = {  # key: (more places it is used, more crops it gets)
 "open-jewel-case-on-counter": ("also the second picture on the Intercambio page (4:5)", "and, on the Intercambio page, a 4:5 picture keeping the middle 53% of the width"),
 "nit-electrica-booth-at-night": ("also the second picture on the Sala d'Escolta page (4:5) and the 17 December session card (4:3)", "and a 4:5 picture and a 4:3 card, so keep the subject inside the middle half"),
 "hora-azul-back-wall-racks": ("also the second picture on the Sesiones page (4:5) and the 7 January session card (4:3)", "and a 4:5 picture and a 4:3 card, so keep the subject inside the middle half"),
 "duende-rack-by-the-door": ("also the 10 December session card (4:3)", "and a 4:3 card"),
 "camara-quiet-room-upstairs": ("also the 14 January session card (4:3)", "and a 4:3 card"),
 "feature-drawers-of-salvaged-parts": ("also the second picture on the El Taller page (4:5)", "and a 4:5 picture keeping the middle 53% of the width"),
 "hidden-tracks-stack-of-discs": ("also the second picture on the Archivo page (4:5)", "and a 4:5 picture keeping the middle 45% of the width"),
 "obi-strips-fanned-out": ("also the second picture on the La Caja page (4:5)", "and a 4:5 picture keeping the middle 45% of the width"),
}
OVER = {  # key: field overrides (index into the slot tuple)
 "share-image": {2: "the link preview when the site is shared (1200 x 630)"},
 "listening-booths-afternoon": {10: "two customers seen from behind in two booths, headphones on, only the backs of their heads and shoulders, cropped at the chest."},
 "thursday-session-room": {
   0: "thursday-session-room", 1: "The room before a Thursday session",
   6: "The shop floor before a Thursday concert: racks pushed against the walls, about twenty mismatched chairs set out in uneven rows, a guitar on a stand and a microphone on a small low stage at the far end, a few empty glasses, nobody in the room.",
   7: "From the back of the room at shoulder height, the stage small and right of centre, the chair rows uneven and slightly diagonal.",
   8: "Warm stage lamps at the far end, the room in soft shadow.", 10: None},
 "feature-laia-bench-from-street": {
   6: "Looking in through the shop window from the pavement at an empty repair bench with a magnifying lamp left on and a CD player opened up, a stool pushed back at an angle, nobody there.", 10: None},
 "poble-sec-street-evening": {
   6: "A narrow sloping street in Poble-sec, Barcelona: balconies with plants and laundry, a bar's terrace with a few empty tables and chairs, Montjuïc's trees at the top of the hill, nobody in the street.", 10: None},
 "nuria-recording-at-the-waterline": {
   6: "Bogatell beach in Barcelona before sunrise, the sand empty: a small stereo pair of microphones on a low stand, big closed-back headphones lying on a canvas bag, a steel coffee flask, a thick jumper folded on the sand, calm sea.", 
   7: "From a few metres away, low near the sand, the microphones slightly left of centre, the horizon a little above the middle and not tilted.", 10: None},
 "laia-soldering-at-bench": {10: "one woman seen from behind over her shoulder, cropped at the chest, the back of her head and her shoulder only."},
 "ines-writing-at-long-table": {
   7: "From behind and slightly above, close, her shoulder and the notebook in the middle third, the cup and the CDs beside her.",
   10: "one woman seen from behind, cropped at the upper back and shoulders, her hair and the notebook in front of her."},
}
bykey = {x[0]: list(x) for x in S}
bykey["thursday-session-room"] = bykey.pop("thursday-session-crowd")
S2 = []
for k in KEEP:
    x = bykey[k]
    for idx, v in OVER.get(k, {}).items():
        x[idx] = v
    S2.append(x)
S = [tuple(x) for x in S2]
for x in S:  # the crowd and street prompts mention people elsewhere; make sure no stale text is left
    assert (x[-1] is None) or x[0] in ("listening-booths-afternoon", "laia-soldering-at-bench", "ines-writing-at-long-table"), x[0]
PEOPLE = [i for i, x in enumerate(S, 1) if x[-1]]
N = len(S)
FIRST = N + 1
NC = len(covers.order())
TOTAL = N + NC
assert (N, NC, TOTAL) == (30, 20, 50) and FIRST == covers.FIRST, 'update FIRST in covers.py'
num = {x[0]: i for i, x in enumerate(S, 1)}
rng = []  # (name, note, first, last)
n0 = 1
for name, note, keys in BATCHES:
    rng.append((name, note, n0, n0 + len(keys) - 1)); n0 += len(keys)
CBAT = [("Duende covers", "Warm, earthy, hand-made; the flamenco and rumba sleeves."), ("Nit Elèctrica covers", "Sun, sea and screens; the electronic sleeves."),
        ("Hora Azul covers", "Blue, silver and night; the jazz sleeves."), ("Importación covers", "Japanese pressings: neon, pastel and gloss."),
        ("Cámara covers", "Quiet and luminous; the classical sleeves.")]
for j, (name, note) in enumerate(CBAT):
    rng.append((name, note, FIRST + 4 * j, FIRST + 4 * j + 3))
bat_of = {}
for bn, (name, note, a, b) in enumerate(rng, 1):
    for i in range(a, b + 1):
        bat_of[i] = (bn, name, note, a, b)

def rng_s(a, b): return f"{a} to {b}"
out = ["# Rincón 74: image prompts", "",
       f"Everything the site uses, in one file: exactly {TOTAL} images. {N} photographs (1 to {N}) and {NC} album covers ({FIRST} to {TOTAL}). The site has no other images.",
       "",
       "Every prompt stands alone. Each one already carries its aspect ratio and pixel size, the shared photographic style, the realism and quality "
       "requirements, the crop notes, the people rule, the edge-to-edge rule and the full Avoid list, so you can paste any single prompt into an image "
       "generator without anything else from this file. The sections below are only a guide for you.",
       "",
       "## Batches",
       "Generate each batch in one sitting, with the same tool and the same settings, so the light, the materials and the grain match inside it. Numbers run in batch order with no gaps.",
       ""]
for bn, (name, note, a, b) in enumerate(rng, 1):
    out.append(f"- Batch {bn}: {name}, images {rng_s(a, b)}. {note}")
out += ["",
       "## File names",
       f"Save each file in `public/img/` as its number, a hyphen and its slot key, for example `1-shop-interior-at-dusk.jpg` or `{FIRST}-cover-luz-de-carburo.jpg`. "
       f"Numbers run 1 to {TOTAL} with no gaps, in the order of this file. The site ignores the number, so `shop-interior-at-dusk.jpg` works too. "
       "JPG, WebP, PNG or AVIF are all fine. This file renumbered everything (the earlier version had 70 images): the keys after the number did not change, except `thursday-session-crowd`, which is now `thursday-session-room` (the picture no longer has a crowd). "
       "Rebuild with `scripts/make-images.py` once the files are saved.",
       "",
       "## What changed in this version",
       "- 50 images instead of 70: 30 photographs and 20 covers (four per collection).",
       "- Removed photos: the second pictures of the six services and the four session cards now reuse photos that already exist, so they need no pictures of their own.",
       "- Removed covers (10): Copla de madrugada, Nuits de Saint-Jacques, Spiaggia Elettrica, Tarde larga en Formentera, Slow Tiles, Psalms for Low Brass, Sea Breeze Telephone, Kanransha Radio, Sonatas for a Small Room, Cant dels Ocells, Variations. They are gone from the shop too.",
       f"- Only {len(PEOPLE)} photos have people (numbers {', '.join(str(i) for i in PEOPLE)}), all seen from behind and cropped at the chest or shoulders, never a full body.",
       f"- No cover has any text. No cover has people either, except abstract flat silhouettes in {covers.people_count()} of them.",
       "",
       "## How the pictures are cropped",
       "- The hero is full screen and darkened, with the huge shop name and floating 3D cases over it; it zooms in about 12% on scroll. On phones only the middle quarter of the width shows. The same photo fills the footer wordmark.",
       "- Pills (2, 3) sit inside the home headline at about 90 pixels wide, so they need one bold, simple subject in the middle band and no people.",
       "- Collection pictures show as 4:5 cards (the middle 53% of the width) and as a page header: about 2:1 on desktop, and a tall 3:5 on phones that keeps only the middle 40% of the width.",
       "- House pictures show as a tall sticky picture on desktop (about 6:7, the middle 57% of the width), the full 3:2 on phones, and the same page header. Some photos are reused as second pictures (4:5) and session cards (4:3); each prompt lists every place it appears.",
       "- Pista Oculta: one 3:2 on the main page and 16:9 as the story header (the bench), the other story photos are 16:9 headers or 3:2 pictures inside stories.",
       "- The team is a row of five 4:5 tiles, about 250 pixels wide each on desktop.",
       f"- Covers ({FIRST}-{TOTAL}) are square, shown from 54 pixels up to about 500 pixels, and as textures on the 3D cases and discs.",
       "",
       "Keep every subject inside the middle 40% of the width, slightly off centre, so even the tight phone headers work.",
       "",
       "## Rules for the edges",
       "Every image must fill the canvas to all four edges. No borders, frames, mats, rounded corners, shadows, letterbox bars, watermarks or corner logos, and never a photo of a printed photo or a cover mock-up on a CD case. A generator's own corner watermark or sparkle cannot be removed by a prompt: regenerate or switch tool and do not save that file (the image script also removes the Gemini sparkle).",
       "",
       "## People",
       f"Only {len(PEOPLE)} of the {TOTAL} images include people: photos {', '.join(map(str, PEOPLE))}. They are always seen from behind, cropped at the chest or shoulders, never a full body, never with a visible or blurred face. No cover has people, except {covers.people_count()} with an abstract flat silhouette.",
       "",
       "## No text on covers",
       "No album cover carries any lettering: no title, no artist name, no numerals. The website prints the title and artist next to the picture. If your tool adds letters anyway, regenerate.",
       "",
       "## How to get a realistic, consistent set",
       "- Generate image 1 first and use it as a reference image for the other shop interiors (5 to 15), so the floor tiles, racks and lamps stay the same; text alone will not keep a room consistent.",
       "- Use a new seed for every image, and make two to four variations of each, then keep the one with the fewest tells (warped jewel cases, extra fingers, impossible reflections).",
       "- Generate at the size given, or as large as your tool allows and upscale once with a photo-faithful upscaler, then downscale to the size given. Never sharpen afterwards.",
       "- Midjourney: add the `--ar` and `--style raw` given under each heading. Flux, Imagen and Ideogram: set the aspect ratio in the tool rather than relying on the text.",
       "- Turn off any \"beautify\", \"enhance\" or \"magic prompt\" option: it brings back the glossy AI look.",
       "",
       "Make these first: 1, 5, 10, 11, then one cover.",
       "",
       "## Part 1: site photographs",
       "",
       "| No. | Batch | File name | Where | Generate at |",
       "| --- | --- | --- | --- | --- |"]
def used_of(x):
    e = EXTRA.get(x[0])
    return x[2] + (f"; {e[0]}" if e else "")
for i, s in enumerate(S, 1):
    out.append(f"| {i} | {bat_of[i][0]} | `{i}-{s[0]}.jpg` | {used_of(s)} | {s[3]}, {s[4]} |")
out += ["", "---"]
last = 0
for i, x in enumerate(S, 1):
    key, title, used, ratio, size, crops, subject, comp, light, col, people = x
    if bat_of[i][0] != last:
        last = bat_of[i][0]; b = bat_of[i]
        out += ["", f"# Batch {b[0]}: {b[1]} (images {rng_s(b[3], b[4])})", f"{b[2]} Generate the whole batch in one sitting with the same tool and settings."]
    e = EXTRA.get(key)
    if e:
        crops = crops + "; " + e[1]
    used = used_of(x)
    p = people and ppl(people) or NOPEOPLE
    keep = "the middle 40% of the width" if ("40%" in crops or e) else "the middle half of the frame"
    orient = "landscape" if eval(ratio.replace(":", "/")) > 1 else "portrait"
    prompt = (f"A {ratio} {orient} photograph, {size} pixels. {subject} COMPOSITION: {comp} Shoot it from an off-axis angle with uneven grouping, the main subject off the centre line, never a straight-on one-point view, with small real-life imperfections such as a slightly crooked object, an unmade corner or uneven light. "
              f"LIGHT: {light} CROPS: on the site it is shown as {crops}; keep the main subject inside {keep}, slightly off centre, so every crop works. "
              f"COLOUR: overall from about {col[0]} at the top to {col[1]} at the bottom, muted and natural, never neon or oversaturated, in keeping with the shop's cosy, textured palette. {STYLE} {REAL} {QUAL} {p} {EDGE} "
              f"Output: aspect ratio {ratio}, {size} pixels, highest quality. {AVOID}")
    out += ["", f"### {i}. {key}", f"{title}. Used on: {used}. Generate at {ratio} ({size}). Midjourney: add `--ar {ratio.replace('1.91:1', '191:100')} --style raw`.", "", "```text", prompt, "```"]

out += ["", "---", "", "## Part 2: album covers", "",
        f"{NC} covers for the fictional albums sold on the site, from 1980 to 2023 and six languages. Each mixes the design language of its own year and country with one signature effect (neon, foil, embroidery, light painting, double exposure, collage, glitch and more). None has any text.",
        "",
        "| No. | Batch | File name | Album | Year | Language |",
        "| --- | --- | --- | --- | --- | --- |"]
for r in covers.table_rows(FIRST):
    n = int(r.split("|")[1]); parts = r.split("|")
    out.append(f"| {n} | {bat_of[n][0]} |" + "|".join(parts[2:]))
out += ["", "---"]
cs = covers.sections(FIRST)
j = 0
for line in cs:
    if line.startswith("### "):
        n = int(line.split(".")[0][4:]); b = bat_of[n]
        if b[0] != last:
            last = b[0]; out += ["", f"# Batch {b[0]}: {b[1]} (images {rng_s(b[3], b[4])})", f"{b[2]} Generate the whole batch in one sitting with the same tool and settings."]
    out.append(line)
out.append("")
dst = Path(__file__).resolve().parent.parent / 'docs' / 'image-prompts.md'
dst.parent.mkdir(exist_ok=True)
dst.write_text("\n".join(out))
print(dst, N, NC)
