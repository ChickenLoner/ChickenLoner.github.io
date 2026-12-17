---
name: new-ir-report
description: Scaffolds a complete IR report page for ChickenLoner.github.io from the user's writeup notes. Use this skill when the user wants to publish a new incident response report, create an IR writeup page, or document a CTF/competition challenge as an IR report. Triggers on phrases like "new IR report", "create IR report", "publish IR writeup", "add report for [challenge name]", or when the user shares incident response notes.
---

# New IR Report

Scaffolds a complete IR report page from the user's notes in the Design E layout. Start by generating the cover with the shared banner script.

## Step 1 — Gather required info

Ask for any missing fields not provided in the user's message:

| Field | Notes |
|---|---|
| `slug` | URL folder name, e.g. `htb-sherlock-xyz` — lowercase, hyphenated |
| `title` | Full report title, e.g. `"Operation Tinsel Trace I — IR Report"` |
| `subtitle` | Platform context, e.g. `"Hack The Box — Festive Sherlocks 2023"` |
| `platform` | `"Hack The Box"`, `"Blue Team Labs Online"`, etc. |
| `date` | ISO date `"YYYY-MM-DD"` |
| `tags` | Array of relevant tags, e.g. `["Incident Response", "Ransomware", "Active Directory"]` |
| `summary` | 1–2 sentence description of the incident investigated |
| `cover` | Generated cover at `"/assets/reports/<slug>/cover.png"` (1600x900, required) |
| `writeup` | The user's notes/writeup content — ask them to paste it or point to a file |

## Step 2 — Create the cover (required first)

The cover is required before scaffolding the report. Use the shared Design E banner; never hand-draw one.

```bash
mkdir -p assets/reports/<slug>
uv run scripts/banner/banner.py \
  --type ir \
  --name "<short name, e.g. Operation Tinsel Trace I>" \
  --title "<full report title>" \
  --cat "Incident Response" \
  --date "<D Mon YYYY, e.g. 13 Dec 2023>" \
  --out assets/reports/<slug>/cover.png
```

The script writes a 1600x900 (16:9) PNG. Use the item's `date` in the date flag. `--title` is optional; drop it when the full title would crowd the cover. The default style is `split`; `navy` and `light` are available with `--style` only when the user asks. Keep the important text inside the left 60% and top 75%: home and list cards crop the cover from the top left with `object-fit: cover`. No IP address, hash or victim detail on a cover.

Then copy any report images the user provided to `assets/reports/<slug>/`. Name them `img-01.png`, `img-02.png`, etc. in the order they appear. Do not use an arbitrary screenshot as the cover.

## Step 3 — Add entry to reports.json

1. Read `data/reports.json`.
2. Prepend a new entry (most recent first):

```json
{
  "slug": "<slug>",
  "kind": "ir",
  "title": "<title>",
  "subtitle": "<subtitle>",
  "date": "<date>",
  "platform": "<platform>",
  "cover": "/assets/reports/<slug>/cover.png",
  "tags": [...],
  "summary": "<summary>",
  "url": "/ir-reports/<slug>/index.html"
}
```

## Step 4 — Scaffold ir-reports/<slug>/index.html

Read `.claude/skills/new-ir-report/template.html` as your starting point. Replace every `{{PLACEHOLDER}}` with the real value, then fill in the content sections. Do not diverge from the template structure without a reason.

The template is plain HTML. Do not add React, Babel, Tailwind or JSX, and do not add inline
`style=""`. Every page loads the shared `/assets/css/site.css` and `/assets/js/site.js` only.

Before filling placeholders or building page content, read [page reference](PAGE-REFERENCE.md) for placeholder values, components and rendering rules.

For the reports list card, the generator uses `data/reports.json` and the optional
`data/display.json` → `reports.<slug>` overrides (`summary`, `tags`, `title`, `crumb`). Add overrides
when the list card needs shorter copy.

## Writing style rules

