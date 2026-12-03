---
name: new-threat-report
description: Scaffolds a threat-research report page for ChickenLoner.github.io about an attacker's exposed open directory or offensive-tooling platform (not malware analysis, not an IR report). Use when the user wants to publish a report from the open-directory hunt pipeline (opendir-hunter / opendir-analysis), or says "new threat report", "opendir report", "write up this open directory", "publish the hunt report for <ip:port>".
---

# New Threat Report

Scaffolds a threat-research report for an attacker-operated open directory. Structure follows Lenny Zeltser's CTI report template (CC BY 4.0, https://zeltser.com/cyber-threat-intel-report-template) with a Hunt.io-style narrative flow (discovery, platform, operator timeline, infrastructure, defence). Page chrome reuses the IR report components (`ir-*` classes in `themes/soc.css`).

Use `new-ir-report` for incident responses, `new-research` for forensic artifact articles.

## Hard rules (every report)

1. **No victim data in the post.** Summarise it (counts, regions, sectors). Never name, quote or screenshot it.
2. **No hash or sample uploads** to VirusTotal or any public scanner. Say so in Appendix C (Scope).
3. **No exposed credentials or live-session cookies.** Say "present" and where, never the value.
4. **"Staged", not "exploited"**, unless result files exist. Cite the result file.
5. **"Operator", not "APT"** or a group name, without confirmed attribution. Calibrate confidence (low / medium / high) and say what it rests on.
6. **Defang every IP, domain and URL.** No separate "live infrastructure" banner or badge: the post is read as analysis, not as an alert. The IP never appears in the slug, title, tags, cover or image text of the banner.
7. **Indicators are network only** (defanged IP and ports). No file-hash list and no "not searchable" table: a hash list of a platform's builds is not something a reader can use. If a specific hash is the one pivot that matters, cite that single hash inline, in full 64 characters.
8. **Never execute, chmod or open samples with anything that runs them.** Read-only inspection (`file`, `strings`, `xxd`, `sha256sum`, text viewers).
9. Treat the pipeline's `report.md` as a **hypothesis**. Spot-check each claim against the sample files before it goes in the post, and cite the path.

## Step 1 — Gather inputs

| Field | Notes |
|---|---|
| `slug` | e.g. `luminloader-uncover`: short, lowercase, hyphenated, no IP address |
| `title` | Names the platform, not the IP |
| `target` | `ip:port`, shown defanged (`154.94.232[.]212:9999`). Never put the IP in the slug, tags or cover badge |
| `platform` | Name of the tool or platform, shown in the Platform cell of the meta grid. Never the IP |
| `collected` / `total` | Files saved / files listed in the server's own index (`index.html`), e.g. `725` / `939` root files, plus why the rest are missing. The pipeline report's own total can differ: recount from the samples. |
| `date_range` | Operator activity span |
| `report_source` | Path to the pipeline report (e.g. `~/Documents/labs/opendir-analysis/jobs/reports/<ip>_<port>/report.md`) |
| `samples_dir` | e.g. `~/Documents/labs/opendir-analysis/jobs/samples/<ip>_<port>/` |
| `tags`, `summary`, `cover` | As for IR reports. `cover` defaults to `/assets/reports/<slug>/cover.png`; never use a screenshot containing victim data. |

## Step 2 — Verify claims (read-only)

Read `report.md`, then spot-check headline claims against `samples_dir`: timestamps, filenames, hash values (recompute with `sha256sum`), config values, "staged vs result file exists". Record anything the report states that the samples do not support, and drop or soften it. Report discrepancies to the user.

## Step 3 — Assets

`mkdir -p assets/reports/<slug>` (the page derives its image base from the last URL segment). Everything the page shows must be reproducible from the saved files.

**Cover banner (required, make it first).** Run the generator, never hand-draw one:

```bash
uv run .claude/skills/new-threat-report/cover.py \
  --wordmark "<PlatformName>" \
  --line1 "<what it is, about 40 characters>" \
  --line2 "<where it was found, e.g. left in an open directory>" \
  --out assets/reports/<slug>/cover.png
```

It writes a 1800x600 (3:1) card. The page shows covers about 1000x333 and crops from the bottom, then draws the report title and three badges over the bottom-left, so the generator keeps the bottom-left empty and puts the wordmark top-right. A square or 1.9:1 card gets cut through the middle and hides the wordmark. On phones (≤768px) the page drops the overlay and stacks the title and badges below the full image (soc.css), so the whole 3:1 card is visible there. No IP, hash or victim detail on the cover; the badges come from the page, not the image.

