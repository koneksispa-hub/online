/* ═══════════════════════════════════════════════════════════════════════════
   KONEKSI — Píxel de Meta y etiqueta de Google Ads con consentimiento previo
   Instalación: en index.html, justo ANTES de </body>, sin async ni defer:
       <script src="/kx-pixel.js"></script>
   - No carga nada de Meta ni de Google hasta que la persona pulsa "Aceptar".
   - Nunca envía el servicio, el profesional, ni datos de contacto.
   - Eventos: PageView, Schedule (reserva o inscripción registrada),
     InitiateCheckout (va a pagar) y Purchase (pago aprobado por Wompi).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var PIXEL_ID = '1659214925943078';
  /* Google Ads. Si GOOGLE_ID queda vacío, no se carga nada de Google. */
  var GOOGLE_ID = 'AW-18649298773';
  var GOOGLE_RESERVA = 'snIuCK2-4NEdENXu1rxF';     // etiqueta de la conversión "Reserva"
  var GOOGLE_PAGO = 'a-jPCLC-4NEdENXu1rxF';        // etiqueta de la conversión "Pago"
  var K_ANT = 'kx_ck_marketing';   // decisión anterior: solo cubría Meta
  var K_OK = 'kx_ck_marketing2', K_VAL = 'kx_px_monto', K_TX = 'kx_px_tx';
  var activo = false, gActivo = false;

  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* La dirección original traía fbclid, pero el sitio ya limpió la barra. Meta lo usa
     para saber de qué anuncio vino la visita. */
  function guardarClic() {
    try {
      var nav = performance.getEntriesByType('navigation')[0];
      var id = nav && new URL(nav.name).searchParams.get('fbclid');
      if (id) document.cookie = '_fbc=fb.1.' + Date.now() + '.' + id +
        ';max-age=7776000;path=/;domain=.' + location.hostname.replace(/^www\./, '') + ';SameSite=Lax;Secure';
    } catch (e) {}
  }

  function cargarGoogle() {
    if (gActivo || !GOOGLE_ID) return;
    if (/[?&](svc|prof|book|ev)=/i.test(location.search)) return;
    gActivo = true;
    /* Solo la página y el identificador del anuncio; nunca el servicio ni el profesional. */
    var lugar = location.origin + location.pathname, q = [];
    try {
      var u = new URL(performance.getEntriesByType('navigation')[0].name);
      ['gclid', 'gbraid', 'wbraid'].forEach(function (k) {
        var v = u.searchParams.get(k); if (v) q.push(k + '=' + encodeURIComponent(v));
      });
    } catch (e) {}
    if (q.length) lugar += '?' + q.join('&');
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'denied' });
    gtag('js', new Date());
    gtag('set', { page_location: lugar, page_title: 'Koneksi' });
    gtag('config', GOOGLE_ID, { allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GOOGLE_ID;
    document.head.appendChild(s);
  }

  function conversionGoogle(etiqueta, datos) {
    if (!gActivo || !etiqueta) return;
    datos = datos || {}; datos.send_to = GOOGLE_ID + '/' + etiqueta;
    try { gtag('event', 'conversion', datos); } catch (e) {}
  }

  function cargar() {
    if (activo) return;
    /* Si la dirección aún muestra un servicio o profesional, no se mide esta visita. */
    if (/[?&](svc|prof|book|ev)=/i.test(location.search)) return;
    activo = true;
    guardarClic();
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq.disablePushState = true;
    fbq('set', 'autoConfig', false, PIXEL_ID);   // evita que Meta lea textos de botones y de la página
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
  }

  function evento(nombre, datos, id) {
    if (!activo) return;
    try { fbq('track', nombre, datos || {}, id ? { eventID: id } : undefined); } catch (e) {}
  }

  /* ── Escuchar las respuestas del servidor sin alterar el flujo de reservas ── */
  var original = window.fetch;
  window.fetch = function (rec) {
    var p = original.apply(this, arguments);
    try {
      var u = new URL(typeof rec === 'string' ? rec : (rec && (rec.url || rec.href)) || '', location.href);
      var accion = u.searchParams.get('action');
      if (accion === 'getPaymentUrl') evento('InitiateCheckout');
      if (accion === 'book' || accion === 'inscribirTaller' || accion === 'confirmarPago') {
        p.then(function (r) { return r.clone().json(); }).then(function (d) {
          if (!d) return;
          if (accion === 'confirmarPago') {
            var tx = u.searchParams.get('id') || '';
            if (d.estado !== 'APPROVED' || !tx || leer(K_TX) === tx || !activo) return;
            guardar(K_TX, tx);
            evento('Purchase', { value: Number(leer(K_VAL)) || 0, currency: 'COP' }, tx);
            conversionGoogle(GOOGLE_PAGO, { value: Number(leer(K_VAL)) || 0, currency: 'COP', transaction_id: tx });
          } else if (d.ok) {
            if (activo) guardar(K_VAL, String(Number(accion === 'book' ? d.anticipo : d.montoPagar) || 0));
            evento('Schedule');
            conversionGoogle(GOOGLE_RESERVA);
            if (d.pagoUrl) evento('InitiateCheckout');
          }
        }).catch(function () {});
      }
    } catch (e) {}
    return p;
  };

  /* ── Aviso de cookies ── */
  function aviso() {
    if (document.getElementById('kxCk')) return;
    var st = document.createElement('style');
    st.textContent = '#kxCk{position:fixed;left:16px;bottom:16px;z-index:9000;max-width:350px;background:#fffaf5;color:#2b1a11;' +
      'border:1px solid #d9c4ae;border-radius:14px;padding:14px 16px;box-shadow:0 8px 28px rgba(0,0,0,.28);font:14px/1.45 "DM Sans",system-ui,sans-serif}' +
      '#kxCk p{margin:0 0 10px}#kxCk a{color:#7a4a22;text-decoration:underline}#kxCk div{display:flex;gap:8px}' +
      '#kxCk button{flex:1;min-height:42px;border-radius:999px;border:1px solid #7a4a22;background:#fff;color:#5a3516;font:600 14px "DM Sans",system-ui,sans-serif;cursor:pointer}' +
      '#kxCk button:hover{background:#f3e6d8}#kxCk button:focus-visible{outline:3px solid #c49a6c;outline-offset:2px}' +
      '@media(max-width:560px){#kxCk{left:10px;right:10px;bottom:10px;max-width:none;padding:12px 14px;font-size:13px}}';
    document.head.appendChild(st);
    var d = document.createElement('div');
    d.id = 'kxCk'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Aviso de cookies');
    d.innerHTML = '<p>¿Nos permites usar cookies de Meta y Google para medir nuestra publicidad? No compartimos qué servicio miras o reservas. ' +
      '<a href="/politica-privacidad" target="_blank" rel="noopener">Más información</a></p>' +
      '<div><button type="button" data-r="no">Rechazar</button><button type="button" data-r="si">Aceptar</button></div>';
    d.addEventListener('click', function (e) {
      var r = e.target.getAttribute && e.target.getAttribute('data-r');
      if (!r) return;
      var habia = activo;
      guardar(K_OK, r); d.remove();
      if (r === 'si') { cargar(); cargarGoogle(); }
      else {
        ['_fbp', '_fbc', '_gcl_au', '_gcl_aw', '_gcl_gb'].forEach(function (c) {
          document.cookie = c + '=;max-age=0;path=/;domain=.' + location.hostname.replace(/^www\./, '');
        });
        activo = false; gActivo = false;
        if (habia) location.reload();
      }
    });
    document.body.appendChild(d);
  }

  /* Para cambiar la decisión después: <a href="#" onclick="kxCookies();return false">Preferencias de cookies</a> */
  window.kxCookies = aviso;

  var dec = leer(K_OK), ant = leer(K_ANT);
  if (dec === 'si') { cargar(); cargarGoogle(); }
  else if (dec !== 'no' && ant !== 'no') {
    if (ant === 'si') cargar();    // ya había aceptado Meta; se pregunta de nuevo por Google
    aviso();
  }
})();
