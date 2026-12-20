// Development preview only. Prefer meaningful parts over layout wrappers, and use
// visible text to tell repeated parts apart.
const text = (element) => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
const child = (element, selector) => text(element.querySelector(selector));
const quote = (value) => `“${value}”`;
const named = (kind, value) => value ? `${kind}: ${quote(value)}` : kind;
const snippet = (value) => value.length > 62 ? `${value.slice(0, 61).trimEnd()}…` : value;
const home = /^\/(index\.html)?$/.test(location.pathname);
const card = '.card, .item, .win, .lab-row';
const heading = 'h1, h2, h3, h4, h5, h6';

function withoutNumber(element) {
  const number = child(element, ':scope > span:first-child');
  const value = text(element);
  return /^\d+$/.test(number) && value.startsWith(number) ? value.slice(number.length).trim() : value;
}

function withoutCount(element) {
  const count = child(element, ':scope > .lab-tab-n, :scope > .lab-plat-n');
  const value = text(element);
  return count && value.endsWith(count) ? value.slice(0, -count.length).trim() : value;
}

function accessible(element) {
  const title = element.getAttribute('aria-labelledby')?.split(/\s+/)
    .map((id) => document.getElementById(id)).filter(Boolean).map(withoutNumber).filter(Boolean).join(' ');
  return element.getAttribute('aria-label') || title || '';
}

const parts = [
  ['.site-header, .soc-tb', 'Top bar'],
  ['.brand', 'Site name / home link'],
  ['.navlinks, .menu-panel', 'Main navigation'],
  ['.menu summary', 'Mobile menu button'],
  ['.crumbs, .soc-crumbs', 'Breadcrumb trail'],
  ['.hero', 'Intro banner (hero)'],
  ['.hero h1', 'Main headline'],
  ['.page-hero, .art-hero, .soc-page-hero', 'Page banner'],
  ['.page-hero > p, .dek, .soc-page-hero-sub', 'Subtitle'],
  ['.art-meta', 'Article details'],
  ['.art-meta > span', (e) => named('Detail', text(e))],
  ['.art-hero-review .cert-logo', 'Certification logo'],
  ['.cover-band', 'Article cover'],
  ['figure.cover', 'Cover figure'],
  ['.toc, .toc-mobile, .soc-article-toc', 'Table of contents'],
  ['.toc-mobile summary', 'Table of contents toggle'],
  ['.toc a, .toc-mobile a, .soc-article-toc a', (e) => named('Section link', withoutNumber(e))],
  ['.prose, .soc-article', 'Article body'],
  ['.takeaways', 'Key takeaways box'],
  ['.callout', (e) => named('Callout', child(e, '.lbl, .callout-title, h3, h4'))],
  ['.facts', 'Review facts'],
  ['.facts > div', (e) => named('Fact', child(e, 'dt'))],
  ['.facts dt', 'Fact name'],
  ['.facts dd', 'Fact value'],
  ['[data-review-field="stars"]', 'Star rating'],
  ['.list-bar', 'Results toolbar'],
  ['.filters, .lab-filters', 'Filters'],
  ['.lab-tab-n, .lab-plat-n', 'Lab count'],
  ['.filters button, .lab-filters button', (e) => named('Filter', withoutCount(e))],
  ['.list-bar .count, .lab-count', 'Results count'],
  ['.list-main #grid', 'Results grid'],
  ['.lab-rows', 'Lab results'],
  ['.lab-row-name', 'Lab name'],
  ['.lab-row-plat', (e) => named('Lab platform', text(e))],
  ['.role', 'Job title line'],
  ['.intro', 'Intro paragraph'],
  ['.winpill', 'Featured win link'],
  ['.hero-label', 'Featured credentials heading'],
  ['.hero-certs', 'Featured credentials row'],
  ['.socials', 'Social links'],
  ['.portrait', 'Portrait area'],
  ['.portrait-photo img', 'Profile photo'],
  ['.portrait-logo', 'Logo badge'],
  ['.stats-band', 'Stats strip'],
  ['.stat', (e) => named('Stat', child(e, 'span'))],
  ['.stat b', 'Number'],
  ['.stat span', 'Caption'],
  ['#portfolio', 'Portfolio'],
  ['.tabs, [role="tablist"]', (e) => named('Tabs', accessible(e))],
  ['[role="tab"]', (e) => named('Tab', withoutCount(e))],
  ['[role="tabpanel"]', (e) => accessible(e) || 'Tab section'],
  ['.sec-head', 'Section header'],
  ['.cards', 'Report and research cards'],
  ['.cards-2', 'Tool cards'],
  [card, (e) => named(e.matches('.lab-row') ? 'Lab row' : 'Card', child(e, `${heading}, .lab-row-name`))],
  ['.thumb, .item-cover', 'Cover image'],
  ['.kicker, .item-row, .item .meta, .win .row, .lab-row-meta', 'Card details line'],
  ['.wall', 'Credential grid'],
  ['.wall-head', 'Credential grid header'],
  ['.wall-head span', 'Credential grid note'],
  ['.bt', (e) => named('Credential tile', child(e, '.bt-name'))],
  ['.bt-img', 'Credential badge image'],
  ['.bt-issuer', 'Issuer label'],
  ['.bt-name', 'Credential name'],
  ['.bt-full', 'Full credential name'],
  ['.platform-chip', (e) => named('Platform tile', child(e, 'span'))],
  ['.places li', (e) => named('Placing', child(e, 'span'))],
  ['.pill, .lvl, .soc-diff', (e) => named('Badge', text(e))],
  ['.tag, .lab-tag', (e) => named('Tag', text(e))],
  ['.site-footer, .soc-ft, footer', 'Footer'],
  ['.site-footer .wrap > span', 'Footer credit'],
  ['h1', 'Page title'],
  ['h2, h3, h4, h5, h6', (e) => e.closest(card) ? 'Card title' : named('Heading', withoutNumber(e))],
  ['.prose p, .soc-article p', (e) => named('Paragraph', snippet(text(e)))],
  ['p', (e) => e.closest(card) ? 'Card description' : named('Text', snippet(text(e)))],
  ['figcaption', 'Figure caption'],
  ['figure', (e) => named('Figure', snippet(e.querySelector('img')?.alt || child(e, 'figcaption')))],
  ['.thumb img, .item-cover img', 'Image'],
  ['img, svg[role="img"]', (e) => named('Image', e.getAttribute('alt') || accessible(e))],
  ['video, audio, iframe', (e) => named('Embedded media', e.getAttribute('title'))],
  ['table', (e) => named('Table', child(e, 'caption'))],
  ['thead', 'Table header'],
  ['th, td', (e) => named(e.matches('th') ? 'Table heading' : 'Table cell', snippet(text(e)))],
  ['tr', (e) => named('Table row', snippet(child(e, 'th, td')))],
  ['li', (e) => named('List item', snippet(text(e)))],
  ['ul, ol', 'List'],
  ['pre', 'Code block'],
  ['blockquote', 'Quote block'],
  ['.btn, button, [role="button"]', (e) => named('Button', accessible(e) || text(e))],
  ['a[href]', (e) => named('Link', accessible(e) || text(e))],
  ['input:not([type="hidden"]), select, textarea', (e) => named('Input', accessible(e) || text(e.labels?.[0]) || e.getAttribute('placeholder'))],
  ['summary', (e) => named('Expand / collapse', text(e))],
  ['section, [role="region"]', (e) => named('Section', accessible(e) || child(e, heading) || e.id)],
  ['article', (e) => named('Article', child(e, heading))],
  ['nav', (e) => named('Navigation', accessible(e))],
  ['header', 'Header'],
  ['aside', (e) => named('Sidebar', accessible(e))],
  ['main', 'Main content'],
];

