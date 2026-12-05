// Panel de control: arma la barra superior, el menú lateral y las interacciones comunes (tema, menús, búsqueda,
// quitar tarjetas con "Deshacer") y trae los gráficos (línea, mini línea, dona, barras) sin librerías.
// Cada pantalla (U_Inicio, P_Inicio) llama a Panel.start({...}) al final del <body> con su menú y sus datos.
(function () {
  var CLAVE = 'vibinet-tema';
  var root = document.documentElement;

  // ---------- Tema (misma preferencia que tema-claro.js) ----------
  function leerTema() { try { return localStorage.getItem(CLAVE) === 'claro'; } catch (e) { return false; } }
  function aplicarTema(claro) { if (claro) root.setAttribute('data-tema', 'claro'); else root.removeAttribute('data-tema'); }
  aplicarTema(leerTema());
  window.addEventListener('storage', function (e) { if (e.key === CLAVE) { aplicarTema(e.newValue === 'claro'); redibujar(); } });

  // ---------- Íconos ----------
  var P = {
    home: '<path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    receipt: '<path d="M4 2v20l3-2 2.5 2 2.5-2 2.5 2 2.5-2 3 2V2l-3 2-2.5-2-2.5 2-2.5-2L7 4z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h6"/>',
    sliders: '<path d="M20 7h-9M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    up: '<path d="m5 15 7-7 7 7"/>',
    wallet: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/><path d="M16 13h2"/>',
    bellring: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'
  };
  function ic(n, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>'; }
  var GRIP = '<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><circle cx="4.5" cy="3" r="1.2"/><circle cx="9.5" cy="3" r="1.2"/><circle cx="4.5" cy="7" r="1.2"/><circle cx="9.5" cy="7" r="1.2"/><circle cx="4.5" cy="11" r="1.2"/><circle cx="9.5" cy="11" r="1.2"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  // ---------- Gráficos ----------
  var NS = 'http://www.w3.org/2000/svg';
  function paso(max) {
    var raw = max / 4 || 1, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
  }
  function corto(n) { return n >= 1000 ? (+(n / 1000).toFixed(1)) + 'k' : String(n); }

  // Línea con comparación punteada y cursor con detalle. o: {labels, cur, prev, fmt, curTxt, prevTxt, cada}
  function line(host, o) {
    var W = host.clientWidth || 640, H = o.h || 250, m = { l: 46, r: 14, t: 12, b: 28 };
    var mx = Math.max.apply(null, o.cur.concat(o.prev || [0]));
    var st = paso(mx || 1), top = st * 4, n = o.cur.length;
    var iw = W - m.l - m.r, ih = H - m.t - m.b;
    function X(i) { return m.l + (n === 1 ? iw / 2 : iw * i / (n - 1)); }
    function Y(v) { return m.t + ih - ih * v / top; }
    function pts(a) { return a.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(''); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="' + esc(o.aria || 'Gráfico de líneas') + '">';
    for (var k = 0; k <= 4; k++) {
      var y = Y(st * k).toFixed(1);
      s += '<line class="gl" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (m.l - 10) + '" y="' + (+y + 4) + '" text-anchor="end">' + (o.pre || '') + corto(st * k) + '</text>';
    }
    var cada = Math.max(o.cada || 1, Math.ceil(n / Math.max(Math.floor(iw / 72), 2)));
    o.labels.forEach(function (l, i) { if (i % cada === 0) s += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(l) + '</text>'; });
    s += '<path class="area" d="' + pts(o.cur) + 'L' + X(n - 1).toFixed(1) + ' ' + Y(0) + 'L' + X(0).toFixed(1) + ' ' + Y(0) + 'Z"/>';
    if (o.prev) s += '<path class="prev" d="' + pts(o.prev) + '"/>';
    s += '<path class="cur" d="' + pts(o.cur) + '"/>';
    s += '<line class="guia" y1="' + m.t + '" y2="' + (m.t + ih) + '" x1="0" x2="0"/><circle class="pt" r="4.5" cx="0" cy="0"/>' + (o.prev ? '<circle class="pt p" r="4" cx="0" cy="0"/>' : '');
    s += '<rect x="' + m.l + '" y="0" width="' + iw + '" height="' + H + '" fill="transparent"/></svg><div class="tip" role="presentation"></div>';
    host.innerHTML = s;
    var svg = host.querySelector('svg'), tip = host.querySelector('.tip'), guia = host.querySelector('.guia'), pt = host.querySelectorAll('.pt');
    function ir(cx) {
      var r = svg.getBoundingClientRect(), x = (cx - r.left) * (W / r.width);
      var i = Math.max(0, Math.min(n - 1, Math.round((x - m.l) / (iw / Math.max(n - 1, 1)))));
      guia.setAttribute('x1', X(i)); guia.setAttribute('x2', X(i));
      pt[0].setAttribute('cx', X(i)); pt[0].setAttribute('cy', Y(o.cur[i]));
      if (o.prev) { pt[1].setAttribute('cx', X(i)); pt[1].setAttribute('cy', Y(o.prev[i])); }
      tip.innerHTML = '<b>' + esc(o.labels[i]) + '</b><div><span><i style="background:var(--c1)"></i>' + esc(o.curTxt || 'Actual') + '</span>' + o.fmt(o.cur[i]) + '</div>' +
        (o.prev ? '<div><span><i style="background:var(--c2)"></i>' + esc(o.prevTxt || 'Anterior') + '</span>' + o.fmt(o.prev[i]) + '</div>' : '');
      var left = X(i) * (r.width / W) + 14;
      if (left + 160 > r.width) left = X(i) * (r.width / W) - 160 - 14;
      tip.style.transform = 'translate(' + Math.max(0, left) + 'px,' + 10 + 'px)';
      host.classList.add('hov');
    }
    svg.addEventListener('mousemove', function (e) { ir(e.clientX); });
    svg.addEventListener('touchmove', function (e) { ir(e.touches[0].clientX); }, { passive: true });
    svg.addEventListener('mouseleave', function () { host.classList.remove('hov'); });
    host.__redo = function () { line(host, o); };
  }

  function spark(el, data) {
    var w = 96, h = 34, mx = Math.max.apply(null, data), mn = Math.min.apply(null, data), r = (mx - mn) || 1;
    var p = data.map(function (v, i) { return (i ? 'L' : 'M') + (i * w / (data.length - 1)).toFixed(1) + ' ' + (h - 3 - (h - 6) * (v - mn) / r).toFixed(1); }).join('');
    el.innerHTML = '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><path class="a" d="' + p + 'L' + w + ' ' + h + 'L0 ' + h + 'Z"/><path class="l" d="' + p + '"/></svg>';
  }

  // Dona: items [{t, v, c}] con c = variable de color (--c1…)
  function dona(host, items, centro, sub) {
    var tot = items.reduce(function (a, b) { return a + b.v; }, 0) || 1, R = 64, C = 2 * Math.PI * R, off = 0;
    var s = '<svg viewBox="0 0 170 170" role="img" aria-label="' + esc(items.map(function (i) { return i.t + ': ' + i.v; }).join(', ')) + '"><g transform="rotate(-90 85 85)"><circle class="pista" cx="85" cy="85" r="' + R + '" stroke-width="18"/>';
    items.forEach(function (it) {
      var len = C * it.v / tot, gap = items.length > 1 && it.v ? 3 : 0;
      if (it.v) s += '<circle class="seg" cx="85" cy="85" r="' + R + '" stroke-width="18" stroke="var(' + it.c + ')" stroke-dasharray="' + Math.max(len - gap, 0.1).toFixed(1) + ' ' + (C - len + gap).toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '"/>';
      off += len;
    });
    s += '</g><text class="centro" x="85" y="88" text-anchor="middle">' + esc(centro) + '</text><text class="centro-s" x="85" y="108" text-anchor="middle">' + esc(sub || '') + '</text></svg><ul>';
    items.forEach(function (it) { s += '<li><i style="background:var(' + it.c + ')"></i>' + esc(it.t) + '<b>' + it.v + '</b></li>'; });
    host.innerHTML = s + '</ul>';
  }

  // Barras horizontales con comparación opcional: items [{t, v, p}]
  function barras(host, items, fmt) {
    var mx = Math.max.apply(null, items.map(function (i) { return Math.max(i.v, i.p || 0); })) || 1;
    fmt = fmt || String;
    host.innerHTML = items.map(function (it, k) {
      return '<div><div class="b-t"><span>' + esc(it.t) + '</span><b>' + fmt(it.v) + '</b></div><div class="pista"><i style="width:' + (100 * it.v / mx) + '%;animation-delay:' + k * 60 + 'ms"></i></div>' +
        (it.p != null ? '<div class="pista p"><i style="width:' + (100 * it.p / mx) + '%;animation-delay:' + (k * 60 + 80) + 'ms"></i></div>' : '') + '</div>';
    }).join('');
  }

  // Redibujado al cambiar de tamaño o de tema
  var rafId;
  function redibujar() {
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(function () { document.querySelectorAll('.graf').forEach(function (g) { if (g.__redo) g.__redo(); }); });
  }
  window.addEventListener('resize', redibujar);

  // ---------- Armado de la pantalla ----------
  function start(cfg) {
    var main = document.getElementById('contenido');
    var logo = 'img/logo-vibinet-blanco.svg';
    var nav = '';
    cfg.nav.forEach(function (g) {
      if (g.grupo) nav += '<div class="grupo">' + esc(g.grupo) + '</div>';
      g.items.forEach(function (it) {
        nav += '<a href="' + it[2] + '"' + (it[0] === cfg.activo ? ' aria-current="page"' : '') + '>' + ic(it[3]) + '<span>' + esc(it[1]) + '</span>' + (it[4] ? '<em>' + it[4] + '</em>' : '') + '</a>';
      });
    });
    var notifs = cfg.notifs.map(function (n) { return '<a class="nota" href="' + n[2] + '"><i></i><span>' + esc(n[0]) + '<small>' + esc(n[1]) + '</small></span></a>'; }).join('');
    var shell = document.createElement('div');
    shell.innerHTML =
      '<a class="skip" href="#contenido">Saltar al contenido</a>' +
      '<header class="top">' +
        '<button class="top-btn burger" type="button" aria-label="Abrir menú" aria-expanded="false">' + ic('menu') + '</button>' +
        '<a class="logo" href="' + cfg.home + '" aria-label="Vibinet, inicio"><img src="' + logo + '" alt="Vibinet"></a>' +
        '<div class="buscar"><label>' + ic('search') + '<span class="sr">Buscar</span><input type="search" placeholder="' + esc(cfg.buscar) + '" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="res"><kbd>/</kbd></label><div class="res" id="res" role="listbox"></div></div>' +
        '<div class="top-r">' +
          '<button class="top-btn" id="tema" type="button"></button>' +
          '<div class="menu" id="m-not"><button class="top-btn" type="button" aria-label="Notificaciones" aria-expanded="false">' + ic('bell') + '<span class="punto"></span></button><div class="pop" role="region" aria-label="Notificaciones"><div class="cab"><b>Notificaciones</b><small>' + cfg.notifs.length + ' nuevas</small></div>' + notifs + '</div></div>' +
          '<div class="menu" id="m-usr"><button class="usr" type="button" aria-expanded="false" aria-haspopup="true"><span class="av">' + esc(cfg.ini) + '</span><span class="n">' + esc(cfg.nombre) + '</span>' + ic('down') + '</button>' +
            '<div class="pop" role="menu"><div class="cab"><b>' + esc(cfg.nombre) + '</b><small>' + esc(cfg.correo) + '</small></div><a href="' + cfg.perfil + '" role="menuitem">' + ic('user') + 'Mi perfil</a>' + (/^P_/.test(cfg.perfil) ? '<a href="Directorio_Perfil.html" role="menuitem"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Ver mi perfil público</a>' : '') + '<a class="salir" href="' + cfg.salir + '" role="menuitem">' + ic('logout') + 'Cerrar sesión</a></div></div>' +
        '</div>' +
      '</header>' +
      '<div class="shell"><aside class="side" aria-label="Menú principal"><nav>' + nav + '</nav>' + (cfg.ayuda || '') + '</aside></div><div class="velo"></div><div class="aviso" id="aviso" role="status"></div>';
    var parent = main.parentNode, kids = Array.prototype.slice.call(shell.childNodes);
    var shellEl = shell.querySelector('.shell');
    parent.insertBefore(document.createDocumentFragment(), main);
    kids.forEach(function (k) { if (k !== shellEl) parent.insertBefore(k, main); });
    parent.insertBefore(shellEl, main);
    shellEl.appendChild(main);

    // Tema
    var tb = document.getElementById('tema');
    function pintarTema() {
      var c = root.getAttribute('data-tema') === 'claro';
      tb.innerHTML = ic(c ? 'moon' : 'sun');
      tb.setAttribute('aria-label', c ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
    }
    pintarTema();
    tb.addEventListener('click', function () {
      var c = root.getAttribute('data-tema') !== 'claro';
      aplicarTema(c); try { localStorage.setItem(CLAVE, c ? 'claro' : 'oscuro'); } catch (e) {}
      pintarTema(); redibujar();
    });

    // Menús desplegables
    var menus = document.querySelectorAll('.menu');
    function cerrar(except) { menus.forEach(function (m) { if (m !== except) { m.classList.remove('abierto'); m.querySelector('button').setAttribute('aria-expanded', 'false'); } }); }
    menus.forEach(function (m) {
      var b = m.querySelector('button');
      b.addEventListener('click', function (e) { e.stopPropagation(); cerrar(m); var a = m.classList.toggle('abierto'); b.setAttribute('aria-expanded', a); });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.menu')) cerrar(); if (!e.target.closest('.buscar')) res.classList.remove('ver'); });

    // Menú lateral en celular
    var burger = document.querySelector('.burger');
    function navAbierto(a) { document.body.classList.toggle('nav-abierto', a); burger.setAttribute('aria-expanded', a); }
    burger.addEventListener('click', function () { navAbierto(!document.body.classList.contains('nav-abierto')); });
    document.querySelector('.velo').addEventListener('click', function () { navAbierto(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cerrar(); navAbierto(false); res.classList.remove('ver'); } });

    // Búsqueda: pantallas y accesos
    var inp = document.querySelector('.buscar input'), res = document.getElementById('res'), sel = -1, lista = [];
    function buscar() {
      var q = norm(inp.value).trim();
      if (!q) { res.classList.remove('ver'); inp.setAttribute('aria-expanded', 'false'); return; }
      lista = cfg.buscable.filter(function (b) { return norm(b[0] + ' ' + (b[2] || '')).indexOf(q) > -1; }).slice(0, 7);
      sel = lista.length ? 0 : -1;
      res.innerHTML = lista.length ? lista.map(function (b, i) { return '<a role="option" href="' + b[1] + '"' + (i === 0 ? ' class="sel"' : '') + '>' + ic(b[3] || 'arrow') + '<span>' + esc(b[0]) + '</span></a>'; }).join('') : '<div class="vacio">Sin resultados para “' + esc(inp.value) + '”</div>';
      res.classList.add('ver'); inp.setAttribute('aria-expanded', 'true');
    }
    inp.addEventListener('input', buscar);
    inp.addEventListener('focus', buscar);
    inp.addEventListener('keydown', function (e) {
      var as = res.querySelectorAll('a');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!as.length) return;
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length;
        as.forEach(function (a, i) { a.classList.toggle('sel', i === sel); });
      } else if (e.key === 'Enter' && lista[sel]) { location.href = lista[sel][1]; }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); inp.focus(); }
    });

    // Tarjetas: agarradera, título con subrayado punteado y botón para quitar (con "Deshacer")
    var quitadas = [], aviso = document.getElementById('aviso'), tAviso;
    function decir(html, deshacer) {
      aviso.innerHTML = '<span>' + html + '</span>' + (deshacer ? '<button type="button">Deshacer</button>' : '');
      aviso.classList.add('ver');
      if (deshacer) aviso.querySelector('button').addEventListener('click', function () { deshacer(); aviso.classList.remove('ver'); });
      clearTimeout(tAviso); tAviso = setTimeout(function () { aviso.classList.remove('ver'); }, 4500);
    }
    document.querySelectorAll('.card').forEach(function (c, i) {
      c.style.setProperty('--i', i);
      var h = c.querySelector('.card-h'), t = h && h.querySelector('h2');
      if (!h) return;
      h.insertAdjacentHTML('afterbegin', '<span class="grip" aria-hidden="true">' + GRIP + '</span>');
      t.innerHTML = '<span>' + t.innerHTML + '</span>';
      if (c.hasAttribute('data-card')) {
        var x = document.createElement('button');
        x.type = 'button'; x.className = 'x'; x.setAttribute('aria-label', 'Quitar tarjeta ' + t.textContent); x.innerHTML = ic('x');
        x.addEventListener('click', function () {
          c.hidden = true; quitadas.push(c);
          decir('Tarjeta quitada', function () { c.hidden = false; quitadas = quitadas.filter(function (q) { return q !== c; }); redibujar(); });
        });
        h.appendChild(x);
      }
    });
    document.querySelectorAll('[data-restablecer]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!quitadas.length) { decir('El panel ya está en su configuración original'); return; }
        quitadas.forEach(function (c) { c.hidden = false; }); quitadas = []; decir('Panel restablecido'); redibujar();
      });
    });
    document.querySelectorAll('[data-avisar]').forEach(function (b) { b.addEventListener('click', function () { decir(esc(b.getAttribute('data-avisar'))); }); });

    // Gráficos y datos de la pantalla
    if (cfg.listo) cfg.listo({ line: line, spark: spark, dona: dona, barras: barras, decir: decir });
  }

  window.Panel = { start: start, ic: ic, line: line, spark: spark, dona: dona, barras: barras };
})();
