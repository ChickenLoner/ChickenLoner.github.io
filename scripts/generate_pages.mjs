/**
 * Generates the data-driven pages in the design E layout:
 *   /index.html, /reviews/index.html, /research/index.html, /reports/index.html
 *
 * Content comes from data/*.json. data/display.json holds design-only ordering,
 * short labels and card copy; missing entries fall back to the source data.
 *
 * Dependency-free: Node built-ins only. Run with:
 *   node scripts/generate_pages.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readJson(file) {
  const raw = readFileSync(path.join(ROOT, 'data', file), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

const certs = readJson('certifications.json');
const labs = readJson('labs.json');
const achievements = readJson('achievements.json');
const reports = readJson('reports.json');
const research = readJson('research.json');
const reviews = readJson('reviews.json');
const social = readJson('social.json');
const display = readJson('display.json');

const SITE = 'https://chicken0248.fyi';
const HOME_JSONLD = `
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://chicken0248.fyi/#person",
      "name": "Chicken0248",
      "url": "https://chicken0248.fyi/",
      "image": "https://chicken0248.fyi/chicken0248.png",
      "jobTitle": "DFIR & Blue Team Security Professional",
      "description": "Chicken0248: Cybersecurity professional specializing in DFIR, SOC, and Blue Team. Sharing incident and threat reports, security research, certification reviews, and lab writeups.",
      "sameAs": [
        "https://github.com/ChickenLoner",
        "https://www.linkedin.com/in/warawut-manosong",
        "https://x.com/Chicken_0248",
        "https://medium.com/@chaoskist"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://chicken0248.fyi/#website",
      "url": "https://chicken0248.fyi/",
      "name": "Chicken0248",
      "description": "Chicken0248: Cybersecurity professional specializing in DFIR, SOC, and Blue Team. Sharing incident and threat reports, security research, certification reviews, and lab writeups.",
      "publisher": {
        "@id": "https://chicken0248.fyi/#person"
      }
    }
  ]
}
</script>`;
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MONTHS_TITLE = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_INDEX = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

const esc = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#x27;');

function assetUrl(value) {
  if (!value) return '';
  let url = value.startsWith('./') ? value.slice(1) : value;
  if (!url.startsWith('/')) url = '/' + url;
  try { return encodeURI(decodeURI(url)); } catch { return encodeURI(url); }
}

function splitDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return null;
  return { y: Number(m[1]), m: Number(m[2]) - 1, d: Number(m[3]) };
}

function formatDMY(iso) {
  const p = splitDate(iso);
  return p ? `${p.d} ${MONTHS[p.m]} ${p.y}` : '';
}

function formatMDY(iso) {
  const p = splitDate(iso);
  return p ? `${MONTHS[p.m]} ${p.d}, ${p.y}` : '';
}

function formatMonthYear(iso) {
  const p = splitDate(iso);
  return p ? `${MONTHS_TITLE[p.m]} ${p.y}` : '';
}

function reviewDateValue(date) {
  const m = /^([A-Za-z]+)\s+(\d{4})$/.exec(date || '');
  if (!m) return 0;
  return Number(m[2]) * 12 + (MONTH_INDEX[m[1].toLowerCase()] ?? 0);
}

function reviewDateLabel(date) {
  const m = /^([A-Za-z]+)\s+(\d{4})$/.exec(date || '');
  if (!m) return esc(date || '');
  const i = MONTH_INDEX[m[1].toLowerCase()] ?? 0;
  return `${MONTHS[i]} ${m[2]}`;
}

function numberWord(n) {
  const words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  return words[n] ?? String(n);
}

const score5 = (lab) => lab && lab.rating ? lab.rating / (lab.rating_scale || 5) * 5 : 0;
const ratingText = (lab) => {
  if (!lab || !lab.rating) return '';
  return '★ ' + score5(lab).toFixed(1);
};

function certCode(name) {
  const override = display.certifications?.codeOverrides?.[name];
  if (override) return override;
  if (name.includes(' - ')) return name.split(' - ', 2)[0];
  if (name.startsWith('CompTIA ')) return name.slice('CompTIA '.length);
  if (name.startsWith('Cyber5w Certified ')) return name.slice('Cyber5w Certified '.length);
  if (name.startsWith('Cyber5w ')) return name.slice('Cyber5w '.length);
  return name;
}

function certIssuer(cert) {
  const meta = display.certifications?.issuers?.[cert.issuer];
  if (meta) return meta;
  return {
    short: cert.issuer,
    class: 'iss-' + cert.issuer.toLowerCase().replace(/[^a-z0-9]+/g, ''),
  };
}

function certFullName(cert) {
  return cert.name.includes(' - ') ? cert.name.split(' - ').slice(1).join(' - ') : '';
}

function certHref(cert) {
  // The design uses the bare verification URLs; the JSON keeps credential
  // fragments such as #acc.MyOuLR5C for other uses.
  return (cert.url || '').split('#')[0];
}

function labHref(lab) {
  // The design links to the Sherlock page without its UI tab parameter.
  return (lab.link || '').replace(/\?tab=play_sherlock$/, '');
}

function slugFromUrl(url) {
  const parts = (url || '').replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  const last = parts[parts.length - 1] || '';
  if (/\.html?$/i.test(last)) return parts[parts.length - 2] || last.replace(/\.html?$/i, '');
  return last;
}

/* ── Shared page shell ─────────────────────────────────────────────────── */

