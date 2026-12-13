/* sulky.io: the menu, search and contents keys on phones.
   Every page reads without this file; it only adds behaviour. */
(function () {
  'use strict';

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
          if (open && id === 'phdr-search') {
            var input = el.querySelector('input');
            if (input) input.focus();
          }
        });
      });
    });
  }

  toggles();
})();
