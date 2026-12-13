/* sulky.io: the two menus on phones and the approval demo on the home page.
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

  // The home page's terminal UI: answer the approval with a, A or x. The
  // markup carries both states (data-when="open" and "done"); this swaps them.
  var WORDS = { once: 'allowed once', always: 'allowed always', deny: 'denied' };

  function demo() {
    var root = document.getElementById('demo');
    if (!root) return;
    var scope = root.parentNode;
    function set(answer) {
      var done = !!answer;
      Array.prototype.forEach.call(scope.querySelectorAll('[data-when]'), function (el) {
        el.hidden = (el.getAttribute('data-when') === 'done') !== done;
      });
      Array.prototype.forEach.call(scope.querySelectorAll('[data-demo]'), function (el) {
        var what = el.getAttribute('data-demo');
        if (what === 'count') el.textContent = done ? '4' : '5';
        if (what === 'decision') el.textContent = done ? '✓ ' + WORDS[answer] : '';
        if (what === 'footer') el.textContent = done ? WORDS[answer] + ': Run npm test -- --watch=false (shop/round-tax)' : '';
      });
    }
    Array.prototype.forEach.call(scope.querySelectorAll('[data-demo-answer]'), function (btn) {
      btn.addEventListener('click', function () { set(btn.getAttribute('data-demo-answer')); });
    });
    var reset = scope.querySelector('[data-demo-reset]');
    if (reset) reset.addEventListener('click', function () { set(null); });
  }

  toggles();
  demo();
})();
