# Form A: platform report

Read for a platform write-up only, before assets, scaffolding, or prose. Use `template.html` and the LuminLoader reference. The common safety rules and workflow remain in `SKILL.md`.

## Step 5 — Scaffold reports/<slug>/index.html

Copy `.claude/skills/new-threat-report/template.html` and replace every `{{PLACEHOLDER}}`. The reference implementation is `reports/luminloader-uncover/index.html`; read it first. The page is plain HTML using the shared `assets/css/site.css` and `assets/js/site.js`. If you generate it from a Python or Node script, emit plain HTML: sections as `<section id="…" aria-labelledby="…-h">` with numbered `<h2>`, tables inside `<div class="table-wrap">`, code blocks as `<pre class="has-copy"><span class="code-label">…</span><code>…</code></pre>`, and figures as `<figure><img …><figcaption>…</figcaption></figure>`. Do not emit React, Babel, Tailwind or inline styles.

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

Read `.claude/skills/humanizer/RULES.md` first. Then, for Form A:

- Use "operator", not "APT" or a group name without confirmed attribution. Calibrate confidence (low / medium / high) and explain its basis.

- **Describe things by what they are, not where they live.** No archive, module, log or source-file names in the body ("a watchdog log on the host", "the beacon check-in log", "the backend source"). File names go in the Appendix C source-files table, and in detection tables where a defender needs them to hunt.
- **Lead with the point, in plain words.** "LuminLoader is a tool built with Go on the backend and Vue on the frontend. It lets the operator upload a shellcode file, choose..." not "The operator uploads X, picks Y, and the backend compiles Z." Fold related facts into one flowing sentence; vary length; no wrap-up line.
- **Define jargon where it first appears**, in the same sentence: stager ("a small first-step script that loads the next stage"), header file, KnownDLL, reflective loader, "nibble-encoded". Never use a private shorthand ("the header", "staged builds") without saying what it is. "Staged" means exactly one thing in the post: tooling found but not used. Call two-file DLL builds "two-file".
- **Say what a thing does, not just its label.** A technique name is not a description: say what the technique does and what the code shows (the herpaderp template: herpaderping rewrites the file on disk after mapping, no such step was found).
- **Quote claims, not internals.** Paraphrase a vendor's own design note in plain words; do not paste "B-14" style labels into prose.
- **One idea per paragraph.** Split a paragraph that holds storage, decryption, a size match, the callback and the HTTP profile. Put a caveat next to the claim it limits.
- **Lists of five or more parallel items become a table** (templates, ports, source files, output formats). Keep first-column names short; the shared tables scroll horizontally in `div.table-wrap` on phones. Escape `<id>` as `&lt;id&gt;`.
- **When showing a README or help text, show the whole file, then a full English translation as a second code block**, with dashes changed to hyphens. Never translate more than is shown, and never comment on lines the reader cannot see. If the file does not exist in the directory (only embedded in source), say so in one sentence.
- **Method narrative stays out** ("re-counted", "the analysis pass assessed", "taken from the pipeline"). One Appendix C bullet covers what was and was not re-derived.
- **Use a hedge once, where it applies**: "assessed", "probably", "inferred", "unproven", never stacked. Do not weaken a claim to "consistent with" unless the evidence is only a name or comment; do say "consistent with" in that case.
- "Target" is the wrong word for a lab machine. "Victim" appears only to say none was found.

## Platform assets

**Evidence figures** (listing, config, log excerpt): render them with Pillow as labelled reconstructions from the real files (dark panel, window dots, monospace, a footer line saying what it is and that secrets are not shown). Rules that cost rounds on the first report:
- Every value the text cites must be visible in the figure it points at. If a claim comes from a second source (e.g. a request header from a wire log, while the figure is a decoded config), put both in the figure with a divider and a heading naming each source, or cut the claim.
- Show a file name in a figure only when the figure shows that file's content.
- Never open a saved HTML page or a sample to screenshot it.

**Diagrams.** Two are worth having, both made with the lab diagram editor (read `DIAGRAMS.md`): a *workshop* figure (who does what across the host, test machines and listeners) and a *component* figure (what the platform itself is made of, read from its source). They answer different questions; do not draw the same flow twice.

**Web UI screenshots**, when the platform ships its frontend: serve the operator's own static build from a local HTTP server, stub the API, bypass login with a placeholder, block every non-local request, render with a headless browser. Caption data that is not the operator's as "rendered with synthetic example data". Never run an operator binary.