const SOCIAL_ICONS = {
  github: {
    label: 'GitHub',
    path: 'M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.7 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 23.5 12C23.5 5.7 18.3.5 12 .5z',
  },
  linkedin: {
    label: 'LinkedIn',
    path: 'M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.5V9h3.6v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z',
  },
  'twitter/x': {
    label: 'X',
    path: 'M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.9 2.3h7l4.8 6.4 5.5-6.4zm-1.2 17.9h1.9L7 4.2H5z',
  },
  'blog/medium': {
    label: 'Medium',
    path: 'M13.5 12a6.75 6.75 0 1 1-13.5 0 6.75 6.75 0 0 1 13.5 0zm7.4 0c0 3.5-1.5 6.4-3.4 6.4s-3.4-2.9-3.4-6.4 1.5-6.4 3.4-6.4 3.4 2.9 3.4 6.4zM24 12c0 3.2-.5 5.7-1.2 5.7s-1.2-2.6-1.2-5.7.5-5.7 1.2-5.7S24 8.8 24 12z',
  },
};

function socialLinks() {
  return social.map((entry) => {
    const icon = SOCIAL_ICONS[String(entry.platform).toLowerCase()];
    const label = icon ? icon.label : entry.platform;
    const pathData = icon ? icon.path : '';
    return `<a class="icon-btn" href="${esc(entry.url)}">${pathData ? `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${pathData}"/></svg>` : ''}<span class="sr-only">${esc(label)}</span></a>`;
  }).join('');
}

const NAV = [
  { key: 'reports', label: 'Reports', href: '/reports/index.html' },
  { key: 'research', label: 'Research', href: '/research/index.html' },
  { key: 'reviews', label: 'Reviews', href: '/reviews/index.html' },
  { label: 'Labs', href: '/#labs' },
  { label: 'Certifications', href: '/#certifications' },
];

function navLinks(active, mobile = false) {
  return NAV.map((item) =>
    `<a href="${item.href}"${item.key === active ? ' aria-current="page"' : ''}>${item.label}</a>`
  ).join('');
}

function siteHeader(active = '') {
  return `<header class="site-header">
      <a class="brand" href="/">Chicken0248<span>.</span></a>
      <div class="header-right">
        <nav class="navlinks" aria-label="Main">${navLinks(active)}</nav>
        <a class="btn btn-ink" href="mailto:mr.warawut@chicken0248.fyi">Contact</a>
        <details class="menu">
          <summary class="icon-btn" aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg></summary>
          <nav class="menu-panel" aria-label="Main (mobile)">${navLinks(active, true)}</nav>
        </details>
      </div>
    </header>`;
}

