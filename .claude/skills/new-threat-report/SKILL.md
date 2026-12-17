---
name: new-threat-report
description: Scaffolds a threat-research report page for ChickenLoner.github.io about an attacker's tooling or an intrusion seen from the attacker's side (not malware analysis, not an IR report). Two forms, a platform write-up (LuminLoader style) and a DFIR Report-layout case report (Qilin affiliate style). Use when the user wants to publish a report from the open-directory hunt pipeline (opendir-hunter / opendir-analysis), or says "new threat report", "opendir report", "write up this open directory", "publish the hunt report for <ip:port>".
---

# New Threat Report

Scaffolds a threat-research report from an attacker's exposed server. Two forms:

- **Form A, platform write-up** (reference `reports/luminloader-uncover/`): the directory holds an offensive platform and no real victim. Read [platform report](PLATFORM-REPORT.md) before assets, scaffolding, or prose.
- **Form B, DFIR-layout case report** (reference `reports/qilin-affiliate-uncover/`, template `template-dfir.html`): the directory holds one real intrusion. Read [case report](CASE-REPORT.md) before assets, scaffolding, or prose; it overrides the Form A section order, the Zeltser structure and the opendir framing.

Form A structure follows Lenny Zeltser's CTI report template (CC BY 4.0, https://zeltser.com/cyber-threat-intel-report-template) with a Hunt.io-style narrative flow (discovery, platform, operator timeline, infrastructure, defence). Both forms use the shared plain-HTML report template and `assets/css/site.css` classes.

Use `new-ir-report` for incident responses, `new-research` for forensic artifact articles.

**Do this first:** generate the cover with `scripts/banner/banner.py --type report` (Step 3). Do not scaffold the page or draft prose until it exists.

## Hard rules (every report)

1. **No victim data in the post.** Form A may use aggregate counts, regions and sectors. Never name, quote or screenshot victim data. Form B must also omit these aggregates under rule 9.
2. **No hash or sample uploads** to VirusTotal or any public scanner. Say so in Appendix C for Form A, or Scope for Form B.
3. **No exposed credentials or live-session cookies.** Say "present" and where, never the value.
4. **"Staged", not "exploited"**, unless result files exist. Cite the result file.
5. **No unsupported attribution.** Do not use "APT" or a group name without confirmed attribution. Follow the selected form's actor terminology and confidence wording.
6. **Defang every IP, domain and URL.** No separate "live infrastructure" banner or badge: the post is read as analysis, not as an alert. The IP never appears in the slug, title, tags, cover or image text of the banner.
7. **Indicators must be useful and structured.** Keep network indicators in a defanged table with indicator, port, role, and evidence/context columns. When the case has durable host evidence, add a separate Host Artifacts table for paths, services, scheduled tasks, registry keys, mutexes, filenames, process names, or other endpoint pivots. Hashes may appear in a separate File Indicators table only for a small set of confirmed malicious payloads or unique operator tools; use full hashes and explain what each file is. Do not publish bulk build inventories, victim-file hashes, credentials, private material, raw sample links, or a meaningless "not searchable" table. Never upload a sample or hash to a public scanner.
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
| `tags`, `summary`, `cover` | As for IR reports. The cover is generated before anything else at `/assets/reports/<slug>/cover.png`; never use a screenshot containing victim data. |

## Step 2 — Verify claims (read-only)

Read `report.md`, then spot-check headline claims against `samples_dir`: timestamps, filenames, hash values (recompute with `sha256sum`), config values, "staged vs result file exists". Record anything the report states that the samples do not support, and drop or soften it. Report discrepancies to the user.

## Step 3 — Assets

`mkdir -p assets/reports/<slug>` (the page derives its image base from the last URL segment). Everything the page shows must be reproducible from the saved files.

**Cover banner (required, make it first).** Create it with the shared Design E banner, `scripts/banner/banner.py`; never hand-draw one. For a banner-only task, read this section and `scripts/banner/README.md`; skip report scaffolding, metadata edits and prose work. Read the existing reference page when matching its cover placement.

Before generating or changing report visuals (including banner-only tasks), read [report visual lessons](LESSONS.md) at `.claude/skills/new-threat-report/LESSONS.md`. Keep recurring visual failures there, not in this workflow.

Generate the cover with:

```bash
uv run scripts/banner/banner.py \
  --type report \
  --name "<short name, e.g. Zimbra ScanControl>" \
  --title "<full report title>" \
  --cat "<category, e.g. Mass Exploitation>" \
  --date "<D Mon YYYY, e.g. 17 Nov 2026>" \
  --out assets/reports/<slug>/cover.png
```

