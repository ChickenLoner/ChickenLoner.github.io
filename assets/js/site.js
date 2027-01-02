/* chicken0248.fyi · shared script (design E)
   Plain JS, no framework, no build step. Every feature is optional:
   it only runs when its markup is on the page.
     1. Tabs           [role=tablist] on the home page, synced with #hash
     2. Filters        .filters[data-target] on list pages
     3. Reading bar    .progress on article pages
     4. TOC highlight  .toc a[href^="#"] follows the section in view
     5. Copy buttons   pre.has-copy gets a Copy button
     6. Review meta    [data-review-field] filled from /data/reviews.json
     7. Theme accent   ?theme=blue or localStorage 'c0248-theme' adds .theme-blue
     8. Text size      A buttons on article pages, saved in localStorage 'c0248-text'
*/
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 7. Theme accent ------------------------------------------------------ */
  try {
    var q = new URLSearchParams(location.search).get('theme');
    if (q) localStorage.setItem('c0248-theme', q);
    if ((q || localStorage.getItem('c0248-theme')) === 'blue') document.documentElement.classList.add('theme-blue');
  } catch (e) {}

  /* 8. Text size --------------------------------------------------------- */
  var prose = $('.prose');
  if (prose) {
    var root = document.documentElement;
    var box = document.createElement('div');
    box.className = 'text-size';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Text size');
    box.innerHTML = '<span aria-hidden="true">Text size</span>';
    var sizes = [['sm', 'Small text'], ['md', 'Default text'], ['lg', 'Large text']];
    var setSize = function (v) {
      root.classList.toggle('text-sm', v === 'sm');
      root.classList.toggle('text-lg', v === 'lg');
      $$('button', box).forEach(function (b) { b.setAttribute('aria-pressed', b.value === v ? 'true' : 'false'); });
    };
    sizes.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.value = s[0];
      b.textContent = 'A';
      b.setAttribute('aria-label', s[1]);
      b.addEventListener('click', function () {
        setSize(b.value);
        try { localStorage.setItem('c0248-text', b.value); } catch (e) {}
      });
      box.appendChild(b);
    });
    // Sidebar on wide screens; the sidebar is hidden at 1000px and below.
    var side = $('.art-body > aside');
    var narrow = window.matchMedia('(max-width:1000px)');
    var place = function () {
      if (side && !narrow.matches) side.insertBefore(box, side.firstChild);
      else prose.insertBefore(box, prose.firstChild);
    };
    place();
    if (narrow.addEventListener) narrow.addEventListener('change', place);
    var saved = null;
    try { saved = localStorage.getItem('c0248-text'); } catch (e) {}
    setSize(saved === 'sm' || saved === 'lg' ? saved : 'md');
  }

  /* 1. Tabs ---------------------------------------------------------------- */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function select(tab, push, scroll) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (push) history.replaceState(null, '', '#' + tab.dataset.hash);
      if (scroll) {
        var sec = list.closest('section');
        if (sec && sec.getBoundingClientRect().top < 0) {
          sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        }
      }
    }
    function fromHash() {
      var h = location.hash.slice(1);
      var t = tabs.filter(function (x) { return x.dataset.hash === h; })[0];
      if (t) {
        select(t, false);
        var sec = list.closest('section');
        if (sec) sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, true, true); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (k === 'Home') n = tabs[0];
        if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); n.focus(); select(n, true, true); }
      });
    });
    window.addEventListener('hashchange', fromHash);
    if (location.hash) fromHash();
  });

  /* 2. Filters ------------------------------------------------------------- */
  $$('.filters[data-target]').forEach(function (bar) {
    var grid = document.getElementById(bar.dataset.target);
    if (!grid) return;
    var items = $$('[data-cat]', grid);
    var count = document.getElementById(bar.dataset.count);
    var noun = bar.dataset.noun || 'items';
    var btns = $$('button', bar);
    function apply(f, active) {
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === active ? 'true' : 'false'); });
      var shown = 0;
      items.forEach(function (it) {
        var ok = f === 'all' || it.dataset.cat === f;
        it.hidden = !ok;
        if (ok) shown++;
      });
      if (count) count.textContent = 'Showing ' + shown + ' of ' + items.length + ' ' + noun;
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        apply(b.dataset.filter, b);
      });
    });
    // Old list links: /reports/?kind=ir still opens the incident filter, and
    // /research/?q=RMM still narrows the list. The new pages have no search box.
    var params = null;
    try { params = new URLSearchParams(location.search); } catch (e) {}
    if (params) {
      var kind = params.get('kind');
      var q = params.get('q');
      if (kind) {
        var target = kind === 'ir' ? 'Incident Response'
          : (kind === 'threat' || kind === 'threat-opendir') ? 'Threat Research' : '';
        var b = btns.filter(function (x) { return x.dataset.filter === target; })[0];
        if (b) apply(b.dataset.filter, b);
      } else if (q) {
        var needle = q.toLowerCase(), shown = 0;
        btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        items.forEach(function (it) {
          var ok = it.textContent.toLowerCase().indexOf(needle) !== -1;
          it.hidden = !ok;
          if (ok) shown++;
        });
        if (count) count.textContent = 'Showing ' + shown + ' of ' + items.length + ' ' + noun;
      }
    }
  });

  /* 3. Reading bar --------------------------------------------------------- */
  var bar = $('.progress');
  if (bar) {
    var art = $('.prose') || document.body;
    var tick = false;
    var upd = function () {
      var r = art.getBoundingClientRect();
      var total = r.height - innerHeight;
      var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      bar.style.width = (p * 100).toFixed(1) + '%';
      tick = false;
    };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* 4. TOC highlight ------------------------------------------------------- */
  var links = $$('.toc a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var visible = {};
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      var first = Object.keys(map).filter(function (id) { return visible[id]; })[0];
      if (first) links.forEach(function (a) { a.classList.toggle('is-active', a === map[first]); });
    }, { rootMargin: '-15% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* 5. Copy buttons -------------------------------------------------------- */
  $$('pre.has-copy').forEach(function (pre) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'copy-btn';
    b.textContent = 'Copy';
    b.setAttribute('aria-label', 'Copy code');
    b.addEventListener('click', function () {
      var code = $('code', pre);
      var txt = code ? code.innerText : pre.innerText;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () {
        b.textContent = 'Copied';
      }, function () { b.textContent = 'Press Ctrl+C'; });
      setTimeout(function () { b.textContent = 'Copy'; }, 1800);
    });
    pre.appendChild(b);
  });

  /* 6. Review meta --------------------------------------------------------- */
  var fields = $$('[data-review-field]');
  if (fields.length && window.fetch) {
    var path = location.pathname.replace(/\/$/, '/index.html');
    fetch('/data/reviews.json').then(function (r) { return r.json(); }).then(function (data) {
      var e = (data || []).filter(function (x) { return x.url === path; })[0];
      if (!e) return;
      fields.forEach(function (el) {
        var k = el.dataset.reviewField;
        if (k === 'stars' && e.rating) {
          var full = Math.floor(e.rating), half = e.rating - full >= 0.5;
          el.textContent = '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
          el.setAttribute('aria-label', e.rating.toFixed(1) + ' out of 5');
        } else if (k === 'rating' && e.rating) el.textContent = e.rating.toFixed(1);
        else if (e[k] != null) el.textContent = e[k];
      });
    }).catch(function () {});
  }
})();
