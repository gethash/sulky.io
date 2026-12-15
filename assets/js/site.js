/* sulky.io: the menu, search and contents keys on phones.
   Every page reads without this file; it only adds behaviour. */
(function () {
  'use strict';

  // The menu key opens the nav as a full-screen menu: the header gets "menu-open",
  // the page under it stops scrolling, the key reads "close". Escape closes it and
  // puts the focus back on the key.
  function setMenu(btn, open) {
    var header = btn.closest('.nav');
    if (header) header.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('menu-open', open);
    btn.textContent = open ? 'close' : 'menu';
  }

  // A key with aria-controls shows or hides the elements it names (a
  // space-separated list of ids) by toggling their "open" class.
  function toggles() {
    var keys = document.querySelectorAll('button[aria-controls]');
    Array.prototype.forEach.call(keys, function (btn) {
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.getAttribute('aria-controls').split(/\s+/).forEach(function (id) {
          var el = document.getElementById(id);
          if (!el) return;
          el.classList.toggle('open', open);
          if (id === 'menu') setMenu(btn, open);
          if (open && id === 'phdr-search') {
            var input = el.querySelector('input');
            if (input) input.focus();
          }
        });
      });
    });
  }

  function menuKeys() {
    var btn = document.querySelector('.menu-btn[aria-controls="menu"]');
    if (!btn) return;
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || btn.getAttribute('aria-expanded') !== 'true') return;
      btn.click();
      btn.focus();
    });
    // A link to a place on the same page closes the menu, or it would cover the place.
    var menu = document.getElementById('menu');
    if (menu) menu.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (a && btn.getAttribute('aria-expanded') === 'true' && a.getAttribute('href').charAt(0) === '#') btn.click();
    });
  }

  toggles();
  menuKeys();

  // Safari on iOS shows :active (a key going down under the finger) only on a page that
  // listens for touches. The listener does nothing else.
  document.addEventListener('touchstart', function () {}, { passive: true });
})();
