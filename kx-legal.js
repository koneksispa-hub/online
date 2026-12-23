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
  versionTerminos: 'T-1.0',                    // súbela cuando cambien los Términos
  versionPolitica: 'P-2.2'                     // súbela cuando cambie la Política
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