function head({ title, description, canonical, extra = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="icon" href="/chicken0248.png" type="image/png">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Chicken0248">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/chicken0248.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@Chicken_0248">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}/chicken0248.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/site.css">
<script src="/assets/js/site.js" defer></script>${extra}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>`;
}

function footer() {
  return `<footer class="site-footer">
  <div class="wrap">
    <span>Built by Warawut Manosong</span>
    <a href="mailto:mr.warawut@chicken0248.fyi">mr.warawut@chicken0248.fyi</a>
  </div>
</footer>
</body>
</html>
`;
}

/* ── Home helpers ─────────────────────────────────────────────────────── */

const certsByCode = new Map(certs.map((cert) => [certCode(cert.name), cert]));
const certFeatured = display.certifications?.featured ?? [];
const certBig = display.certifications?.big ?? '';
const certNoLink = new Set(display.certifications?.noLink ?? []);

function orderedCerts() {
  const ordered = [];
  const seen = new Set();
  for (const code of display.certifications?.order ?? []) {
    const cert = certsByCode.get(code);
    if (cert && !seen.has(cert)) { ordered.push(cert); seen.add(cert); }
  }
  for (const cert of certs) {
    if (!seen.has(cert)) { ordered.push(cert); seen.add(cert); }
  }
  return ordered;
}

function heroCert(cert, index) {
  const code = certCode(cert.name);
  const label = code === certBig && certFullName(cert) ? `${code} · ${certFullName(cert)}` : code;
  const href = certHref(cert) || '#';
  return `<a class="btn btn-ghost${index === 0 ? ' is-main' : ''}" href="${esc(href)}">${esc(label)}</a>`;
}

function thumbMarkup(config, fallbackCover) {
  if (!config) {
    return `<div class="thumb thumb-cover"><img src="${esc(assetUrl(fallbackCover))}" alt="" loading="lazy"></div>`;
  }
  if (config.type === 'chain') {
    return `<div class="thumb thumb-chain"><p class="thumb-label">${esc(config.label)}</p><ol>${(config.steps ?? []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>`;
  }
  if (config.type === 'net') {
    const nodes = [[50, 40], [90, 165], [35, 110], [270, 45], [285, 125], [230, 170], [150, 25], [210, 22], [120, 180]];
    const lines = nodes.map(([x, y]) => `<line x1="160" y1="100" x2="${x}" y2="${y}"/>`).join('');
    const circles = nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join('');
    return `<div class="thumb thumb-net"><svg viewBox="0 0 320 200" width="100%" height="100%" aria-hidden="true">
            <g stroke="#94a3b8" stroke-width="1.2" opacity=".8">${lines}</g>
            <g class="node">${circles}</g>
            <circle cx="160" cy="100" r="26" class="hub"/>
            <text x="160" y="105" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#fff">C2</text>
          </svg><span class="count-badge">${esc(config.badge ?? '')}</span></div>`;
  }
  if (config.type === 'time') {
    return `<div class="thumb thumb-time"><p class="thumb-label">${esc(config.label)}</p>
            <div class="track" aria-hidden="true"><div class="rail"></div><div class="run"></div><div class="dot start"></div><div class="dot end"></div><span class="lbl start">${esc(config.start)}</span><span class="lbl end">${esc(config.end)}</span></div>
            <p class="note">${esc(config.note)}</p></div>`;
  }
  return `<div class="thumb thumb-cover"><img src="${esc(assetUrl(fallbackCover))}" alt="" loading="lazy"></div>`;
}

function homeReportCard(item, isReport) {
  const slug = item.slug || slugFromUrl(item.url);
  const cfg = display.home?.reportCards?.[slug] ?? {};
  const title = cfg.title || item.title;
  const blurb = cfg.blurb || item.subtitle || item.summary || '';
  const date = isReport ? (item.report_date || item.date) : item.date;
  const kicker = `${isReport ? 'REPORT' : 'RESEARCH'} · ${formatDMY(date)}`;
  return `<a class="card" href="${esc(item.url)}">
          ${thumbMarkup(cfg.thumb, item.cover)}
          <p class="kicker">${esc(kicker)}</p>
          <h3>${esc(title)}</h3>
          <p>${esc(blurb)}</p>
        </a>`;
}

const mainPlatformNames = (display.home?.platforms ?? [])
  .map((p) => p.name)
  .filter((name) => name !== 'CTF challenges');
const mainPlatforms = new Set(mainPlatformNames);
const ctfLabs = labs.filter((l) => l.type === 'lab' && !mainPlatforms.has(l.platform));

function homeLabsPanel() {
  const platformChips = (display.home?.platforms ?? []).map((p) => {
    const count = p.name === 'CTF challenges'
      ? ctfLabs.length
      : labs.filter((l) => l.type === 'lab' && l.platform === p.name).length;
    return `<a class="platform-chip" href="${esc(p.href)}"><b>${count}</b><span>${esc(p.name)}</span>${p.small ? `<small>${esc(p.small)}</small>` : ''}</a>`;
  }).join('\n        ');

  const rated = labs.filter((l) => l.type === 'lab' && l.rating);
  const avg = rated.length ? (rated.reduce((sum, l) => sum + score5(l), 0) / rated.length).toFixed(1) : '';

  const orderedTitles = display.home?.labs?.order ?? [];
  const topics = display.home?.labs?.topics ?? {};
  const newLabs = new Set(display.home?.labs?.new ?? []);
  const byTitle = new Map(labs.filter((l) => l.type === 'lab' && mainPlatforms.has(l.platform)).map((l) => [l.title, l]));
  const orderedLabs = [];
  const used = new Set();
  for (const title of orderedTitles) {
    const lab = byTitle.get(title);
    if (lab && !used.has(lab)) { orderedLabs.push(lab); used.add(lab); }
  }
  for (const lab of byTitle.values()) {
    if (!used.has(lab)) orderedLabs.push(lab);
  }

  const labCards = orderedLabs.map((lab) => {
    const isNew = newLabs.has(lab.title) || (!lab.rating && lab.latest);
    const metaRight = isNew ? '<span>New</span>' : `<span><b>${esc(ratingText(lab))}</b></span>`;
    const diff = (lab.difficulty || '').toLowerCase();
    const diffLabel = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }[diff] || (diff ? diff[0].toUpperCase() + diff.slice(1) : '');
    const diffClass = { easy: 'lvl-beginner', medium: 'lvl-intermediate', hard: 'lvl-advanced' }[diff] || 'lvl-intermediate';
    const desc = topics[lab.title] || (lab.tags ?? []).slice(0, 3).join(' · ');
    return `<a class="item" href="${esc(labHref(lab))}">
          <div class="item-row meta"><span>${esc(lab.platform)}</span>${metaRight}</div>
          <h3 class="ttl">${esc(lab.title)}</h3>
          <p class="desc">${esc(desc)}</p>
          ${diffLabel ? `<span class="lvl ${diffClass}">${esc(diffLabel)}</span>` : ''}
        </a>`;
  }).join('');

  return `<div class="panel" role="tabpanel" id="panel-labs" aria-labelledby="tab-labs" hidden>
      <div class="sec-head">
        <div><h2>Labs I've built</h2><p>Each lab is built around a full attack chain, with the evidence left behind for you to investigate.${avg ? ` Rated ${avg} out of 5 on average by the people who played them.` : ''}</p></div>
        <a class="link-ink" href="https://ctf.chicken0248.fyi">${ctfLabs.length} CTF challenges ↗</a>
      </div>
      <div class="grid-4">
        ${platformChips}
      </div>
      <div class="grid-3 list mt-28">${labCards}</div>
    </div>`;
}

function certTile(cert) {
  const code = certCode(cert.name);
  const issuer = certIssuer(cert);
  const linked = Boolean(cert.url) && !certNoLink.has(code);
  const classes = ['bt', issuer.class];
  if (certFeatured.includes(code)) classes.push('is-featured');
  if (code === certBig) classes.push('is-big');
  const tag = linked ? 'a' : 'div';
  const href = linked ? ` href="${esc(certHref(cert))}"` : '';
  const topLink = linked
    ? '<span aria-hidden="true">↗</span>'
    : '<span class="bt-nolink">NO LINK</span>';
  const issuerLabel = esc(issuer.short).replace(/\.com$/, '<wbr>.com');
  const imgClass = `bt-img${cert.issuer === 'HackTheBox' ? ' plate' : ''}`;
  const full = certFullName(cert);
  return `<${tag} class="${classes.join(' ')}"${href}><div class="bt-top"><span class="bt-issuer">${issuerLabel}</span>${topLink}</div><img class="${imgClass}" src="${esc(assetUrl(cert.badge))}" alt="${esc(code)} badge" loading="lazy"><div><div class="bt-name">${esc(code)}</div>${code === certBig && full ? `<div class="bt-full">${esc(full)}</div>` : ''}</div></${tag}>`;
}

function placementRank(item) {
  const m = /(\d+)/.exec(item.placement || '');
  return m ? Number(m[1]) : 999;
}

function homeWins() {
  const winners = achievements.filter((a) => a.category === 'competition' && a.placement === 'Winner');
  const cards = winners.map((a) => {
    const view = display.home?.wins?.[a.name];
    const title = view?.title ?? a.name;
    const line = view?.line ?? [a.organizer, a.team ? `team ${a.team}` : ''].filter(Boolean).join(' · ');
    return `<div class="win"><div class="row"><span>${esc(a.year)}</span><b>WINNER</b></div><h3>${esc(title)}</h3><p>${esc(line)}</p></div>`;
  }).join('');
  const places = achievements
    .filter((a) => a.category === 'competition' && a.placement !== 'Winner')
    .map((a, i) => ({ a, i }))
    .sort((x, y) => placementRank(x.a) - placementRank(y.a) || x.i - y.i)
    .map(({ a }) => {
      const label = (a.placement || '').replace(/\s*Place$/i, '');
      const text = display.home?.podiums?.[a.name]
        ?? `${a.name.replace(/\s+—\s+/g, ', ')}${a.organizer && !a.name.includes(a.organizer) ? `, ${a.organizer}` : ''}`;
      return `<li><b>${esc(label)}</b><span>${esc(text)}</span></li>`;
    }).join('');
  return `<div class="panel" role="tabpanel" id="panel-achievements" aria-labelledby="tab-achievements" hidden>
      <div class="sec-head"><div><h2>Achievements</h2><p>${numberWord(winners.length)} wins across Splunk, HackTheBox and national CTFs.</p></div></div>
      <div class="wins">${cards}</div>
      <h3 class="sub-h">Podiums and placings</h3>
      <ul class="places">${places}</ul>
    </div>`;
}

function homeTalks() {
  const talks = achievements
    .filter((a) => a.category === 'talk')
    .map((a, i) => ({ a, i }))
    .sort((x, y) => Number(y.a.year || 0) - Number(x.a.year || 0) || x.i - y.i)
    .map(({ a }) => a);
  const cards = talks.map((talk) => {
    const isCo = talk.role === 'Co-Speaker';
    const title = display.home?.talkTitles?.[talk.name] ?? talk.name;
    const lines = [];
    if (talk.event) lines.push(talk.event);
    if (talk.segment) lines.push(talk.segment);
    if (Array.isArray(talk.cospeakers) && talk.cospeakers.length) lines.push('with ' + talk.cospeakers.join(', '));
    const link = talk.url
      ? `<div><a class="btn btn-navy" href="${esc(talk.url)}">${/youtube\.com|youtu\.be/i.test(talk.url) ? 'Watch ↗' : 'Slides ↗'}</a></div>`
      : '';
    return `<div class="item">
          <div class="item-row"><span class="pill ${isCo ? 'pill-line' : 'pill-ink'}">${isCo ? 'Co-speaker' : 'Speaker'}</span><span class="meta">${esc(talk.year)}</span></div>
          <h3 class="ttl">${esc(title)}</h3>
          ${lines.map((line) => `<p class="desc">${esc(line)}</p>`).join('')}${link}
        </div>`;
  }).join('');
  return `<div class="panel" role="tabpanel" id="panel-talks" aria-labelledby="tab-talks" hidden>
      <div class="sec-head"><div><h2>Talks</h2><p>${numberWord(talks.length)} sessions with Thai security communities, HackTheBox meetups and universities.</p></div></div>
      <div class="grid-3">${cards}</div>
    </div>`;
}

function homePage() {
  const labCount = labs.filter((l) => l.type === 'lab').length;
  const wins = achievements.filter((a) => a.category === 'competition' && a.placement === 'Winner').length;
  const talks = achievements.filter((a) => a.category === 'talk').length;
  const reportsSorted = [...reports].sort((a, b) => String(b.report_date || b.date).localeCompare(String(a.report_date || a.date)));
  const researchSorted = [...research].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const homeCards = [
    ...reportsSorted.slice(0, 2).map((r) => homeReportCard(r, true)),
    ...(researchSorted[0] ? [homeReportCard(researchSorted[0], false)] : []),
  ].join('\n        ');
  const tools = (display.home?.tools ?? []).map((tool) => {
    const lab = labs.find((l) => l.title === tool.title);
    const href = lab?.link || tool.href || '#';
    return `<a class="card card-tool" href="${esc(href)}"><span class="mono-tile${tool.alt ? ' alt' : ''}" aria-hidden="true">${esc(tool.initials)}</span><div><h4>${esc(tool.title)}</h4><p>${esc(tool.blurb)}</p></div></a>`;
  }).join('\n        ');
  const title = 'Warawut Manosong · DFIR Analyst';
  const description = `DFIR analyst, blue team operator and threat hunter. Reports, labs built around full attack chains, and ${certs.length} certifications.`;
  return `${head({ title, description, canonical: `${SITE}/`, extra: HOME_JSONLD })}
<header class="dark hero-band">
  <div class="glow glow-home" aria-hidden="true"></div>
  <div class="wrap">
    ${siteHeader()}
    <div class="hero">
      <div>
        <h1>I'm Warawut Manosong</h1>
        <p class="role">DFIR Analyst · Blue Team Operator · Threat Hunter</p>
        <p class="intro">I investigate intrusions, hunt for threats and write up what I find. I also build labs around full attack chains, so blue teams can practise on the techniques red teams use.</p>
        <a class="winpill" href="#achievements"><span class="pill pill-gold">WINNER</span>${esc(display.hero?.winnerText ?? '')}</a>
        <p class="hero-label">CERTIFIED</p>
        <div class="hero-certs">${certFeatured.map((code) => {
          const cert = certsByCode.get(code);
          return cert ? heroCert(cert, certFeatured.indexOf(code)) : '';
        }).join('')}</div>
        <div class="hero-actions">
          <a class="btn btn-white" href="#reports">See my work</a>
          <div class="socials">${socialLinks()}</div>
        </div>
      </div>
      <div class="portrait">
        <div class="portrait-frame">
          <div class="portrait-photo"><img src="/assets/img/face.jpg" alt="Warawut Manosong" width="520" height="520"></div>
          <img class="portrait-logo" src="/assets/img/logo.png" alt="Chicken0248 logo" width="200" height="200">
        </div>
      </div>
    </div>
  </div>
</header>
<main id="main">
<section class="stats-band" aria-label="At a glance">
  <div class="wrap stats">
    <div class="stat"><b>${labCount}</b><span>labs built</span></div>
    <div class="stat"><b>${certs.length}</b><span>certifications</span></div>
    <div class="stat"><b>${wins}</b><span>competition wins</span></div>
    <div class="stat"><b>${talks}</b><span>talks given</span></div>
  </div>
</section>
<section class="section" id="portfolio" aria-label="Portfolio">
  <div class="wrap">
    <div class="tabs" role="tablist" aria-label="Portfolio sections"><button role="tab" id="tab-reports" aria-controls="panel-reports" data-hash="reports" aria-selected="true" tabindex="0">Reports</button><button role="tab" id="tab-labs" aria-controls="panel-labs" data-hash="labs" aria-selected="false" tabindex="-1">Labs</button><button role="tab" id="tab-certifications" aria-controls="panel-certifications" data-hash="certifications" aria-selected="false" tabindex="-1">Certifications</button><button role="tab" id="tab-achievements" aria-controls="panel-achievements" data-hash="achievements" aria-selected="false" tabindex="-1">Achievements</button><button role="tab" id="tab-talks" aria-controls="panel-talks" data-hash="talks" aria-selected="false" tabindex="-1">Talks</button></div>

    <div class="panel" role="tabpanel" id="panel-reports" aria-labelledby="tab-reports">
      <div class="sec-head">
        <div><h2>Reports and research</h2><p>Threat research and forensic findings, written up end to end.</p></div>
        <div class="links"><a class="link-ink" href="/reports/index.html">All reports ↗</a><a class="link-ink" href="/research/index.html">All research ↗</a></div>
      </div>
      <div class="cards">
        ${homeCards}
      </div>
      <h3 class="sub-h">Tools I've built</h3>
      <div class="cards-2">
        ${tools}
      </div>
    </div>

    ${homeLabsPanel()}

    <div class="panel" role="tabpanel" id="panel-certifications" aria-labelledby="tab-certifications" hidden>
      <div class="sec-head">
        <div><h2>Certifications</h2><p>The ones closest to my day-to-day DFIR work first.</p></div>
        <a class="link-ink" href="/reviews/index.html">Read my ${reviews.length} exam reviews ↗</a>
      </div>
      <div class="wall-head"><h3 class="sub-h-sm">All ${certs.length} credentials</h3><span>Ringed tiles are the five I lean on most. ↗ opens the verification page.</span></div>
      <div class="wall">${orderedCerts().map(certTile).join('')}</div>
    </div>

    ${homeWins()}

    ${homeTalks()}
  </div>
</section>
</main>
${footer()}`;
}

/* ── List pages ───────────────────────────────────────────────────────── */

function listPage({ title, description, active, crumb, h1, heroText, stats, filters, filterLabel, noun, cards, gridClass }) {
  const filterButtons = filters.map((f, i) =>
    `<button type="button" data-filter="${esc(f.value)}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(f.label)}</button>`
  ).join('');
  const statsHtml = stats.map((s) => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('');
  return `${head({ title, description, canonical: `${SITE}/${active === 'reports' ? 'reports' : active === 'research' ? 'research' : 'reviews'}/` })}
<header class="dark hero-band">
  <div class="glow glow-page" aria-hidden="true"></div>
  <div class="wrap">
    ${siteHeader(active)}
    <div class="page-hero">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span aria-current="page">${esc(crumb)}</span></nav>
      <h1>${esc(h1)}</h1>
      <p>${esc(heroText)}</p>
    </div>
  </div>
</header>
<main id="main">
<section class="stats-band" aria-label="At a glance"><div class="wrap stats stats-3">${statsHtml}</div></section>
<div class="wrap list-main">
  <div class="list-bar">
    <div class="filters" role="group" aria-label="Filter by ${esc(filterLabel)}" data-target="grid" data-count="count" data-noun="${esc(noun)}">${filterButtons}</div>
    <p class="count" id="count" aria-live="polite">Showing ${stats[0].value} of ${stats[0].value} ${esc(noun)}</p>
  </div>
  <div class="${gridClass}" id="grid">
    ${cards}
  </div>
</div>
</main>
${footer()}`;
}

function reviewsPage() {
  const sorted = reviews
    .map((review, i) => ({ review, i }))
    .sort((a, b) => reviewDateValue(b.review.date) - reviewDateValue(a.review.date) || a.i - b.i)
    .map(({ review }) => review);
  const rated = sorted.filter((r) => typeof r.rating === 'number' && r.rating > 0);
  const average = rated.length ? (rated.reduce((sum, r) => sum + r.rating, 0) / rated.length).toFixed(1) : '—';
  const high = sorted.filter((r) => typeof r.rating === 'number' && r.rating >= 4.5).length;

  const cards = sorted.map((review) => {
    const slug = slugFromUrl(review.url);
    const view = display.reviews?.[slug] ?? {};
    const matchedCert = certs.find((c) => assetUrl(c.badge) === assetUrl(review.image));
    const issuer = view.issuer || (matchedCert ? certIssuer(matchedCert).short.toUpperCase() : '');
    const tags = view.tags || (review.tags || []).slice(2, 4);
    const badgeSrc = view.badge || review.image;
    const badgeLabel = view.label || (matchedCert ? certCode(matchedCert.name) : slug.toUpperCase());
    const badge = badgeSrc ? `<div class="cert-logo has-img"><img${issuer === 'HACKTHEBOX' ? ' class="plate"' : ''} src="${esc(assetUrl(badgeSrc))}" alt="${esc(badgeLabel)} badge" loading="lazy"></div>` : '';
    const rating = typeof review.rating === 'number' ? `★ ${review.rating.toFixed(1)}` : '—';
    const difficulty = review.difficulty || 'Intermediate';
    return `<a class="item" href="${esc(review.url)}" data-cat="${esc(difficulty)}">
      <div class="rv">${badge}<div><div class="meta">${esc(issuer)} · ${reviewDateLabel(review.date)}</div><div class="item-row start"><b>${esc(rating)}</b><span class="lvl lvl-${difficulty.toLowerCase()}">${esc(difficulty)}</span></div></div></div>
      <h3 class="ttl">${esc(review.title)}</h3>
      <div class="tags">${tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>
    </a>`;
  }).join('');

  return listPage({
    title: 'Reviews · Chicken0248',
    description: 'Honest exam reviews across SOC, DFIR, red team and penetration testing. Each one covers how I prepared, what the exam was like and who it suits.',
    active: 'reviews',
    crumb: 'Reviews',
    h1: 'Certification reviews',
    heroText: 'Honest exam reviews across SOC, DFIR, red team and penetration testing. Each one covers how I prepared, what the exam was like and who it suits.',
    stats: [
      { value: sorted.length, label: 'exam reviews' },
      { value: average, label: 'average rating' },
      { value: high, label: 'rated 4.5 or higher' },
    ],
    filters: [
      { value: 'all', label: 'All levels' },
      { value: 'Beginner', label: 'Beginner' },
      { value: 'Intermediate', label: 'Intermediate' },
      { value: 'Advanced', label: 'Advanced' },
    ],
    filterLabel: 'level',
    noun: 'reviews',
    cards,
    gridClass: 'grid-3 list',
  });
}

function researchPage() {
  const sorted = research
    .map((item, i) => ({ item, i }))
    .sort((a, b) => String(b.item.date).localeCompare(String(a.item.date)) || a.i - b.i)
    .map(({ item }) => item);
  const rmmCount = sorted.filter((r) => (r.tags || []).includes('RMM')).length;
  const latest = sorted[0];
  const categories = [...new Set(sorted.map((r) => r.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));

  const cards = sorted.map((item, index) => {
    const slug = item.slug || slugFromUrl(item.url);
    const view = display.research?.[slug] ?? {};
    const feature = index === 0;
    const tags = view.tags || (item.tags || []).filter((t) => t !== 'Digital Forensics' && t !== 'Red Teaming').slice(-4);
    const meta = `${formatMDY(item.date)} · ${String(item.category || '').toUpperCase()}`;
    return `<a class="item${feature ? ' feature' : ''}" href="${esc(item.url)}" data-cat="${esc(item.category || '')}">
      <div class="meta">${feature ? '<span class="pill pill-ink">LATEST</span> ' : ''}${esc(meta)}</div>
      <h3 class="ttl">${esc(item.title)}</h3>
      <p class="desc">${esc(view.summary || item.summary || '')}</p>
      <div class="tags">${tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>
    </a>`;
  }).join('');

  return listPage({
    title: 'Research · Chicken0248',
    description: 'Original DFIR research: remote-access tool forensics, browser and Windows artifacts, and what the documentation gets wrong.',
    active: 'research',
    crumb: 'Research',
    h1: 'Security research',
    heroText: 'Original DFIR research: remote-access tool forensics, browser and Windows artifacts, and what the documentation gets wrong.',
    stats: [
      { value: sorted.length, label: 'articles' },
      { value: rmmCount, label: 'RMM deep-dives' },
      { value: latest ? formatMonthYear(latest.date) : '—', label: 'latest' },
    ],
    filters: [
      { value: 'all', label: 'All' },
      ...categories.map((category) => ({ value: category, label: category })),
    ],
    filterLabel: 'category',
    noun: 'articles',
    cards,
    gridClass: 'grid-2',
  });
}

function reportsPage() {
  const sorted = reports
    .map((item, i) => ({ item, i }))
    .sort((a, b) => String(b.item.report_date || b.item.date).localeCompare(String(a.item.report_date || a.item.date)) || a.i - b.i)
    .map(({ item }) => item);
  const isIr = (item) => item.kind === 'ir';
  const threatCount = sorted.filter((item) => !isIr(item)).length;
  const irCount = sorted.filter(isIr).length;

  const cards = sorted.map((item, index) => {
    const slug = item.slug || slugFromUrl(item.url);
    const view = display.reports?.[slug] ?? {};
    const title = view.title || item.title;
    const ir = isIr(item);
    const feature = index === 0;
    const category = ir ? 'Incident Response' : 'Threat Research';
    const tags = view.tags || (item.tags || []).slice(1, 5);
    const meta = `${formatMDY(item.report_date || item.date)}${ir && item.platform ? ` · ${String(item.platform).toUpperCase()}` : ''}`;
    const pillClass = feature ? 'pill-ink' : ir ? 'pill-dark' : 'pill-line';
    return `<a class="item${feature ? ' feature' : ''}" href="${esc(item.url)}" data-cat="${category}">
      <div class="item-row start"><span class="pill ${pillClass}">${category.toUpperCase()}</span><span class="meta">${esc(meta)}</span></div>
      <h3 class="ttl">${esc(title)}</h3>
      <p class="desc">${esc(view.summary || item.summary || '')}</p>
      <div class="tags">${tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>
    </a>`;
  }).join('');

  return listPage({
    title: 'Reports · Chicken0248',
    description: 'Incident write-ups and threat reports: scope, evidence, findings, IOCs and what defenders can do about it.',
    active: 'reports',
    crumb: 'Reports',
    h1: 'Reports',
    heroText: 'Incident write-ups and threat reports: scope, evidence, findings, IOCs and what defenders can do about it.',
    stats: [
      { value: sorted.length, label: 'reports' },
      { value: threatCount, label: 'threat research' },
      { value: irCount, label: 'incident response' },
    ],
    filters: [
      { value: 'all', label: 'All kinds' },
      { value: 'Threat Research', label: 'Threat Research' },
      { value: 'Incident Response', label: 'Incident Response' },
    ],
    filterLabel: 'kind',
    noun: 'reports',
    cards,
    gridClass: 'grid-2',
  });
}

/* ── Write ────────────────────────────────────────────────────────────── */

const outputs = [
  ['index.html', homePage()],
  ['reviews/index.html', reviewsPage()],
  ['research/index.html', researchPage()],
  ['reports/index.html', reportsPage()],
];

for (const [file, html] of outputs) {
  writeFileSync(path.join(ROOT, file), html, 'utf8');
  console.log(`wrote ${file} (${html.length} bytes)`);
}
