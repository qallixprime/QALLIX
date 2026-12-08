/* ==========================================================================
   QALLIX — shared site behaviour
   Dependency-free. Works from file:// and over http://localhost.
   - Mobile navigation
   - Active link highlighting
   - Arabic / English interface toggle (localStorage)
   - Command search & filtering (commands.html)
   - Copy-to-clipboard for code blocks
   - Smooth in-page scrolling, back-to-top, reveal-on-scroll
   ========================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;

  /* ------------------------------------------------------------------------
     Tiny helpers
     ---------------------------------------------------------------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function on(el, ev, fn, opts) { if (el) el.addEventListener(ev, fn, opts || false); }

  var reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  /* ------------------------------------------------------------------------
     Language dictionary
     Only interface chrome is translated; page prose stays Arabic by default.
     ---------------------------------------------------------------------- */
  var I18N = {
    en: {
      'skip': 'Skip to content',
      'nav.home': 'Home',
      'nav.features': 'Features',
      'nav.commands': 'Commands',
      'nav.download': 'Download',
      'nav.docs': 'Docs',
      'nav.security': 'Security',
      'nav.faq': 'FAQ',
      'nav.contact': 'Contact',
      'nav.menu': 'Open navigation menu',
      'nav.close': 'Close navigation menu',
      'lang.switch': 'Switch interface language to Arabic',
      'lang.code': 'AR',
      'top.label': 'Back to top',
      'brand.tag': 'Local WhatsApp control center',
      'footer.pages': 'Pages',
      'footer.resources': 'Resources',
      'footer.contact': 'Contact',
      'footer.tagline': 'A local-first WhatsApp control center. Your database, sessions and media stay on your own machine.',
      'footer.rights': 'All rights reserved.',
      'footer.local': 'Runs locally — no cloud, no accounts.',
      'footer.version': 'Version'
    },
    ar: {
      'skip': 'تخطَّ إلى المحتوى',
      'nav.home': 'الرئيسية',
      'nav.features': 'الميزات',
      'nav.commands': 'الأوامر',
      'nav.download': 'التحميل',
      'nav.docs': 'التوثيق',
      'nav.security': 'الأمان',
      'nav.faq': 'الأسئلة',
      'nav.contact': 'تواصل',
      'nav.menu': 'فتح قائمة التنقل',
      'nav.close': 'إغلاق قائمة التنقل',
      'lang.switch': 'تبديل لغة الواجهة إلى الإنجليزية',
      'lang.code': 'EN',
      'top.label': 'العودة إلى الأعلى',
      'brand.tag': 'مركز تحكم واتساب محلي',
      'footer.pages': 'الصفحات',
      'footer.resources': 'الموارد',
      'footer.contact': 'تواصل',
      'footer.tagline': 'مركز تحكم واتساب يعمل محليًا أولًا. قاعدة البيانات والجلسات والوسائط تبقى على جهازك.',
      'footer.rights': 'جميع الحقوق محفوظة.',
      'footer.local': 'يعمل محليًا — بلا سحابة وبلا حسابات.',
      'footer.version': 'الإصدار'
    }
  };

  var LANG_KEY = 'qallix.lang';
  var currentLang = 'ar';

  function readStoredLang() {
    try {
      var v = window.localStorage.getItem(LANG_KEY);
      return v === 'en' || v === 'ar' ? v : 'ar';
    } catch (e) {
      return 'ar';
    }
  }

  function storeLang(lang) {
    try { window.localStorage.setItem(LANG_KEY, lang); } catch (e) { /* private mode */ }
  }

  function applyLanguage(lang, persist) {
    currentLang = lang === 'en' ? 'en' : 'ar';
    var dict = I18N[currentLang];

    $$('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var value = dict[key];
      if (typeof value === 'undefined') return;
      el.textContent = value;
      if (currentLang === 'en') {
        el.setAttribute('lang', 'en');
      } else {
        el.removeAttribute('lang');
      }
    });

    var toggle = $('#lang-toggle');
    if (toggle) {
      toggle.textContent = dict['lang.code'];
      toggle.setAttribute('aria-label', dict['lang.switch']);
      toggle.setAttribute('title', dict['lang.switch']);
      toggle.setAttribute('aria-pressed', currentLang === 'en' ? 'true' : 'false');
    }

    var topBtn = $('#to-top');
    if (topBtn) topBtn.setAttribute('aria-label', dict['top.label']);

    var navBtn = $('#nav-toggle');
    if (navBtn) {
      var expanded = navBtn.getAttribute('aria-expanded') === 'true';
      navBtn.setAttribute('aria-label', dict[expanded ? 'nav.close' : 'nav.menu']);
    }

    html.setAttribute('data-lang', currentLang);
    if (persist !== false) storeLang(currentLang);
  }

  var langToggle = $('#lang-toggle');
  on(langToggle, 'click', function () {
    applyLanguage(currentLang === 'ar' ? 'en' : 'ar', true);
  });

  /* ------------------------------------------------------------------------
     Active navigation link
     ---------------------------------------------------------------------- */
  (function markActiveLink() {
    var here = window.location.pathname.split('/').pop() || 'index.html';
    if (here === '') here = 'index.html';
    var links = $$('.site-nav a[href]');
    links.forEach(function (link) {
      var target = link.getAttribute('href').split('#')[0];
      if (!target) return;
      if (target === here) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  })();

  /* ------------------------------------------------------------------------
     Mobile navigation
     ---------------------------------------------------------------------- */
  (function mobileNav() {
    var toggle = $('#nav-toggle');
    var nav = $('#site-nav');
    if (!toggle || !nav) return;

    var icon = toggle.querySelector('.ic');

    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', I18N[currentLang][open ? 'nav.close' : 'nav.menu']);
      if (icon) {
        icon.classList.toggle('ic-menu', !open);
        icon.classList.toggle('ic-close', open);
      }
    }

    on(toggle, 'click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    $$('a', nav).forEach(function (link) {
      on(link, 'click', function () { setOpen(false); });
    });

    on(document, 'keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    on(document, 'click', function (e) {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      setOpen(false);
    });

    var mq = window.matchMedia('(min-width: 961px)');
    function onChange() { if (mq.matches) setOpen(false); }
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  })();

  /* ------------------------------------------------------------------------
     Smooth in-page scrolling + focus management
     ---------------------------------------------------------------------- */
  (function smoothAnchors() {
    on(document, 'click', function (e) {
      var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;
      var hash = link.getAttribute('href');
      if (!hash || hash === '#' || hash.length < 2) return;
      var target;
      try {
        target = document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch (err) {
        target = document.getElementById(hash.slice(1));
      }
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', hash);
      }
    });
  })();

  /* ------------------------------------------------------------------------
     Back to top
     ---------------------------------------------------------------------- */
  (function backToTop() {
    var btn = $('#to-top');
    if (!btn) return;
    var ticking = false;

    function update() {
      btn.classList.toggle('is-visible', window.scrollY > 420);
      ticking = false;
    }

    on(window, 'scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    on(btn, 'click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      var main = document.getElementById('main');
      if (main) {
        if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
      }
    });

    update();
  })();

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ---------------------------------------------------------------------- */
  (function revealOnScroll() {
    var items = $$('.reveal');
    if (!items.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  })();

  /* ------------------------------------------------------------------------
     Copy-to-clipboard for code blocks
     ---------------------------------------------------------------------- */
  (function copyButtons() {
    var live = null;
    function announce(message) {
      if (!live) {
        live = document.createElement('div');
        live.className = 'visually-hidden';
        live.setAttribute('role', 'status');
        live.setAttribute('aria-live', 'polite');
        document.body.appendChild(live);
      }
      live.textContent = message;
    }

    function legacyCopy(text) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(area);
      return ok;
    }

    function copyText(text, button) {
      var done = function (ok) {
        if (!ok) {
          announce('تعذّر النسخ التلقائي؛ حدّد النص وانسخه يدويًا.');
          return;
        }
        var label = button.querySelector('.copy-label');
        var original = label ? label.textContent : '';
        button.classList.add('is-done');
        if (label) label.textContent = 'تم النسخ';
        announce('تم نسخ النص.');
        window.setTimeout(function () {
          button.classList.remove('is-done');
          if (label) label.textContent = original;
        }, 1800);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () {
          done(legacyCopy(text));
        });
      } else {
        done(legacyCopy(text));
      }
    }

    $$('.code-block').forEach(function (block) {
      var pre = block.querySelector('pre');
      if (!pre || block.querySelector('.copy-btn')) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.setAttribute('aria-label', 'نسخ محتوى الكود');
      btn.innerHTML = '<span class="ic ic-copy" aria-hidden="true"></span><span class="copy-label">نسخ</span>';
      on(btn, 'click', function () {
        copyText(pre.innerText.replace(/\s+$/, ''), btn);
      });
      block.appendChild(btn);
    });
  })();

  /* ------------------------------------------------------------------------
     Command reference search & filter (commands.html)
     ---------------------------------------------------------------------- */
  (function commandFilter() {
    var input = $('#cmd-search');
    var list = $('#cmd-list');
    if (!input || !list) return;

    var chips = $$('.filter-btn');
    var countEl = $('#cmd-count');
    var emptyEl = $('#cmd-empty');
    var cmds = $$('.cmd', list);
    var groups = $$('.cmd-group', list);
    var activeCat = 'all';
    var timer = null;

    /* Normalise Arabic so "احصائيات" matches "إحصائيات", and ignore diacritics. */
    function normalize(value) {
      return String(value || '')
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
        .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
        .replace(/\u0649/g, '\u064A')
        .replace(/\u0629/g, '\u0647')
        .replace(/\u0640/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function apply() {
      var query = normalize(input.value);
      var tokens = query ? query.split(' ') : [];
      var visible = 0;

      cmds.forEach(function (cmd) {
        var cat = cmd.getAttribute('data-cat');
        var haystack = normalize(cmd.getAttribute('data-key') || '') + ' ' +
          normalize(cmd.textContent);
        var catOk = activeCat === 'all' || cat === activeCat;
        var textOk = tokens.every(function (t) { return haystack.indexOf(t) !== -1; });
        var show = catOk && textOk;
        cmd.hidden = !show;
        if (show) visible += 1;
      });

      groups.forEach(function (group) {
        var any = group.querySelector('.cmd:not([hidden])');
        group.hidden = !any;
      });

      if (countEl) {
        countEl.innerHTML = 'النتائج: <b>' + visible + '</b> من ' + cmds.length + ' أمرًا';
      }
      if (emptyEl) emptyEl.hidden = visible !== 0;
    }

    function schedule() {
      window.clearTimeout(timer);
      timer = window.setTimeout(apply, 70);
    }

    on(input, 'input', schedule);

    on(input, 'keydown', function (e) {
      if (e.key === 'Escape') {
        input.value = '';
        apply();
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        apply();
      }
    });

    chips.forEach(function (chip) {
      on(chip, 'click', function () {
        activeCat = chip.getAttribute('data-filter') || 'all';
        chips.forEach(function (c) {
          c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
        });
        apply();
      });
    });

    on(document, 'keydown', function (e) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (typing) return;
      if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        input.focus();
        input.select();
        input.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });

    apply();
  })();

  /* ------------------------------------------------------------------------
     Footer year
     ---------------------------------------------------------------------- */
  (function year() {
    var el = document.getElementById('year');
    if (el) el.textContent = String(new Date().getFullYear());
  })();

  /* ------------------------------------------------------------------------
     Boot: restore language preference
     ---------------------------------------------------------------------- */
  applyLanguage(readStoredLang(), false);
})();
