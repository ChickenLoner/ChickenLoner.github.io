---
name: add-cert
description: Adds a new certification entry to certifications.json for ChickenLoner.github.io. Use this skill whenever the user wants to add a new cert, badge, or credential to their portfolio. Triggers on phrases like "add cert", "new cert", "add certification", "I got a new cert", "add [cert name]", or when the user mentions passing an exam.
---

# Add Certification

Adds a new certification to `data/certifications.json` with the correct schema and category.

## Step 1 — Gather required info

Ask for any missing fields (don't ask for fields already provided in the user's message):

| Field | Notes |
|---|---|
| `name` | Full cert name, e.g. `"OSCP - OffSec Certified Professional"` |
| `issuer` | Certification body, e.g. `"OffSec"` |
| `year` | 4-digit year earned, e.g. `"2026"` |
| `status` | `"Active"` or `"Expired"` — default `"Active"` |
| `category` | One of the 4 below — pick the best fit or ask |
| `badge` | Path like `"./assets/badges/<slug>.png"` — ask if file exists or needs copying |
| `url` | Credly/credential verification URL — empty string `""` if not yet available |

Setting `status` to `"Expired"` renders a grey text-only tile marked **Expired**, with no logo or link, because issuers can forbid logo use after a cert lapses.

### Valid categories
- `Offensive Security` — pen testing, red team, exploit dev
- `Blue Team & Detection` — SOC, SIEM, detection engineering, threat hunting
- `Digital Forensics & DFIR` — disk/memory/network forensics, malware analysis
- `General & Foundational` — broad security, networking, entry-level

If the category is ambiguous, suggest the most likely one and confirm with the user.

## Step 2 — Check for badge file

Run:
```bash
ls assets/badges/
```

If the badge file doesn't exist yet, note it to the user and use the placeholder path anyway — they can copy the file later.

## Step 3 — Add to certifications.json

1. Read `data/certifications.json`.
2. Remove `"latest": true` from whichever entry currently has it.
3. Append the new entry at the **end** of the array with `"latest": true`:

```json
{
  "name": "<name>",
  "issuer": "<issuer>",
  "year": "<year>",
  "status": "<status>",
  "category": "<category>",
  "latest": true,
  "badge": "<badge path>",
  "url": "<url>"
}
```

4. Write the updated file. Preserve all existing entries exactly — do not reformat, reorder, or change any other entry.
5. **Issuer presentation:** the badge wall gets the issuer name, short name and colour class from `data/display.json` → `certifications.issuers`. If this is a new issuer, add an entry there:
   ```json
   "<issuer>": { "short": "<display name>", "class": "iss-<slug>" }
   ```
   and add `.iss-<slug>{--issuer:#<hex>}` to the issuer-colours block in `assets/css/site.css`. Without that class the tile falls back to the neutral background. The cert code is derived from `name` (before " - ", or the full name); if the tile text needs to differ, add the override under `certifications.codeOverrides` in `data/display.json`.
6. **Optional ordering:** `data/display.json` → `certifications.order` is the badge-wall order. A new cert not listed appears after the known certs. Add its code to that list, and to `certifications.featured` only if the user asks for it on the hero row.

## Step 4 — Regenerate the data-driven pages

Run the generator so the home badge wall and stats pick up the new cert:

```bash
node scripts/generate_pages.mjs
```

Stage the generated pages with the data change. Do not edit `index.html` by hand.

## Step 5 — Commit

```bash
git add data/certifications.json data/display.json assets/css/site.css index.html
git commit -m "add <name> certification"
git push origin main
```

## Step 6 — Confirm

Tell the user:
- The cert was added to which category
- Whether the badge file needs to be copied to `assets/badges/`
- Whether a new issuer colour/short name was added
- That the home Certifications tab and stats were rebuilt by the generator
