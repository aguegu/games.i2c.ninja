#!/usr/bin/env python3
# The site's icons, from assets/icon/game.svg ("game" by Piqo Studio on
# IconScout: CREDITS.md), by rsvg-convert: the favicons as the icon is
# (transparent), the app icons on the site's dark theme colour, the
# maskable one with the glyph well inside its safe zone (the middle 80 %).
#   python3 scripts/icons.py
import re
import struct
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets/icon/game.svg'
PUBLIC = ROOT / 'public'
BACKGROUND = '#0f172a'  # the manifest's theme_color
APP_SCALE = 0.8  # the glyph (83 % of the source's box) on an app icon
MASKABLE_SCALE = 0.62  # on the maskable icon: about 52 %, inside the 80 % safe zone

svg = SRC.read_text()
inner = re.search(r'<svg[^>]*>(.*)</svg>', svg, re.S).group(1)


def framed(scale, background):
    # the source's 24x24 drawing, scaled about its centre, on a background
    shift = 12 * (1 - scale)
    bg = f'<rect width="24" height="24" fill="{background}"/>' if background else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">{bg}'
            f'<g transform="translate({shift} {shift}) scale({scale})">{inner}</g></svg>')


def png(svg_text, size, out):
    subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), '-o', str(out)], input=svg_text.encode(), check=True)


def ico(pngs, out):
    # an .ico holding PNGs as they are (every browser reads that)
    datas = [p.read_bytes() for p in pngs]
    header = struct.pack('<HHH', 0, 1, len(datas))
    offset = 6 + 16 * len(datas)
    entries = b''
    for p, d in zip(pngs, datas):
        w, h = struct.unpack('>II', d[16:24])
        entries += struct.pack('<BBBBHHII', w % 256, h % 256, 0, 0, 1, 32, len(d), offset)
        offset += len(d)
    out.write_bytes(header + entries + b''.join(datas))


plain = framed(1, None)
(PUBLIC / 'favicon.svg').write_text(svg)
for size in (16, 32, 48):
    png(plain, size, PUBLIC / f'favicon-{size}x{size}.png')
ico([PUBLIC / f'favicon-{s}x{s}.png' for s in (16, 32, 48)], PUBLIC / 'favicon.ico')
(PUBLIC / 'favicon-48x48.png').unlink()  # only inside the .ico
app = framed(APP_SCALE, BACKGROUND)
png(app, 180, PUBLIC / 'apple-touch-icon.png')
png(app, 192, PUBLIC / 'android-chrome-192x192.png')
png(app, 512, PUBLIC / 'android-chrome-512x512.png')
png(framed(MASKABLE_SCALE, BACKGROUND), 512, PUBLIC / 'maskable-512x512.png')
print('icons: favicon.svg/.ico/16/32, apple-touch 180, android 192/512, maskable 512')
