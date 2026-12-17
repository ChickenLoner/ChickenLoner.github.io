# Page template reference (threat and case reports)

Read before filling placeholders. This reference belongs to `new-threat-report/SKILL.md`. The page is
plain HTML using the shared `assets/css/site.css` and `assets/js/site.js`; no React, Babel, Tailwind,
JSX or inline `style=""`. Both `template.html` and `template-dfir.html` start from the shared new
report layout. Form A and Form B section orders are defined in `PLATFORM-REPORT.md` and
`CASE-REPORT.md`; adapt the section list in the template to the selected form.

## Placeholders in `template.html`

| Placeholder | Value |
|---|---|
| `{{TITLE}}` | Full report title |
| `{{ONE_LINE_SUMMARY}}` | Dek and meta description |
| `{{SHORT_TITLE}}` | Short breadcrumb label |
| `{{THREAT RESEARCH\|INCIDENT REPORT}}` | `THREAT RESEARCH` for threat reports |
| `{{PLATFORM}}` | Platform/topic pill |
| `{{MONTH D, YYYY}}` | Report date |
| `{{N}} min read` | Reading time |
| `{{COVER_PATH}}` / `{{COVER_ALT}}` | Cover image and alt |
| `{{TAKEAWAY_N}}` | 3–5 key takeaways |
| `{{SECTION_ID}}` / `{{SECTION_TITLE}}` | Section anchor and title |
| `{{CODE_LABEL}}` / `{{CODE}}` | Code block label and content |
| `{{IMAGE_PATH}}` / `{{IMAGE_ALT}}` / `{{CAPTION}}` | Figure values |

## Page structure

1. Shared header and nav.
2. Dark `art-hero`: breadcrumbs, kind/platform/classification pills, title, dek, meta line and
   `dl.facts.facts-dark` (Platform, Date of report, Prepared by, Classification).
3. `cover-band > figure.cover`.
4. `art-body > article.prose` + sidebar `aside`: mobile TOC, `aside.takeaways`, numbered sections,
   `div.art-foot`, optional pager, `div.author`, desktop `nav.toc`.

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
| Figure | `<figure><img src="/assets/reports/<slug>/…" alt="…" loading="lazy"><figcaption><b>Figure N</b>Caption</figcaption></figure>` |
| IOC table | `<div class="table-wrap"><table><caption>…</caption><thead><tr><th scope="col">Indicator</th><th scope="col">Context</th></tr></thead>…</table></div>` |
| ATT&CK table | first column tactic, technique ID in `<span class="ttp">T1190</span>` or an attack.mitre.org link |

The list cards come from `data/reports.json`; optional shorter card copy and tags live in
`data/display.json` → `reports.<slug>`. Add the entry, then run `node scripts/generate_pages.mjs`.
