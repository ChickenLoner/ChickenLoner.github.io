# Page template reference

Read before filling template placeholders or building page components. This reference belongs to `new-ir-report/SKILL.md`; the main skill retains the workflow and verification checklist.

### Placeholder reference

| Placeholder | Value |
|---|---|
| `{{SLUG}}` | URL folder name, e.g. `htb-tinsel-trace-1` |
| `{{SLUG_UPPER}}` | Uppercased with hyphens for breadcrumb, e.g. `TINSEL-TRACE-1` |
| `{{TITLE}}` | Full report title |
| `{{DESCRIPTION}}` | Meta description (1–2 sentences) |
| `{{COVER_PATH}}` | Path from site root, e.g. `assets/labs/htb-tinsel-trace-1.jpg` |
| `{{INCIDENT_ID}}` | Incident identifier, e.g. `HTB-OpTinselTrace-2023` |
| `{{DATE_RANGE}}` | Incident period, e.g. `November – December 2023` |
| `{{REPORT_DATE}}` | Date report was written, e.g. `April 7, 2026` |
| `{{DATE_ISO}}` | ISO form of the report date for JSON-LD `datePublished`, e.g. `2026-04-07` |
| `{{CONTENT}}` | Replace with actual JSX content |
| `{{FINDING_TITLE}}` | Finding title text |
| `{{IOC}}` / `{{HASH}}` / `{{FILENAME}}` | IOC values |
| `{{REC_TITLE}}` / `{{REC_DETAIL}}` | Recommendation items |
| `{{APPENDIX_SECTION}}` | Appendix subsection title |

**`IMG` is auto-derived from the URL** — no placeholder needed, already in the template.

### 4a. Components (all in template)

| Component | Purpose |
|---|---|
| `ReportSection` | H2 section with red icon box and scroll anchor |
| `SubSection` | H3 subheading with red left border |
| `ReportTable` | SOC-styled table; cells support HTML strings via `dangerouslySetInnerHTML` |
| `Finding` | Red-badged finding card; use `variant="vi"` for malware analysis blocks |
| `CodeBlock` | Dark code block with language label (pre-wrapped with `prefix="ir"`) |
| `Img` | Figure with caption (pre-wired to `IMG` path) |
| `B` | `<strong>` wrapper |
| `C` | Inline code (`ir-c` class) |

### 4b. Content rendering rules

| Writeup element | Output |
|---|---|
| Main heading | `<ReportSection id="..." title="..." icon="...">` |
| Subheading | `<SubSection title="...">` |
| Paragraph | `<p className="ir-p">` |
| Bullet list | `<ul style={{paddingLeft:'20px',margin:'0'}}><li className="ir-li">` |
| Code / command | `<CodeBlock language="...">` or inline `<C>` |
| Table | `<ReportTable headers={[...]} rows={[[...]]} />` |
| Image | `<Img src="img-NN.png" alt="..." caption="..." />` |
| Key finding | `<Finding number={N} title="...">` |
| IOC block | `<div className="ir-ioc-panel">` with `ir-ioc-title` + `ir-ioc-row` divs |

### 4c. Section icon suggestions

| Section | Icon |
|---|---|
| Executive Summary | `FileText` |
| Timeline | `Clock` |
| Scope & Evidence | `Database` |
| Findings | `Search` |
| IOCs | `AlertTriangle` |
| Recommendations | `Shield` |
| Appendix | `Paperclip` |
| Lateral Movement | `Network` |
| Persistence | `Lock` |
| Exfiltration | `Upload` |
| Credentials | `Key` |
