// Search over the docs with Pagefind, built into /pagefind/ after hugo. Works
// on every paper page that has the header's <input id="search"> and
// <div id="search-results" hidden>. Pagefind is fetched on the first focus or
// keystroke, never before. Without JS the field is hidden (docs.css), because
// there is nothing it could ask: the index is searched in the browser.
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var input = document.getElementById('search');
  var box = document.getElementById('search-results');
  if (!input || !box) return;

  // The look of the results is this script's own, so it is the same on every page that has the field.
  var css = [
    '#search-results{position:absolute;z-index:20;border:1px solid var(--ink);background:var(--ground);color:var(--ink);max-width:calc(100vw - 32px)}',
    '#search-results[hidden]{display:none}',
    '#search-results .sr-note{margin:0;padding:10px 16px;font-size:0.875rem;line-height:1.5;color:var(--dim)}',
    '#search-results .sr-note.top{border-bottom:1px solid var(--border)}',
    '#search-results .sr-note.foot{border-top:1px solid var(--border);display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center}',
    '#search-results ol{list-style:none;margin:0;padding:0;max-height:min(70vh,560px);overflow-y:auto}',
    '#search-results a{text-decoration:none;display:flex;flex-direction:column;gap:3px;padding:14px 16px;border-bottom:1px solid var(--border);color:var(--ink)}',
    '#search-results li:last-child a{border-bottom:0}',
    '#search-results a.is-on{background:var(--ink);color:var(--ground)}',
    '#search-results a.is-on .sr-sec{color:var(--ground)}',
    '@media (hover:hover){#search-results a:hover{background:var(--ink);color:var(--ground)}#search-results a:hover .sr-sec{color:var(--ground)}}',
    '#search-results .sr-title{font-family:var(--brand);font-weight:700;font-size:0.875rem;text-transform:lowercase}',
    '#search-results .sr-sec{font-size:0.875rem;line-height:1.5;color:var(--dim);text-transform:lowercase}',
    '#search-results .sr-ex{font-size:0.875rem;line-height:1.5}',
    '#search-results mark{background:transparent;color:inherit;font-weight:700}',
    '#search-results .key.sm{margin:0 2px}'
  ].join('\n');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var pf = null, loading = null, seq = 0, items = [], on = -1, lastQuery = '';

  function load() {
    if (pf) return Promise.resolve(pf);
    if (!loading) {
      loading = import('/pagefind/pagefind.js').then(function (m) {
        pf = m;
        return Promise.resolve(m.options({ baseUrl: '/', excerptLength: 24 })).then(function () { return m; });
      }).catch(function () { loading = null; return null; });
    }
    return loading;
  }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function keyCap(t) { return el('span', 'key sm', t); }

  function place() {
    var parent = box.offsetParent || document.body, pr = parent.getBoundingClientRect(), f = (input.closest('label') || input).getBoundingClientRect();
    var narrow = window.innerWidth < 720;
    box.style.top = Math.round(f.bottom - pr.top + 8) + 'px';
    if (narrow) { box.style.left = Math.round(16 - pr.left) + 'px'; box.style.width = (window.innerWidth - 32) + 'px'; }
    else {
      // Results start at the field's left edge; where that would run off the screen (the docs
      // field sits at the right edge of the frame) they hang from its right edge instead.
      var w = Math.min(680, window.innerWidth - 32);
      var x = f.left + w <= window.innerWidth - 16 ? f.left : Math.max(16, f.right - w);
      box.style.left = Math.round(x - pr.left) + 'px'; box.style.width = w + 'px';
    }
  }

  function close() {
    box.hidden = true; input.setAttribute('aria-expanded', 'false'); on = -1;
  }
  function open() {
    place(); box.hidden = false; input.setAttribute('aria-expanded', 'true');
  }

  function setOn(i) {
    if (!items.length) return;
    on = (i + items.length) % items.length;
    items.forEach(function (a, k) { a.classList.toggle('is-on', k === on); });
    items[on].scrollIntoView({ block: 'nearest' });
  }

  // Pagefind lists a page's matching sections in page order. The one to show is
  // the section with the most marked words, a heading that holds the words first.
  function marked(html) {
    return (html || '').split('<mark>').slice(1).map(function (x) { return x.split('</mark>')[0].replace(/<[^>]*>/g, ''); });
  }
  function best(d, words) {
    var subs = d.sub_results || [], top = null, topScore = -1;
    subs.forEach(function (sub) {
      var title = (sub.title || '').toLowerCase(), n = marked(sub.excerpt).length;
      words.forEach(function (w) { if (w && title.indexOf(w) >= 0) n += 5; });
      if (n > topScore) { top = sub; topScore = n; }
    });
    return top;
  }
  // Pagefind also matches loosely (a lone "z" for "zzqqxx"); a result whose longest marked word is a fragment of the query is noise.
  function real(d, q) {
    var longest = 0, qmax = 0;
    q.split(/\s+/).forEach(function (w) { qmax = Math.max(qmax, w.length); });
    var need = Math.ceil(qmax * 0.6);
    [d.excerpt].concat((d.sub_results || []).map(function (x) { return x.excerpt; })).forEach(function (h) {
      marked(h).forEach(function (m) { longest = Math.max(longest, m.replace(/[^\w\u00C0-\uFFFF\u2318\u21E7\u2303\u2325]/g, '').length); });
    });
    return longest >= need;
  }

  function render(q, results) {
    var words = q.toLowerCase().split(/\s+/);
    results = results.filter(function (d) { return real(d, q); });
    box.textContent = '';
    items = []; on = -1;
    box.appendChild(el('p', 'sr-note top', results.length ? 'results for “' + q + '”' : 'no result for “' + q + '” – try a command, a key or a setting'));
    if (results.length) {
      var ol = el('ol');
      results.forEach(function (d) {
        var sub = best(d, words);
        var li = el('li'), a = el('a');
        a.href = (sub && sub.url) || d.url;
        a.appendChild(el('span', 'sr-title', (d.meta && d.meta.title) || d.url));
        if (sub && sub.title && sub.title !== (d.meta && d.meta.title)) a.appendChild(el('span', 'sr-sec', '# ' + sub.title));
        var ex = el('span', 'sr-ex');
        // Pagefind's excerpt is text with <mark> around the matches and nothing else.
        ex.innerHTML = (sub && sub.excerpt) || d.excerpt || '';
        a.appendChild(ex);
        li.appendChild(a); ol.appendChild(li); items.push(a);
      });
      box.appendChild(ol);
      var foot = el('p', 'sr-note foot');
      var s1 = el('span'); s1.appendChild(keyCap('↑')); s1.appendChild(keyCap('↓')); s1.appendChild(document.createTextNode(' move'));
      var s2 = el('span'); s2.appendChild(keyCap('enter')); s2.appendChild(document.createTextNode(' open'));
      var s3 = el('span'); s3.appendChild(keyCap('esc')); s3.appendChild(document.createTextNode(' close'));
      foot.appendChild(s1); foot.appendChild(s2); foot.appendChild(s3);
      box.appendChild(foot);
    }
    open();
  }

  function message(text) {
    box.textContent = '';
    box.appendChild(el('p', 'sr-note', text));
    items = []; open();
  }

  function search() {
    var q = input.value.trim();
    lastQuery = q;
    if (!q) { close(); return; }
    var my = ++seq;
    // The first query waits for the index: say so rather than show nothing.
    if (!pf) message('searching…');
    load().then(function (m) {
      if (!m) { if (my === seq) message('search is not available right now'); return null; }
      return m.search(q);
    }).then(function (res) {
      if (!res || my !== seq) return;
      return Promise.all(res.results.slice(0, 6).map(function (r) { return r.data(); })).then(function (data) {
        if (my === seq) render(q, data);
      });
    });
  }

  var timer;
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(search, 90); });
  input.addEventListener('focus', function () { load(); if (input.value.trim() && box.childNodes.length) { open(); } });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!box.hidden) { close(); e.preventDefault(); } else { input.blur(); } return; }
    if (box.hidden || !items.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setOn(on + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setOn(on < 0 ? items.length - 1 : on - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); (items[on >= 0 ? on : 0]).click(); }
  });
  // The form around the field must not reload the page.
  var form = input.closest('form');
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); if (items.length) items[on >= 0 ? on : 0].click(); else search(); });

  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    e.preventDefault(); input.focus(); input.select();
  });
  document.addEventListener('mousedown', function (e) {
    if (box.hidden) return;
    if (box.contains(e.target) || e.target === input || (input.closest('label') && input.closest('label').contains(e.target))) return;
    close();
  });
  window.addEventListener('resize', function () { if (!box.hidden) place(); });
  input.setAttribute('aria-controls', 'search-results');
  input.setAttribute('aria-expanded', 'false');
  if (!input.hasAttribute('autocomplete')) input.setAttribute('autocomplete', 'off');
})();
