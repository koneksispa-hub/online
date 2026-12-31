/* ═══════════════════════════════════════════════════════════════════════════
   KONEKSI — Datos legales del responsable (un solo lugar para editarlos)
   Se usan en el pie de página de todas las vistas y en el formulario de quejas.
   Los Términos y la Política tienen sus datos escritos en su propio texto.
   Para cambiar la ciudad, el teléfono o las versiones, edita SOLO este archivo.
   ═══════════════════════════════════════════════════════════════════════════ */
window.KX_LEGAL = {
  responsable: 'Alexander Franco Ávila',
  marca:       'Koneksi',
  ciudad:      'Cali, Colombia',               // la dirección y el NIT no van aquí: este archivo es público
  telefono:    '318 809 7131',
  whatsapp:    '573188097131',
  correo:      'koneksispa@gmail.com',
  web:         'https://koneksiapp.com',
  versionTerminos: 'T-1.3',                    // súbela cuando cambien los Términos
  // Cargo de cancelación de los Términos (sección 5): 10 % del valor total o, si es mayor, lo que cobra Wompi por ese pago (2,65 % + $700, más IVA).
  // Si cambia, cámbialo también en terminos.html, en unirse.html y contrato.html (7.1) y en el script de reservas (KX_CARGO).
  cargo: { valor: 0.10, wompi: 0.0265, fijo: 700, iva: 0.19 },
  versionPolitica: 'P-2.6'                     // súbela cuando cambie la Política
};

/** Cargo de cancelación en pesos. total: valor del servicio o evento · pagado: lo que se paga por Wompi. Nunca supera lo pagado. */
window.kxCargoCancel = function (total, pagado) {
  var c = window.KX_LEGAL.cargo;
  return Math.min(pagado, Math.max(Math.round(total * c.valor), Math.ceil((pagado * c.wompi + c.fijo) * (1 + c.iva) - 1e-6)));
};

/** Rellena cualquier elemento con data-kx-legal con el bloque de identificación legal. */
(function () {
  function pintar() {
    var L = window.KX_LEGAL, els = document.querySelectorAll('[data-kx-legal]');
    for (var i = 0; i < els.length; i++) {
      els[i].innerHTML =
        '<span>' + L.responsable + ' — ' + L.marca + '</span>' +
        '<span>' + L.ciudad + '</span>' +
        '<span>Tel. y WhatsApp <a href="https://wa.me/' + L.whatsapp + '" target="_blank" rel="noopener">' + L.telefono + '</a> · <a href="mailto:' + L.correo + '">' + L.correo + '</a></span>' +
        '<span><a href="' + L.web + '/terminos">Términos y Condiciones</a> · <a href="' + L.web + '/politica-privacidad">Política de Tratamiento de Datos</a> · <a href="' + L.web + '/quejas">Quejas y reclamos</a> · <a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio</a></span>';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pintar); else pintar();
})();