const selector = parts.map(([rule]) => rule).join(', ');
function label(element) {
  const [, name] = parts.find(([rule]) => element.matches(rule));
  return typeof name === 'function' ? name(element) : name;
}

function larger(element) {
  const part = element.parentElement?.closest(selector);
  if (part?.matches('li, ul, ol') && part.closest('.toc, .toc-mobile, .soc-article-toc')) return larger(part);
  return part;
}

function pathFor(element) {
  const path = [];
  for (let part = element; part; part = larger(part)) path.unshift(label(part));
  const page = home ? 'Homepage' : text(document.querySelector('h1')) || document.title || location.pathname;
  return [page, ...path].join(' → ');
}

const host = document.createElement('div');
host.id = 'local-inspector';
const shadow = host.attachShadow({ mode: 'open' });
shadow.innerHTML = `
  <style>
    :host { all: initial; position: fixed; inset: 0; overflow: clip; z-index: 10000; pointer-events: none;
      --ink: #edf5ff; --muted: #afc1d2; --line: #34475b; --mint: #7df1c1; --blue: #9cceff; }
    *, *::before { box-sizing: border-box; }
    [hidden] { display: none !important; }
    .panel { position: absolute; pointer-events: auto; inset: auto max(12px, env(safe-area-inset-right))
        max(12px, env(safe-area-inset-bottom)) auto; width: min(23rem, calc(100% - 24px));
      max-height: calc(100% - 24px); overflow: auto; overscroll-behavior: contain; padding: 14px;
      border: 1px solid var(--line); border-radius: 15px; color: var(--ink); background: #0e1b2b;
      box-shadow: 0 14px 48px #0006; font: 14px/1.45 system-ui, sans-serif; }
    .panel.top { top: max(12px, env(safe-area-inset-top)); bottom: auto; }
    header, .tools, .actions { display: flex; align-items: center; gap: 6px; }
    header { justify-content: space-between; }
    .title { margin: 0; font-size: 16px; font-weight: 750; }
    .title::before { content: ''; display: inline-block; width: 7px; height: 7px; margin: 0 8px 2px 1px;
      border-radius: 50%; background: var(--mint); }
    .browsing .title::before { background: var(--muted); }
    button, a { font: 650 12px/1.2 system-ui, sans-serif; color: var(--ink); padding: 7px 10px;
      min-height: 34px; border: 1px solid var(--line); border-radius: 7px; background: #182a3f; cursor: pointer; }
    a { display: inline-flex; align-items: center; text-decoration: none; }
    button:hover:not(:disabled), a:hover { border-color: var(--blue); }
    button:focus-visible, a:focus-visible, textarea:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
    button:disabled { opacity: .5; cursor: default; }
    .hint { margin: 8px 0 10px; color: var(--muted); font-size: 12px; }
    .selection { background: #091522; border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px;
      margin-bottom: 9px; overflow-wrap: anywhere; }
    .eyebrow { color: var(--mint); font: 700 10px/1.4 ui-monospace, monospace; letter-spacing: .11em; }
    .label { margin: 2px 0 0; font-size: 14px; font-weight: 700; }
    .path { margin: 2px 0 0; color: var(--muted); font-size: 11px; }
    .path:empty { display: none; }
    .actions { flex-wrap: wrap; }
    .copy { background: var(--mint); border-color: var(--mint); color: #0b231b; }
    .feedback { font-size: 11px; color: var(--mint); }
    textarea { width: 100%; margin-top: 8px; font: inherit; color: var(--ink); background: #091522; }
    .outline { position: absolute; border: 2px solid var(--mint); border-radius: 4px; box-shadow: 0 0 0 1px #102436;
      pointer-events: none; }
    .hover { border: 1px dashed var(--blue); background: #7fbfff14; }
    .tag { position: absolute; left: var(--tag-left); top: var(--tag-top); width: max-content;
      max-width: var(--tag-width); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font: 700 11px/20px ui-monospace, monospace; padding: 0 7px; border-radius: 4px;
      background: var(--mint); color: #091b25; }
    .hover .tag { background: var(--blue); }
    @media (max-width: 768px) {
      .panel { padding: 10px; }
      button, a { min-height: 44px; }
      .hint { margin: 5px 0 7px; }
    }
  </style>
  <div class="outline pinned" hidden aria-hidden="true"><span class="tag"></span></div>
  <div class="outline hover" hidden aria-hidden="true"><span class="tag"></span></div>
  <aside class="panel" aria-labelledby="inspector-title">
    <header>
      <h2 class="title" id="inspector-title">Inspect mode</h2>
      <div class="tools">
        <button class="mode" type="button">Browse</button>
        <button class="move" type="button" title="Move panel to top" aria-label="Move panel to top">↑</button>
        <a class="exit" aria-label="Exit Inspect Mode" href="/">Exit</a>
      </div>
    </header>
    <p class="hint"></p>
    <div class="selection" aria-live="polite">
      <div class="eyebrow">PINNED PART</div>
      <p class="label"></p>
      <p class="path"></p>
    </div>
    <div class="actions">
      <button class="copy" type="button">Copy label</button>
      <button class="larger" type="button">Larger part ↑</button>
      <span class="feedback" role="status"></span>
    </div>
    <textarea class="manual" readonly hidden aria-label="Label to copy" rows="2"></textarea>
  </aside>`;

