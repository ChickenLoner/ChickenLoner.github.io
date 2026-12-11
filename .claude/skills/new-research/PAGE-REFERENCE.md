# Page template reference

Read before filling template placeholders or building page components. This reference belongs to `new-research/SKILL.md`; the main skill retains the workflow and verification checklist.

### Placeholder reference

| Placeholder | Value |
|---|---|
| `{{SLUG}}` | URL folder name, e.g. `anydesk-forensics-windows` |
| `{{SLUG_BREADCRUMB}}` | Dotted uppercase for breadcrumb, e.g. `ANYDESK.FORENSICS.WINDOWS` |
| `{{TITLE}}` | Full article title |
| `{{DESCRIPTION}}` | Meta description (1–2 sentences) |
| `{{DATE_DISPLAY}}` | Human-readable date, e.g. `January 10, 2026` |
| `{{DATE_ISO}}` | ISO date for JSON-LD `datePublished`, same as `date`, e.g. `2026-01-10` |
| `{{CAT_SEV}}` | Sev class: `cyan` (Digital Forensics), `red` (Red Teaming), `amber` (Lab Making) |
| `{{CATEGORY}}` | Category label, e.g. `Digital Forensics` |
| `{{CATEGORY_UPPER}}` | Uppercase for topbar badge, e.g. `DIGITAL FORENSICS` |
| `{{MEDIUM_URL}}` | Medium article URL, or remove the `<a>` and use `<div className="res-meta-val">Original</div>` |
| `{{SECTION_N_ID}}` | Kebab-case anchor, e.g. `artifact-analysis` |
| `{{SECTION_N_LABEL}}` | Section display name |
| `{{SECTION_N_ICON}}` | Lucide icon name (see 4b below) |
| `{{TAKEAWAY_N}}` | Key takeaway bullets (3-5), plain-text one-liners drawn from the article's findings. Delete the `items` prop to fall back to the `summary` from `research.json` as a TL;DR |
| `{{CONTENT}}` | Replace with actual JSX content |
| `{{ALT_TEXT}}` / `{{CAPTION}}` | Image descriptions |

**`IMG` is auto-derived from the URL** — no placeholder needed, already in the template.

**Accent color is always cyan** for Section icons and SubSection borders, regardless of category. Category only affects the topbar badge and cover badge.

### 4a. Components (all in template)

| Component | Purpose |
|---|---|
| `Section` | H2 section with cyan icon box and scroll anchor |
| `SubSection` | H3 subheading with cyan left border |
| `CodeBlock` | Dark code block with language label in JetBrains Mono |
| `Img` | Figure with caption (pre-wired to `IMG` path) |
| `Table` | SOC-styled table; cells support HTML strings |
| `Callout` | Alert block — `type="info"` (cyan), `"warning"` (amber), `"tip"` (green) |
| `KeyTakeaways` | Card above the TOC (from `window.SocComponents`). `items` = bullet list; no `items` = TL;DR from the listing JSON |
| `B` | `<strong>` wrapper |
| `C` | Inline code (`res-c` class) |

### 4b. Content rendering rules

| Writeup element | Output |
|---|---|
| Main heading | `<Section id="..." title="..." icon="...">` |
| Subheading | `<SubSection title="...">` |
| Paragraph | `<p className="text-gray-700 leading-relaxed">` |
| Bullet list | `<ul><li>` inside a Section (`.res-section ul` applies disc bullets) |
| Ordered list | `<ol><li>` inside a Section |
| Code block | `<CodeBlock language="bash">...</CodeBlock>` |
| Inline code / path | `<C>value</C>` |
| Bold | `<B>text</B>` |
| Table | `<Table headers={['Col1']} rows={[['val']]} />` |
| Image | `<Img src="img-NN.png" alt="..." caption="..." />` |
| Callout | `<Callout type="info|warning|tip"><p>...</p></Callout>` |
| External link | `<a href="..." target="_blank" rel="noopener noreferrer">label</a>` |

### 4c. Section icon suggestions

| Section topic | Icon |
|---|---|
| Introduction / overview | `BookOpen` |
| Terminology / glossary | `BookMarked` |
| Installation / setup | `Package` |
| Usage & behavior | `Monitor` |
| CLI / commands | `Terminal` |
| Artifacts / evidence | `Database` |
| Network / connections | `Network` |
| File transfer | `FolderOpen` |
| Logging / events | `ScrollText` |
| Detection / hunting | `Search` |
| Persistence | `Lock` |
| Self-hosting / config | `Server` |
| Decryption / crypto | `Key` |
| Conclusion / summary | `CheckCircle` |

Use `FileText` as a safe default.
