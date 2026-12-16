# Renders app icons, splash screens and PWA icons from resources/mark.svg.
# Run: python3 scripts/gen_icons.py  (needs rsvg-convert + Pillow)
import subprocess, io, pathlib
from PIL import Image, ImageDraw
ROOT = pathlib.Path(__file__).resolve().parent.parent
SEA = (18, 59, 80, 255)
def mark(px):
    out = subprocess.run(['rsvg-convert', '-w', str(px), '-h', str(px), str(ROOT / 'resources/mark.svg')], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(out)).convert('RGBA')
def full_icon(size, shape='square', scale=0.62):
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    mask = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(mask)
    if shape == 'circle': d.ellipse((0, 0, size - 1, size - 1), fill=255)
    elif shape == 'rounded': d.rounded_rectangle((0, 0, size - 1, size - 1), radius=int(size * 0.22), fill=255)
    else: d.rectangle((0, 0, size, size), fill=255)
    bg = Image.new('RGBA', (size, size), SEA)
    im.paste(bg, (0, 0), mask)
    m = mark(int(size * scale)); o = (size - m.size[0]) // 2
    im.alpha_composite(m, (o, o + int(size * 0.02)))
    return im
res = ROOT / 'android/app/src/main/res'
for d, s in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    full_icon(s, 'rounded').save(res / f'mipmap-{d}/ic_launcher.png')
    full_icon(s, 'circle').save(res / f'mipmap-{d}/ic_launcher_round.png')
    fg = Image.new('RGBA', (s * 9 // 4, s * 9 // 4), (0, 0, 0, 0))
    m = mark(int(fg.size[0] * 0.42)); o = (fg.size[0] - m.size[0]) // 2
    fg.alpha_composite(m, (o, o)); fg.save(res / f'mipmap-{d}/ic_launcher_foreground.png')
(res / 'values/ic_launcher_background.xml').write_text('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#123B50</color>\n</resources>\n')
for f in res.glob('drawable*/splash.png'):
    w, h = Image.open(f).size
    sp = Image.new('RGBA', (w, h), SEA); m = mark(int(min(w, h) * 0.28))
    sp.alpha_composite(m, ((w - m.size[0]) // 2, (h - m.size[1]) // 2)); sp.convert('RGB').save(f)
pub = ROOT / 'public'; pub.mkdir(exist_ok=True)
for s in (192, 512):
    full_icon(s, 'square', 0.6).save(pub / f'icon-{s}.png')
    full_icon(s, 'square', 0.46).save(pub / f'icon-maskable-{s}.png')
full_icon(180, 'square', 0.6).convert('RGB').save(pub / 'apple-touch-icon.png')
print('icons done')
