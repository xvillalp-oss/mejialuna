/* Formulario del libro: manda el registro a HubSpot y lleva a la página de gracias. */
(function () {
  var URL_HS = 'https://api.hsforms.com/submissions/v3/integration/submit/50779185/f87b425c-fa8d-4df0-8ef0-73cbb073e09f';
  function cookie(n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : null; }
  document.querySelectorAll('form[data-libro]').forEach(function (f) {
    var btn = f.querySelector('button'), msg = f.querySelector('.f__e'), label = btn.textContent, busy = false;
    function fail(t, focus) { msg.textContent = t; msg.hidden = false; btn.disabled = busy = false; btn.textContent = label; if (focus) f.email.focus(); }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var email = f.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('Revise su correo: parece que está incompleto.', true);
      busy = btn.disabled = true; btn.textContent = 'Enviando…'; msg.hidden = true;
      var fields = [];
      ['email', 'firstname', 'company'].forEach(function (n) {
        var v = f[n].value.trim();
        if (v) fields.push({ objectTypeId: '0-1', name: n, value: v });
      });
      var context = { pageUri: location.href, pageName: document.title }, hutk = cookie('hubspotutk');
      if (hutk) context.hutk = hutk;
      fetch(URL_HS, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields, context: context }) })
        .then(function (r) {
          if (r.ok) { location.href = '/libro/gracias/'; return; }
          return r.text().then(function (t) {
            if (/INVALID_EMAIL|BLOCKED_EMAIL/.test(t)) fail('No pudimos usar ese correo. Revíselo o escriba otro.', true);
            else fail('No pudimos enviar sus datos. Intente de nuevo en un momento.');
          });
        })
        .catch(function () { fail('No hay conexión. Revise su internet e intente de nuevo.'); });
    });
  });
})();
