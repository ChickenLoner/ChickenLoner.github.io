/* Site export overlay. Shares node coordinates, connector geometry, and icons
   with the lab diagram editor; not loaded by the editor UI. */
function buildFleetSvg() {
  const b = bounds();
  const ink = '#17212f', muted = '#505e73', line = '#a6b1c2';
  const colors = { attack: '#af2f31', victim: '#245b9a', infra: '#52637e', external: '#9b620d', artifact: '#6751a5' };
  const sans = 'system-ui,sans-serif', mono = 'ui-monospace,Menlo,monospace';
  const text = (x, y, value, size, { align = 'start', color = ink, family = sans, weight = 400 } = {}) =>
    `<text x="${x}" y="${y}" text-anchor="${align}" fill="${color}" font-family="${family}" font-size="${size}" font-weight="${weight}">${esc(value)}</text>`;
  const rect = (x, y, w, h, fill, stroke = 'none', radius = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const wrapFull = (value, width) => wrap(value, Math.max(12, Math.floor(width / 8)), Number.MAX_SAFE_INTEGER);
  const edge = e => {
    const g = edgeGeom(e);
    if (!g) throw new Error(`Missing endpoint for ${e.id}`);
    const a = center(node(e.from)), z = center(node(e.to));
    const horizontal = Math.abs(z.x - a.x) >= Math.abs(z.y - a.y);
    const color = e.dash ? '#6e7785' : e.role === 'exfil' || e.role === 'c2' ? '#af2f31' : '#68758a';
    const label = [e.step, e.label].filter(Boolean).join(' ');
    return `<g data-id="${esc(e.id)}" data-k="edge"><path d="${g.d}" fill="none" stroke="${color}" stroke-width="2.6"${e.dash ? ' stroke-dasharray="7 5"' : ''} marker-end="url(#fleet-${color.slice(1)})"/>` +
      (label ? text(g.mx + (horizontal ? 0 : 13), g.my + (horizontal ? -10 : 5), label, 13,
        { align: horizontal ? 'middle' : 'start', color: muted, family: mono }) : '') + '</g>';
  };
  const card = n => {
    if (n.kind === 'title') {
      return text(n.x, n.y + 23, n.label, 28, {weight: 750}) +
        (n.sub ? text(n.x, n.y + 50, n.sub, 14, {color: muted, family: mono}) : '') +
        (n.tag ? text(n.x + n.w, n.y + 50, n.tag, 12, {align:'end', color:muted, family:mono}) : '') +
        `<path d="M${n.x} ${n.y + n.h}h${n.w}" stroke="${line}"/>`;
    }
    if (n.kind === 'phase') return text(n.x, n.y + 16, n.label, 15, {weight: 700, color: muted});
    if (n.kind === 'zone' || n.kind === 'lane') return renderNode(n, true);
    if (n.kind !== 'node' && n.kind !== 'proc') throw new Error(`Unsupported Fleet node kind: ${n.kind}`);
    const { x, y, w, h } = n, cx = x + w / 2, cy = y + 68;
    const color = colors[n.role] || colors.infra;
    const lines = wrapFull(n.sub, w - 18);
    if (lines.length > 2) throw new Error(`Shorten subtitle for ${n.label}: Fleet cards allow two lines`);
    const icon = ICONS[n.icon] ? iconSvg(n.icon, cx - 21, cy - 21, 42, color, 2.3) :
      phosIcon(n.icon, cx, cy, 42, color, '#fff') ||
      (ICON2.has(n.icon) ? ICON2.svg(n.icon, cx - 21, cy - 21, 42, color, color, '#fff') : null);
    if (!icon) throw new Error(`Missing icon ${n.icon} for ${n.label}`);
    return `<g data-id="${esc(n.id)}" data-k="${esc(n.kind)}">` + rect(x, y, w, h, '#fff', line, 11) +
      (n.badge ? `<circle cx="${x + 20}" cy="${y + 22}" r="12" fill="${color}"/>` +
        text(x + 20, y + 27, n.badge, 13, {align:'middle', color:'#fff', weight:750}) : '') +
      text(cx + (n.badge ? 9 : 0), y + 30, n.label, 17, {align:'middle', weight:700}) + icon +
      lines.map((label, idx) => text(cx, y + h - 15 - (lines.length - 1 - idx) * 15, label, 13,
        {align:'middle', color:muted, family:mono})).join('') + '</g>';
  };
  const markers = ['6e7785','af2f31','68758a'].map(c =>
    `<marker id="fleet-${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#${c}"/></marker>`).join('');
  const back = S.nodes.filter(n => n.kind === 'zone' || n.kind === 'lane');
  const front = S.nodes.filter(n => !back.includes(n));
  return `<svg xmlns="${NS}" width="${b.w}" height="${b.h}" viewBox="${b.x} ${b.y} ${b.w} ${b.h}">` +
    rect(b.x, b.y, b.w, b.h, '#eceff2') + `<defs>${markers}</defs>` + back.map(card).join('') +
    S.edges.map(edge).join('') + front.map(card).join('') + '</svg>\n';
}
