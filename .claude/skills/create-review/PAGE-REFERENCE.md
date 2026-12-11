# Page template reference

Read before filling template placeholders or building page components. This reference belongs to `create-review/SKILL.md`; the main skill retains the workflow and verification checklist.

### Placeholder reference

| Placeholder | Value |
|---|---|
| `{{SLUG}}` | URL folder name (e.g. `csoa`) |
| `{{SLUG_UPPER}}` | Uppercase slug for breadcrumb (e.g. `CSOA`) |
| `{{TITLE}}` | Full review title |
| `{{DESCRIPTION}}` | Meta description (1–2 sentences) |
| `{{COVER_FILENAME}}` | `cover.jpg` or `cover.png` |
| `{{CERT_SHORT}}` | Short cert acronym (e.g. `CSOA`) |
| `{{PROVIDER}}` | Certification provider name |
| `{{DATE}}` | Month + year (e.g. `May 2026`) |
| `{{DATE_ISO}}` | ISO date for JSON-LD `datePublished`, e.g. `2026-05-01` (use `YYYY-MM-01` when only month is known) |
| `{{SECTION_N_ID}}` | Kebab-case anchor id (e.g. `exam-experience`) |
| `{{SECTION_N_LABEL}}` | Section display name |
| `{{SECTION_N_ICON}}` | Lucide icon name (see 4b below) |
| `{{CONTENT}}` | Replace with actual JSX content |
| `{{ALT_TEXT}}` | Brief image description |

### 4a. Components available in the template

| Component | Purpose |
|---|---|
| `Icon` | Lucide icon wrapper |
| `SocClock` | Live UTC clock |
| `Section` | H2 section with icon and scroll anchor |
| `Fig` | Figure with auto-incrementing counter (no caption text) |
| `resetFigCount` | Call as **first line inside `App()`** — already in template |
| `TipList` | Styled bullet list for exam tips |
| `B` | `<strong>` wrapper |
| `A` | External link (opens new tab) |
| `Code` | Inline code |
| `Callout` | Amber-accent blockquote — already defined in template |
| `renderStars` | Converts `4.5` → `★★★★½☆` — already defined in template |

The hero image is NOT a `Fig`. Every other image in the markdown becomes one `<Fig>` in order.

**Ampersand rule** — `&amp;` is only valid in JSX text/attributes (Babel decodes it). Inside plain JS object literals (e.g. `tocItems` label strings), use `&` directly.

**Difficulty and rating** — always from `meta?.difficulty` and `meta?.rating`, never hardcoded. Already wired in the template.

### 4b. Section icon suggestions

| Section topic | Icon |
|---|---|
| Introduction / overview | `BookOpen` |
| Course / learning content | `GraduationCap` |
| Exam / assessment | `ClipboardList` |
| Final review / summary | `Star` |
| Tips / takeaways | `Lightbulb` |
| Pricing / what you get | `DollarSign` |
| Prerequisites / requirements | `ListChecks` |
| Lab / hands-on | `FlaskConical` |

If none fit, `FileText` is a safe default.

### 4c. Page structure (in order)

1. **Nav** — `Chicken0248 / Reviews / <Cert Name>` breadcrumb + dark mode toggle
2. **Hero** — cover image with `bg-gradient-to-t from-black/80`, title overlay, pill badges (provider, date, domain, Passed/Failed)
3. **Metadata strip** — 4-column: Certification, Provider, Difficulty (from meta), Rating (from meta with `renderStars`)
4. **Key takeaways** — `<KeyTakeaways items={[...]} />` from `window.SocComponents`, 3-5 short bullets (what the reader should know before reading: result, difficulty/effort, who it is for, one standout lesson). Written from the article, not copied from the excerpt. Without `items` it falls back to a `// TL;DR` card using the `excerpt` from `reviews.json` (looked up by page URL). Must stay a direct child of `<main>` between the metadata strip and the TOC
5. **Table of Contents** — one link per Section, using icon + number + label. Keep the TOC block a **direct child** of `<main className="soc-article …">` (no inline `maxWidth` on `<main>`): at ≥1280px `themes/soc.css` turns it into a sticky left sidebar
6. **Content sections** — see rules below
7. **Footer** — "Back to top" + "All Reviews" (`/reviews/index.html`)

### 4d. Content rendering rules

| Markdown element | HTML output |
|---|---|
| `## Heading` | `<Section id="..." title="..." icon="...">` |
| `### Subheading` | `<h3 className="text-xl font-semibold text-gray-800 mt-4 mb-2">` |
| Paragraph | `<p className="text-gray-700 leading-relaxed">` |
| `> blockquote` | `<Callout>` with amber left border |
| `- bullet list` | `<ul className="list-disc list-outside ml-5 space-y-1 text-gray-700">` |
| Tips/takeaways list | `<TipList items={[...]} />` inside amber `bg-amber-50` card |
| `**bold**` | `<B>` component |
| `[text](url)` | `<A href="...">` for external, plain `<a>` for internal |
| `---` divider | Already handled by Section boundaries — omit or use `<hr className="border-gray-200 my-6" />` |
| Image | `<Fig src="<filename>" alt="<brief description>" />` |
| Emoji | Preserve as-is in JSX |

**Image position rule**: Every image from the markdown must appear in the HTML between the exact same surrounding content. If an image appears between paragraph A and paragraph B in the markdown, it must appear between those same paragraphs in the JSX. This is intentional layout — do not reorder.

---
