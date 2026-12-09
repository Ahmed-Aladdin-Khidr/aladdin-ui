/* aladdin-ui v1 · motion module. Entrances (IntersectionObserver, once), card 3D tilt, lamp-rub buttons,
   cursor sparkle trail, back-to-top carpet, header shadow. Reduced motion = static. Touch = no tilt/cursor. */
(function () {
  var d = document, w = window, root = d.documentElement;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = w.matchMedia('(pointer: fine)').matches;
  w.addEventListener('load', function () { setTimeout(function () { root.classList.add('au-ready'); }, 1200); });

  function init() {
    // header shadow + back to top
    var h = d.querySelector('.au-header'), top = d.querySelector('.au-top');
    w.addEventListener('scroll', function () {
      if (h) h.classList.toggle('is-scrolled', w.scrollY > 8);
      if (top) top.classList.toggle('show', w.scrollY > 600);
    }, { passive: true });
    if (top) top.addEventListener('click', function () { w.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

    // sparkle burst on any form submit
    function burst(x, y, n, spread) {
      for (var i = 0; i < n; i++) {
        var s = d.createElement('i'), a = Math.random() * 6.28, r = spread * (0.5 + Math.random());
        s.className = 'au-spark'; s.style.left = x + 'px'; s.style.top = y + 'px';
        s.style.setProperty('--dx', Math.cos(a) * r + 'px'); s.style.setProperty('--dy', Math.sin(a) * r + 'px');
        d.body.appendChild(s); setTimeout(s.remove.bind(s), 700);
      }
    }
    w.auBurst = burst;
    if (reduce) return;

    // entrances: [data-m] set in markup, or auto for common blocks
    root.classList.add('au-js');
    var auto = [['.au-sec-title', 'smoke'], ['.au-grid>.au-card', 'carpet'], ['.au-form', 'carpet']];
    auto.forEach(function (g) { d.querySelectorAll(g[0]).forEach(function (el) { if (!el.dataset.m) el.dataset.m = g[1]; }); });
    var els = d.querySelectorAll('[data-m]');
    if ('IntersectionObserver' in w) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('m-in'); io.unobserve(e.target); } });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
      els.forEach(function (el) {
        if (!el.style.getPropertyValue('--d')) {
          var sibs = el.parentElement ? [].filter.call(el.parentElement.children, function (c) { return c.dataset && c.dataset.m; }) : [];
          el.style.setProperty('--d', Math.max(0, sibs.indexOf(el)) % 6 * 110 + 'ms');
        }
        io.observe(el);
      });
      // fast scrolls (or jumps) can skip IO callbacks: reveal anything already passed
      var pend = 0;
      w.addEventListener('scroll', function () {
        if (pend) return; pend = requestAnimationFrame(function () {
          pend = 0; var vh = w.innerHeight;
          els.forEach(function (el) { if (!el.classList.contains('m-in') && el.getBoundingClientRect().top < vh) { el.classList.add('m-in'); io.unobserve(el); } });
        });
      }, { passive: true });
    } else els.forEach(function (el) { el.classList.add('m-in'); });

    if (!fine) return;
    // card 3D tilt (rAF pointer events)
    d.querySelectorAll('.au-card').forEach(function (c) {
      var raf = 0, ev = null;
      function apply() {
        raf = 0; var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
        c.style.setProperty('--ry', (x * 16).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-y * 16).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (x + 0.5) * 100 + '%'); c.style.setProperty('--my', (y + 0.5) * 100 + '%');
      }
      c.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; ev = e; if (!raf) raf = requestAnimationFrame(apply); });
      c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') c.classList.add('is-lift'); });
      c.addEventListener('pointerleave', function () { c.classList.remove('is-lift'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
    // lamp-rub glow + sparkle on buttons
    d.querySelectorAll('.au-btn').forEach(function (b) {
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); b.style.setProperty('--bx', e.clientX - r.left + 'px'); b.style.setProperty('--by', e.clientY - r.top + 'px'); });
      b.addEventListener('mouseenter', function (e) { burst(e.clientX, e.clientY, 8, 26); });
    });
    // hero parallax: elements with [data-depth] follow the pointer
    var hero = d.querySelector('.au-hero');
    if (hero) hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect(); hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    // cursor sparkle trail (6 pooled dots, off in fields, idles out)
    var dots = [], N = 6, pts = [], mx = -50, my = -50, inField = false, last = 0;
    for (var i = 0; i < N; i++) { var t = d.createElement('i'); t.className = 'au-trail'; t.setAttribute('aria-hidden', 'true'); d.body.appendChild(t); dots.push(t); pts.push({ x: -50, y: -50 }); }
    d.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; last = performance.now(); inField = !!(e.target.closest && e.target.closest('input,textarea,select')); }, { passive: true });
    (function loop() {
      var idle = performance.now() - last > 400 || inField;
      if (!idle || dots[0].style.opacity !== '0') {
        pts[0].x += (mx - pts[0].x) * 0.45; pts[0].y += (my - pts[0].y) * 0.45;
        for (var k = 1; k < N; k++) { pts[k].x += (pts[k - 1].x - pts[k].x) * 0.45; pts[k].y += (pts[k - 1].y - pts[k].y) * 0.45; }
        for (var j = 0; j < N; j++) { dots[j].style.transform = 'translate(' + (pts[j].x + 8) + 'px,' + (pts[j].y + 10) + 'px) scale(' + (1 - j / N) + ')'; dots[j].style.opacity = idle ? '0' : String(0.8 - j * 0.12); }
      }
      requestAnimationFrame(loop);
    })();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
