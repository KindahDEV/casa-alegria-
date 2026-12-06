/* Casa Alegria — main.js (klassisches Script, kein Modul) */
(function () {
  'use strict';
  function safe(fn, name) { try { fn(); } catch (e) { console.warn('[init] ' + name, e); } }
  document.documentElement.classList.remove('no-js');

  // Öffnungszeiten: [Start, Ende] in Minuten, 0 = Sonntag
  var HOURS = {
    0: [],
    1: [[660, 870], [1020, 1410]],
    2: [[660, 870], [1020, 1410]],
    3: [[660, 870], [1020, 1410]],
    4: [[660, 870], [1020, 1410]],
    5: [[660, 870], [1020, 1440]],
    6: [[660, 1440]]
  };
  var DAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  function fmt(m) { var h = Math.floor(m / 60) % 24, mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; }

  function zurichNow() {
    try {
      var p = new Intl.DateTimeFormat('de-CH', { timeZone: 'Europe/Zurich', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      var map = { 'So': 0, 'Mo': 1, 'Di': 2, 'Mi': 3, 'Do': 4, 'Fr': 5, 'Sa': 6 };
      var wd = map[(o.weekday || '').replace('.', '').slice(0, 2)];
      if (wd === undefined) throw 0;
      return { day: wd, min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }

  function initStatus() {
    var now = zurichNow(), slots = HOURS[now.day], text, open = false;
    for (var i = 0; i < slots.length; i++) {
      if (now.min >= slots[i][0] && now.min < slots[i][1]) { open = true; text = 'Jetzt geöffnet · bis ' + fmt(slots[i][1]) + ' Uhr'; break; }
    }
    if (!open) {
      var next = null;
      for (var k = 0; k < slots.length; k++) if (slots[k][0] > now.min) { next = 'heute ab ' + fmt(slots[k][0]); break; }
      if (!next) {
        for (var j = 1; j <= 7; j++) {
          var d = (now.day + j) % 7;
          if (HOURS[d].length) { next = (j === 1 ? 'morgen' : DAYS[d]) + ' ab ' + fmt(HOURS[d][0][0]); break; }
        }
      }
      text = 'Geschlossen · ' + next + ' Uhr';
    }
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.innerHTML = '<span class="status-dot ' + (open ? 'open' : 'closed') + '"></span>' + text;
    });
    document.querySelectorAll('[data-day="' + now.day + '"]').forEach(function (tr) { tr.classList.add('today'); });
  }

  function initHeader() {
    var h = document.querySelector('.site-header');
    if (!h || h.classList.contains('light')) return;
    var on = function () { h.classList.toggle('solid', window.scrollY > 60); };
    on(); window.addEventListener('scroll', on, { passive: true });
  }

  function initMenu() {
    var b = document.querySelector('.burger');
    if (!b) return;
    b.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.mobile-menu a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('menu-open'); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.body.classList.remove('menu-open'); });
  }

  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.05, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add('in'); }); }, 6000);
  }

  function initParallax() {
    var img = document.querySelector('.hero .hero-media img');
    if (!img) return;
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, window.innerHeight);
        img.style.transform = 'translate3d(0,' + (y * 0.18) + 'px,0)';
        ticking = false;
      });
    }, { passive: true });
  }

  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
  }

  function boot() {
    safe(initStatus, 'status'); safe(initHeader, 'header'); safe(initMenu, 'menu');
    safe(initReveal, 'reveal'); safe(initParallax, 'parallax'); safe(initYear, 'year');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
