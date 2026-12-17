# Page template reference

Read before filling placeholders or building page components. This reference belongs to
`new-research/SKILL.md`; the main skill keeps the workflow and verification checklist. Pages are plain
HTML using the shared `assets/css/site.css` and `assets/js/site.js`. Do not use React, Babel,
Tailwind, JSX or inline `style=""`.

## Placeholders in `template.html`

| Placeholder | Value |
|---|---|
| `{{TITLE}}` | Full article title |
| `{{ONE_LINE_SUMMARY}}` | Dek and meta description |
| `{{SHORT_TITLE}}` | Short breadcrumb label (e.g. `BAM`, `RustDesk`) |
| `{{CATEGORY}}` | Category pill, e.g. `Digital Forensics` |
| `{{MONTH D, YYYY}}` | Display date, e.g. `August 24, 2026` |
| `{{ARTIFACT}}` | Artifact label, e.g. `BAM / DAM`; omit the span if none |
| `{{N}} min read` | Reading time |
| `{{COVER_PATH}}` | `/assets/research/<slug>/cover.png` or `.jpg` |
| `{{COVER_ALT}}` | Cover alt text |
| `{{TAKEAWAY_N}}` | 3–5 key takeaways |
| `{{SECTION_ID}}` / `{{SECTION_TITLE}}` | Section anchor and visible title |
| `{{SUB_ID}}` / `{{SUBHEADING}}` | Subsection anchor and title |
| `{{CODE_LABEL}}` / `{{CODE}}` | Code block label and content |
| `{{IMAGE_PATH}}` / `{{IMAGE_ALT}}` / `{{CAPTION}}` | Figure values |

The mobile TOC, sidebar TOC and section ids must stay in order. The `<title>` is
`{{TITLE}} · Chicken0248`. The description is the one-line summary.

## Page structure (in order)

1. Shared header and nav.
2. Dark `art-hero`: breadcrumbs (`Home / Research / <short title>`), RESEARCH / category / TLP:CLEAR
   pills, title, dek, meta line (date, optional `Artifact: <b>…</b>`, reading time, author).
3. `cover-band > figure.cover`.
4. `art-body > article.prose` + sidebar `aside`: mobile TOC, `aside.takeaways`, numbered sections,
   `div.art-foot`, optional pager, `div.author`, desktop `nav.toc`.

The `/research/` list and home Reports tab come from `data/research.json` and `data/display.json`;
do not edit the listing pages by hand.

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
| Callout | `div.callout.callout-note` (Note), `callout-warn` (Caveat), `callout-key` (Key point) |
| Quote | `<blockquote><p>…</p></blockquote>` |
| Figure | `<figure><img src="/assets/research/<slug>/img-NN.png" alt="…" loading="lazy"><figcaption><b>Figure N</b>Caption</figcaption></figure>` |
| References | `<ul class="refs"><li>…</li></ul>` |
| External link | `<a href="…" target="_blank" rel="noopener noreferrer">…</a>` |

The cover stays in the hero; other images are figures numbered by hand. Keep image positions and
`loading="lazy"`. Add `data/research.json`, optional `data/display.json` overrides, then run
`node scripts/generate_pages.mjs`.