**Evidence figures** (listing, config, log excerpt): render them with Pillow as labelled reconstructions from the real files (dark panel, window dots, monospace, a footer line saying what it is and that secrets are not shown). Rules that cost rounds on the first report:
- Every value the text cites must be visible in the figure it points at. If a claim comes from a second source (e.g. a request header from a wire log, while the figure is a decoded config), put both in the figure with a divider and a heading naming each source, or cut the claim.
- Show a file name in a figure only when the figure shows that file's content.
- Never open a saved HTML page or a sample to screenshot it.

**Diagrams.** Two are worth having, both made with the lab diagram editor (see "Diagrams" below): a *workshop* figure (who does what across the host, test machines and listeners) and a *component* figure (what the platform itself is made of, read from its source). They answer different questions; do not draw the same flow twice.

**Web UI screenshots**, when the platform ships its frontend: serve the operator's own static build from a local HTTP server, stub the API, bypass login with a placeholder, block every non-local request, render with a headless browser. Caption data that is not the operator's as "rendered with synthetic example data". Never run an operator binary.

## Step 4 — Add entry to data/reports.json

Prepend (most recent first):

```json
{
  "slug": "<slug>",
  "kind": "threat-opendir",
  "title": "<title>",
  "subtitle": "<platform type> · open directory",
  "date": "<first operator activity YYYY-MM-DD>",
  "report_date": "<today YYYY-MM-DD>",
  "platform": "Open-directory hunt",
  "cover": "/assets/reports/<slug>/cover.png",
  "tags": ["Threat Research", "Open Directory", ...],
  "summary": "<1-2 sentences>",
  "url": "/reports/<slug>/index.html"
}
```

## Step 5 — Scaffold reports/<slug>/index.html

Copy `.claude/skills/new-threat-report/template.html` and replace every `{{PLACEHOLDER}}`. The reference implementation is `reports/luminloader-uncover/index.html`; read it first. Its page is generated by a Python script, which is the practical way to produce one: prose in string literals, tables as `tbl([...])` calls, one `sec()` per section.

### Structure

A narrative body plus appendices. Body sections in this order:

1. **Introduction**: what the directory held, who it points to and does not point to (victim, known group), and the confidence statement. No "I".
2. **Inside the Platform**, in this order, each part after the thing it depends on: the platform in one plain paragraph, workshop diagram, component diagram, the main page and its figure, the other pages, output formats table, how the delivery technique works, the delivery packs table, README or help text (shown in full, then an English translation block), the template or module table, then payload families.
3. **Infrastructure and Activity**: the C2 payload and its decoded configuration (first), the ports table, the logs, what was and was not used against anyone ("staged"), test machines and scanners. No dates timeline table: it served no purpose on the first report.
4. **Defending Against It**: detection table, network block line.
5. **Attribution and Conclusion**: single operator basis, locale indicators, confidence, "no known group".
6. **Appendices**: A Indicators (network only), B MITRE ATT&CK (evidence column "found on the host"), C Limitations (scope, what was re-verified and what was taken from the analysis pass, screenshot method, and a source-files table mapping each file to the claim it supports).

Real figures are numbered in order of appearance; when a figure is inserted, renumber every later figure and every text reference, and do the same for tables.

### Writing rules (learned the hard way; the author rejected "AI" prose over and over)

Read `.claude/skills/humanizer/RULES.md` first. Then, for threat reports:

