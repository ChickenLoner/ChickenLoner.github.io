---
name: new-research
description: Scaffolds a complete research article page for ChickenLoner.github.io from the user's notes. Use this skill when the user wants to publish a new research post, forensics investigation guide, or technical deep dive. Triggers on phrases like "new research", "create research page", "publish research", "add research for [topic]", or when the user shares investigation notes or technical writeup content.
---

# New Research Page

Scaffolds a complete research article from the user's notes in the Design E layout. Start by generating the cover with the shared banner script.

## Step 1 — Gather required info

Ask for any missing fields not provided in the user's message:

| Field | Notes |
|---|---|
| `slug` | URL folder name, e.g. `teamviewer-forensics-windows` — lowercase, hyphenated |
| `title` | Full article title |
| `subtitle` | One-line description of scope |
| `date` | ISO date `"YYYY-MM-DD"` |
| `source` | `"Original"` (written here first) or `"Medium"` (migrated) |
| `sourceUrl` | Medium URL if source is Medium, else `""` |
| `category` | Broad topic — see accent color table below |
| `tags` | Array of tags, e.g. `["Digital Forensics", "RMM", "Windows"]` |
| `summary` | 1–2 sentence description for the listing card |
| `cover` | Generated cover at `"/assets/research/<slug>/cover.png"` (1600x900, required) |
| `content` | User's notes/writeup — ask them to paste or point to a file |

### Category → accent color mapping

| Category | Sev color | Used for |
|---|---|---|
| `Digital Forensics` | `cyan` | RMM investigation, artifact analysis, DFIR |
| `Red Teaming` | `red` | Offensive techniques, persistence, TTPs |
| `Lab Making` | `amber` | Lab design, environment setup guides |

If the category doesn't fit these three, choose the closest one and note it.

## Step 2 — Create the cover (required first)

The cover is required before scaffolding the article. Use the shared Design E banner; never hand-draw one.

```bash
mkdir -p research/<slug>
mkdir -p assets/research/<slug>
uv run scripts/banner/banner.py \
  --type research \
  --name "<short name, e.g. BAM records process termination>" \
  --title "<full article title>" \
  --cat "<category, e.g. Digital Forensics>" \
  --date "<D Mon YYYY, e.g. 24 Aug 2026>" \
  --out assets/research/<slug>/cover.png
```

The script writes a 1600x900 (16:9) PNG. Use the item's `date` in the date flag. `--title` is optional; drop it when the full title would crowd the cover. The default style is `split`; `navy` and `light` are available with `--style` only when the user asks. Keep the important text inside the left 60% and top 75%: home and list cards crop the cover from the top left with `object-fit: cover`. No IP address, hash or victim detail on a cover.

Then copy any article images the user provided to `assets/research/<slug>/` as `img-01.png`, `img-02.png`, etc. in order of appearance. Do not use an arbitrary screenshot as the cover.

## Step 3 — Add entry to research.json

1. Read `data/research.json`.
2. Prepend a new entry (most recent first):

```json
{
  "slug": "<slug>",
  "title": "<title>",
  "subtitle": "<subtitle>",
  "date": "<date>",
  "source": "<source>",
  "sourceUrl": "<sourceUrl>",
  "cover": "/assets/research/<slug>/cover.png",
  "tags": [...],
  "category": "<category>",
  "summary": "<summary>",
  "url": "/research/<slug>/index.html"
}
```

## Step 3b — Generated pages

The new design lists research from `data/research.json` only. The old Labs & Projects list is gone, so
a research article no longer needs a `labs.json` entry. Optionally add a `research.<slug>` entry to
`data/display.json` when the home/list card needs custom copy:

```json
{
  "summary": "<short card description>",
  "tags": ["<public tag>", "..."],
  "crumb": "<short breadcrumb label>"
}
```

Without an override the generator uses `summary`, the article tags and the slug. The home Reports tab
shows the latest research article using its `cover` image as the card banner, and the /research/ list is rebuilt from the same JSON.

## Step 4 — Scaffold research/<slug>/index.html

Read `.claude/skills/new-research/template.html` as your starting point. Replace every `{{PLACEHOLDER}}` with the real value, then fill in the content sections. Do not diverge from the template structure without a reason.

The template is plain HTML. Do not add React, Babel, Tailwind or JSX, and do not add inline
`style=""`. Every page loads the shared `/assets/css/site.css` and `/assets/js/site.js` only.

Before filling placeholders or building page content, read [page reference](PAGE-REFERENCE.md) for placeholder values, components and rendering rules.

## Writing style rules

**Read `.claude/skills/humanizer/RULES.md` before writing any prose for this article.** It is the single source of truth for prose style across this site: banned phrases, banned structures, positive rules, and a pre-ship checklist. Do not work from memory of it.

Voice for this skill specifically: a researcher reporting what they found and how they found it. Show the dead ends, not just the clean path.

## Step 4b — Humanizer audit pass

After all prose is drafted and every `{{PLACEHOLDER}}` is filled, run a dedicated audit pass over `research/<slug>/index.html` before verifying. The draft was written to the rules; this pass catches what the draft missed. Do not skip it because the draft looks clean.

1. Load the `humanizer` skill using the current runtime's skill tool if available; otherwise read `.claude/skills/humanizer/SKILL.md` and follow it directly. Target `research/<slug>/index.html`.
2. It applies RULES.md §2 → §1 → §3 in order (structure, phrases, concreteness), then the §5 self-check.
3. If it flags a section as too thin to make concrete, surface that to the user. Never invent a path, version, or statistic to fill the gap.

The humanizer rewrites prose nodes only. It must not touch code blocks, HTML markup, class names or the author's facts.

## Step 5 — Verify

- [ ] Humanizer audit pass run (Step 4b), §5 checklist clean
- [ ] No `{{PLACEHOLDER}}` markers left in the output file
- [ ] Head has the title, one-line description and the new fonts/CSS/JS links
- [ ] `data/research.json` has the new entry prepended
- [ ] `research/<slug>/index.html` created from the plain-HTML template
- [ ] Hero shows the RESEARCH / category / TLP:CLEAR pills, title, dek, date, Artifact (if any) and reading time
- [ ] Cover generated with `scripts/banner/banner.py --type research` at `/assets/research/<slug>/cover.png` (1600x900, no IP/hash/victim detail)
- [ ] Mobile and sidebar TOC links match the actual section ids
- [ ] `aside.takeaways` has 3-5 real bullets (no `{{TAKEAWAY_N}}` left), before the sections
- [ ] Every section h2 is numbered, has `aria-labelledby`, and every code block uses
      `<pre class="has-copy"><span class="code-label">…</span><code>…</code></pre>`
- [ ] Every table is wrapped in `div.table-wrap`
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
`/reports/index.html` from `data/*.json` (and `data/display.json`). Never hand-edit those listing
pages. Stage the generated output with the article.

## Step 6 — Commit

Follow the repository `AGENTS.md` publishing gate: commit only after the user confirms satisfaction; push only when explicitly requested. The commands below are examples, not authorization.

```bash
git add research/<slug>/ data/research.json data/display.json assets/research/<slug>/ index.html research/index.html sitemap.xml
git commit -m "add research: <title>"
git push origin main
```

## Reference files

- `.claude/skills/new-research/template.html` — page template with `{{PLACEHOLDER}}` markers (start here)
- `data/research.json` — research listing metadata
- `research/index.html` — generated listing page (do not edit by hand; run the generator)
- `data/display.json` — optional card copy, tags and breadcrumb overrides
