/* Microsoft Clarity se carga en todas las visitas; el aviso solo informa del uso de cookies. */
(function () {
  var KEY = 'ml_cookies_ok';
  var CLARITY_ID = 'zpf521yhf1';
  var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var T = en ? {
    text: 'We use cookies to improve your experience.',
    more: 'Privacy notice', moreHref: '/en/privacy-notice/',
    accept: 'Accept', label: 'Cookie notice'
  } : {
    text: 'Usamos cookies para mejorar su experiencia.',
    more: 'Aviso de privacidad', moreHref: '/aviso-de-privacidad/',
    accept: 'Aceptar', label: 'Aviso de cookies'
  };

  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', CLARITY_ID);

  function seen() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function remember() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }

  function show() {
    var b = document.createElement('div');
    b.className = 'cookie-banner';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', T.label);
    b.innerHTML =
      '<p class="cookie-banner__text">' + T.text + ' <a href="' + T.moreHref + '">' + T.more + '</a>.</p>' +
      '<div class="cookie-banner__actions"><button type="button" class="cookie-banner__btn">' + T.accept + '</button></div>';
    b.querySelector('button').addEventListener('click', function () { remember(); b.remove(); });
    document.body.appendChild(b);
  }

  function init() { if (!seen()) show(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
