/* Aviso de cookies con Aceptar y Rechazar.
   Microsoft Clarity se carga en todas las visitas. Sin aceptación funciona sin cookies
   (cada página cuenta como una sesión aparte); al aceptar, usa sus cookies normales.
   HubSpot (seguimiento e Intención de compra) también se carga siempre, sin su propio banner:
   sin aceptación cuenta visitas de forma anónima; al aceptar, usa cookies y su IP para identificar la empresa.
   La decisión se guarda en localStorage y se puede cambiar desde "Preferencias de cookies" en el pie. */
(function () {
  var KEY = 'ml_cookie_consent';            // 'granted' | 'denied'
  var CLARITY_ID = 'zpf521yhf1';
  var HUBSPOT_ID = '50779185';
  var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var T = en ? {
    text: 'We use cookies to improve your experience. You can accept or reject them and change your choice at any time from the page footer.',
    more: 'Privacy notice', moreHref: '/en/privacy-notice/',
    accept: 'Accept', reject: 'Reject', label: 'Cookie notice'
  } : {
    text: 'Usamos cookies para mejorar su experiencia. Puede aceptarlas o rechazarlas y cambiar su decisión cuando quiera desde el pie de página.',
    more: 'Aviso de privacidad', moreHref: '/aviso-de-privacidad/',
    accept: 'Aceptar', reject: 'Rechazar', label: 'Aviso de cookies'
  };

  function read() {
    try { var v = localStorage.getItem(KEY); return v === 'granted' || v === 'denied' ? v : null; }
    catch (e) { return null; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, v); localStorage.removeItem('ml_cookies_ok'); } catch (e) {}
  }
  function signal(v, prev) {
    var ok = v === 'granted';
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: v });
    window._hsp = window._hsp || [];
    if (prev === 'granted' && !ok) window._hsp.push(['revokeCookieConsent']);
    window._hsp.push(['setHubSpotConsent', { analytics: ok, functionality: ok, advertisement: false }]);
  }

  // Clarity: se carga siempre y recibe de inmediato la decisión guardada (o "denied" si no hay).
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', CLARITY_ID);
  signal(read() || 'denied');

  // HubSpot: nuestro aviso sustituye al banner de HubSpot; la decisión ya quedó en _hsp antes de cargar.
  window.disableHubSpotCookieBanner = true;
  (function (d) {
    if (d.getElementById('hs-script-loader')) return;
    var t = d.createElement('script');
    t.id = 'hs-script-loader'; t.async = true; t.defer = true;
    t.src = 'https://js-na1.hs-scripts.com/' + HUBSPOT_ID + '.js';
    d.body.appendChild(t);
  })(document);

  var banner = null;
  function choose(v) {
    var prev = read();
    save(v);
    if (v !== prev) signal(v, prev);
    if (banner) { banner.remove(); banner = null; }
  }

  function show() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', T.label);
    banner.innerHTML =
      '<p class="cookie-banner__text">' + T.text + ' <a href="' + T.moreHref + '">' + T.more + '</a>.</p>' +
      '<div class="cookie-banner__actions">' +
        '<button type="button" class="cookie-banner__btn" data-v="denied">' + T.reject + '</button>' +
        '<button type="button" class="cookie-banner__btn" data-v="granted">' + T.accept + '</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]');
      if (b) choose(b.getAttribute('data-v'));
    });
    document.body.appendChild(banner);
  }

  function init() {
    if (!read()) show();
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-cookie-settings]');
      if (a) { e.preventDefault(); show(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
