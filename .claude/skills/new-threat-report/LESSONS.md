# Report visual lessons

Read before generating or changing report covers, evidence figures, or diagrams, including banner-only tasks. These lessons supplement `SKILL.md`; Form B figure rules still override Form A defaults. For lesson maintenance, follow the guidance in the repository-root `LESSONS.md`.

## Cover and template drift

- **Problem:** Newly invented covers drift from the site's established report style.
- **Prevention:** Use the shared Design E banner, `scripts/banner/banner.py --type report`, and keep the `split` template. Do not hand-draw a cover or reuse the old per-skill CTF `banner.py` for new work. Pass the full report title as `--title` with a short `--name`; a report banner with only the short name and no title reads as incomplete. Keep the safe area in mind: home and list cards crop from the top left.
- **Verification:** Inspect the generated image, then screenshot it in the report header and the home/list card crops at desktop and phone widths.

## Rendering and cropping

- **Problem:** Cropping, missing glyphs, colliding labels, or excess whitespace may only appear in the rendered page.
- **Prevention:** Keep evidence figures compact and crop to content. Use the generator's safe title area for covers and render visuals in page context.
- **Verification:** Inspect screenshots at desktop, phone (390px), and tablet (≤1024px) widths. Check text, labels, whitespace, and header/card crops; a successful image export alone is not sufficient.

## Evidence figure style

- **Problem:** Generic neon card grids look unlike the site's analyst work products.
- **Prevention:** Prefer analyst-style terminal excerpts or hand-drawn layouts. For Form B, keep log and script evidence in `pre.has-copy` code blocks rather than window-style images, as specified in `SKILL.md`.
- **Verification:** Compare the rendered figure with the appropriate existing report examples.

## Missing captions

- **Problem:** An `<img caption="...">` attribute does not render a caption.
- **Prevention:** Use `<figure>` with `<img>` and a `<figcaption>` in the new plain-HTML template.
- **Verification:** Confirm the caption is visible on the rendered page.

## Diagram theme: always white

- **Problem:** `render_diagram.mjs` used to force `S.theme="dark"` when the diagram JSON had no theme, so diagrams came out dark even when the author wants white. The author wants the white (light) theme for every diagram.
- **Prevention:** `render_diagram.mjs` now defaults `S.theme` to `"light"`. Keep it light. If a diagram JSON ever sets `"theme":"dark"` explicitly, that overrides; otherwise do not reintroduce a dark default.
- **Verification:** Render and screenshot the SVG. The background should be light (`#e3e7ec`) with white cards, not the dark `#0b1220` palette.