**Read `.claude/skills/humanizer/RULES.md` before writing any prose for this report.** It is the single source of truth for prose style across this site: banned phrases, banned structures, positive rules, and a pre-ship checklist. Do not work from memory of it.

Voice for this skill specifically: an analyst writing up what happened. Active voice on attacker actions ("the attacker exfiltrated credentials", never "credentials were exfiltrated"). State what the evidence shows and what it doesn't.

## Step 4b — Humanizer audit pass

After all prose is drafted and every `{{PLACEHOLDER}}` is filled, run a dedicated audit pass over `ir-reports/<slug>/index.html` before verifying. The draft was written to the rules; this pass catches what the draft missed. Do not skip it because the draft looks clean.

1. Load the `humanizer` skill using the current runtime's skill tool if available; otherwise read `.claude/skills/humanizer/SKILL.md` and follow it directly. Target `ir-reports/<slug>/index.html`.
2. It applies RULES.md §2 → §1 → §3 in order (structure, phrases, concreteness), then the §5 self-check.
3. If it flags a section as too thin to make concrete, surface that to the user. Never invent an artifact path, timestamp, or IOC to fill the gap.

The humanizer rewrites prose nodes only. It must not touch code blocks, HTML markup, class names or the evidence and findings.

## Step 5 — Verify

- [ ] Humanizer audit pass run (Step 4b), §5 checklist clean
- [ ] No `{{PLACEHOLDER}}` markers left in the output file
- [ ] Head has the title, one-line description and the new fonts/CSS/JS links
- [ ] `data/reports.json` has the new entry prepended with `"kind": "ir"`
- [ ] Cover generated with `scripts/banner/banner.py --type ir` at `assets/reports/<slug>/cover.png` (1600x900, no IP/hash/victim detail)
- [ ] `ir-reports/<slug>/index.html` created
- [ ] Hero has breadcrumbs, kind/platform/classification pills, title, dek, meta line and
      `dl.facts.facts-dark`
- [ ] Mobile and sidebar TOC links match the actual section ids; every h2 is numbered and uses
      `aria-labelledby`
- [ ] `aside.takeaways` has 3-5 real bullets before the sections (if used)
- [ ] Every code block is `<pre class="has-copy"><span class="code-label">…</span><code>…</code></pre>` and every table is in `div.table-wrap`
- [ ] No inline `style=""`, no old `soc-*` classes, no React/Babel/Tailwind references
- [ ] `node scripts/generate_pages.mjs` run and generated pages staged
- [ ] `sitemap.xml` regenerated (Step 5b)

## Step 5b — Regenerate the sitemap

A new page directory means a new sitemap entry. Do not hand-edit `sitemap.xml`:

```bash
node scripts/generate_sitemap.mjs
```

It rebuilds the file from the page directories on disk and prints the page count. The Pages workflow runs the same script before deploying, so a missed run does not break the live sitemap — but the committed file should still match.

### Regenerate the data-driven pages

```bash
node scripts/generate_pages.mjs
```

This rebuilds `/index.html`, `/reviews/index.html`, `/research/index.html` and
`/reports/index.html` from `data/*.json`. Never hand-edit the listing pages. Stage the generated
output with the report.

## Step 6 — Commit

Follow the repository `AGENTS.md` publishing gate: commit only after the user confirms satisfaction; push only when explicitly requested. The commands below are examples, not authorization.

```bash
git add ir-reports/<slug>/ data/reports.json data/display.json assets/reports/<slug>/ index.html reports/index.html sitemap.xml
git commit -m "add IR report: <title>"
git push origin main
```

## Reference files

- `.claude/skills/new-ir-report/template.html` — page template with `{{PLACEHOLDER}}` markers (start here)
- `data/reports.json` — report listing metadata (shared with threat reports; IR entries carry `"kind": "ir"`)
- `data/display.json` — optional card `summary`, `tags`, `title` and `crumb` overrides
- `reports/index.html` — generated listing (do not edit by hand). `ir-reports/index.html` is only a redirect stub; IR pages keep their `/ir-reports/<slug>/` URLs.
