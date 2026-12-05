// Celular (20 oct 2026): detalles que el CSS solo no alcanza. Lo cargan prototipo.js (pantallas .dc.html) y kit.js (.html).
// - Barras que se deslizan de lado (pestañas, submenú de Configuración, filtros): difumina el borde por donde siguen
//   (clases m-desliza, m-medio, m-fin; estilos en movil.css) y, al abrir la pantalla, deja a la vista la pestaña elegida.
// Solo agrega clases: support.js puede volver a pintar la pantalla, así que se repite en cada cambio.
(function () {
  var hechas = new WeakSet();

  function esBarra(el) {
    if (el.scrollWidth <= el.clientWidth + 4) return false;
    var cs = getComputedStyle(el);
    if (!/(auto|scroll)/.test(cs.overflowX)) return false;
    var r = el.getBoundingClientRect();
    return r.height > 0 && r.height <= 90; // barras de una sola fila, no tablas ni calendarios
  }

  function bordes(el) {
    var fin = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    var ini = el.scrollLeft <= 4;
    el.classList.toggle('m-medio', !ini && !fin);
    el.classList.toggle('m-fin', !ini && fin);
  }

  function revisar() {
    var cands = document.querySelectorAll('[role="tablist"], nav, .tabs, .chips, .cats, [style*="overflow-x: auto"]');
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      if (el.closest('header') && !el.closest('main')) continue;
      var si = esBarra(el);
      el.classList.toggle('m-desliza', si);
      if (!si) { el.classList.remove('m-medio', 'm-fin'); continue; }
      bordes(el);
      if (!hechas.has(el)) {
        hechas.add(el);
        el.addEventListener('scroll', function () { bordes(this); }, { passive: true });
        var act = el.querySelector('[aria-current], [aria-selected="true"], [aria-pressed="true"], .on');
        if (act) {
          var r = act.getBoundingClientRect(), rb = el.getBoundingClientRect();
          if (r.right > rb.right - 24 || r.left < rb.left) el.scrollLeft += r.left - rb.left - (rb.width - r.width) / 2;
          bordes(el);
        }
      }
    }
  }

  var t = null;
  function luego() { clearTimeout(t); t = setTimeout(revisar, 120); }
  new MutationObserver(luego).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('resize', luego);
  addEventListener('load', luego);
  document.addEventListener('DOMContentLoaded', luego);
})();
