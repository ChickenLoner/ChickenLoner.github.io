# Report diagram reference

Read before creating or changing a report diagram. Also read `LESSONS.md` for visual checks. Use the selected form reference for which diagrams to produce and any form-specific layout requirements.

## Diagrams (lab diagram editor)

Built with `~/Documents/labs/agentic-DFIR-labs/lab-ops/diagrams/lab-diagram-editor.html`. Its state is JSON (`nodes`, `edges`); to generate headlessly, write the JSON and run the editor's own `buildSvg()` against it (a Node `vm` run with a stub DOM works; do not modify the editor file). Rules from that repo's CLAUDE.md apply: no em dashes or double hyphens in diagram text, no "then" verb prefixes, step numbers go in the edge `step` field, not in labels.

Practical limits:
- The editor truncates long labels with an ellipsis. At node width 220 keep labels near 20 characters and subs near 26; at width 250, 22 and 28.
- Edge labels clip in tight gaps: leave about 100px between columns for short labels ("submit", "run").
- Elbow routing between non-adjacent nodes crosses other nodes. Prefer straight horizontal edges in one row and vertical edges to a second row. If a long diagonal edge is needed, move the node instead of adding bends.
- Defang IPs. Render to an image and look for truncation before publishing (qlmanage crops non-square SVGs, so pad to a square viewBox for the check).
- Use a zone per trust boundary (browser, backend, toolchain). For Form A, skip the legend on the second diagram; the first already has one.

For Form A, save as `assets/reports/<slug>/workshop-diagram.svg` and `component-diagram.svg` with their `.json` beside them, and embed each SVG as `<figure><img src="…" alt="…" loading="lazy"><figcaption><b>…</b>…</figcaption></figure>` (the shared `site.css` scales images to the prose column; link the full-size SVG as well when labels need zooming).