const $ = (query) => shadow.querySelector(query);
const panel = $('.panel');
const mode = $('.mode');
const move = $('.move');
const copy = $('.copy');
const up = $('.larger');
const feedback = $('.feedback');
const manual = $('.manual');
const exit = $('.exit');
let picking = true;
let pinned = null;
let hovered = null;
let frame = 0;

function updateExit() {
  const url = new URL(location.href);
  url.searchParams.delete('inspect');
  exit.href = url.href;
}

function draw(outline, element) {
  const r = picking && element?.getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  outline.hidden = !r || !r.width || !r.height || r.bottom <= 0 || r.top >= height || r.right <= 0 || r.left >= width;
  if (outline.hidden) return;
  outline.style.left = `${r.left}px`;
  outline.style.top = `${r.top}px`;
  outline.style.width = `${r.width}px`;
  outline.style.height = `${r.height}px`;
  const left = Math.min(Math.max(r.left, 4), width - 100);
  outline.style.setProperty('--tag-left', `${left - r.left - 2}px`);
  outline.style.setProperty('--tag-top', `${r.top >= 24 ? -23 : Math.max(2, 4 - r.top)}px`);
  outline.style.setProperty('--tag-width', `${width - left - 4}px`);
  const tag = outline.firstElementChild;
  const name = label(element);
  if (tag.textContent !== name) tag.textContent = name;
}

