---
name: new-ir-report
description: Scaffolds a complete IR report page for ChickenLoner.github.io from the user's writeup notes. Use this skill when the user wants to publish a new incident response report, create an IR writeup page, or document a CTF/competition challenge as an IR report. Triggers on phrases like "new IR report", "create IR report", "publish IR writeup", "add report for [challenge name]", or when the user shares incident response notes.
---

# New IR Report

Scaffolds a complete, styled IR report page from the user's notes, following the established `htb-tinsel-trace-1` template pattern (SOC Console dark theme).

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
| `cover` | Cover image path — default `"/assets/labs/<slug>.jpg"` if not specified |
| `writeup` | The user's notes/writeup content — ask them to paste it or point to a file |

## Step 2 — Prepare assets directory

```bash
mkdir -p assets/reports/<slug>
```

If the user has images for the report, copy them to `assets/reports/<slug>/`. Name them `img-01.png`, `img-02.png`, etc. in the order they appear.

If a cover image exists at `assets/labs/<slug>.*`, note its path — it will be used in the listing card.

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
  "cover": "/assets/labs/<slug>.jpg",
  "tags": [...],
  "summary": "<summary>",
  "url": "/ir-reports/<slug>/index.html"
}
```

## Step 4 — Scaffold ir-reports/<slug>/index.html

Read `.claude/skills/new-ir-report/template.html` as your starting point. Replace every `{{PLACEHOLDER}}` with the real value, then fill in the content sections. Do not diverge from the template structure without a reason.

Before filling placeholders or building page content, read [page reference](PAGE-REFERENCE.md) for placeholder values, components, rendering rules, and icon suggestions.

## Writing style rules

**Read `.claude/skills/humanizer/RULES.md` before writing any prose for this report.** It is the single source of truth for prose style across this site: banned phrases, banned structures, positive rules, and a pre-ship checklist. Do not work from memory of it.

Voice for this skill specifically: an analyst writing up what happened. Active voice on attacker actions ("the attacker exfiltrated credentials", never "credentials were exfiltrated"). State what the evidence shows and what it doesn't.

## Step 4b — Humanizer audit pass

After all prose is drafted and every `{{PLACEHOLDER}}` is filled, run a dedicated audit pass over `ir-reports/<slug>/index.html` before verifying. The draft was written to the rules; this pass catches what the draft missed. Do not skip it because the draft looks clean.

1. Load the `humanizer` skill using the current runtime's skill tool if available; otherwise read `.claude/skills/humanizer/SKILL.md` and follow it directly. Target `ir-reports/<slug>/index.html`.
2. It applies RULES.md §2 → §1 → §3 in order (structure, phrases, concreteness), then the §5 self-check.
3. If it flags a section as too thin to make concrete, surface that to the user. Never invent an artifact path, timestamp, or IOC to fill the gap.

The humanizer rewrites prose nodes only. It must not touch code blocks, component markup, class names, JSX, or the evidence and findings.

## Step 5 — Verify

- [ ] Humanizer audit pass run (Step 4b), §5 checklist clean
- [ ] No `{{PLACEHOLDER}}` markers left in the output file
- [ ] Meta tags present with correct slug URLs
- [ ] `data/reports.json` has the new entry prepended with `"kind": "ir"`
- [ ] `ir-reports/<slug>/index.html` created
- [ ] SOC top bar breadcrumb shows correct slug
- [ ] TOC links match actual section IDs
- [ ] `<main id="main-content" className="soc-article …">` kept from the template (no inline `maxWidth`), and the TOC block stays a **direct child** of `<main>` — at ≥1280px `themes/soc.css` turns it into a sticky left sidebar
- [ ] JetBrains Mono font link in `<head>`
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
git add ir-reports/<slug>/ data/reports.json assets/reports/<slug>/ sitemap.xml
git commit -m "add IR report: <title>"
git push origin main
```

## Reference files

- `.claude/skills/new-ir-report/template.html` — page template with `{{PLACEHOLDER}}` markers (start here)
- `data/reports.json` — report listing metadata (shared with threat reports; IR entries carry `"kind": "ir"`)
- `reports/index.html` — listing page (for card rendering context). `ir-reports/index.html` is only a redirect stub; IR pages keep their `/ir-reports/<slug>/` URLs.
