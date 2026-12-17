# Cover banner template (design E)

- `banner.html`: the cover look. `split` is the default; `navy` and `light` are options.
- `banner.py`: fills the template and saves a 1600x900 PNG with Playwright. It finds
  `chicken0248.png` at the repo root for the footer logo.

Run from the repo root:

```bash
uv run scripts/banner/banner.py \
  --type report \
  --name "Zimbra ScanControl" \
  --title "<full article title>" \
  --cat "Mass Exploitation" \
  --date "17 Nov 2026" \
  --out assets/reports/<slug>/cover.png
```

`--type report|research|ir` sets the type label and the small picture. The pictures carry no text.
`--style split|navy|light` is optional; leave it at `split` unless the user asks otherwise.

Never put an IP address, hash or victim detail on a cover. Existing covers are replaced only when the
user explicitly approves the replacement.
