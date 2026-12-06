/* Celebrant At The Centre preview: the Freetown to Sydney line, and the preview form. */
(function () {
  'use strict';

  /* Preview form: never sends. Enabled only when this script runs. */
  var form = document.getElementById('enq-form');
  if (form) {
    var send = form.querySelector('.btn-send');
    var status = document.getElementById('form-status');
    if (send) send.disabled = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (status) status.textContent = 'This is a preview, so nothing was sent. On the finished site, this goes straight to Nathaniel.';
    });
  }

  /* Hero: the diamond from his logo opens like a window onto the gazebo.
     The green frame scales up around the diamond (near plane, fast), the facets fade first,
     the photo settles back from the couple to the whole ceremony (far plane, slow),
     and the words lift a little. Transforms and opacity only. */
  /* The phone bar's real height (it grows with large text), set before anything measures the stages. */
  function setBar() {
    var bar = document.querySelector('.thumb-bar');
    var h = bar && getComputedStyle(bar).display !== 'none' ? bar.offsetHeight : 0;
    if (h) document.documentElement.style.setProperty('--bar-h', h + 'px');
    else document.documentElement.style.removeProperty('--bar-h');
  }
  function onMQ(mq, fn) { if (mq.addEventListener) mq.addEventListener('change', fn); else if (mq.addListener) mq.addListener(fn); }
  setBar();

  (function hero() {
    var htrack = document.querySelector('.hero-track');
    if (!htrack) return;
    var hroot = document.documentElement;
    var hreduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var stage = htrack.querySelector('.hero-stage');
    var win = htrack.querySelector('.hero-view');
    var photo = htrack.querySelector('.hero-photo');
    var frame = htrack.querySelector('.hero-frame');
    var facets = htrack.querySelector('.facets');
    var edge = htrack.querySelector('.gem-edge');
    var words = htrack.querySelector('.hero-words');
    var cap = htrack.querySelector('.hero-window figcaption');
    var sEnd = 5, S0 = 1.3, tx0 = -14, ty0 = 16, live = false, last = -1;

    function span(p, a, b) { return Math.min(1, Math.max(0, (p - a) / (b - a))); }
    function easeIn(t) { return t * t * t; }
    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

    function clear() {
      [photo, frame, facets, edge, words, cap].forEach(function (el) { if (el) { el.style.transform = ''; el.style.opacity = ''; } });
      if (frame) frame.style.transformOrigin = '';
    }

    function setup() {
      setBar();
      live = !hreduce.matches;
      hroot.classList.toggle('js-hero', live);
      if (!live) { clear(); return; }
      var W = win.clientWidth, H = win.clientHeight;
      /* Very large text or a very short screen leaves the window too small: keep the still version. */
      if (W < 160 || H < 200 || H < stage.clientHeight * 0.3) { live = false; hroot.classList.remove('js-hero'); clear(); return; }
      /* The diamond sits centred in its window: above the name on phones, as in his logo; beside it on wider screens. */
      var k = Math.min(W, H) / 100;
      var top = (H - 100 * k) / 2;
      var ox = (W - 100 * k) / 2 + 50 * k, oy = top + 45 * k;
      frame.style.transformOrigin = ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px';
      /* Start with the couple's faces (about 61% across, 40% down his photo) a little below the diamond's widest line,
         so the gazebo roof fills the crown. Clamp so the photo always covers the whole window as the frame opens. */
      var c = Math.max(W / 1400, H / 1867), dw = 1400 * c, dh = 1867 * c;
      var X = (W - dw) * 0.5 + 0.61 * dw, Y = (H - dh) * 0.6 + 0.40 * dh;
      var fy = top + 46 * k;
      tx0 = (ox - W / 2 - S0 * (X - W / 2)) / W * 100;
      ty0 = (fy - H / 2 - S0 * (Y - H / 2)) / H * 100;
      var lim = (S0 - 1) / 2 * 100;
      tx0 = Math.max(-lim, Math.min(lim, tx0));
      ty0 = Math.max(-lim, Math.min(lim, ty0));
      sEnd = 2.4 + 1.8 * Math.max(W, H) / Math.min(W, H);
      last = -1;
      paint();
    }

    function paint() {
      if (!live) return;
      var r = htrack.getBoundingClientRect();
      if (r.bottom < 0) return;
      var total = htrack.offsetHeight - stage.offsetHeight;
      var p = total > 0 ? span(-r.top, 0, total) : 1;
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      var open = easeIn(span(p, 0.06, 0.9));
      frame.style.transform = 'scale(' + (1 + (sEnd - 1) * open).toFixed(4) + ')';
      frame.style.opacity = String(1 - span(p, 0.84, 0.96));
      facets.style.opacity = String(1 - span(p, 0.04, 0.32));
      edge.style.opacity = String(1 - span(p, 0.5, 0.84));
      var u = easeOut(span(p, 0.02, 1));
      photo.style.transform = 'translate(' + (tx0 * (1 - u)).toFixed(2) + '%,' + (ty0 * (1 - u)).toFixed(2) + '%) scale(' + (S0 - (S0 - 1) * u).toFixed(4) + ')';
      words.style.transform = 'translateY(' + (-1.2 * p).toFixed(3) + 'rem)';
      cap.style.opacity = String(span(p, 0.72, 0.95));
    }

    var q = false;
    window.addEventListener('scroll', function () {
      if (q) return; q = true;
      requestAnimationFrame(function () { q = false; paint(); });
    }, { passive: true });
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(setup, 150); });
    onMQ(hreduce, setup);
    window.addEventListener('pageshow', function (e) { if (e.persisted) setup(); });
    setup();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
  })();

  var route = document.querySelector('.route');
  var track = document.querySelector('.route-track');
  if (!route || !track) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var root = document.documentElement;
  var stage = track.querySelector('.route-stage');
  var legs = [1, 2, 3].map(function (n) { return track.querySelector('.leg-' + n); });
  var stops = [0, 1, 2, 3].map(function (n) { return track.querySelector('.stop-' + n); });
  var rings = stops.map(function (s) { return s ? s.querySelectorAll('.ring') : []; });
  var cards = Array.prototype.slice.call(track.querySelectorAll('.stop-card'));

  /* Timeline, as a share of the scroll through the track.
     Legs: [start, end]. Rings draw after arriving at each stop. */
  var LEGS = [[0.10, 0.22], [0.31, 0.58], [0.67, 0.77]];
  var RINGS = [[0.02, 0.08], [0.23, 0.29], [0.59, 0.65], [0.78, 0.85]];
  var CARD_AT = [0, 0.21, 0.57, 0.76, 0.89];

  function span(p, a, b) { return Math.min(1, Math.max(0, (p - a) / (b - a))); }

  var on = false;
  var current = -1;

  function fits() {
    /* Pin only if every stop card fits under the chart. Otherwise keep the plain list.
       With reduced motion, never pin: the full line and every stop stay on the page. */
    if (reduce.matches) { root.classList.remove('js-route'); return false; }
    root.classList.add('js-route');
    var stopsBox = track.querySelector('.stops');
    var wide = window.matchMedia('(min-width: 900px)').matches;
    var room = wide ? stage.clientHeight * 0.9 : stopsBox.getBoundingClientRect().height;
    var ok = cards.every(function (c) { return c.scrollHeight <= room + 2; });
    if (!ok) root.classList.remove('js-route');
    return ok;
  }

  function paint() {
    if (!on) return;
    var r = track.getBoundingClientRect();
    var total = r.height - stage.offsetHeight;
    var p = total > 0 ? span(-r.top, 0, total) : 1;

    legs.forEach(function (leg, i) {
      if (leg) leg.style.strokeDashoffset = String(1 - span(p, LEGS[i][0], LEGS[i][1]));
    });
    rings.forEach(function (list, i) {
      var t = span(p, RINGS[i][0], RINGS[i][1]);
      for (var k = 0; k < list.length; k++) {
        list[k].style.strokeDashoffset = String(1 - span(t, k * 0.35, k * 0.35 + 0.65));
      }
      if (stops[i]) stops[i].classList.toggle('is-reached', p >= (i === 0 ? 0 : LEGS[i - 1][1]));
    });
    var idx = 0;
    for (var c = 0; c < CARD_AT.length; c++) if (p >= CARD_AT[c]) idx = c;
    if (idx !== current) {
      cards.forEach(function (card, n) { card.classList.toggle('is-on', n === idx); });
      current = idx;
    }
  }

  function clearInline() {
    legs.forEach(function (l) { if (l) l.style.strokeDashoffset = ''; });
    rings.forEach(function (list) { for (var k = 0; k < list.length; k++) list[k].style.strokeDashoffset = ''; });
    cards.forEach(function (c) { c.classList.remove('is-on'); });
    current = -1;
  }

  function setup() {
    setBar();
    on = fits();
    if (on) { current = -1; paint(); } else { clearInline(); }
  }

  var queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; paint(); });
  }

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(setup, 150);
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  onMQ(reduce, setup);
  window.addEventListener('pageshow', function (e) { if (e.persisted) setup(); });

  setup();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
})();
