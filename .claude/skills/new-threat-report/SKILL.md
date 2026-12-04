---
name: new-threat-report
description: Scaffolds a threat-research report page for ChickenLoner.github.io about an attacker's tooling or an intrusion seen from the attacker's side (not malware analysis, not an IR report). Two forms, a platform write-up (LuminLoader style) and a DFIR Report-layout case report (Qilin affiliate style). Use when the user wants to publish a report from the open-directory hunt pipeline (opendir-hunter / opendir-analysis), or says "new threat report", "opendir report", "write up this open directory", "publish the hunt report for <ip:port>".
---

# New Threat Report

Scaffolds a threat-research report from an attacker's exposed server. Two forms:

- **Form A, platform write-up** (reference `reports/luminloader-uncover/`): the directory holds an offensive platform and no real victim. Structure below.
- **Form B, DFIR-layout case report** (reference `reports/qilin-affiliate-uncover/`, template `template-dfir.html`): the directory holds one real intrusion. Read "Form B" below first; it overrides the Form A section order, the Zeltser structure and the opendir framing.

Form A structure follows Lenny Zeltser's CTI report template (CC BY 4.0, https://zeltser.com/cyber-threat-intel-report-template) with a Hunt.io-style narrative flow (discovery, platform, operator timeline, infrastructure, defence). Page chrome reuses the IR report components (`ir-*` classes in `themes/soc.css`).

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
9. **Form B, conceal the source.** The post never says the material came from an open directory or exposed server, and never names or hints at the victim: no name, sector, country, AD or mail domain, share names, VPN gateway or account, internal IPs, company ID or extension, portal, credentials or hashes, victim-specific application names, data volumes, exact timestamps or host layout. The operator's own IPs and how the operator works are fine. `data/reports.json` uses `"kind": "threat"` and no opendir wording in title, subtitle, platform or tags. If the user says an identifying detail must go, grep the page for it and for its synonyms before showing it.
10. Treat the pipeline's `report.md` as a **hypothesis**. Spot-check each claim against the sample files before it goes in the post, and cite the path.

## Step 1 — Gather inputs

| Field | Notes |
|---|---|
| `slug` | e.g. `luminloader-uncover` or `qilin-affiliate-uncover`: short, lowercase, hyphenated, no IP address |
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

**Cover banner (required, make it first).** Use the CTF-style template, never hand-draw one:

```bash
uv run .claude/skills/new-threat-report/banner.py \
  --title "<NAME IN CAPITALS>" --subtitle "<full report title>" --left "<CATEGORY>" --right "THREAT REPORT" \
  --tint red --out assets/reports/<slug>/cover.png
```

It writes a 1600x900 (16:9) banner in the CTF cover style: slanted category tag top-left, type tag top-right, corner brackets, a big glowing short name, a dotted divider and AUTHOR Chicken0248 at the bottom. The report page uses the same `.ir-cover` as the IR reports (header cropped from the bottom, report title and badges over the bottom-left; phones show the whole image), so the name and divider sit in the top band (glyphs end near y 330) and the featured index card, which crops to about the top 58 percent, shows them too. Do not give threat reports a separate header style. `--subtitle` is optional and normally left empty because the page shows the title. Tints are red, cyan, violet and amber. The generator needs Playwright with Chromium (set `CHROME_PATH` to a Chromium binary if the default browser is not installed). No IP, hash or victim detail on the cover. The older `cover.py` (3:1 wordmark card) is kept for reference but is no longer the default.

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
  "kind": "threat",
  "title": "<title>",
  "subtitle": "<platform type>",
  "date": "<first operator activity YYYY-MM-DD>",
  "report_date": "<today YYYY-MM-DD>",
  "platform": "<Threat research | Ransomware affiliate toolkit>",
  "cover": "/assets/reports/<slug>/cover.png",
  "tags": ["Threat Research", ...],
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

## Form B: DFIR-layout case report

Use `template-dfir.html`. Layout follows The DFIR Report: Key Takeaways, Case Summary, one section per ATT&CK tactic, Timeline, Indicators, Detections, MITRE ATT&CK, Scope. No Introduction, no tools table, no results table, no appendix letters.

**ATT&CK version.** Use v19 or later: Defense Evasion no longer exists. Disabling Defender, the firewall or security services is Defense Impairment (T1685, T1686.003); masquerading, hidden windows and similar are Stealth (TA0005, T1036, T1564.003). Check technique IDs on attack.mitre.org (TA0112 and TA0005) before writing the table.

**Sections.** Key Takeaways (5 flat sentences), Case Summary (4 paragraphs and Figure 1), then only the tactics the case has, in this order: Initial Access, Execution, Persistence, Defense Impairment, Stealth, Credential Access, Discovery, Lateral Movement, Collection, Command and Control, Exfiltration, Impact. Each is 2 to 4 flat sentences plus one evidence figure or code block. Then Timeline (table), Indicators (defanged operator IPs as plain lines, no hashes), Detections (a plain list: behaviour, what to look for, `Source:` log and event IDs), MITRE ATT&CK, Scope (what was and was not established, clocks).

