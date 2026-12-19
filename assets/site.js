/* Mejía Luna – script compartido (v1.43)
   1) Video del encabezado: solo se descarga en pantallas de más de 768 px y sin "ahorro de datos".
      En celular se queda la imagen fija (poster).
   2) Visitas desde IA: marca en Microsoft Clarity las sesiones que llegan desde ChatGPT, Perplexity,
      Gemini, Copilot, Claude, Meta AI o DeepSeek (etiqueta "ai_referrer"). */
(function () {
  var big = window.matchMedia && window.matchMedia('(min-width: 769px)').matches;
  var save = navigator.connection && navigator.connection.saveData;
  if (big && !save) {
    var vids = document.querySelectorAll('video[data-hero]');
    for (var i = 0; i < vids.length; i++) {
      var v = vids[i], ss = v.querySelectorAll('source[data-src]');
      for (var j = 0; j < ss.length; j++) ss[j].src = ss[j].getAttribute('data-src');
      v.load();
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }
  }
  try {
    var hosts = [['chatgpt', 'chatgpt.com'], ['chatgpt', 'chat.openai.com'], ['perplexity', 'perplexity.ai'],
      ['gemini', 'gemini.google.com'], ['copilot', 'copilot.microsoft.com'], ['claude', 'claude.ai'],
      ['meta-ai', 'meta.ai'], ['deepseek', 'deepseek.com']];
    var ref = document.referrer || '', utm = '', src = null, k;
    var m = location.search.match(/[?&]utm_source=([^&]+)/); if (m) utm = decodeURIComponent(m[1]).toLowerCase();
    for (k = 0; k < hosts.length && !src; k++) {
      if (ref.indexOf(hosts[k][1]) > -1 || (utm && (utm.indexOf(hosts[k][1]) > -1 || utm === hosts[k][0]))) src = hosts[k][0];
    }
    if (src) sessionStorage.setItem('ai_ref', src); else src = sessionStorage.getItem('ai_ref');
    if (src) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      window.clarity('set', 'ai_referrer', src);
      window.clarity('event', 'ai_visit');
    }
  } catch (e) {}
})();

/* 3) Calendly (v1.43): el calendario incrustado se descarga solo cuando el visitante se acerca
      a esa sección (600 px antes), no al abrir la página. Mejora la interactividad. */
(function () {
  var box = document.querySelector('.calendly-inline-widget');
  if (!box) return;
  var done = false;
  function load() {
    if (done) return; done = true;
    var css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = 'https://assets.calendly.com/assets/external/widget.css';
    document.head.appendChild(css);
    var s = document.createElement('script');
    s.src = 'https://assets.calendly.com/assets/external/widget.js'; s.async = true;
    s.onload = function () {
      setTimeout(function () {
        if (!box.querySelector('iframe') && window.Calendly && Calendly.initInlineWidget) {
          Calendly.initInlineWidget({ url: box.getAttribute('data-url'), parentElement: box });
        }
      }, 50);
    };
    document.body.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); }
    }, { rootMargin: '600px 0px' });
    io.observe(box);
  } else { load(); }
})();