It writes a 1600x900 (16:9) PNG. The default style is `split`; `navy` and `light` are available with `--style` only when the user asks. The report page shows it full-width in `div.cover-band > figure.cover`; home and list cards crop it from the top left with `object-fit: cover`, so keep the name and title inside the left 60% and top 75% of the banner. `--title` is optional; omit it when the full title would crowd the cover. The generator needs Playwright with Chromium (set `CHROME_PATH` to a Chromium binary if the default browser is not installed). No IP, hash or victim detail on the cover. The old per-skill `.claude/skills/new-threat-report/banner.py` and `cover.py` are kept only for the existing covers; do not use them for new work.

For evidence figures and screenshots, read the selected form reference first. Form A uses reconstructed evidence images; Form B uses redacted `pre.has-copy` code-block evidence by default. Before drawing diagrams, read [diagram reference](DIAGRAMS.md). Never execute operator binaries; platform UI rendering must block all non-local requests.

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

Read the selected form reference before scaffolding: [platform report](PLATFORM-REPORT.md) uses `template.html`; [case report](CASE-REPORT.md) uses `template-dfir.html`. Do not apply Form A section order, voice, or evidence-image defaults to Form B.

Both templates are plain HTML in the new design. Do not add React, Babel, Tailwind or JSX, and do
not add inline `style=""`; use the shared `/assets/css/site.css` classes and `/assets/js/site.js`.
Use the selected form reference for section order and remove unused sections from the template.
Shared placeholders and markup are in [page reference](PAGE-REFERENCE.md).

Form B must follow the source-concealment rule above and the case reference's voice, figures, relative timeline, and Scope requirements.

Before creating or changing diagrams, read [diagram reference](DIAGRAMS.md) and the selected form's diagram requirements.

## Step 6 — Prose and checks

Form B reports: also grep the page for the victim's name, domains, share names, internal IP prefixes, "open dir", "opendir", "web server" and em dashes, and for every `T+` marker and any "we".

Read `.claude/skills/humanizer/RULES.md` before writing prose, then run the humanizer audit on `reports/<slug>/index.html`. Voice: an analyst stating what the evidence shows and what it does not.

Checklist (also apply the selected form reference; Appendix A/C rules are Form A only):
- [ ] Selected form reference read before assets, scaffolding, and prose; diagram reference read if diagrams changed
- [ ] No `{{PLACEHOLDER}}` left, RULES comment removed
- [ ] No victim data, credentials, cookies, or full live URLs; IPs defanged
- [ ] Network indicators are defanged and tabulated; host/file indicators are limited to useful confirmed pivots, with no bulk or victim hash lists
- [ ] Visual lessons read; generated visuals inspected in page context at desktop, phone and tablet widths, with visible captions where applicable
- [ ] Cover generated with `scripts/banner/banner.py --type report` (1600x900, no IP) and the name/title readable in the top-left crops on home and list cards
- [ ] Every value the text cites is visible in the figure it points at
- [ ] Form A: no source file, archive or log name in body prose (Appendix C table and detection tables only)
- [ ] Jargon defined on first use; "staged" means one thing; figure and table numbers are in order
- [ ] Table cells: `<id>` escaped; template or file names in first columns do not wrap mid-word
- [ ] Any generation script: backslashes in prose doubled (a lone `\n` in `C:\Windows\Temp\ns.dat` becomes a newline); inspect the rendered HTML in a browser before showing the page
- [ ] "staged" vs "exploited" matches result files; no "APT"
- [ ] `data/reports.json` entry has `"kind": "threat"` (`threat-opendir` is still read as `threat` by the hub)
- [ ] `node scripts/generate_pages.mjs` run and generated pages staged
- [ ] Mobile check at ≤768px (tables scroll, no fixed-width overflow)
- [ ] `node scripts/generate_sitemap.mjs`

## Step 6b — Regenerate the data-driven pages

```bash
node scripts/generate_pages.mjs
```

This rebuilds `/index.html`, `/reviews/index.html`, `/research/index.html` and
`/reports/index.html` from `data/*.json` (and `data/display.json`). Never hand-edit the listing pages.
Stage the generated output with the report.

## Step 7 — Commit

Follow the repository `AGENTS.md` publishing gate: commit only after the user confirms satisfaction; push only when explicitly requested. The commands below are examples, not authorization:

```bash
git add reports/<slug>/ data/reports.json data/display.json assets/reports/<slug>/ index.html reports/index.html sitemap.xml
git commit -m "add threat report: <title>"
```

Do not push until the user says so.
