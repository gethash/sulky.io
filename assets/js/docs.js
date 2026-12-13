// Docs behaviour, all of it optional: the pages read without it. It adds the
// filters of the command line and key pages, the terminal UI / mac app toggle,
// and marks the section you are in under "on this page".
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // On phones the header's "contents" key opens the drawer (site.js toggles the
  // "open" class); the <details> underneath stays open there.
  var mnav = document.getElementById('docnav');
  if (mnav && window.matchMedia) {
    var mq = window.matchMedia('(max-width: 720px)');
    var sync = function () { if (mq.matches) mnav.open = true; else { mnav.open = false; mnav.classList.remove('open'); } };
    sync();
    if (mq.addEventListener) mq.addEventListener('change', sync);
  }

  var body = document.querySelector('.docbody');
  var md = document.querySelector('.docbody .md');
  if (!body) return;

  var tools = body.querySelector('[data-tools]');
  var input = body.querySelector('[data-filter-input]');
  var kind = body.getAttribute('data-filter');
  var query = '';

  function norm(s) { return (s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function byId(id) { try { return document.getElementById(decodeURIComponent(id)); } catch (e) { return null; } }
  function hashId() { return location.hash.length > 1 ? location.hash.slice(1) : ''; }
  function show(el, on) { if (on) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); }
  function debounce(fn) {
    var t;
    return function () { clearTimeout(t); t = setTimeout(fn, 60); };
  }
  function note(host, id) {
    var p = host.querySelector('.pempty');
    if (!p) { p = document.createElement('p'); p.className = 'pempty'; p.hidden = true; p.setAttribute('role', 'status'); host.appendChild(p); }
    return p;
  }

  // ---- every key: the terminal UI / mac app toggle and the filter ----------
  function keysPage() {
    var panels = [].slice.call(body.querySelectorAll('.kpanel'));
    var tocs = [].slice.call(document.querySelectorAll('.tocpanel'));
    var btns = [].slice.call(body.querySelectorAll('.seg'));
    if (!panels.length) return;
    var active = panels[0].id;

    function panelOf(el) { while (el && el !== body) { if (el.classList && el.classList.contains('kpanel')) return el; el = el.parentNode; } return null; }

    // A panel's sections: a heading and what follows it up to the next heading.
    function sections(panel) {
      var out = [], cur = null;
      [].slice.call(panel.querySelector('.md').children).forEach(function (el) {
        if (/^H[1-6]$/.test(el.tagName)) { cur = { head: el, els: [el] }; out.push(cur); }
        else if (cur) cur.els.push(el);
        else { cur = { head: null, els: [el] }; out.push(cur); }
      });
      return out;
    }

    function filter() {
      var panel = body.querySelector('#' + active);
      var q = norm(query), shown = 0;
      sections(panel).forEach(function (s) {
        var rows = [];
        s.els.forEach(function (el) { rows = rows.concat([].slice.call(el.querySelectorAll('tbody tr'))); });
        var hits = 0;
        rows.forEach(function (tr) { var ok = !q || norm(tr.textContent).indexOf(q) >= 0; show(tr, ok); if (ok) hits++; });
        // With a query only sections that have a matching row stay; a section's table keeps its header.
        var keep = !q || hits > 0;
        s.els.forEach(function (el) { show(el, keep); });
        if (q && hits) shown += hits; else if (!q) shown++;
      });
      var empty = note(panel);
      var other = '';
      if (q && !shown) {
        panels.forEach(function (p) {
          if (p === panel) return;
          var n = 0;
          [].slice.call(p.querySelectorAll('tbody tr')).forEach(function (tr) { if (norm(tr.textContent).indexOf(q) >= 0) n++; });
          if (n) other = p.id;
        });
        empty.textContent = '';
        empty.appendChild(document.createTextNode('no key matches “' + query.trim() + '” here'));
        if (other) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'link'; b.textContent = ' – try the ' + btns.filter(function (x) { return x.getAttribute('data-show') === other; })[0].textContent;
          b.style.cssText = 'background:none;border:0;font:inherit;cursor:pointer;padding:0;margin-left:6px';
          b.addEventListener('click', function () { select(other, true); });
          empty.appendChild(b);
        }
      }
      show(empty, !!(q && !shown));
    }

    function select(id, keepFilter) {
      active = id;
      panels.forEach(function (p) { show(p, p.id === id); var t = p.querySelector('.ptitle'); if (t) show(t, false); });
      tocs.forEach(function (t) { show(t, t.getAttribute('data-panel') === id); });
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-show') === id ? 'true' : 'false'); });
      filter();
      markToc();
    }

    btns.forEach(function (b) { b.addEventListener('click', function () { select(b.getAttribute('data-show')); }); });
    if (input) input.addEventListener('input', debounce(function () { query = input.value; filter(); }));

    // A link to #keys-app or to a section of the other panel shows that panel first.
    function fromHash(scroll) {
      var id = hashId(), el = id && byId(id), p = el && panelOf(el);
      if (p && p.id !== active) select(p.id);
      if (el && scroll) el.scrollIntoView();
    }
    window.addEventListener('hashchange', function () { fromHash(true); });

    show(tools, true);
    select(panels[0].id);
    fromHash(true);
  }

  // ---- the command line: groups and a filter over every command --------------
  function cliPage() {
    if (!md) return;
    var kids = [].slice.call(md.children);
    var groups = [], g = null, c = null, lead = [];
    kids.forEach(function (el) {
      var t = el.tagName;
      if (t === 'H2') { g = { head: el, intro: [], cmds: [] }; groups.push(g); c = null; }
      else if (t === 'H3' && g) { c = { head: el, els: [el], hay: '' }; g.cmds.push(c); }
      else if (c) c.els.push(el);
      else if (g) g.intro.push(el);
      else lead.push(el);
    });
    if (!groups.length) return;
    groups.forEach(function (gr) { gr.cmds.forEach(function (cm) { cm.hay = norm(cm.els.map(function (e) { return e.textContent.replace(/#$/, ''); }).join(' ')); }); });

    var links = [].slice.call(document.querySelectorAll('.dnav a.subnav'));
    var current = 0;
    var status = document.createElement('p');
    status.className = 'small c-dim cmdsrc'; status.hidden = true; status.setAttribute('role', 'status');
    md.insertBefore(status, groups[0].head);

    function render() {
      var q = norm(query), n = 0;
      groups.forEach(function (gr, i) {
        var on = !q && i === current;
        show(gr.head, on);
        gr.intro.forEach(function (e) { show(e, on); });
        gr.cmds.forEach(function (cm) {
          var ok = q ? cm.hay.indexOf(q) >= 0 : on;
          cm.els.forEach(function (e) { show(e, ok); });
          if (q && ok) n++;
        });
      });
      links.forEach(function (a, i) {
        var k = i % groups.length;
        if (!q && k === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      if (q) status.textContent = n === 0 ? 'no command matches “' + query.trim() + '” – try a verb like archive or a flag like --json' : n + (n === 1 ? ' command matches “' : ' commands match “') + query.trim() + '”';
      show(status, !!q);
    }

    function groupOf(el) {
      for (var i = 0; i < groups.length; i++) {
        var gr = groups[i];
        if (gr.head === el || gr.intro.indexOf(el) >= 0) return i;
        for (var j = 0; j < gr.cmds.length; j++) if (gr.cmds[j].els.indexOf(el) >= 0) return i;
      }
      return -1;
    }
    function top(el) { while (el && el.parentNode !== md) el = el.parentNode; return el; }

    function fromHash(scroll) {
      var id = hashId(), el = id && byId(id), t = el && md.contains(el) ? top(el) : null, i = t ? groupOf(t) : -1;
      if (i >= 0) { current = i; query = ''; if (input) input.value = ''; }
      render();
      if (el && i >= 0 && scroll) el.scrollIntoView();
    }
    window.addEventListener('hashchange', function () { fromHash(true); });
    if (input) input.addEventListener('input', debounce(function () { query = input.value; render(); }));

    show(tools, true);
    fromHash(true);
  }

  // ---- "on this page": mark the section you are reading ----------------------
  var ticking = false;
  function markToc() {
    ticking = false;
    var links = [].slice.call(document.querySelectorAll('.toc a[href^="#"]')).filter(function (a) { return a.offsetParent !== null; });
    if (!links.length) return;
    var best = null;
    links.forEach(function (a) {
      var el = byId(a.getAttribute('href').slice(1));
      if (el && el.offsetParent !== null && el.getBoundingClientRect().top <= 120) best = a;
    });
    links.forEach(function (a) { if (a === best) a.classList.add('on'); else a.classList.remove('on'); });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(markToc); } }, { passive: true });
  window.addEventListener('hashchange', markToc);

  if (kind === 'keys') keysPage();
  else if (kind === 'cli') cliPage();
  markToc();
})();
