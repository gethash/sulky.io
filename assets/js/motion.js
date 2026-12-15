/* sulky.io: plays each [data-motion] crop once, when it is first in view and shown.
   Without script, without IntersectionObserver and under prefers-reduced-motion the
   page keeps the last frame the server wrote into the crop, so nothing here is
   needed to read it. A frame is the crop's whole content at one time, like a
   terminal redraw: lines, no easing. Every frame is as tall as the crop (its height
   is fixed in the markup), so nothing around it moves.
   The key at the right of the crop's bar reads "skip" while the crop plays, and jumps
   to the last frame; then it reads "replay". A crop that leaves the screen while it
   plays jumps to its last frame too, so nobody comes back to half a story. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var crops = [];

  Array.prototype.forEach.call(document.querySelectorAll('[data-motion]'), function (fig) {
    var crop = fig.querySelector('.crop');
    var screen = crop && crop.querySelector('.tp');
    var keys = fig.querySelector('.keys');
    var btn = fig.querySelector('button.replay');
    var data = fig.querySelector('script.frames');
    if (!crop || !screen || !keys || !btn || !data) return;
    var frames;
    try { frames = JSON.parse(data.textContent); } catch (e) { return; }
    if (!frames.length) return;
    var timers = [], playing = false, started = false, inView = false;

    function show(f) {
      screen.innerHTML = f.html;
      keys.innerHTML = f.keys || '';
    }

    function done() {
      playing = false;
      btn.textContent = 'replay';
    }

    function finish() {
      timers.forEach(clearTimeout);
      timers = [];
      show(frames[frames.length - 1]);
      done();
    }

    function play() {
      timers.forEach(clearTimeout);
      started = true;
      playing = true;
      btn.textContent = 'skip';
      btn.hidden = false;
      timers = frames.map(function (f, i) {
        return setTimeout(function () {
          show(f);
          if (i === frames.length - 1) done();
        }, f.t);
      });
    }

    // A crop on the hidden side of the home hero's switch stands in the page (the panes
    // share one grid cell) but is not shown: it waits until it is.
    function shown() {
      return getComputedStyle(crop).visibility !== 'hidden';
    }
    function maybeStart() {
      if (!started && inView && shown()) play();
    }

    // From here on the script owns the crop: it waits on the first frame.
    show(frames[0]);

    // In view when most of the crop is, or most of the screen when the crop is taller.
    var io = new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      inView = e.isIntersecting && (e.intersectionRatio >= 0.6 || e.intersectionRect.height >= window.innerHeight * 0.8);
      if (!e.isIntersecting && playing) finish();
      maybeStart();
    }, { threshold: [0, 0.6, 1] });
    io.observe(crop);

    btn.addEventListener('click', function () {
      if (playing) finish(); else play();
    });

    crops.push(maybeStart);
  });

  // The home hero's switch shows the other pane: a crop there may start now.
  document.addEventListener('change', function () { crops.forEach(function (f) { f(); }); });
})();
