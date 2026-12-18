/* Aviso de cookies con Aceptar y Rechazar, y consentimiento tácito (art. 7 LFPDPPP).
   - Primera página sin decisión: Clarity, HubSpot y Google Analytics cargan sin cookies.
   - Si la persona sigue navegando (desplaza la página, hace clic fuera del aviso o abre otra página)
     sin rechazar, se registra consentimiento tácito y las tres herramientas usan sus cookies;
     HubSpot usa además la IP para identificar la empresa.
   - Rechazar apaga las cookies (y borra las de HubSpot). Aceptar las confirma.
   - El aviso sigue visible hasta que la persona elige, y se reabre desde "Preferencias de cookies" en el pie. */
(function () {
  var KEY = 'ml_cookie_consent';            // 'granted' | 'denied' | 'tacit'
  var SEEN = 'ml_cookie_seen';              // sessionStorage: ya vio el aviso en esta visita
  var CLARITY_ID = 'zpf521yhf1';
  var HUBSPOT_ID = '50779185';
  var GA_ID = 'G-9LM7F055WV';               // misma propiedad que el funnel de go.mejialuna.mx
  var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var T = en ? {
    text: 'We use cookies to improve your experience and to learn which companies visit the site. If you keep browsing, we take it that you accept them. You can reject them here or change your choice at any time from the page footer.',
    more: 'Privacy notice', moreHref: '/en/privacy-notice/',
    accept: 'Accept', reject: 'Reject', label: 'Cookie notice'
  } : {
    text: 'Usamos cookies para mejorar su experiencia y saber qué empresas visitan el sitio. Si sigue navegando, entendemos que las acepta. Puede rechazarlas aquí o cambiar su decisión cuando quiera desde el pie de página.',
    more: 'Aviso de privacidad', moreHref: '/aviso-de-privacidad/',
    accept: 'Aceptar', reject: 'Rechazar', label: 'Aviso de cookies'
  };

  function read() {
    try { var v = localStorage.getItem(KEY); return v === 'granted' || v === 'denied' || v === 'tacit' ? v : null; }
    catch (e) { return null; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, v); localStorage.removeItem('ml_cookies_ok'); } catch (e) {}
  }
  function allowed(v) { return v === 'granted' || v === 'tacit'; }
  function signal(ok, wasOk) {
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: ok ? 'granted' : 'denied' });
    window.gtag('consent', 'update', { analytics_storage: ok ? 'granted' : 'denied' });
    window._hsp = window._hsp || [];
    if (wasOk && !ok) window._hsp.push(['revokeCookieConsent']);
    window._hsp.push(['setHubSpotConsent', { analytics: ok, functionality: ok, advertisement: false }]);
  }
  function seenBefore() { try { return sessionStorage.getItem(SEEN) === '1'; } catch (e) { return false; } }
  function markSeen() { try { sessionStorage.setItem(SEEN, '1'); } catch (e) {} }

  // Segunda página de la visita sin haber elegido: eso ya es seguir navegando.
  if (read() === null && seenBefore()) save('tacit');

  // Google Analytics 4 (modo de consentimiento): sin cookies hasta que hay consentimiento; nunca publicidad.
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    analytics_storage: allowed(read()) ? 'granted' : 'denied',
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
  });
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);
  (function (d) {
    var t = d.createElement('script');
    t.async = true; t.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    d.head.appendChild(t);
  })(document);

  // Clarity: se carga siempre y recibe de inmediato la decisión vigente.
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', CLARITY_ID);
  signal(allowed(read()), false);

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
  function set(v) {
    var prev = read();
    save(v);
    if (allowed(v) !== allowed(prev)) signal(allowed(v), allowed(prev));
  }
  function choose(v) {
    set(v);
    if (banner) { banner.remove(); banner = null; }
  }

  // Primera página: seguir navegando = desplazar la página o hacer clic fuera del aviso.
  function watchTacit() {
    function go() {
      if (read() === null) set('tacit');
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onClick, true);
    }
    function onScroll() { if (window.scrollY > 300) go(); }
    function onClick(e) {
      if (banner && banner.contains(e.target)) return;
      if (e.target.closest('[data-cookie-settings]')) return;
      go();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onClick, true);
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
    var v = read();
    if (v === null || v === 'tacit') show();
    if (v === null) { markSeen(); watchTacit(); }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-cookie-settings]');
      if (a) { e.preventDefault(); show(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
