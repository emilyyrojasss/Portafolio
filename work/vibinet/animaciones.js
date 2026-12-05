// Detalles de movimiento de las pantallas de la app (portales y panel de administración).
// Aquí no hay animaciones de scroll: esas son solo del landing (Inicio, Sobre nosotros, Contacto; ver sitio.js).
// Solo efectos al pasar el mouse: luz que sigue al cursor en tarjetas, botones magnéticos y parallax del orbe,
// más el encabezado que se oscurece al bajar.
// Funciona en las pantallas .dc.html (que se renderizan después y se re-renderizan) y en las .html del kit.
// Solo agrega clases y variables CSS: nunca toca los estilos en línea (support.js los reescribe).
// Con "reducir movimiento" activado no anima nada.
(function () {
  var root = document.documentElement;
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (quieto) { root.classList.add('anim-off'); return; }
  root.classList.add('anim');

  // support.js puede reiniciar el atributo class al volver a renderizar: guardamos las clases
  // de cada elemento y las reponemos en cada pasada.
  var vivos = new Set();
  function fijar(el, cls) {
    (el.__cls || (el.__cls = [])).push(cls);
    el.classList.add(cls);
    vivos.add(el);
  }
  function reponer() {
    vivos.forEach(function (el) {
      if (!el.isConnected) { vivos.delete(el); return; }
      for (var i = 0; i < el.__cls.length; i++) if (!el.classList.contains(el.__cls[i])) el.classList.add(el.__cls[i]);
    });
  }

  function escanear() {
    reponer();
    document.querySelectorAll('.lift, .tile, .card-h, .card, .panel, .stat, a[style*="border-radius: 22px"], a[style*="border-radius: 24px"]').forEach(luz);
    document.querySelectorAll('.mint, .btn.mint, a[style*="background: rgb(172, 254, 192)"], button[style*="background: rgb(172, 254, 192)"]').forEach(iman);
    document.querySelectorAll('.orbe').forEach(parallax);
  }

  // ---------- Luz que sigue al cursor ----------
  function luz(el) {
    if (el.__luz) return;
    el.__luz = true;
    fijar(el, 'luz');
    if (getComputedStyle(el).position === 'static') fijar(el, 'luz-rel');
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  // ---------- Botón magnético ----------
  function iman(el) {
    if (el.__iman || el.closest('header, .hd') && innerWidth < 900) return;
    el.__iman = true;
    fijar(el, 'iman');
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--ix', ((e.clientX - r.left) / r.width - 0.5) * 8 + 'px');
      el.style.setProperty('--iy', ((e.clientY - r.top) / r.height - 0.5) * 6 + 'px');
    });
    el.addEventListener('pointerleave', function () {
      el.style.setProperty('--ix', '0px'); el.style.setProperty('--iy', '0px');
    });
  }

  // ---------- Orbe: se mueve un poco con el mouse ----------
  function parallax(el) {
    if (el.__px) return;
    el.__px = true;
    fijar(el, 'orbe-px');
    window.addEventListener('pointermove', function (e) {
      el.style.setProperty('--ox', ((e.clientX / innerWidth) - 0.5) * 24 + 'px');
      el.style.setProperty('--oy', ((e.clientY / innerHeight) - 0.5) * 18 + 'px');
    }, { passive: true });
  }

  // ---------- Encabezado más sólido al bajar ----------
  function scroll() { root.classList.toggle('scroll-on', window.scrollY > 24); }
  window.addEventListener('scroll', scroll, { passive: true });

  var pendiente = false;
  function programar() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () { pendiente = false; escanear(); });
  }
  new MutationObserver(programar).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  document.addEventListener('DOMContentLoaded', function () { programar(); scroll(); });
})();
