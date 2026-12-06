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

  var route = document.querySelector('.route');
  var track = document.querySelector('.route-track');
  if (!route || !track) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var bar = document.querySelector('.thumb-bar');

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
    /* Reserve the phone bar's real height, which grows with large text. */
    var h = bar && getComputedStyle(bar).display !== 'none' ? bar.offsetHeight : 0;
    if (h) root.style.setProperty('--bar-h', h + 'px'); else root.style.removeProperty('--bar-h');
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
  if (reduce.addEventListener) reduce.addEventListener('change', setup);
  window.addEventListener('pageshow', function (e) { if (e.persisted) setup(); });

  setup();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
})();
