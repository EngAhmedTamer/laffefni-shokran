# Renders the PWA / home-screen icons from resources/mark.svg.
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
pub = ROOT / 'public'; pub.mkdir(exist_ok=True)
for s in (192, 512):
    full_icon(s, 'square', 0.6).save(pub / f'icon-{s}.png')
    full_icon(s, 'square', 0.46).save(pub / f'icon-maskable-{s}.png')
full_icon(180, 'square', 0.6).convert('RGB').save(pub / 'apple-touch-icon.png')
print('icons done')
