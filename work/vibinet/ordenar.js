// Ordenar arrastrando: lo comparten el dashboard del profesional (dashboard.js) y el inicio del paciente (U_Inicio).
// Se arrastra la tarjeta (o la fila del panel) y una línea menta marca dónde va a quedar; al soltar, se acomoda ahí.
// Con mouse se arrastra desde cualquier parte; con el dedo, desde el agarre (⠿) para no bloquear el scroll.
// Con teclado: foco en el agarre y flechas arriba/abajo.
//
// VibOrdenar({
//   raiz: function () { return contenedor },   // donde viven los elementos (se vuelve a leer: la página puede redibujarse)
//   item: '.selector',                          // lo que se puede mover
//   id: function (el) { return 'id' },
//   activo: function () { return true },        // opcional: solo se arrastra cuando devuelve true
//   asa: '.agarre',                              // opcional: agarre para tacto y teclado
//   libre: true,                                 // opcional: se arrastra desde cualquier parte, aunque haya enlaces adentro (tarjetas del tablero)
//   eje: 'y' | 'auto',                           // 'y' = lista; 'auto' = cuadrícula (izquierda/derecha, o arriba/abajo si ocupa toda la fila)
//   scroll: function () { return el },          // opcional: lo que hace scroll mientras se arrastra (por defecto, la ventana)
//   etiqueta: function (el) { return 'Título' },
//   soltar: function (id, destino, despues) {}, // mover id antes (o después) de destino
//   teclado: function (id, paso) {}             // opcional: -1 sube, 1 baja
// })
(function () {
  if (window.VibOrdenar) return;
  var CTRL = 'input,select,textarea,button,label,a[href],[contenteditable]';
  var grupos = [], act = null, raf = null, sinClick = false;

  var st = document.createElement('style');
  st.textContent =
    '.vo-linea{position:fixed;z-index:9998;pointer-events:none;border-radius:3px;background:#ACFEC0;box-shadow:0 0 0 3px rgba(172,254,192,.22);display:none}' +
    '.vo-fantasma{position:fixed;z-index:9999;pointer-events:none;display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px 0 10px;border-radius:8px;background:#ACFEC0;color:#083048;font:500 13px/1 Inter,ui-sans-serif,system-ui,sans-serif;white-space:nowrap;box-shadow:0 12px 30px rgba(0,0,0,.35);transform:rotate(-2deg)}' +
    '.vo-arrastrando{opacity:.35 !important}' +
    'html.vo-activo,html.vo-activo *{cursor:grabbing !important;user-select:none !important;-webkit-user-select:none !important}' +
    ':root[data-tema="claro"] .vo-linea{background:#146F8B;box-shadow:0 0 0 3px rgba(20,111,139,.18)}' +
    ':root[data-tema="claro"] .vo-fantasma{background:#146F8B;color:#FFFFFF;box-shadow:0 12px 30px rgba(8,48,72,.22)}';
  (document.head || document.documentElement).appendChild(st);

  window.VibOrdenar = function (g) {
    g.eje = g.eje || 'y';
    if (g.asa) st.textContent += g.asa + '{touch-action:none}';
    grupos.push(g);
  };

  function items(g) {
    var r = g.raiz(); if (!r) return [];
    return Array.prototype.filter.call(r.querySelectorAll(g.item), function (el) { return el.getClientRects().length; });
  }
  function grupoDe(t) {
    for (var i = 0; i < grupos.length; i++) {
      var g = grupos[i], r = g.raiz(), el = t.closest && t.closest(g.item);
      if (el && r && r.contains(el) && (!g.activo || g.activo())) return { g: g, el: el };
    }
    return null;
  }

  document.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || act) return;
    var x = grupoDe(e.target); if (!x) return;
    var enAsa = x.g.asa && e.target.closest(x.g.asa);
    var c = !enAsa && !x.g.libre && e.target.closest(CTRL);
    if (c && c !== x.el && x.el.contains(c)) return; // los controles (interruptor, tamaño) siguen funcionando
    if (e.pointerType !== 'mouse' && !enAsa) return; // con el dedo, solo desde el agarre
    act = { g: x.g, el: x.el, id: x.g.id(x.el), x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false };
  });
  // Sin selección de texto al arrastrar con mouse (eso lo evita mousedown, no pointerdown)
  document.addEventListener('mousedown', function (e) { if (act) e.preventDefault(); });

  document.addEventListener('pointermove', function (e) {
    if (!act) return;
    act.x = e.clientX; act.y = e.clientY;
    if (!act.on) {
      if (Math.abs(act.x - act.x0) + Math.abs(act.y - act.y0) < 6) return;
      empezar();
    }
    e.preventDefault();
    actualizar();
  }, { passive: false });

  function empezar() {
    act.on = true;
    act.el.classList.add('vo-arrastrando');
    document.documentElement.classList.add('vo-activo');
    act.linea = document.createElement('div'); act.linea.className = 'vo-linea';
    act.fan = document.createElement('div'); act.fan.className = 'vo-fantasma';
    act.fan.innerHTML = '<span aria-hidden="true" style="font-size:16px;opacity:.7">⠿</span>';
    act.fan.appendChild(document.createTextNode(act.g.etiqueta ? act.g.etiqueta(act.el) : ''));
    document.body.appendChild(act.linea); document.body.appendChild(act.fan);
    bucle();
  }

  function actualizar() {
    var g = act.g;
    act.fan.style.left = (act.x + 14) + 'px'; act.fan.style.top = (act.y + 14) + 'px';
    var lista = items(g), t = null, hit = document.elementFromPoint(act.x, act.y);
    hit = hit && hit.closest(g.item);
    if (hit && lista.indexOf(hit) >= 0) t = hit;
    else { // en un hueco o fuera de la lista: el más cercano
      var mejor = 1e9;
      lista.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var dx = Math.max(r.left - act.x, 0, act.x - r.right), dy = Math.max(r.top - act.y, 0, act.y - r.bottom), d = dx * dx + dy * dy;
        if (d < mejor) { mejor = d; t = el; }
      });
    }
    act.dest = null;
    if (!t || t === act.el) { act.linea.style.display = 'none'; return; }
    var r = t.getBoundingClientRect(), raiz = g.raiz().getBoundingClientRect();
    var vertical = g.eje === 'y' || r.width > raiz.width * 0.66;
    var despues = vertical ? act.y > r.top + r.height / 2 : act.x > r.left + r.width / 2;
    // Si soltar ahí no cambia nada, no se muestra la línea
    var i = lista.indexOf(act.el), j = lista.indexOf(t);
    if ((j === i + 1 && !despues) || (j === i - 1 && despues)) { act.linea.style.display = 'none'; return; }
    act.dest = g.id(t); act.despues = despues;
    var cs = getComputedStyle(t.parentNode), gx = parseFloat(cs.columnGap) || 0, gy = parseFloat(cs.rowGap) || 0, L = act.linea.style;
    L.display = 'block';
    if (vertical) {
      var y = despues ? r.bottom + gy / 2 : r.top - gy / 2;
      L.left = r.left + 'px'; L.width = r.width + 'px'; L.top = (y - 2) + 'px'; L.height = '4px';
    } else {
      var x = despues ? r.right + gx / 2 : r.left - gx / 2;
      L.top = r.top + 'px'; L.height = r.height + 'px'; L.left = (x - 2) + 'px'; L.width = '4px';
    }
  }

  // Si se arrastra cerca del borde, la lista (o la página) hace scroll sola
  function bucle() {
    raf = requestAnimationFrame(function () {
      if (!act || !act.on) return;
      var sc = act.g.scroll && act.g.scroll(), top = 0, bot = innerHeight, v = 0, M = 60;
      if (sc) { var r = sc.getBoundingClientRect(); top = r.top; bot = r.bottom; }
      if (act.y < top + M) v = -Math.ceil((top + M - act.y) / 4);
      else if (act.y > bot - M) v = Math.ceil((act.y - bot + M) / 4);
      if (v) { if (sc) sc.scrollTop += v; else scrollBy(0, v); actualizar(); }
      bucle();
    });
  }

  function terminar(soltar) {
    if (!act) return;
    var a = act; act = null; cancelAnimationFrame(raf);
    if (!a.on) return;
    a.el.classList.remove('vo-arrastrando');
    document.documentElement.classList.remove('vo-activo');
    a.linea.remove(); a.fan.remove();
    sinClick = true; setTimeout(function () { sinClick = false; }, 0);
    if (soltar && a.dest) a.g.soltar(a.id, a.dest, a.despues);
  }
  document.addEventListener('pointerup', function () { terminar(true); });
  document.addEventListener('pointercancel', function () { terminar(false); });
  window.addEventListener('blur', function () { terminar(false); });
  // Lo que se suelta no se "cliquea" (las tarjetas son enlaces)
  document.addEventListener('click', function (e) { if (sinClick) { sinClick = false; e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('dragstart', function (e) { if (grupoDe(e.target)) e.preventDefault(); }); // sin el arrastre nativo del navegador

  document.addEventListener('keydown', function (e) {
    if (act && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); terminar(false); return; }
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    var x = grupoDe(e.target);
    if (!x || !x.g.teclado || !x.g.asa || !e.target.closest(x.g.asa)) return;
    e.preventDefault();
    x.g.teclado(x.g.id(x.el), e.key === 'ArrowUp' ? -1 : 1);
  }, true);
})();
