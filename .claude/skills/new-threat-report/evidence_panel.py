# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow"]
# ///
"""Dark terminal-style evidence figure, the house style for reconstructed log and file excerpts.

Import panel() from a per-report script, or copy it. lines is a list of (text, colour) with colour in
ink | hd (heading, cyan) | red | dim | amber | grn. footer says it is a reconstruction and what was
replaced (names, addresses, IDs). Every value the page text cites must be visible in the figure.
"""
import os
from PIL import Image, ImageDraw, ImageFont
COL = {'ink':(214,222,235),'hd':(0,214,255),'red':(255,123,114),'dim':(120,133,152),'amber':(240,180,76),'grn':(120,220,140)}
def F(sz, b=False): return ImageFont.truetype('/System/Library/Fonts/Menlo.ttc', sz, index=1 if b else 0)
def panel(path, title, lines, footer, minw=1100, fs=20, lh=29):
    f = F(fs); d0 = ImageDraw.Draw(Image.new('RGB', (10, 10))); pad = 34; top = 64
    fl = [footer] if isinstance(footer, str) else footer
    W = int(max(max(d0.textlength(t, font=f) for t, _ in lines) + pad * 2, minw))
    H = top + lh * len(lines) + pad + 22 * len(fl) + 14
    im = Image.new('RGB', (W, H), (13, 17, 23)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, W-1, H-1], radius=10, outline=(48, 60, 80), width=2)
    d.rectangle([2, 2, W-3, 46], fill=(22, 28, 38))
    for i, c in enumerate([(255,95,86),(255,189,46),(39,201,63)]): d.ellipse([20+i*26, 16, 34+i*26, 30], fill=c)
    d.text((110, 13), title, font=F(17), fill=(160, 174, 192))
    y = top
    for t, c in lines: d.text((pad, y), t, font=f, fill=COL[c]); y += lh
    y = H - 14 - 22 * len(fl)
    for t in fl: d.text((pad, y), t, font=F(15), fill=COL['dim']); y += 22
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True); im.save(path)
