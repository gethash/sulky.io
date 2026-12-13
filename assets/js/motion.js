/* sulky.io: plays each [data-motion] crop once, when it first scrolls into view.
   Without script, without IntersectionObserver and under prefers-reduced-motion the
   page keeps the last frame the server wrote into the crop, so nothing here is
   needed to read it. A frame is the crop's whole content at one time, like a
   terminal redraw: lines, no easing. Every frame is as tall as the crop (its height
   is fixed in the markup), so nothing around it moves. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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
    var timers = [];

    function show(f) {
      screen.innerHTML = f.html;
      keys.innerHTML = f.keys || '';
    }

    function play() {
      timers.forEach(clearTimeout);
      btn.hidden = true;
      timers = frames.map(function (f, i) {
        return setTimeout(function () {
          show(f);
          if (i === frames.length - 1) btn.hidden = false;
        }, f.t);
      });
    }

    // From here on the script owns the crop: it waits on the first frame.
    show(frames[0]);

    // Seen when most of the crop is in view, or most of the screen when the crop
    // is taller than it. A crop that is hidden (the other side of the hero switch)
    // is not intersecting, so it starts when it is shown.
    var io = new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      if (e.isIntersecting && (e.intersectionRatio >= 0.6 || e.intersectionRect.height >= window.innerHeight * 0.8)) {
        io.disconnect();
        play();
      }
    }, { threshold: [0, 0.6, 1] });
    io.observe(crop);

    btn.addEventListener('click', function () {
      play();
      crop.focus({ preventScroll: true }); // the button hides itself; keep the focus on the page
    });
  });
})();
