---
name: new-threat-report
description: Scaffolds a threat-research report page for ChickenLoner.github.io about an attacker's exposed open directory or offensive-tooling platform (not malware analysis, not an IR report). Use when the user wants to publish a report from the open-directory hunt pipeline (opendir-hunter / opendir-analysis), or says "new threat report", "opendir report", "write up this open directory", "publish the hunt report for <ip:port>".
---

# New Threat Report

Scaffolds a threat-research report for an attacker-operated open directory. Structure follows Lenny Zeltser's CTI report template (CC BY 4.0, https://zeltser.com/cyber-threat-intel-report-template) with a Hunt.io-style narrative flow (discovery, platform, operator timeline, infrastructure, defence). Page chrome reuses the IR report components (`ir-*` classes in `themes/soc.css`).

Use `new-ir-report` for incident responses, `new-research` for forensic artifact articles.

## Hard rules (every report)

1. **No victim data in the post.** Summarise it (counts, regions, sectors). Never name, quote or screenshot it.
2. **No hash or sample uploads** to VirusTotal or any public scanner. Say so in Methodology.
3. **No exposed credentials or live-session cookies.** Say "present" and where, never the value.
4. **"Staged", not "exploited"**, unless result files exist. Cite the result file.
5. **"Operator", not "APT"** or a group name, without confirmed attribution. Calibrate confidence (low / medium / high) and say what it rests on.
6. **The C2/host IP is live infrastructure.** Keep the notice banner, defang every IP/domain/URL, tell readers not to browse or scan it.
7. **Indicators: full 64-char SHA-256 only.** Files with `hash_scope: partial` go in the "Not searchable" table, never in the IOC list.
8. **Never execute, chmod or open samples with anything that runs them.** Read-only inspection (`file`, `strings`, `xxd`, `sha256sum`, text viewers).
9. Treat the pipeline's `report.md` as a **hypothesis**. Spot-check each claim against the sample files before it goes in the post, and cite the path.

## Step 1 — Gather inputs

| Field | Notes |
|---|---|
| `slug` | e.g. `luminloader-154-94-232-212` — lowercase, hyphenated |
| `title` | Names the platform, not the IP |
| `target` | `ip:port`, shown defanged (`154.94.232[.]212:9999`) |
| `collected` / `total` | Files saved / files listed, e.g. `725` / `727`, plus why the rest are missing |
| `date_range` | Operator activity span |
| `report_source` | Path to the pipeline report (e.g. `~/Documents/labs/opendir-analysis/jobs/reports/<ip>_<port>/report.md`) |
| `samples_dir` | e.g. `~/Documents/labs/opendir-analysis/jobs/samples/<ip>_<port>/` |
| `tags`, `summary`, `cover` | As for IR reports. `cover` defaults to `/assets/reports/<slug>/cover.png`; never use a screenshot containing victim data. |

## Step 2 — Verify claims (read-only)

Read `report.md`, then spot-check headline claims against `samples_dir`: timestamps, filenames, hash values (recompute with `sha256sum`), config values, "staged vs result file exists". Record anything the report states that the samples do not support, and drop or soften it. Report discrepancies to the user.

## Step 3 — Assets

`mkdir -p assets/reports/<slug>` (the page derives its image base from the last URL segment).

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

Copy `.claude/skills/new-threat-report/template.html` and replace every `{{PLACEHOLDER}}`. Sections, in this order (write "None observed" rather than dropping one):

1. Executive Summary (key takeaways + confidence statement)
2. Discovery and Methodology (how found, coverage saved/total, read-only, nothing executed)
3. Platform Overview
4. Operator Activity (table: Date | Evidence | Meaning)
5. Infrastructure
6. Techniques (MITRE ATT&CK mapping)
7. Indicators (SHA-256 only; "Not searchable" table for partial hashes)
8. Defensive Implications (concrete detections: Detection | Logic | Data source)
9. Attribution Analysis
10. Limitations

Delete the RULES comment block before publishing. Keep the live-infrastructure banner and the Zeltser attribution line in the footer. The TLP badge is `TLP:CLEAR`.

## Step 6 — Prose and checks

Read `.claude/skills/humanizer/RULES.md` before writing prose, then run the humanizer audit on `reports/<slug>/index.html`. Voice: an analyst stating what the evidence shows and what it does not.

Checklist:
- [ ] No `{{PLACEHOLDER}}` left, RULES comment removed
- [ ] No victim data, credentials, cookies, or full live URLs; IPs defanged
- [ ] Every SHA-256 is 64 hex characters; partial-hash files only in "Not searchable"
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
