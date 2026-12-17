# Page template reference

Read before filling placeholders or building page components. This reference belongs to
`new-ir-report/SKILL.md`; the main skill keeps the workflow and verification checklist. Pages are
plain HTML using the shared `assets/css/site.css` and `assets/js/site.js`. Do not use React, Babel,
Tailwind, JSX or inline `style=""`.

## Placeholders in `template.html`

| Placeholder | Value |
|---|---|
| `{{TITLE}}` | Full report title |
| `{{ONE_LINE_SUMMARY}}` | Dek and meta description |
| `{{SHORT_TITLE}}` | Short breadcrumb label |
| `{{THREAT RESEARCH\|INCIDENT REPORT}}` | Use `INCIDENT REPORT` for IR pages |
| `{{PLATFORM}}` | Platform or source pill, e.g. `Hack The Box` |
| `{{MONTH D, YYYY}}` | Report date, e.g. `April 7, 2026` |
| `{{N}} min read` | Reading time |
| `{{COVER_PATH}}` / `{{COVER_ALT}}` | Cover image and alt text |
| `{{TAKEAWAY_N}}` | 3–5 key takeaways (if used) |
| `{{SECTION_ID}}` / `{{SECTION_TITLE}}` | Section anchor and visible title |
| `{{CODE_LABEL}}` / `{{CODE}}` | Code block label and content |
| `{{IMAGE_PATH}}` / `{{IMAGE_ALT}}` / `{{CAPTION}}` | Figure values |

The `<title>` is `{{TITLE}} · Chicken0248`. The mobile TOC, sidebar TOC and section ids must stay
in order. The IR page URL stays `/ir-reports/<slug>/index.html`; only its `data/reports.json` entry
uses `"kind": "ir"`.

## Page structure (in order)

1. Shared header and nav.
2. Dark `art-hero`: breadcrumbs, kind / platform / classification pills, title, dek, meta line and
   `dl.facts.facts-dark` (Incident ID, date of report, prepared by, classification).
3. `cover-band > figure.cover`.
4. `art-body > article.prose` + sidebar `aside`: mobile TOC, optional `aside.takeaways`, numbered
   sections, `div.art-foot`, optional pager, `div.author`, desktop `nav.toc`.

The reports list is generated from `data/reports.json`; do not edit it by hand.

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
| Timeline | `<ol class="timeline"><li><time>…</time><p>…</p></li></ol>` |
| Callout | `div.callout.callout-note` (Note), `callout-warn` (Caveat), `callout-key` (Key point), `callout-scope` (Scope) |
| Figure | `<figure><img src="/assets/reports/<slug>/img-NN.png" alt="…" loading="lazy"><figcaption><b>Figure N</b>Caption</figcaption></figure>` |
| IOC table | `<div class="table-wrap"><table><caption>…</caption><thead><tr><th scope="col">Indicator</th><th scope="col">Context</th></tr></thead>…</table></div>` |
| External link | `<a href="…" target="_blank" rel="noopener noreferrer">…</a>` |

Defang network indicators (`hxxp`, `[.]`) and keep `loading="lazy"` on figures. Tables that are wide
must stay in `div.table-wrap` so they scroll on phones.
