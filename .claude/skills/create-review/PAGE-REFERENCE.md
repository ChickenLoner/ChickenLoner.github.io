# Page template reference

Read before filling placeholders or building page components. This reference belongs to
`create-review/SKILL.md`; the main skill keeps the workflow and verification checklist. The page is
plain HTML using the shared `assets/css/site.css` and `assets/js/site.js`. Do not use React, Babel,
Tailwind, JSX or inline `style=""`.

## Placeholders in `template.html`

| Placeholder | Value |
|---|---|
| `{{TITLE}}` | Full review title |
| `{{ONE_LINE_SUMMARY}}` | Dek and meta description (1–2 sentences) |
| `{{CERT_SHORT_NAME}}` | Short cert acronym (e.g. `GX-IA`) |
| `{{BADGE_FILE}}` | File in `/assets/badges/`, e.g. `gx-ia.png` |
| `{{PROVIDER}}` | Certification provider (e.g. `GIAC`) |
| `{{RESULT}}` | Result pill, e.g. `Passed` |
| `{{MONTH YEAR}}` | Date shown in the hero, e.g. `December 2026` |
| `{{N}} min read` | Reading time, matching `data/reviews.json` `readTime` |
| `{{COVER_PATH}}` | Cover image in the review folder, e.g. `cover.jpg` |
| `{{COVER_ALT}}` | Cover alt text |
| `{{TAKEAWAY_N}}` | 3–5 key takeaways, one sentence each |
| `{{SECTION_ID}}` / `{{SECTION_TITLE}}` | Section anchor and visible title |
| `{{RATING}}` | Four-star rating value from `reviews.json` |

The mobile TOC, sidebar TOC and section ids must stay in the same order. The `data-review-field`
attributes let `site.js` refresh difficulty, stars and rating from `data/reviews.json` by the page URL.

## Page structure (in order)

1. Shared header and nav.
2. Dark `art-hero`: breadcrumbs (`Home / Reviews / <cert>`), cert badge and kind pills, title, dek,
   meta line (date, read time, author).
3. `cover-band > figure.cover` with the cover image.
4. `art-body > article.prose` + sidebar `aside`:
   - mobile `details.toc-mobile`,
   - `dl.facts` (Certification, Provider, Difficulty, Rating),
   - `aside.takeaways`,
   - numbered `<section>` blocks (`01`, `02`, … in `.num`),
   - `div.art-foot`, optional `nav.pager`, `div.author`,
   - desktop `nav.toc` with the same section ids.

The home/list cards are generated from `data/reviews.json` and `data/display.json`; do not edit the
listing pages by hand.

## Content mapping

| Content | New markup |
|---|---|
| Section | `<section id="…" aria-labelledby="…-h"><h2 id="…-h"><span class="num">01</span>Title</h2>…</section>` |
| Subheading | `<h3 id="…">…</h3>` |
| Paragraph | `<p>…</p>` |
| Bullet / ordered list | `<ul>` / `<ol>` |
| Inline code | `<code>` |
| Code block | `<pre class="has-copy"><span class="code-label">Label</span><code>…</code></pre>` |
| Table | `<div class="table-wrap"><table>…</table></div>` |
| Callout | `div.callout.callout-note` (Note), `callout-warn` (Caveat), `callout-key` (Key point), `callout-scope` (Scope) |
| Quote | `<blockquote><p>…</p></blockquote>` |
| Figure | `<figure><img src="image-N.png" alt="…" loading="lazy"><figcaption><b>Figure N</b>Alt text</figcaption></figure>` |
| Verdict | `div.verdict > div.score + div` (score matches the rating) |
| External link | `<a href="…" target="_blank" rel="noopener noreferrer">…</a>` |

Image positions must follow the source exactly. The cover stays in the hero; every other image is a
figure numbered by hand in order of appearance. Keep `loading="lazy"` on figures.

The `title` is `{{TITLE}} · Chicken0248`; the meta description is the one-line summary. Add the
review to `data/reviews.json`, optionally add a `reviews.<slug>` display override in
`data/display.json`, then run `node scripts/generate_pages.mjs`.
