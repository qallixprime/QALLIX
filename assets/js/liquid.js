/* QALLIX liquid interactions: scroll reveal, touch tilt, ripple, parallax. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
    else fn();
  }

  ready(function () {
    var targets = document.querySelectorAll('[data-reveal], .card, .panel, .hero, .feature-list, .faq-item, .cta-band, .site-footer, .metric-card');
    if (reduce) {
      targets.forEach(function (el) { el.style.opacity = '1'; el.style.transform = 'none'; });
      return;
    }
    targets.forEach(function (el) {
      if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
      el.style.opacity = '0';
      el.style.transform = 'translateY(26px) scale(0.985)';
      el.style.transition = 'opacity .7s cubic-bezier(.22,1,.36,1), transform .7s cubic-bezier(.22,1,.36,1)';
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = Number(el.getAttribute('data-delay') || 0);
        setTimeout(function () { el.style.opacity = '1'; el.style.transform = 'none'; }, delay);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });

    /* Touch / pointer tilt */
    if (fine) {
      document.querySelectorAll('.card, .panel, .metric-card').forEach(function (card) {
        card.addEventListener('pointermove', function (e) {
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = 'perspective(900px) rotateX(' + (-py * 6).toFixed(2) + 'deg) rotateY(' + (px * 8).toFixed(2) + 'deg) translateY(-4px)';
        });
        card.addEventListener('pointerleave', function () { card.style.transform = ''; });
      });
    }

    /* Ripple on buttons and links styled as buttons */
    document.querySelectorAll('.btn, button, .button').forEach(function (btn) {
      btn.addEventListener('pointerdown', function (e) {
        if (reduce) return;
        var r = btn.getBoundingClientRect();
        var span = document.createElement('span');
        var size = Math.max(r.width, r.height);
        span.className = 'liquid-ripple';
        span.style.width = span.style.height = size + 'px';
        span.style.left = (e.clientX - r.left - size / 2) + 'px';
        span.style.top = (e.clientY - r.top - size / 2) + 'px';
        btn.appendChild(span);
        setTimeout(function () { span.remove(); }, 650);
      });
    });

    /* Soft parallax for the aurora orbs */
    var last = 0;
    window.addEventListener('scroll', function () {
      var y = window.scrollY || 0;
      if (Math.abs(y - last) < 4) return;
      last = y;
      document.body.style.setProperty('--liquid-scroll', y + 'px');
      var hero = document.querySelector('.hero-visual img, .hero img');
      if (hero) hero.style.transform = 'translateY(' + Math.min(24, y * 0.03).toFixed(1) + 'px)';
    }, { passive: true });
  });
})();