**Voice** (the author rejected a long-form draft as "very AI" and chose this layout):
- "The threat actor", never "the operator". First person singular for gaps and facts: "I found no", "I do not know", "I suspect". Never "we". Never "I assess": the author rejects it. Write a judgment as "this could be a ...", "it could mean ... or ...", "could have been ...", and name the alternative when there is one. Also avoid "Nothing points to ..." and "high confidence" style attribution lines; one plain sentence says why it is a Qilin affiliate
- Say what the evidence cannot show, plainly and once: "I have no idea how they obtained the ticket, since no script or command history was exposed that I could work from." Give the author's own suspicions as suspicions (for example, the VPN password may have come from stealer logs, a breach dump or an insider; there are many possibilities).
- Flat facts, short sentences. No colon that introduces a clause or a list in prose ("X: A, B and C"); write two sentences or "One is..., one is...". Colons stay in labels (`Source:`) and code captions. No em dashes, no semicolon chains, no "which means" asides.
- Introduce every term before it is used: the staging server ("which held their scripts, tools and logs"), what a check or monitor is, what the third server is. Do not say "probe" or "monitor" cold. Do not explain things every reader of the site knows (what Qilin is, what a locker does).
- No tool-style numbers in prose: "under a minute", not "0.4 minutes". Keep exact values in the figure, where they are the evidence.
- Relative time in plain words, never `T+9h`: "about 9 hours after the test", "almost a day after the test", "2 days 22 hours after the test". Anchor each sentence to an event the reader has met ("about 10 minutes after the Kerberos ticket file was saved", "about 2 hours 13 minutes after the first check"). Never write exact victim timestamps. Check the arithmetic against the files; the author's rounded wording must still be true.
- Do not give a time for something the files only bound. "The locker was already running at the first check" and "18 hours at most", not "15 minutes after it started".
- Never state a method as fact when only scripts exist. "The saved scripts show..." until a result file ties the method to the host. If the author supplies a fact the files do not hold (for example the PsExec deployment script), use it, say it comes from the scripts, and ask which file so the hedges elsewhere (Scope, ATT&CK evidence, diagram labels) can be updated together.
- Explain intent only when the files support it, and flag it as a judgment ("I assess", "I suspect"). The author may state intent that the files only fit ("after confirming files could be exfiltrated, they started the relay"); keep it, and say so in the reply.
- Staged versus proven stays in the sentence ("I found no sign the relay ran", "can run"), not in a results table.

**Figures.** Reconstructed, redacted evidence figures from the real files, one per tactic section where there is something to show. Show log and file excerpts as the site's own `CodeBlock` inside `<figure className="ir-figure">` with a plain `<figcaption>` ("VPN client log from the first session. Names replaced."). Code blocks are not numbered figures and are not cited as "Figure N"; only the workflow diagram image gets a number, never as macOS-style window images (traffic-light dots, title bar): the author hates them. Build the text from the real files with secrets, names and IDs replaced by `<angle labels>`. Images are only for the workflow diagram. `evidence_panel.py` is kept for cases a picture is unavoidable; do not use it by default. The Timeline is a two-column `ReportTable` (When, What happened) with relative times in words ("About 9 hours after", "The third day"), not an image. Code blocks for scripts with every secret, server name and domain replaced by `<angle labels>`.

**Diagram** (Figure 1). Same editor and layout language as the other site diagrams: zones (staging server, victim network, outside), numbered and labelled edges, a legend node. Solid arrows are proven, dotted are staged or failed. Keep step numbers and labels off edges that share an elbow, or the numbers collide with the line. Run `uv run .claude/skills/new-threat-report/diagram_bright.py <editor.html> <diagram.json> <out.svg>`: it renders with bigger fonts and brighter role-coloured cards (the author's mentor asked for both). Node boxes about 290x80, 130px row spacing. Embed with the scrollable `ir-figure` block, `minWidth:'1100px'`.

**Process.** Show the cover and diagram first. Preview locally (`uv run python -m http.server 8765 --bind 127.0.0.1`, screenshot with Playwright at 1280 and 390 px, scroll the page so lazy images load before checking for broken ones). The author edits sentence by sentence by pasting a line with a comment; treat each as a cause to sweep for across the whole post, not one fix. Offer an export only if asked. Never send the draft anywhere.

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

Form B reports: also grep the page for the victim's name, domains, share names, internal IP prefixes, "open dir", "opendir", "web server" and em dashes, and for every `T+` marker and any "we".

Read `.claude/skills/humanizer/RULES.md` before writing prose, then run the humanizer audit on `reports/<slug>/index.html`. Voice: an analyst stating what the evidence shows and what it does not.

Checklist:
- [ ] No `{{PLACEHOLDER}}` left, RULES comment removed
- [ ] No victim data, credentials, cookies, or full live URLs; IPs defanged
- [ ] Appendix A is network indicators only; no hash list
- [ ] Cover was made with `banner.py` (1600x900, no IP) and the name is visible above the page title overlay and on the index card
- [ ] Every value the text cites is visible in the figure it points at
- [ ] No source file, archive or log name in the body prose (Appendix C table and detection tables only)
- [ ] Jargon defined on first use; "staged" means one thing; figure and table numbers are in order
- [ ] ReportTable cells: `<id>` escaped; template or file names in first columns do not wrap mid-word
- [ ] Python generator: backslashes in prose doubled (a lone `\n` in `C:\Windows\Temp\ns.dat` becomes a newline); run the Babel compile check and a React server-render check before showing the page
- [ ] "staged" vs "exploited" matches result files; no "APT"
- [ ] `data/reports.json` entry has `"kind": "threat"` (`threat-opendir` is still read as `threat` by the hub)
- [ ] Mobile check at ≤768px (tables scroll, no fixed-width overflow)
- [ ] `node scripts/generate_sitemap.mjs`

## Step 7 — Commit

Only after the user has reviewed the page:

```bash
git add reports/<slug>/ data/reports.json assets/reports/<slug>/ sitemap.xml
git commit -m "add threat report: <title>"
```

Do not push until the user says so.
