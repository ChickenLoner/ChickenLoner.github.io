# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow"]
# ///
"""Cover banner generator for threat reports.

    uv run .claude/skills/new-threat-report/cover.py \
        --wordmark "LuminLoader" \
        --line1 "A loader-builder platform and C2 workshop" \
        --line2 "left in an open directory" \
        --out assets/reports/<slug>/cover.png

Output is 1800x600 (3:1). The page shows covers at about 1000x333 and crops from
the bottom (soc.css: object-position center top), and it draws the report title
and three badges over the bottom-left. So the layout keeps:
  - a small label top-left
  - the wordmark and two tagline lines right-aligned in the upper half
  - the bottom-left (about y > 440 of 600) empty for the page overlay

Never put an IP address, hash or victim detail on the cover.
"""
import argparse
import sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1800, 600
FONTS = [
    ("/System/Library/Fonts/Menlo.ttc", 0, 1),  # macOS: regular index 0, bold index 1
    ("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", None, None),
    ("C:/Windows/Fonts/consola.ttf", None, None),
]
BOLD_FALLBACKS = {
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf": "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
    "C:/Windows/Fonts/consola.ttf": "C:/Windows/Fonts/consolab.ttf",
}


def font(size, bold=False):
    for path, reg, bld in FONTS:
        try:
            if reg is not None:
                return ImageFont.truetype(path, size, index=bld if bold else reg)
            p = BOLD_FALLBACKS.get(path, path) if bold else path
            return ImageFont.truetype(p, size)
        except OSError:
            continue
    sys.exit("No monospace font found: add one to FONTS in cover.py")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--label", default="OPEN-DIRECTORY HUNT  //  THREAT REPORT")
    ap.add_argument("--wordmark", required=True, help="platform or tool name, about 8-14 characters fits at full size")
    ap.add_argument("--line1", required=True)
    ap.add_argument("--line2", default="")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    im = Image.new("RGB", (W, H), (13, 17, 23))
    d = ImageDraw.Draw(im)
    for y in range(H):
        c = int(13 + 22 * y / H)
        d.line([(0, y), (W, y)], fill=(c, c + 6, c + 14))
    for x in range(0, W, 60):
        d.line([(x, 0), (x, H)], fill=(20, 26, 36))
    for y in range(0, H, 60):
        d.line([(0, y), (W, y)], fill=(20, 26, 36))
    d.rectangle([40, 40, W - 40, H - 40], outline=(48, 60, 80), width=2)

    d.text((90, 84), a.label, font=font(30), fill=(0, 214, 255))

    def right(text, y, f, fill):
        w = d.textlength(text, font=f)
        d.text((W - 90 - w, y), text, font=f, fill=fill)

    size = 170
    while size > 90 and d.textlength(a.wordmark, font=font(size, True)) > W - 180 - 560:
        size -= 10  # long names shrink so the wordmark never runs into the left label
    right(a.wordmark, 105, font(size, True), (230, 237, 243))
    right(a.line1, 305, font(40), (160, 174, 192))
    if a.line2:
        right(a.line2, 355, font(40), (160, 174, 192))
    im.save(a.out)
    print(f"{a.out} {W}x{H}")


if __name__ == "__main__":
    main()
