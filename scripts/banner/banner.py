# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright"]
# ///
"""Cover banner for threat reports, research articles and IR reports (design E).

    uv run scripts/banner/banner.py \
        --type report --name "Zimbra ScanControl" \
        --title "<full article title>" --cat "Mass Exploitation" --date "17 Nov 2026" \
        --out assets/reports/<slug>/cover.png

Output is 1600x900 (16:9) PNG. The look lives in banner.html next to this file;
this script only fills it in and takes the screenshot.

--style    split (default), navy or light. Split is the site's style; the other
           two are kept in the template as options.
--type     report | research | ir. Sets the type label (THREAT REPORT, RESEARCH,
           IR REPORT) and the small picture on the right. The pictures hold no text.
--name     short name, the big text. Keep it short: it shrinks to fit three lines.
--title    full title, optional, under the name.
--cat      category, optional, the small outlined tag (e.g. a tag from the data file).
--date     optional, e.g. "17 Nov 2026".
--logo     logo image for the footer, default: chicken0248.png found at the repo root.

Never put an IP address, hash or victim detail on a cover.
Needs Playwright with Chromium (set CHROME_PATH to a Chromium binary if the
default browser is not installed). Fonts load from Google Fonts, so it needs network.
"""
import argparse, os, shutil, tempfile, urllib.parse
from pathlib import Path

HERE = Path(__file__).resolve().parent


def find_logo():
    for d in [HERE, *HERE.parents]:
        if (d / "chicken0248.png").exists():
            return str(d / "chicken0248.png")
    return str(HERE / "logo.png")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--type", required=True, choices=["report", "research", "ir"])
    ap.add_argument("--name", required=True)
    ap.add_argument("--title", default="")
    ap.add_argument("--cat", default="")
    ap.add_argument("--date", default="")
    ap.add_argument("--style", default="split", choices=["split", "navy", "light"])
    ap.add_argument("--logo", default=find_logo())
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    tmp = Path(tempfile.mkdtemp())
    shutil.copy(HERE / "banner.html", tmp / "banner.html")
    shutil.copy(a.logo, tmp / "logo.png")
    qs = urllib.parse.urlencode({k: v for k, v in dict(
        style=a.style, type=a.type, name=a.name, title=a.title, cat=a.cat, date=a.date).items() if v})
    url = (tmp / "banner.html").as_uri() + "?" + qs

    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        exe = os.environ.get("CHROME_PATH")
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        pg = b.new_page(viewport={"width": 1600, "height": 900})
        pg.goto(url, wait_until="networkidle")
        pg.evaluate("document.fonts.ready")
        pg.wait_for_function("document.documentElement.dataset.ready === '1'")
        pg.wait_for_timeout(200)
        os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
        pg.screenshot(path=a.out)
        b.close()
    shutil.rmtree(tmp)
    print("wrote", a.out)


if __name__ == "__main__":
    main()
