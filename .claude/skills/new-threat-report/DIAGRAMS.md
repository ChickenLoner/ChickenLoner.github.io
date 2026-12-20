# Report diagram reference

Read before creating or changing a report diagram. Also read `LESSONS.md` for visual checks. Use the selected form reference for which diagrams to produce and any form-specific layout requirements.

## Diagrams (lab diagram editor)

Built with `~/Documents/labs/agentic-DFIR-labs/lab-ops/diagrams/lab-diagram-editor.html`. Its state is JSON (`nodes`, `edges`); do not modify the editor file for site-specific styling. No em dashes or double hyphens in diagram text, and no "then" verb prefixes. Keep numbering separate from label text.

## Default for new or revised threat-report flows: GitHub C2 Fleet cards

Use [GitHub C2 Fleet, Figure 1](../../../assets/reports/github-c2-fleet-uncover/c2-flow.png) as the visual reference. The preferred format is a light grey canvas with white rounded cards, one centered icon per card, a short title and subtitle, and colored number badges on the main stages. This is **not** the standalone-pictogram style; keep existing figures in that style unless asked to migrate them. Evidence screenshots, terminal excerpts and cover images use their own conventions.

- Read left to right in short rows, usually three or four cards. Allow about 90–110 SVG units between cards, and use a vertical arrow or a clean elbow for row changes. Add short phase headings only when they help the reader. Don't connect independent modules just to fill space.
- Use solid arrows for relationships supported by the evidence; use dashed arrows for staged, failed, inferred or capability-only paths. State what the dashed path means in the subtitle or caption. If arrows only indicate chronology, say so; don't imply causation.
- Keep long explanations, raw addresses, and implementation details out of the cards. Check that text and arrowheads are legible when embedded; provide a full-size link for zooming on mobile.
- Save editable JSON with `"theme":"light"`, `"style":"card"` and `"exportStyle":"fleet"`. Put numbers in each node's `badge` field and use `"dash":true` on uncertain edges. Leave edge `step` empty when a card already carries the number. The editor retains these fields in JSON, but its own SVG button does not render the Fleet overlay.
- Back up existing sources and exports outside the public site before replacing them. Export the final SVG with the repository renderer, which uses the editor's routing and icons:

  ```sh
  slug=your-report-slug
  node .claude/skills/new-threat-report/render_diagram.mjs \
    "$HOME/Documents/labs/agentic-DFIR-labs/lab-ops/diagrams/lab-diagram-editor.html" \
    "assets/reports/$slug/workshop-diagram.json" "assets/reports/$slug/workshop-diagram.svg"
  ```

## Legacy editor exports

Practical limits:
- The editor truncates long labels with an ellipsis. At node width 220 keep labels near 20 characters and subs near 26; at width 250, 22 and 28.
- Edge labels clip in tight gaps: leave about 100px between columns for short labels ("submit", "run").
- Elbow routing between non-adjacent nodes crosses other nodes. Prefer straight horizontal edges in one row and vertical edges to a second row. If a long diagonal edge is needed, move the node instead of adding bends.
- Defang IPs. Render to an image and look for truncation before publishing (qlmanage crops non-square SVGs, so pad to a square viewBox for the check).
- Use a zone per trust boundary (browser, backend, toolchain). For Form A, skip the legend on the second diagram; the first already has one.

For Form A, save as `assets/reports/<slug>/workshop-diagram.svg` and `component-diagram.svg` with their `.json` beside them, and embed each SVG as `<figure><img src="…" alt="…" loading="lazy"><figcaption><b>…</b>…</figcaption></figure>` (the shared `site.css` scales images to the prose column; link the full-size SVG as well when labels need zooming).
