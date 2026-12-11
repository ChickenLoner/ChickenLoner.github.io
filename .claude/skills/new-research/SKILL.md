---
name: new-research
description: Scaffolds a complete research article page for ChickenLoner.github.io from the user's notes. Use this skill when the user wants to publish a new research post, forensics investigation guide, or technical deep dive. Triggers on phrases like "new research", "create research page", "publish research", "add research for [topic]", or when the user shares investigation notes or technical writeup content.
---

# New Research Page

Scaffolds a complete, styled research article from the user's notes, following the SOC Console dark theme established in the existing research articles.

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
| `cover` | Cover image — default `"/assets/research/<slug>/cover.png"` or `cover.jpg` |
| `content` | User's notes/writeup — ask them to paste or point to a file |

### Category → accent color mapping

| Category | Sev color | Used for |
|---|---|---|
| `Digital Forensics` | `cyan` | RMM investigation, artifact analysis, DFIR |
| `Red Teaming` | `red` | Offensive techniques, persistence, TTPs |
| `Lab Making` | `amber` | Lab design, environment setup guides |

If the category doesn't fit these three, choose the closest one and note it.

## Step 2 — Prepare assets

1. Create directories:
```bash
mkdir -p research/<slug>
mkdir -p assets/research/<slug>
```

2. If the user provides images, copy them to `assets/research/<slug>/`:
   - Cover/hero → `cover.png` or `cover.jpg`
   - Article images → `img-01.png`, `img-02.png`, etc. in order of appearance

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

## Step 3b — Add entry to labs.json

Research articles also appear on the Labs & Projects page. `research.json` alone does **not** put them there — `data/labs.json` drives that page, and a missing entry is the reason articles silently go missing from it.

**First check whether a roll-up card already covers the topic.** RMM and remote-access articles do not get their own card — they are represented by the single `"RMM & Remote-Access Forensics Research"` entry pointing at `/research/?q=RMM`.

A roll-up card carries `"rollupTag": "<tag>"`. The Labs page counts research articles carrying that tag at render time and shows "N articles" on the card, so **an RMM writeup needs no `labs.json` edit at all** — tag it `RMM` in `research.json` and the card updates itself. Never write the count or the tool names into a roll-up `description`; that is what made it a rename chore before. Keep the description about the subject, not the inventory.

Only add a new `labs.json` entry for a topic no roll-up covers.

1. Read `data/labs.json`.
2. Append an entry with `"type": "project"`, grouped next to related writeups rather than at the end of the array (order is not significant — projects carry no date field):

```json
{
  "title": "<title>",
  "description": "<one- or two-sentence description, may differ from research.json summary>",
  "platform": "Original",
  "link": "/research/<slug>/index.html",
  "tags": [..., "Research"],
  "type": "project",
  "image": "./assets/research/<slug>/cover.png"
}
```

Rules:
- `platform` is `"Original"` whenever `link` points at this site. Reserve `"Medium"` for writeups with no local page — a Medium chip beside an on-site link is wrong. The Medium origin stays recorded in `research.json` via `source` + `sourceUrl`.
- `link` is the local page, never the Medium URL, once `research/<slug>/index.html` exists.
- `image` reuses the research cover. Do not add a second copy under `assets/labs/`.
- Always include `"Research"` in `tags` — that is how research entries are identified.

## Step 4 — Scaffold research/<slug>/index.html

Read `.claude/skills/new-research/template.html` as your starting point. Replace every `{{PLACEHOLDER}}` with the real value, then fill in the content sections. Do not diverge from the template structure without a reason.

Before filling placeholders or building page content, read [page reference](PAGE-REFERENCE.md) for placeholder values, components, rendering rules, and icon suggestions.

## Writing style rules

**Read `.claude/skills/humanizer/RULES.md` before writing any prose for this article.** It is the single source of truth for prose style across this site: banned phrases, banned structures, positive rules, and a pre-ship checklist. Do not work from memory of it.

Voice for this skill specifically: a researcher reporting what they found and how they found it. Show the dead ends, not just the clean path.

## Step 4b — Humanizer audit pass

After all prose is drafted and every `{{PLACEHOLDER}}` is filled, run a dedicated audit pass over `research/<slug>/index.html` before verifying. The draft was written to the rules; this pass catches what the draft missed. Do not skip it because the draft looks clean.

1. Load the `humanizer` skill using the current runtime's skill tool if available; otherwise read `.claude/skills/humanizer/SKILL.md` and follow it directly. Target `research/<slug>/index.html`.
2. It applies RULES.md §2 → §1 → §3 in order (structure, phrases, concreteness), then the §5 self-check.
3. If it flags a section as too thin to make concrete, surface that to the user. Never invent a path, version, or statistic to fill the gap.

The humanizer rewrites prose nodes only. It must not touch code blocks, component markup, class names, JSX, or the author's facts.

## Step 5 — Verify

- [ ] Humanizer audit pass run (Step 4b), §5 checklist clean
- [ ] No `{{PLACEHOLDER}}` markers left in the output file
- [ ] Meta tags present with correct slug URLs
- [ ] `data/research.json` has the new entry prepended
- [ ] `data/labs.json` handled (Step 3b) — new `"type": "project"` entry, or confirmed a `rollupTag` card already covers it (no edit needed)
- [ ] `research/<slug>/index.html` created
- [ ] SOC top bar breadcrumb and badges correct (slug, category sev color)
- [ ] Cover image path correct (`${IMG}/cover.png`)
- [ ] TOC links match actual section IDs
- [ ] `<KeyTakeaways items={[...]} />` has 3-5 real bullets (no `{{TAKEAWAY_N}}` left), placed between the meta grid and the TOC
- [ ] `<main id="main-content" className="soc-article …">` kept from the template (no inline `maxWidth`), and the TOC block stays a **direct child** of `<main>` — at ≥1280px `themes/soc.css` turns it into a sticky left sidebar
- [ ] JetBrains Mono font link in `<head>`
- [ ] All `<ul>` / `<ol>` lists are inside a `<Section>` so `.res-section ul` CSS applies disc bullets
- [ ] `sitemap.xml` regenerated (Step 5b)

## Step 5b — Regenerate the sitemap

A new page directory means a new sitemap entry. Do not hand-edit `sitemap.xml`:

```bash
node scripts/generate_sitemap.mjs
```

It rebuilds the file from the page directories on disk and prints the page count. The Pages workflow runs the same script before deploying, so a missed run does not break the live sitemap — but the committed file should still match.

## Step 6 — Commit

Follow the repository `AGENTS.md` publishing gate: commit only after the user confirms satisfaction; push only when explicitly requested. The commands below are examples, not authorization.

```bash
git add research/<slug>/ data/research.json data/labs.json assets/research/<slug>/ sitemap.xml
git commit -m "add research: <title>"
git push origin main
```

## Reference files

- `.claude/skills/new-research/template.html` — page template with `{{PLACEHOLDER}}` markers (start here)
- `data/research.json` — research listing metadata
- `data/labs.json` — Labs & Projects listing; research articles need a `"type": "project"` entry here too
- `research/index.html` — listing page (for card rendering context)