function redraw() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    draw($('.pinned'), pinned);
    draw($('.hover'), hovered === pinned ? null : hovered);
  });
}

function pin(element) {
  pinned = element;
  hovered = null;
  $('.label').textContent = element ? label(element) : 'Nothing selected yet';
  $('.path').textContent = element ? pathFor(element) : '';
  copy.disabled = !element;
  up.disabled = !element || !larger(element);
  feedback.textContent = '';
  manual.hidden = true;
  if (element && matchMedia('(max-width: 768px)').matches) {
    const selected = element.getBoundingClientRect();
    const controls = panel.getBoundingClientRect();
    const center = (selected.top + selected.bottom) / 2;
    const room = controls.height + 12;
    const top = panel.classList.contains('top');
    if (center > controls.top && center < controls.bottom &&
        (top ? selected.bottom < innerHeight - room : selected.top > room)) dock(!top);
  }
  redraw();
}

function setMode(on) {
  picking = on;
  hovered = null;
  panel.classList.toggle('browsing', !on);
  mode.textContent = on ? 'Browse' : 'Pick parts';
  $('.hint').textContent = on
    ? 'Hover for a label. Click or tap to pin it.'
    : 'Browsing normally. Switch back to pick parts.';
  if (on && pinned && !pinned.getClientRects().length) pin(null);
  redraw();
}

function partAt(event) {
  return event.target instanceof Element && event.target !== host
    ? event.target.closest(selector) : null;
}

function keepPreview(event) {
  const link = event.target instanceof Element && event.target.closest('a[href]:not([download])');
  if (!link || link.getAttribute('href').startsWith('#') || !URL.canParse(link.href)) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || !/(?:\/|\.html?|\/[^./]+)$/i.test(url.pathname)) return;
  if (url.pathname === location.pathname && url.hash && !url.search) url.search = location.search;
  url.searchParams.set('inspect', '1');
  if (link.href !== url.href) link.href = url.href;
}

document.addEventListener('pointermove', (event) => {
  if (!picking || event.pointerType === 'touch') return;
  const part = partAt(event);
  if (part !== hovered) {
    hovered = part;
    redraw();
  }
});
document.addEventListener('pointerout', (event) => {
  if (!event.relatedTarget) {
    hovered = null;
    redraw();
  }
});
document.addEventListener('focusin', (event) => {
  if (picking && event.target.matches(':focus-visible')) {
    hovered = partAt(event);
    redraw();
  }
});
document.addEventListener('click', (event) => {
  if (!picking) {
    keepPreview(event);
    return;
  }
  const part = partAt(event);
  if (!part) return;
  event.preventDefault();
  event.stopPropagation();
  pin(part);
}, true);
for (const type of ['auxclick', 'contextmenu']) {
  document.addEventListener(type, (event) => { if (!picking) keepPreview(event); }, true);
}
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && picking && !event.defaultPrevented) setMode(false);
});

mode.addEventListener('click', () => setMode(!picking));
function dock(top) {
  panel.classList.toggle('top', top);
  move.textContent = top ? '↓' : '↑';
  move.title = `Move panel to ${top ? 'bottom' : 'top'}`;
  move.setAttribute('aria-label', move.title);
}
move.addEventListener('click', () => dock(!panel.classList.contains('top')));
exit.addEventListener('click', updateExit);
up.addEventListener('click', () => { if (pinned) pin(larger(pinned)); });
copy.addEventListener('click', async () => {
  if (!pinned) return;
  const selected = pinned;
  const value = pathFor(selected);
  try {
    await navigator.clipboard.writeText(value);
    if (pinned === selected) feedback.textContent = 'Copied!';
  } catch {
    if (pinned !== selected) return;
    manual.value = value;
    manual.hidden = false;
    manual.focus();
    manual.select();
    feedback.textContent = 'Copy the selected text.';
  }
});

document.addEventListener('scroll', redraw, { passive: true, capture: true });
document.addEventListener('load', redraw, true);
window.addEventListener('resize', redraw);
window.addEventListener('hashchange', updateExit);
document.body.append(host);
updateExit();
setMode(true);
pin(null);
