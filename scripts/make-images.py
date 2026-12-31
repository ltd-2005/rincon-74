"""Build the site's photos and covers from the generator originals.

usage: python3 scripts/make-images.py <folder with originals> [number ...]

The folder holds the files named as in docs/image-prompts.md (any of png/jpg/webp,
covers may sit in a covers/ subfolder). For each image this script:

1. removes the Gemini sparkle in the bottom-right corner by reversing its alpha
   blend (the sparkle is white at about 30% opacity, mapped in gemini-sparkle.png),
   so nothing is cropped and every slot keeps its exact aspect ratio;
2. trims the white paper border off the covers listed in TRIM;
3. writes AVIF and WebP at several widths, choosing for each file the lowest
   quality whose SSIM against the resized original is at least TARGET;
4. writes one JPG fallback (N-slug.jpg) and a tiny blurred preview;
5. writes src/images.gen.json, which the site reads to build <picture> tags.

Needs Pillow 11.3+ (AVIF built in) and numpy.
"""
import base64, io, json, os, re, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'public', 'img')
MANIFEST = os.path.join(ROOT, 'src', 'images.gen.json')

TARGET = 0.965  # SSIM floor; a touch above the usual 0.96 so grain and lettering stay crisp
AVIF_Q = list(range(52, 91, 4))
WEBP_Q = list(range(74, 97, 3))
JPG_Q = 86

# Gemini sparkle: 64x64 alpha window whose right/bottom edge sits 88 px in from the corner.
SPARK = np.asarray(Image.open(os.path.join(HERE, 'gemini-sparkle.png'))).astype(np.float64) / 10000
SPARK_N, SPARK_OFF = 64, 88

# Covers that came back with a white paper border: keep only the artwork (l, t, r, b).
TRIM = {'cover-le-bleu-de-minuit': (48, 48, 976, 976), 'cover-natsu-no-tegami': (30, 30, 992, 992)}


def widths_for(w, h, slug):
    # every width is 20% smaller than the first build (less to download, decode and upload to the GPU)
    if slug.startswith('cover-'):
        return [205, 410, 820]
    if w / h < 1:
        return [384, 640, 960, 1440]
    return [512, 820, 1280]


def unmark(im):
    a = np.asarray(im).astype(np.float64)
    H, W, _ = a.shape
    y0, x0 = H - SPARK_OFF - SPARK_N, W - SPARK_OFF - SPARK_N
    win = a[y0:y0 + SPARK_N, x0:x0 + SPARK_N]
    al = SPARK[..., None]
    a[y0:y0 + SPARK_N, x0:x0 + SPARK_N] = np.clip((win - al * 255) / (1 - al), 0, 255)
    return Image.fromarray(a.round().astype(np.uint8))


def lum(im):
    return np.asarray(im.convert('L')).astype(np.float64)


def box(x, k=8):
    c = np.cumsum(np.cumsum(np.pad(x, ((1, 0), (1, 0))), 0), 1)
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)


def ssim(a, b):
    mx, my = box(a), box(b)
    vx, vy, cv = box(a * a) - mx ** 2, box(b * b) - my ** 2, box(a * b) - mx * my
    return float((((2 * mx * my + 6.5025) * (2 * cv + 58.5225)) / ((mx ** 2 + my ** 2 + 6.5025) * (vx + vy + 58.5225))).mean())


def encode(im, fmt, q):
    b = io.BytesIO()
    if fmt == 'avif':
        im.save(b, 'AVIF', quality=q, speed=6, subsampling='4:4:4' if q >= 80 else '4:2:0')
    else:
        im.save(b, 'WEBP', quality=q, method=6)
    return b.getvalue()


def pick(im, fmt):
    ref = lum(im)
    qs = AVIF_Q if fmt == 'avif' else WEBP_Q
    for q in qs:
        data = encode(im, fmt, q)
        if ssim(ref, lum(Image.open(io.BytesIO(data)))) >= TARGET:
            return q, data
    return q, data


def build(job):
    path, num, slug = job
    im = Image.open(path).convert('RGB')
    if path.lower().endswith('.png'):  # the PNGs are straight from Gemini and all carry the sparkle
        im = unmark(im)
    if slug in TRIM:
        im = im.crop(TRIM[slug])
    W, H = im.size
    base = f'{num}-{slug}'
    for old in os.listdir(OUT):  # drop the previous picture for this slot, whatever its number or widths
        if re.fullmatch(r'\d+-' + re.escape(slug) + r'(-\d{3,4})?\.(jpg|avif|webp)', old):
            os.remove(os.path.join(OUT, old))
    res = {'key': slug, 'num': num, 'base': 'img/' + base, 'ratio': f'{W}/{H}', 'w': [], 'q': {}}
    if slug == 'share-image':  # only used as the link preview
        im.resize((1200, 630), Image.LANCZOS).save(os.path.join(OUT, base + '.jpg'), quality=JPG_Q, optimize=True, progressive=True)
        res['jpg'] = 'img/' + base + '.jpg'
        return res
    ws = [w for w in widths_for(W, H, slug) if w <= W] or [W]
    if ws[-1] < W and ws[-1] < widths_for(W, H, slug)[-1]:
        ws.append(W)
    big = ws[-1]
    q = {}
    for w in sorted(ws, reverse=True):
        r = im if w == W else im.resize((w, round(H * w / W)), Image.LANCZOS)
        for fmt in ('avif', 'webp'):
            if w == big:  # choose quality on the largest file, reuse it for the smaller ones
                q[fmt], data = pick(r, fmt)
            else:
                data = encode(r, fmt, q[fmt])
            with open(os.path.join(OUT, f'{base}-{w}.{fmt}'), 'wb') as f:
                f.write(data)
        if w == ws[min(2, len(ws) - 1)]:
            r.save(os.path.join(OUT, base + '.jpg'), quality=JPG_Q, optimize=True, progressive=True)
    lq = im.resize((24, max(1, round(24 * H / W))), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6))
    b = io.BytesIO(); lq.save(b, 'WEBP', quality=40)
    res.update(w=sorted(ws), q=q, jpg='img/' + base + '.jpg', lq='data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode())
    return res


def main():
    src = sys.argv[1]
    only = {int(n) for n in sys.argv[2:]}
    files = []
    for d in (src, os.path.join(src, 'covers')):
        if not os.path.isdir(d):
            continue
        for f in os.listdir(d):
            m = re.match(r'^(\d+)-(.+)\.(png|jpe?g|webp)$', f, re.I)
            if m and (not only or int(m[1]) in only):
                files.append((os.path.join(d, f), int(m[1]), m[2].lower()))
    files.sort(key=lambda j: j[1])
    os.makedirs(OUT, exist_ok=True)
    manifest = {}
    if os.path.exists(MANIFEST):
        manifest = json.load(open(MANIFEST))
    with ProcessPoolExecutor() as ex:
        for r in ex.map(build, files):
            manifest[r.pop('key')] = r
            print(r['num'], r['base'], r.get('w'), r.get('q'), flush=True)
    manifest = dict(sorted(manifest.items(), key=lambda kv: kv[1]['num']))
    with open(MANIFEST, 'w') as f:
        json.dump(manifest, f, indent=1, ensure_ascii=False)
        f.write('\n')


if __name__ == '__main__':
    main()