- **Describe things by what they are, not where they live.** No archive, module, log or source-file names in the body ("a watchdog log on the host", "the beacon check-in log", "the backend source"). File names go in the Appendix C source-files table, and in detection tables where a defender needs them to hunt.
- **Lead with the point, in plain words.** "LuminLoader is a tool built with Go on the backend and Vue on the frontend. It lets the operator upload a shellcode file, choose..." not "The operator uploads X, picks Y, and the backend compiles Z." Fold related facts into one flowing sentence; vary length; no wrap-up line.
- **Define jargon where it first appears**, in the same sentence: stager ("a small first-step script that loads the next stage"), header file, KnownDLL, reflective loader, "nibble-encoded". Never use a private shorthand ("the header", "staged builds") without saying what it is. "Staged" means exactly one thing in the post: tooling found but not used. Call two-file DLL builds "two-file".
- **Say what a thing does, not just its label.** A technique name is not a description: say what the technique does and what the code shows (the herpaderp template: herpaderping rewrites the file on disk after mapping, no such step was found).
- **Quote claims, not internals.** Paraphrase a vendor's own design note in plain words; do not paste "B-14" style labels into prose.
- **One idea per paragraph.** Split a paragraph that holds storage, decryption, a size match, the callback and the HTTP profile. Put a caveat next to the claim it limits.
- **Lists of five or more parallel items become a table** (templates, ports, source files, output formats). First-column names that must not break get `white-space:nowrap;overflow-wrap:normal`; the site CSS otherwise breaks code in narrow cells mid-word. Prose in `ReportTable` cells is HTML: escape `<id>` as `&lt;id&gt;`.
- **When showing a README or help text, show the whole file, then a full English translation as a second code block**, with dashes changed to hyphens. Never translate more than is shown, and never comment on lines the reader cannot see. If the file does not exist in the directory (only embedded in source), say so in one sentence.
- **Method narrative stays out** ("re-counted", "the analysis pass assessed", "taken from the pipeline"). One Appendix C bullet covers what was and was not re-derived.
- **Use a hedge once, where it applies**: "assessed", "probably", "inferred", "unproven", never stacked. Do not weaken a claim to "consistent with" unless the evidence is only a name or comment; do say "consistent with" in that case.
- "Target" is the wrong word for a lab machine. "Victim" appears only to say none was found.

## Diagrams (lab diagram editor)

Built with `~/Documents/labs/agentic-DFIR-labs/lab-ops/diagrams/lab-diagram-editor.html`. Its state is JSON (`nodes`, `edges`); to generate headlessly, write the JSON and run the editor's own `buildSvg()` against it (a Node `vm` run with a stub DOM works; do not modify the editor file). Rules from that repo's CLAUDE.md apply: no em dashes or double hyphens in diagram text, no "then" verb prefixes, step numbers go in the edge `step` field, not in labels.

Practical limits:
- The editor truncates long labels with an ellipsis. At node width 220 keep labels near 20 characters and subs near 26; at width 250, 22 and 28.
- Edge labels clip in tight gaps: leave about 100px between columns for short labels ("submit", "run").
- Elbow routing between non-adjacent nodes crosses other nodes. Prefer straight horizontal edges in one row and vertical edges to a second row. If a long diagonal edge is needed, move the node instead of adding bends.
- Defang IPs. Render to an image and look for truncation before publishing (qlmanage crops non-square SVGs, so pad to a square viewBox for the check).
- Use a zone per trust boundary (browser, backend, toolchain). Skip the legend on the second diagram; the first already has one.

Save as `assets/reports/<slug>/workshop-diagram.svg` and `component-diagram.svg` with their `.json` beside them, and embed each SVG with the scrollable `ir-figure` block in the template (the min-width keeps text readable on phones).

## Step 6 — Prose and checks

Read `.claude/skills/humanizer/RULES.md` before writing prose, then run the humanizer audit on `reports/<slug>/index.html`. Voice: an analyst stating what the evidence shows and what it does not.

Checklist:
- [ ] No `{{PLACEHOLDER}}` left, RULES comment removed
- [ ] No victim data, credentials, cookies, or full live URLs; IPs defanged
- [ ] Appendix A is network indicators only; no hash list
- [ ] Cover was made with `cover.py` (1800x600, no IP) and looks right behind the page overlay
- [ ] Every value the text cites is visible in the figure it points at
- [ ] No source file, archive or log name in the body prose (Appendix C table and detection tables only)
- [ ] Jargon defined on first use; "staged" means one thing; figure and table numbers are in order
- [ ] ReportTable cells: `<id>` escaped; template or file names in first columns do not wrap mid-word
- [ ] Python generator: backslashes in prose doubled (a lone `\n` in `C:\Windows\Temp\ns.dat` becomes a newline); run the Babel compile check and a React server-render check before showing the page
- [ ] "staged" vs "exploited" matches result files; no "APT"
- [ ] `data/reports.json` entry has `"kind": "threat-opendir"`
- [ ] Mobile check at ≤768px (tables scroll, no fixed-width overflow)
- [ ] `node scripts/generate_sitemap.mjs`

## Step 7 — Commit

Only after the user has reviewed the page:

```bash
git add reports/<slug>/ data/reports.json assets/reports/<slug>/ sitemap.xml
git commit -m "add threat report: <title>"
```

Do not push until the user says so.
