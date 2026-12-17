---
name: create-review
description: Creates and polishes a certification review page for ChickenLoner.github.io from a Notion/Markdown export. Use this skill whenever the user wants to publish a new certification review, migrate a review from Medium or Notion, add a review page to the site, or refine an existing review. Triggers on phrases like "create review", "add review", "new review", "migrate review", "publish review", "review for [cert name]", or when the user points at an export_from_notion directory.
---

# Create & Polish Certification Review

Creates a complete, styled certification review page from a Notion/Markdown export, following the site's established patterns.

## Inputs to gather

Before starting, confirm:
1. **Export path** — directory with the `.md` file and images (e.g., `export_from_notion/psap-review`). If not provided, ask.
2. **Slug** — URL folder name for the review (e.g., `psap`, `cdsa`). Derive from the export dir name if obvious, otherwise ask.
3. **reviews.json entry** — check `data/reviews.json` first. If the entry already exists (`"url": "/reviews/<slug>/index.html"`), its metadata is the source of truth. If missing, ask the user for: title, excerpt, date, readTime, tags, difficulty, rating.

---

## Step 1 — Read the export

1. List the export directory — find the `.md` file and all image files.
2. Read the markdown fully. Build a precise map of:
   - All H2 headings (→ sections)
   - All H3 headings (→ subsections)
   - Every paragraph, bullet list, numbered list, blockquote
   - **Every image reference and its exact surrounding context** — which paragraph comes before it, which comes after. Image position is intentional and must be preserved exactly.
3. Identify the hero/cover image — typically `<slug>.jpg` or a standalone image at the very top of the document before any text. It does NOT get a Figure number.

---

## Step 2 — Prepare assets

1. Create `reviews/<slug>/` directory.
2. Copy all images (`.png`, `.jpg`, `.webp`, etc.) from the export directory to `reviews/<slug>/`, renaming them as follows:
   - **Hero/cover image** → `cover.png` (or `cover.jpg` if the source is JPEG)
   - **All other images** → `image-1.png`, `image-2.png`, … `image-N.png` in the order they appear in the markdown (top to bottom). Keep the original extension.
3. Use these renamed filenames in all `<Fig src="...">` references in the HTML — never use Notion hash filenames like `09a09d2ac97a87abec4ff8f9bca6ce64.png`.
4. Verify copy: `ls reviews/<slug>/` should show `cover.*`, `image-1.*` … `image-N.*` and `index.html`.

---

## Step 3 — Sync reviews.json

- Read `data/reviews.json`.
- If an entry with `"url": "/reviews/<slug>/index.html"` exists → use its `title`, `rating`, `difficulty`, `date`, `readTime`, `tags`. Do not overwrite it.
- If no entry exists → add one at the top of the array:
  ```json
  {
    "title": "...",
    "excerpt": "...",
    "date": "...",
    "readTime": "...",
    "tags": [...],
    "url": "/reviews/<slug>/index.html",
    "image": "/assets/badges/<slug>.png",
    "difficulty": "Beginner|Intermediate|Advanced",
    "rating": 0.0
  }
  ```
  Use `0.0` for rating if the user hasn't decided yet — it renders as no stars rather than crashing.
4. **Optional card display:** the reviews list and home review count are generated from
   `data/reviews.json`. If the new card needs a specific issuer label, public tags, badge file or
   cert label, add a `reviews.<slug>` entry to `data/display.json` with `issuer`, `tags`, `badge`
   and `label`. Otherwise the generator falls back to the cert badge, the request tags and the
   review tags.

---

## Step 4 — Build `reviews/<slug>/index.html`

Read `.claude/skills/create-review/template.html` as your starting point. Replace every `{{PLACEHOLDER}}` with the real value, then fill in the content sections. Do not diverge from the template structure without a reason.

The template is plain HTML. Do not add React, Babel, Tailwind or JSX, and do not add inline
`style=""`. Every page loads the shared `/assets/css/site.css` and `/assets/js/site.js` only.

Before filling placeholders or building page content, read [page reference](PAGE-REFERENCE.md) for placeholder values, components, rendering rules, and icon suggestions.

