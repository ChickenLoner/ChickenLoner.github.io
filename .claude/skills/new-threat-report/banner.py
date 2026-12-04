# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright"]
# ///
"""Cover banner for threat reports, in the same template as the CTF covers.

    uv run .claude/skills/new-threat-report/banner.py \
        --title "QILIN" --subtitle "<full report title>" --left "RANSOMWARE" \
        --right "THREAT REPORT" --tint red --out assets/reports/<slug>/cover.png

Output is 1600x900 (16:9): slanted category tag top-left, type tag top-right,
corner brackets, a big glowing title, a dotted divider, and AUTHOR at the bottom.

The report page uses the same cover as the IR reports (.ir-cover: header cropped
from the bottom, report title and badges over the bottom-left), so the short name
and divider sit in the top band (glyphs end near y 330) and the lower part stays
clear. The featured index card crops to about the top 58 percent for the same reason.
With --subtitle (the full report title, printed under the divider) the name sits lower and the title shows on two balanced lines; without it the name sits higher and the layout is compact.

Never put an IP address, hash or victim detail on the cover. Needs Playwright
with a Chromium browser installed (uv run --with playwright playwright install chromium).
"""
import argparse, os, sys, tempfile

TINTS = {  # glow, accent, name colour, background glow top-right
    "red":    ("255,120,140", "#ff8c9b", "#ffa7b3", "150,40,60"),
    "cyan":   ("90,200,255",  "#6fd3ff", "#9ddcff", "30,110,150"),
    "violet": ("170,140,255", "#b7a4ff", "#cdbfff", "90,60,160"),
    "amber":  ("255,190,90",  "#ffc56b", "#ffd491", "150,100,30"),
}

HTML = """<!doctype html><meta charset="utf8"><style>
*{box-sizing:border-box;margin:0}
body{width:1600px;height:900px;position:relative;overflow:hidden;font-family:"Helvetica Neue",Arial,sans-serif;
 background:radial-gradient(900px 600px at 95% 0%,rgba(%BG%,.40),transparent 70%),radial-gradient(800px 600px at 0% 20%,rgba(20,60,110,.35),transparent 70%),linear-gradient(180deg,#0c1626 0%,#14121e 55%,#0a0f1a 100%)}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.05) 1px,transparent 1.5px);background-size:34px 34px}
.foot{position:absolute;left:0;right:0;bottom:0;height:130px;background:linear-gradient(0deg,rgba(6,10,20,.9),transparent)}
.c{position:absolute;width:34px;height:34px;border:2px solid rgba(255,255,255,.28)}
.c.tl{left:25px;top:25px;border-right:0;border-bottom:0}.c.tr{right:25px;top:25px;border-left:0;border-bottom:0}
.c.bl{left:25px;bottom:155px;border-right:0;border-top:0}.c.br{right:25px;bottom:155px;border-left:0;border-top:0}
.tag{position:absolute;top:48px;height:68px;display:flex;align-items:center;font:700 29px/1 Menlo,"DejaVu Sans Mono",monospace;letter-spacing:4px;color:#f1f5ff;background:rgba(22,30,52,.9);box-shadow:0 0 22px rgba(%G%,.22);border:1px solid rgba(255,255,255,.07)}
.tag.l{left:56px;padding:0 44px 0 34px;clip-path:polygon(0 0,100% 0,94% 100%,0 100%)}
.tag.r{right:56px;padding:0 34px 0 44px;color:%N%;clip-path:polygon(6% 0,100% 0,100% 100%,0 100%)}
h1{position:absolute;left:0;right:0;top:%T0%px;text-align:center;font:800 %S0%px/1 "Helvetica Neue",Arial,sans-serif;letter-spacing:2px;color:#f3f6ff;white-space:nowrap;text-shadow:0 0 28px rgba(%G%,.55),0 0 70px rgba(%G%,.25)}
.div{position:absolute;left:50%;top:480px;transform:translateX(-50%);display:flex;align-items:center;gap:18px}
.div i{display:block;width:120px;height:4px;background:%A%;border-radius:2px}.div b{display:block;width:10px;height:10px;border-radius:50%;background:%A%}
.sub:empty{display:none}
.sub{position:absolute;left:230px;right:230px;top:500px;text-align:center;font:600 48px/1.25 "Helvetica Neue",Arial,sans-serif;text-wrap:balance;color:#d6def0;text-shadow:0 0 18px rgba(%G%,.25)}
.au{position:absolute;left:0;right:0;bottom:30px;text-align:center}
.au small{display:block;font:500 15px Menlo,monospace;letter-spacing:6px;color:#8793ad;margin-bottom:6px}
.au span{font:700 40px "Helvetica Neue",Arial,sans-serif;color:%N%;text-shadow:0 0 18px rgba(%G%,.5)}
</style>
<div class="dots"></div><div class="foot"></div>
<div class="c tl"></div><div class="c tr"></div><div class="c bl"></div><div class="c br"></div>
<div class="tag l">%LEFT%</div><div class="tag r">%RIGHT%</div>
<h1 id="t"><span id="ts">%TITLE%</span></h1><div class="div"><b></b><i></i><b></b></div>
<div class="sub">%SUB%</div>
<div class="au"><small>AUTHOR</small><span>%AUTHOR%</span></div>
<script>const t=document.getElementById('t'),ts=document.getElementById('ts');let s=%S0%;
while(ts.getBoundingClientRect().width>1380&&s>80){s-=4;t.style.fontSize=s+'px'}
const ty=%T0%+(%S0%-s)*0.35;t.style.top=ty+'px';const dv=ty+0.86*s+22;document.querySelector('.div').style.top=dv+'px';document.querySelector('.sub').style.top=(dv+%SO%)+'px'</script>"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--title", required=True, help="tool or group name in capitals")
    ap.add_argument("--subtitle", default="", help="full report title, shown under the divider")
    ap.add_argument("--left", default="THREAT RESEARCH")
    ap.add_argument("--right", default="THREAT REPORT")
    ap.add_argument("--author", default="Chicken0248")
    ap.add_argument("--tint", default="red", choices=TINTS)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    g, acc, name, bg = TINTS[a.tint]
    html = HTML
    t0, s0 = (143, 150) if a.subtitle else (120, 210)
    html = html.replace("%T0%", str(t0)).replace("%S0%", str(s0)).replace("%SO%", "160")
    for k, v in {"%G%": g, "%A%": acc, "%N%": name, "%BG%": bg, "%LEFT%": a.left, "%RIGHT%": a.right,
                 "%TITLE%": a.title, "%SUB%": a.subtitle, "%AUTHOR%": a.author}.items():
        html = html.replace(k, v)
    from playwright.sync_api import sync_playwright
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False) as f:
        f.write(html)
    with sync_playwright() as p:
        exe = os.environ.get("CHROME_PATH")
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        pg = b.new_page(viewport={"width": 1600, "height": 900})
        pg.goto("file://" + f.name)
        pg.wait_for_timeout(300)
        os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
        pg.screenshot(path=a.out)
        b.close()
    os.unlink(f.name)
    print("wrote", a.out)


if __name__ == "__main__":
    main()
