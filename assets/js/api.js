/* Connects the static site to the local QALLIX bot API.
   Base URL resolution: ?api=... (saved) → localStorage → http://127.0.0.1:3000 */
(function () {
  'use strict';
  var params = new URLSearchParams(window.location.search);
  var fromQuery = params.get('api');
  if (fromQuery) { try { localStorage.setItem('qallix.api', fromQuery); } catch (e) {} }
  var stored = '';
  try { stored = localStorage.getItem('qallix.api') || ''; } catch (e) {}
  var selfHosted = /\/site(\/|$)/.test(window.location.pathname) || /\/portal/.test(window.location.pathname);
  var base = (fromQuery || stored || (selfHosted ? window.location.origin : '') || 'http://127.0.0.1:3000').replace(/\/+$/, '');
  window.QALLIX_API = base;

  function paint(el, state, text) {
    el.textContent = text;
    el.dataset.state = state;
  }

  function bindLinks() {
    document.querySelectorAll('[data-qallix-link]').forEach(function (a) {
      a.href = window.QALLIX_API + '/portal';
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  function refreshStatus() {
    var nodes = document.querySelectorAll('[data-qallix-status]');
    if (!nodes.length) return;
    nodes.forEach(function (el) { paint(el, 'loading', 'جارٍ الاتصال…'); });
    fetch(window.QALLIX_API + '/api/public/status', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        nodes.forEach(function (el) {
          paint(el, 'online', 'متصل · v' + data.version);
          el.title = 'QALLIX API: ' + window.QALLIX_API + ' · ' + data.connected + ' حساب متصل';
        });
        document.querySelectorAll('[data-qallix-version]').forEach(function (el) { el.textContent = 'v' + data.version; });
      })
      .catch(function () {
        nodes.forEach(function (el) {
          paint(el, 'offline', 'غير متصل');
          el.title = 'شغّل البوت محليًا، أو افتح الموقع بـ ?api=رابط-النفق (مثال: https://xxx.trycloudflare.com)';
        });
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindLinks();
    refreshStatus();
    setInterval(refreshStatus, 60000);
  });
})();