## Step 5 — Verify before finishing

Run these checks mentally:

- [ ] Count `<figure>` elements with `<img>` == count of non-hero images in markdown
- [ ] Every image filename referenced in `src="..."` exists in `reviews/<slug>/`
- [ ] `data/reviews.json` has an entry for this review
- [ ] No `{{PLACEHOLDER}}` markers left in the output file
- [ ] Head has the title, one-line description and the new fonts/CSS/JS links
- [ ] `dl.facts` uses `data-review-field` for difficulty/stars/rating and real values; `site.js`
      refreshes them from `data/reviews.json`
- [ ] Breadcrumb and hero badge show the cert; the cover is in `div.cover-band > figure.cover`
- [ ] `aside.takeaways` has 3-5 real bullets (no `{{TAKEAWAY_N}}` left), before the sections
- [ ] Mobile TOC and sidebar TOC match the section ids; each h2 is numbered and has
      `aria-labelledby`
- [ ] No inline `style=""`, no old `soc-*` classes, no React/Babel/Tailwind references
- [ ] Humanizer audit pass run (Polishing pass), §5 checklist clean
- [ ] `node scripts/generate_pages.mjs` run and generated pages staged
- [ ] `sitemap.xml` regenerated (see below)

### Regenerate the sitemap

A new review directory means a new sitemap entry. Do not hand-edit `sitemap.xml`:

```bash
node scripts/generate_sitemap.mjs
```

It rebuilds the file from the page directories on disk and prints the page count. The Pages workflow runs the same script before deploying, so a missed run does not break the live sitemap — but the committed file should still match. Include `sitemap.xml` when the review is committed.

### Regenerate the data-driven pages

```bash
node scripts/generate_pages.mjs
```

This rebuilds `/index.html`, `/reviews/index.html`, `/research/index.html` and
`/reports/index.html` from `data/*.json` (and `data/display.json`). Never hand-edit those listing
pages. Stage the generated output with the review.

---

## Polishing pass

After generating the initial page, run a dedicated humanizer audit pass before anything else in this section. The draft was written to the rules; this pass catches what the draft missed. Do not skip it because the draft looks clean.

1. Load the `humanizer` skill using the current runtime's skill tool if available; otherwise read `.claude/skills/humanizer/SKILL.md` and follow it directly. Target `reviews/<slug>/index.html`.
2. It applies RULES.md §2 → §1 → §3 in order (structure, phrases, concreteness), then the §5 self-check.
3. **Preserve the author's voice, ratings, difficulty calls, and opinions exactly.** The humanizer fixes phrasing only. If a section is too thin, flag it to the user rather than padding it or inventing detail.

Then review the content for:

- **Prose quality** — fix grammar, awkward phrasing, or unclear sentences from the original export while preserving the author's voice and opinions. Do not change facts, ratings, or the author's judgments.
- **Consistency** — cert names, provider names, and acronyms should be spelled consistently throughout.
- **Link validity** — external links in `<a>` should look plausible. Flag any that look broken or placeholder-ish to the user.
- **Section balance** — if a section has only one short paragraph, flag it to the user rather than padding it.

Do not alter the meaning or sentiment of any review content. The author's voice is intentional.

## Writing style rules

**Read `.claude/skills/humanizer/RULES.md` before writing or polishing any prose for this review.** It is the single source of truth for prose style across this site: banned phrases, banned structures, positive rules, and a pre-ship checklist. Do not work from memory of it.

Voice for this skill specifically: someone who sat the exam telling a peer whether it was worth it. **Preserve facts and opinions exactly** — ratings, difficulty calls, and recommendations are the author's judgment, not yours to change. Fix phrasing only.

---

## Reference files

- `.claude/skills/create-review/template.html` — page template with `{{PLACEHOLDER}}` markers (start here)
- `data/reviews.json` — all review metadata
- `data/display.json` — optional display overrides for card tags/issuer/labels
- `reviews/index.html` — generated reviews listing (do not edit by hand; run the generator)
