// Ajustes para ver el prototipo como una web funcional y responsive.
// - < 1440px: el lienzo se vuelve fluido (r-fl); <= 1180px: menú hamburguesa (r-nav);
//   <= 900px: celular/tablet, una columna (r-on). Ver responsive.css.
// - Marca con clases r-* los elementos de ancho/alto fijo para reacomodarlos.
// - El logo de las pantallas de ingreso/registro regresa al sitio público.
(function () {
  var ANCHO = 1440;
  var MOVIL = 900;
  var NAV = 1180;
  var root = document.documentElement;

  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'responsive.css?v=1791470020';
  document.head.appendChild(link);
  var tema = document.createElement('link');
  tema.rel = 'stylesheet';
  tema.href = 'tema.css?v=11';
  document.head.appendChild(tema);
  // Estándar de botones (hovers, rojo de cancelar, flechas): va después de todo
  var botones = document.createElement('link');
  botones.rel = 'stylesheet';
  botones.href = 'botones.css?v=4';
  document.head.appendChild(botones);
  // Detalles de celular (barras que se deslizan): ver movil.js
  var movil = document.createElement('script');
  movil.src = 'movil.js?v=1';
  document.head.appendChild(movil);
  var anim = document.createElement('script');
  anim.src = 'animaciones.js?v=5';
  document.head.appendChild(anim);

  if (!document.querySelector('meta[name="viewport"]')) {
    var meta = document.createElement('meta');
    meta.name = 'viewport';
    meta.content = 'width=device-width, initial-scale=1';
    document.head.appendChild(meta);
  }

  function px(v) {
    var m = /^(-?[\d.]+)px$/.exec(v || '');
    return m ? parseFloat(m[1]) : null;
  }

  // Separa "64px repeat(7, minmax(0px, 1fr))" en pistas, respetando paréntesis.
  function pistas(cols) {
    var out = [], cur = '', depth = 0;
    for (var i = 0; i < cols.length; i++) {
      var ch = cols[i];
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ' ' && depth === 0) { if (cur) out.push(cur); cur = ''; }
      else cur += ch;
    }
    if (cur) out.push(cur);
    return out;
  }

  // ¿Ícono o avatar? Pequeño y casi cuadrado (no logos ni textos cortos).
  function esIcono(el) {
    if (!el || el.tagName === 'BUTTON' || el.tagName === 'A') return false;
    var r = el.getBoundingClientRect();
    var w = r.width || px(el.style.width) || 0, h = r.height || px(el.style.height) || 0;
    return w > 0 && w <= 80 && h >= 16 && Math.abs(w - h) <= w * 0.35;
  }
  // Cantidad de piezas de contenido (elementos + textos sueltos).
  function piezas(el) {
    var n = 0;
    for (var i = 0; i < el.childNodes.length; i++) {
      var c = el.childNodes[i];
      if (c.nodeType === 1 || (c.nodeType === 3 && c.textContent.trim())) n++;
    }
    return n;
  }

  // Fila "apretada": algún hijo con bastante texto quedó en una columna angosta.
  // Algún hijo se sale por la izquierda (filas alineadas a la derecha).
  function fueraIzq(f) {
    var l = f.getBoundingClientRect().left;
    for (var i = 0; i < f.children.length; i++) {
      if (f.children[i].getBoundingClientRect().left < l - 2) return true;
    }
    return false;
  }

  function apretada(f) {
    if (f.children.length < 2) return false;
    for (var i = 0; i < f.children.length; i++) {
      var c = f.children[i];
      var t = (c.textContent || '').trim();
      if (t.length < 12 || esIcono(c)) continue;
      var w = c.getBoundingClientRect().width;
      // en celular el texto necesita más aire antes de compartir fila con un botón
      if (w > 0 && w < (root.classList.contains('r-on') ? 160 : 110)) return true;
    }
    return false;
  }

  function marcar(el, clase, si) {
    if (si) el.classList.add(clase);
    else el.classList.remove(clase);
  }

  // Clasifica cada elemento según su estilo en línea.
  function etiquetar() {
    var host = document.querySelector('.sc-host');
    if (!host) return;
    var els = host.querySelectorAll('[style]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], s = el.style, tag = el.tagName;
      var abs = s.position === 'absolute';
      var w = px(s.width), h = px(s.height), fs = px(s.fontSize);

      marcar(el, 'r-w', w !== null && w >= 260 && tag !== 'IMG');
      marcar(el, 'r-wimg', w !== null && w >= 260 && tag === 'IMG' && !abs);
      marcar(el, 'r-imgabs', w !== null && w >= 260 && tag === 'IMG' && abs);
      var enFlujo = false;
      for (var c = 0; c < el.children.length; c++) {
        var cs = el.children[c].style;
        if (!cs || cs.position !== 'absolute') { enFlujo = true; break; }
      }
      // Contenedor con todo absoluto pero con un bloque de contenido grande
      // (p. ej. un formulario): sus hijos pasan a fluir uno debajo del otro.
      var flujo = false;
      for (var c2 = 0; c2 < el.children.length; c2++) {
        var ch = el.children[c2], chs = ch.style;
        if (chs && chs.position === 'absolute' && ch.tagName !== 'IMG' &&
            !ch.getAttribute('aria-hidden') && (px(chs.width) || 0) >= 400 &&
            !ch.querySelector(':scope > img')) { flujo = true; break; }
      }
      var alto = h !== null && h >= 160 && tag !== 'IMG' && el.children.length > 0;
      marcar(el, 'r-flow', flujo && !enFlujo);
      marcar(el, 'r-h', alto && !abs && (enFlujo || flujo));
      marcar(el, 'r-hbox', alto && !enFlujo && !flujo);
      var neg = (px(s.right) || 0) < -8 || (px(s.left) || 0) < -8;
      marcar(el, 'r-absbig', abs && tag !== 'IMG' && w !== null && w >= 260 && !el.getAttribute('aria-hidden'));
      if (s.gridTemplateRows && /px/.test(s.gridTemplateRows)) {
        el.classList.add('r-grows');
        el.style.setProperty('--r-row', s.gridTemplateRows.split(/\s+/)[0]);
      }
      marcar(el, 'r-f1', fs !== null && fs >= 48);
      marcar(el, 'r-f2', fs !== null && fs >= 32 && fs < 48);
      marcar(el, 'r-f3', fs !== null && fs >= 24 && fs < 32);
      marcar(el, 'r-deco', abs && !el.closest('.r-modal') && (neg ||
        (el.getAttribute('aria-hidden') === 'true' && ((w !== null && w >= 200) || (h !== null && h >= 150))) ||
        (tag === 'svg' && parseFloat(el.getAttribute('width')) >= 600)));
      marcar(el, 'r-modal', abs && s.inset === '0px' && parseInt(s.zIndex, 10) >= 20);

      var cols = s.gridTemplateColumns;
      if (cols) {
        var n = 0;
        pistas(cols).forEach(function (tk) {
          n += tk.indexOf('repeat(') === 0 ? (parseInt(tk.slice(7), 10) || 1) : 1;
        });
        var p0 = pistas(cols)[0];
        var chico = /^\d+px$/.test(p0) && px(p0) < 90;
        // Calendarios (7 columnas) se mantienen; rejillas de botones (horarios) a 3 columnas.
        var botones = el.children.length > 0;
        for (var bi = 0; bi < el.children.length; bi++) {
          if (el.children[bi].tagName !== 'BUTTON') { botones = false; break; }
        }
        var cal = n === 7;
        // Vista semanal (columna de horas fija + 7 días): se desliza de lado.
        var semana = chico && n >= 7;
        marcar(el, 'r-gscroll', semana);
        if (semana && el.parentNode) el.parentNode.classList.add('r-gscroll-p');
        if (semana) chico = false;
        marcar(el, 'r-gbtn', botones && !cal && n >= 3);
        marcar(el, 'r-g2', n >= 4 && !chico && !cal && !botones && !semana);
        marcar(el, 'r-g1', n >= 2 && n < 4 && !chico && !botones && !semana);
        marcar(el, 'r-gsmall', chico);
      }
    }

    // Rejillas de datos cortos (estadísticas, signos vitales, pares etiqueta/valor):
    // mantienen 2 o 3 columnas en vez de una tarjeta por línea.
    var rejillas = host.querySelectorAll('.r-g1, .r-g2');
    for (var g = 0; g < rejillas.length; g++) {
      var hijos = rejillas[g].children, corto = hijos.length >= 2;
      for (var hh = 0; hh < hijos.length && corto; hh++) {
        var tx = (hijos[hh].textContent || '').replace(/\s+/g, ' ').trim();
        if (tx.length > 34 || hijos[hh].querySelector('img, input, select, textarea, button, table') ||
            hijos[hh].tagName === 'IMG' || hijos[hh].tagName === 'A') corto = false;
      }
      var maxLen = 0;
      for (var hk = 0; hk < hijos.length; hk++) maxLen = Math.max(maxLen, (hijos[hk].textContent || '').replace(/\s+/g, ' ').trim().length);
      var ncols = hijos.length === 3 && maxLen <= 24 ? 3 : 2;
      rejillas[g].classList.toggle('r-godd', ncols === 2 && hijos.length % 2 === 1);
      marcar(rejillas[g], 'r-gstat', corto);
      if (corto) rejillas[g].style.setProperty('--r-cols', ncols);
    }

    // Horas y precios cortos ("10:00 a. m.", "C$800"): nunca en dos líneas.
    var hojas = host.querySelectorAll('span, b, strong, div');
    for (var hz = 0; hz < hojas.length; hz++) {
      var el2 = hojas[hz];
      if (el2.children.length) continue;
      var tt = (el2.textContent || '').trim();
      if (tt.length <= 14 && /^(\d{1,2}:\d{2}\s?[ap]\.\s?m\.|[A-Z]{0,3}[$₡]\s?[\d.,]+)$/.test(tt)) el2.style.whiteSpace = 'nowrap';
    }

    // Tablas: cada celda recibe el nombre de su columna para mostrarse como tarjeta.
    var tablas = host.querySelectorAll('table');
    for (var t = 0; t < tablas.length; t++) {
      var ths = tablas[t].querySelectorAll('thead th');
      var trs = tablas[t].querySelectorAll('tbody tr');
      tablas[t].classList.add('r-table');
      for (var r = 0; r < trs.length; r++) {
        var tds = trs[r].children;
        for (var d = 0; d < tds.length; d++) {
          var th = ths[d];
          var l = th ? th.textContent.trim() : '';
          if (tds[d].getAttribute('data-l') !== l) tds[d].setAttribute('data-l', l);
          marcar(tds[d], 'r-td-long', (tds[d].textContent || '').trim().length > 38);
        }
      }
    }

    // Filas que ya envuelven (flex-wrap: wrap) y empiezan con un ícono/avatar: el texto va al lado.
    var envuelven = host.querySelectorAll('[style*="flex-wrap: wrap"]');
    for (var e = 0; e < envuelven.length; e++) {
      var ne = piezas(envuelven[e]);
      if (esIcono(envuelven[e].children[0]) && ne >= 2 && ne <= 4) envuelven[e].classList.add('r-shrink');
    }

    // Filas flex con hijos anchos: apilar en columna.
    var filas = host.querySelectorAll('[style*="display: flex"]');
    for (var j = 0; j < filas.length; j++) {
      var f = filas[j];
      if (f.style.flexDirection === 'column') continue;
      var ancho = false;
      for (var k = 0; k < f.children.length; k++) {
        var c = f.children[k];
        if (c.classList.contains('r-w') || c.tagName === 'SECTION') { ancho = true; break; }
      }
      marcar(f, 'r-col', ancho);
    }
  }

  // Segunda pasada: lo que todavía se desborda, que envuelva.
  function desbordes() {
    var vw = root.clientWidth;
    var filas = document.querySelectorAll('.sc-host [style*="display: flex"]:not(.r-col)');
    for (var i = 0; i < filas.length; i++) {
      var f = filas[i];
      if (f.style.flexDirection === 'column' || f.tagName === 'BUTTON') continue;
      if (f.classList.contains('r-shrink')) continue;
      var sobra = f.classList.contains('r-wrap') ||
        f.scrollWidth > f.clientWidth + 2 || f.getBoundingClientRect().right > vw + 2 || fueraIzq(f) || apretada(f);
      if (!sobra) continue;
      var n = piezas(f);
      if (esIcono(f.children[0]) && n >= 2 && n <= 4) {
        // Ícono/avatar + texto: el texto se encoge al lado en vez de caer debajo.
        f.classList.remove('r-wrap');
        f.classList.add('r-shrink');
      } else {
        f.classList.add('r-wrap');
      }
    }
  }

  var pendiente = false;
  function programar() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () {
      pendiente = false;
      if (!root.classList.contains('r-fl')) return;
      obs.disconnect();
      etiquetar();
      desbordes();
      observar();
    });
  }

  var obs = new MutationObserver(programar);
  function observar() {
    var host = document.getElementById('dc-root') || document.body;
    if (host) obs.observe(host, { childList: true, subtree: true });
  }

  function ajustar() {
    var w = root.clientWidth || window.innerWidth;
    var fluido = true; // siempre fluido: a cualquier ancho el contenido se centra
    root.classList.toggle('r-fl', fluido);
    root.classList.toggle('r-nav', w <= NAV);
    root.classList.toggle('r-on', w <= MOVIL);
    root.style.zoom = '';
    if (fluido) programar();
    if (w > NAV) root.classList.remove('r-menu');
  }

  ajustar();
  window.addEventListener('resize', ajustar);
  document.addEventListener('DOMContentLoaded', function () {
    observar();
    ajustar();
  });

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) return;
    var img = t.closest('img[src*="logo-vibinet"]');
    if (img && !img.closest('a')) { location.href = 'Main.dc.html'; return; }

    // Menú hamburguesa en celular: tocar el encabezado alterna el menú.
    if (root.classList.contains('r-nav')) {
      var btn = t.closest('.r-burger');
      if (btn) { root.classList.toggle('r-menu'); e.preventDefault(); return; }
      if (t.closest('nav a')) root.classList.remove('r-menu');
    }
  });

  // Botón hamburguesa, insertado en el encabezado cuando aparece.
  function hamburguesa() {
    var header = document.querySelector('.sc-host header');
    if (!header || header.querySelector('.r-burger')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'r-burger';
    b.setAttribute('aria-label', 'Menú');
    b.innerHTML = '<span></span><span></span><span></span>';
    var fila = header.querySelector('nav') ? header.querySelector('nav').parentNode : header;
    fila.appendChild(b);
  }
  new MutationObserver(hamburguesa).observe(document, { childList: true, subtree: true });
})();
