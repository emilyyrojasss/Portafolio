// Especialistas destacados del inicio (Main.dc.html): carrusel con los 10 mejor valorados.
// El botón "Por especialidad" abre la lista de especialidades; al elegir una, el carrusel muestra sus 10 destacados.
// "Todas las especialidades" muestra el #1 de las especialidades de PRIMEROS (los mejor valorados del sitio).
// Datos de ejemplo: los 10 de cada especialidad salen siempre iguales a partir de su nombre (nombres, ciudades,
// valoraciones). Hay 9 fotos, así que se repiten entre especialidades; dentro de un carrusel no se repiten hasta la 9.ª.
// Va antes de sitio.js: así las tarjetas de la primera vista entran con la animación de scroll (.rv).
(function () {
  var seccion = document.querySelector('.pros');
  if (!seccion) return;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Datos ----------
  var ESPECIALIDADES = [
    'Anestesiología', 'Cardiología', 'Consultoría en Lactancia', 'Cosmetología', 'Dermatología', 'Endocrinología', 'Enfermería',
    'Farmacia Clínica', 'Fisioterapia', 'Gastroenterología', 'Ginecología y Obstetricia', 'Medicina General', 'Medicina Interna',
    'Neurología', 'Nutrición', 'Odontología', 'Oftalmología', 'Ortopedia y Traumatología', 'Otorrinolaringología', 'Pediatría',
    'Psicología', 'Psiquiatría', 'Urología'
  ];
  // Las que llevan "Lic." en vez de "Dr." / "Dra."
  var LICENCIATURA = ['Consultoría en Lactancia', 'Cosmetología', 'Enfermería', 'Farmacia Clínica', 'Fisioterapia', 'Nutrición', 'Psicología'];
  // Nombre corto para la tarjeta (debajo del nombre del profesional)
  var CORTO = { 'Consultoría en Lactancia': 'Lactancia', 'Ginecología y Obstetricia': 'Ginecología', 'Ortopedia y Traumatología': 'Traumatología' };

  // Fotos: [archivo, a = mujer / o = hombre]. La de la odontóloga (con el modelo dental) solo va en Odontología.
  var F = {
    vm: ['img/pro-valeria-mora.jpg', 'a'], lh: ['img/pro-lucia-herrera.jpg', 'a'], av: ['img/pro-andres-vargas.jpg', 'o'],
    laptop: ['img/destacado-medico-laptop.jpg', 'o'], verde: ['img/destacado-medico-verde.jpg', 'o'],
    beige: ['img/destacado-beige-cafe.jpg', 'a'], negro: ['img/destacado-negro.jpg', 'a'], tunica: ['img/destacado-tunica.jpg', 'a'],
    odonto: ['img/destacado-odontologa.jpg', 'a']
  };
  var FOTOS = [F.vm, F.lh, F.av, F.laptop, F.verde, F.beige, F.negro, F.tunica];

  // El #1 de estas especialidades. En este orden arman "Todas las especialidades" (los 10 mejor valorados del sitio);
  // las demás especialidades tienen su #1 con menos valoración. Sin nombre, el nombre se arma solo.
  var PRIMEROS = [
    ['Anestesiología', { nombre: 'Dra. Valeria Mora', foto: F.vm, area: 'Anestesia Pediátrica', ciudad: 'Masaya', libre: 'Libre hoy', nota: 5.0, opiniones: 214 }],
    ['Cardiología', { nombre: 'Dra. Lucía Herrera', foto: F.lh, ciudad: 'Managua', libre: 'Esta semana', nota: 5.0, opiniones: 198 }],
    ['Fisioterapia', { nombre: 'Lic. Andrés Vargas', foto: F.av, ciudad: 'Managua', libre: 'Libre hoy', nota: 4.9, opiniones: 187 }],
    ['Odontología', { foto: F.odonto, nota: 4.9, opiniones: 176 }],
    ['Pediatría', { foto: F.beige, nota: 4.9, opiniones: 163 }],
    ['Ginecología y Obstetricia', { foto: F.tunica, nota: 4.9, opiniones: 151 }],
    ['Medicina General', { foto: F.laptop, nota: 4.9, opiniones: 144 }],
    ['Psicología', { foto: F.negro, nota: 4.8, opiniones: 139 }],
    ['Neurología', { foto: F.verde, nota: 4.8, opiniones: 131 }],
    ['Dermatología', { foto: F.beige, nota: 4.8, opiniones: 127 }] // 9 fotos para 10 puestos: repite la de Pediatría, 5 tarjetas antes
  ];
  var NOMBRES = {
    a: ['Mariana', 'Daniela', 'Sofía', 'Camila', 'Andrea', 'Paola', 'Natalia', 'Isabel', 'Adriana', 'Mónica', 'Raquel', 'Elena', 'Ximena', 'Karla', 'Laura', 'Diana', 'Silvia', 'Ana', 'Irene', 'Julia'],
    o: ['José', 'Carlos', 'Diego', 'Marco', 'Javier', 'Luis', 'Rodrigo', 'Esteban', 'Óscar', 'Gabriel', 'Manuel', 'Julio', 'Sergio', 'Hugo', 'Pablo', 'Iván', 'Mario', 'René']
  };
  var APELLIDOS = ['Rojas', 'Castillo', 'Pérez', 'López', 'Sánchez', 'Ramírez', 'Chamorro', 'Lacayo', 'Arana', 'Morales', 'Jarquín', 'Molina',
    'Rivas', 'Zelaya', 'Obando', 'Téllez', 'Cruz', 'Aguilar', 'Mendoza', 'Navarro', 'Solís', 'Quesada', 'Guevara', 'Cuadra', 'Sevilla', 'Ortega', 'Vega', 'Rueda'];
  var CIUDADES = ['Managua', 'Managua', 'Managua', 'Masaya', 'León', 'Granada', 'Estelí', 'Matagalpa', 'Jinotepe', 'Rivas', 'Chinandega'];
  var LIBRE = ['Libre hoy', 'Libre hoy', 'Mañana', 'Esta semana'];
  var LARGO_MAX = 18; // nombre con título: más largo se parte en dos líneas en la tarjeta

  // Azar con semilla: la misma especialidad da siempre las mismas personas
  function semilla(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function azar(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function uno(r, l) { return l[Math.floor(r() * l.length)]; }
  function mezclar(r, l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

  var cache = {};
  function destacados(esp) {
    if (cache[esp]) return cache[esp];
    var r = azar(semilla(esp)), lic = LICENCIATURA.indexOf(esp) >= 0, usados = {};
    var fijo = (PRIMEROS.filter(function (p) { return p[0] === esp; })[0] || [])[1] || {};
    // Fotos en orden: la del #1 primero y las demás mezcladas (sin la de la odontóloga fuera de Odontología)
    var fotos = mezclar(r, FOTOS.filter(function (f) { return f !== fijo.foto; }));
    if (fijo.foto) fotos.unshift(fijo.foto);
    // Valoraciones de mayor a menor (en empate, más opiniones primero). El #1 de PRIMEROS siempre queda arriba
    var tope = fijo.nota || 4.8, puntos = [];
    for (var i = 0; i < 10; i++) puntos.push(i === 0 && fijo.nota
      ? { nota: tope, opiniones: fijo.opiniones }
      : { nota: Math.max(4.5, Math.round((tope - 0.025 * i - r() * 0.05) * 10) / 10), opiniones: 28 + Math.floor(r() * 96) });
    puntos.sort(function (a, b) { return b.nota - a.nota || b.opiniones - a.opiniones; });
    var lista = [];
    for (i = 0; i < 10; i++) {
      // Cuando se acaban las fotos vuelven a empezar, sin repetir la del #1
      var foto = i < fotos.length ? fotos[i] : fotos[1 + (i - 1) % (fotos.length - 1)];
      var g = foto[1], titulo = lic ? 'Lic.' : g === 'a' ? 'Dra.' : 'Dr.', nombre, pila;
      if (i === 0 && fijo.nombre) nombre = fijo.nombre;
      else do { pila = uno(r, NOMBRES[g]); nombre = titulo + ' ' + pila + ' ' + uno(r, APELLIDOS); } while (usados[pila] || nombre.length > LARGO_MAX);
      usados[nombre.split(' ')[1]] = 1; // sin nombres de pila repetidos en la misma lista
      lista.push({
        nombre: nombre, foto: foto[0], genero: g, area: (i === 0 && fijo.area) || CORTO[esp] || esp,
        ciudad: (i === 0 && fijo.ciudad) || uno(r, CIUDADES), libre: (i === 0 && fijo.libre) || uno(r, LIBRE), nota: puntos[i].nota, opiniones: puntos[i].opiniones
      });
    }
    return (cache[esp] = lista);
  }
  function todas() { return PRIMEROS.map(function (p) { return destacados(p[0])[0]; }); }

  // ---------- Tarjetas ----------
  var IC = {
    escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    estrella: '<path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z"/>',
    ok: '<path d="m5 12 5 5L20 7"/>'
  };
  function svg(d, t, extra) { return '<svg width="' + t + '" height="' + t + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (extra || ' aria-hidden="true"') + '>' + d + '</svg>'; }
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  // primeraVez: entran con el scroll (.rv de sitio.js, con el retraso escalonado de antes); después, con .nueva
  function tarjeta(p, i, primeraVez) {
    var k = i % 3, estilo = primeraVez ? (k ? ' style="--d:' + (k * 0.12).toFixed(2) + 's"' : '') : ' style="--i:' + Math.min(i, 4) + '"';
    return '<a class="pro ' + (primeraVez ? 'rv' : 'nueva') + '"' + estilo + ' href="Directorio_Perfil.html">' +
      '<div class="foto"><img data-parallax="' + [0.12, 0.18, 0.1][k] + '" src="' + p.foto + '" alt="Foto de ' + p.nombre + '"' + (i > 3 ? ' loading="lazy"' : '') + '>' +
      '<span class="rango" aria-label="Puesto ' + (i + 1) + ', valoración ' + p.nota.toFixed(1) + ' de 5 (' + p.opiniones + ' opiniones)"><b>' + dos(i + 1) + '</b>' + svg(IC.estrella, 12) + p.nota.toFixed(1) + '</span>' +
      '<span class="ver">Ver perfil</span></div>' +
      '<div class="meta"><div><h3>' + p.nombre + svg(IC.escudo, 16, ' aria-label="' + (p.genero === 'a' ? 'Verificada' : 'Verificado') + '"') + '</h3><p>' + p.area + ' · ' + p.ciudad + '</p></div><span class="libre">' + p.libre + '</span></div></a>';
  }

  var carril = $('.pros-carril', seccion), pista = $('.pros-pista', seccion);
  var estado = $('.pros-estado', seccion), cuenta = $('.pros-cuenta', seccion), relleno = $('.pros-barra i', seccion);
  var antes = $('[data-dir="-1"]', seccion), despues = $('[data-dir="1"]', seccion);
  var actual = '';

  function pintarEstado(esp) {
    estado.innerHTML = esp ? 'Los 10 mejor valorados en <b>' + esp + '</b>' : 'Los 10 mejor valorados de <b>todas las especialidades</b>';
  }
  pista.innerHTML = todas().map(function (p, i) { return tarjeta(p, i, true); }).join('');
  pintarEstado('');

  // ---------- Carrusel: flechas, contador y barra ----------
  function medidas() {
    var c = pista.children, borde = parseFloat(getComputedStyle(pista).paddingLeft) || 0;
    var paso = c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : carril.clientWidth;
    var gap = paso - (c[0] ? c[0].offsetWidth : 0);
    var vista = Math.max(1, Math.floor((carril.clientWidth - 2 * borde + gap + 2) / paso));
    return { paso: paso, vista: vista, n: c.length, max: carril.scrollWidth - carril.clientWidth };
  }
  function actualizar() {
    var m = medidas(), x = carril.scrollLeft;
    var primera = Math.min(m.n - m.vista, Math.round(x / m.paso)) + 1, ultima = Math.min(m.n, primera + m.vista - 1);
    cuenta.textContent = dos(primera) + (ultima > primera ? '–' + dos(ultima) : '') + ' / ' + dos(m.n);
    var k = m.max > 0 ? x / m.max : 1;
    relleno.style.transform = 'scaleX(' + (m.vista / m.n + (1 - m.vista / m.n) * k).toFixed(4) + ')';
    antes.disabled = x <= 2;
    despues.disabled = x >= m.max - 2;
  }
  var pendiente = false;
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(function () { pendiente = false; actualizar(); }); } }
  carril.addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  addEventListener('load', pedir);
  [antes, despues].forEach(function (b) {
    b.addEventListener('click', function () {
      var m = medidas(), dx = +b.getAttribute('data-dir') * m.vista * m.paso;
      // Con la sección fija, el carril lo mueve el scroll de la página: las flechas bajan o suben lo mismo que avanzarían
      if (seccion.classList.contains('fijo')) scrollBy({ top: dx, behavior: quieto ? 'auto' : 'smooth' });
      else carril.scrollBy({ left: dx, behavior: quieto ? 'auto' : 'smooth' });
    });
  });
  actualizar();

  // ---------- Fijo con el scroll (en computadora), como "Todo en un solo lugar" ----------
  // La sección mide la pantalla más lo que el carril tiene que recorrer; mientras pasa, queda fija (.pros-fijo, sticky)
  // y el scroll vertical se convierte en desplazamiento lateral. Recién al terminar el carril sigue la página.
  var conFijo = function () { return !quieto && innerWidth > 1080 && innerHeight > 800; }; // en pantallas bajas no entra completo: carrusel normal
  function moverFijo() {
    if (!seccion.classList.contains('fijo')) return;
    var max = carril.scrollWidth - carril.clientWidth;
    carril.scrollLeft = Math.max(0, Math.min(max, -seccion.getBoundingClientRect().top));
  }
  function medirFijo() {
    var f = conFijo();
    seccion.classList.toggle('fijo', f);
    seccion.style.height = f ? (innerHeight + Math.max(0, carril.scrollWidth - carril.clientWidth)) + 'px' : '';
    moverFijo();
  }
  addEventListener('scroll', moverFijo, { passive: true });
  addEventListener('resize', medirFijo);
  addEventListener('load', medirFijo);
  if (window.ResizeObserver) new ResizeObserver(medirFijo).observe(pista);
  medirFijo();

  // Cambiar de especialidad: las tarjetas salen, el carrusel vuelve al inicio y entran las nuevas
  var cambio;
  function mostrar(esp) {
    if (esp === actual) return;
    actual = esp;
    clearTimeout(cambio);
    var lista = esp ? destacados(esp) : todas();
    var poner = function () {
      pista.innerHTML = lista.map(function (p, i) { return tarjeta(p, i, false); }).join('');
      carril.classList.remove('saliendo');
      carril.scrollLeft = 0;
      if (seccion.classList.contains('fijo')) { var arriba = seccion.getBoundingClientRect().top; if (arriba < 0) scrollBy(0, arriba); } // vuelve al inicio del carril
      pintarEstado(esp);
      actualizar();
    };
    if (quieto) return poner();
    carril.classList.add('saliendo');
    cambio = setTimeout(poner, 260);
  }

  // ---------- Menú de especialidades ----------
  var filtro = $('.filtro-esp', seccion), boton = $('button', filtro), etiqueta = $('[data-filtro-nombre]', boton);
  var menu = $('.filtro-menu', filtro), buscar = $('input', menu), listaEsp = $('.filtro-lista', menu), vacio = $('.filtro-vacio', menu);
  var norm = function (t) { return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  listaEsp.innerHTML = [''].concat(ESPECIALIDADES).map(function (e) {
    return '<li><button type="button" data-esp="' + e + '" aria-pressed="' + (e === actual) + '"><span>' + (e || 'Todas las especialidades') + '</span>' + svg(IC.ok, 16) + '</button></li>';
  }).join('');
  var opciones = $$('button', listaEsp);
  var visibles = function () { return opciones.filter(function (o) { return !o.parentNode.hidden; }); };

  function abrir() {
    menu.hidden = false;
    boton.setAttribute('aria-expanded', 'true');
    buscar.value = '';
    filtrar();
    var elegida = opciones.filter(function (o) { return o.getAttribute('data-esp') === actual; })[0];
    if (elegida) listaEsp.scrollTop = elegida.parentNode.offsetTop - listaEsp.clientHeight / 2 + 20;
    // En celular el teclado taparía la lista: ahí el foco va a la opción elegida y no al buscador
    (matchMedia('(pointer: coarse)').matches ? elegida : buscar).focus({ preventScroll: true });
  }
  function cerrar(devolverFoco) {
    if (menu.hidden) return;
    menu.hidden = true;
    boton.setAttribute('aria-expanded', 'false');
    if (devolverFoco) boton.focus();
  }
  function filtrar() {
    var q = norm(buscar.value.trim());
    opciones.forEach(function (o) { o.parentNode.hidden = !!q && norm(o.textContent).indexOf(q) < 0; });
    vacio.hidden = visibles().length > 0;
  }
  boton.addEventListener('click', function () { if (menu.hidden) abrir(); else cerrar(); });
  buscar.addEventListener('input', filtrar);
  listaEsp.addEventListener('click', function (e) {
    var o = e.target.closest('button');
    if (!o) return;
    var esp = o.getAttribute('data-esp');
    opciones.forEach(function (x) { x.setAttribute('aria-pressed', x === o); });
    etiqueta.textContent = esp || 'Por especialidad';
    filtro.classList.toggle('elegida', !!esp);
    cerrar(true);
    mostrar(esp);
  });
  // Teclado: flechas entre el buscador y las opciones, Enter elige la primera coincidencia, Esc cierra
  menu.addEventListener('keydown', function (e) {
    var v = visibles(), i = v.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); cerrar(true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); (v[i + 1] || v[0]).focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) buscar.focus(); else v[i - 1].focus(); }
    else if (e.key === 'Enter' && e.target === buscar && v.length) { e.preventDefault(); v[0].click(); }
  });
  boton.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' && menu.hidden) { e.preventDefault(); abrir(); } });
  document.addEventListener('pointerdown', function (e) { if (!filtro.contains(e.target)) cerrar(); });
  filtro.addEventListener('focusout', function (e) { if (e.relatedTarget && !filtro.contains(e.relatedTarget)) cerrar(); });
})();
