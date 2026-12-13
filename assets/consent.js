/* Aviso de cookies: Microsoft Clarity solo se carga si la persona acepta. */
(function () {
  var KEY = 'ml_consent';
  var CLARITY_ID = 'zpf521yhf1';
  var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var T = en ? {
    text: 'We use analytics cookies (Microsoft Clarity) to understand how the site is used and improve it. They are only turned on if you accept.',
    more: 'Privacy notice', moreHref: '/en/privacy-notice/',
    accept: 'Accept', reject: 'Reject', settings: 'Cookie settings', label: 'Cookie notice'
  } : {
    text: 'Usamos cookies de análisis (Microsoft Clarity) para entender cómo se usa el sitio y mejorarlo. Solo se activan si usted acepta.',
    more: 'Aviso de privacidad', moreHref: '/aviso-de-privacidad/',
    accept: 'Aceptar', reject: 'Rechazar', settings: 'Configurar cookies', label: 'Aviso de cookies'
  };

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadClarity() {
    if (window.clarity) return;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
    window.clarity('consent');
  }

  var banner;
  function hide() { if (banner) { banner.remove(); banner = null; } }
  function show() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', T.label);
    banner.innerHTML =
      '<p class="cookie-banner__text">' + T.text + ' <a href="' + T.moreHref + '">' + T.more + '</a>.</p>' +
      '<div class="cookie-banner__actions">' +
      '<button type="button" class="cookie-banner__btn" data-consent="denied">' + T.reject + '</button>' +
      '<button type="button" class="cookie-banner__btn" data-consent="granted">' + T.accept + '</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('[data-consent]');
      if (!b) return;
      var v = b.getAttribute('data-consent');
      var had = get();
      set(v);
      hide();
      if (v === 'granted') loadClarity();
      else if (had === 'granted') location.reload(); /* descarga Clarity si ya estaba activo */
    });
    document.body.appendChild(banner);
  }

  function addSettingsLink() {
    var fb = document.querySelector('.footer__bottom');
    if (!fb || fb.querySelector('[data-cookie-settings]')) return;
    var a = document.createElement('a');
    a.href = '#'; a.setAttribute('data-cookie-settings', '');
    a.className = 'footer__cookies';
    a.textContent = T.settings;
    a.addEventListener('click', function (e) { e.preventDefault(); show(); });
    fb.appendChild(document.createTextNode(' · '));
    fb.appendChild(a);
  }

  function init() {
    var c = get();
    if (c === 'granted') loadClarity();
    else if (c !== 'denied') show();
    addSettingsLink();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
