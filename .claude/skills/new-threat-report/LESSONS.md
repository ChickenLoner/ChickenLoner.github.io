# Report visual lessons

Read before generating or changing report covers, evidence figures, or diagrams, including banner-only tasks. These lessons supplement `SKILL.md`; Form B figure rules still override Form A defaults. For lesson maintenance, follow the guidance in the repository-root `LESSONS.md`.

## Cover and template drift

- **Problem:** Newly invented covers drift from the site's established report style.
- **Prevention:** Reuse `banner.py` and the existing report chrome: title placement, badges, and corner brackets. Use the existing Qilin and LuminLoader reports as references rather than designing another variant.
- **Verification:** Inspect the generated image, then screenshot it in both the report header and the listing card.

## Rendering and cropping

- **Problem:** Cropping, missing glyphs, colliding labels, or excess whitespace may only appear in the rendered page.
- **Prevention:** Keep evidence figures compact and crop to content. Use the generator's safe title area for covers and render visuals in page context.
- **Verification:** Inspect screenshots at desktop, phone (390px), and tablet (≤1024px) widths. Check text, labels, whitespace, and header/card crops; a successful image export alone is not sufficient.

## Evidence figure style

- **Problem:** Generic neon card grids look unlike the site's analyst work products.
- **Prevention:** Prefer analyst-style terminal excerpts or hand-drawn layouts. For Form B, keep log and script evidence in the site's `CodeBlock` components rather than window-style images, as specified in `SKILL.md`.
- **Verification:** Compare the rendered figure with the appropriate existing report examples.

## Missing captions

- **Problem:** An `<img caption="...">` attribute does not render a caption.
- **Prevention:** Use the template's image component or `<figure>` with `<figcaption>`.
- **Verification:** Confirm the caption is visible on the rendered page.
