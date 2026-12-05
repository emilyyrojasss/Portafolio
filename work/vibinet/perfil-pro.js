// Perfil profesional (P_ConfPerfil): los 7 pasos del perfil y la vista previa del perfil público.
// "Guardar y continuar" guarda el paso y pasa al siguiente; los pasos del menú de la izquierda se pueden abrir en cualquier orden.
// "Ver mi perfil público" abre una vista previa (computadora o celular) con el perfil real del directorio (Directorio_Perfil.html).
// Prototipo sin servidor: lo que se guarda queda en el navegador ("vibinet-perfil-pro") y el perfil público lo lee de ahí.
(function () {
  var K = 'vibinet-perfil-pro', K_PREVIA = 'vibinet-perfil-pro-previa';
  var BASE = {
    nombre: 'Dra. Valeria Mora Quesada', cedula: 'MINSA-10452', telefono: '+505 2522-4410', whatsapp: '+505 8810-2233', correo: 'consultorio@alameda.com',
    titular: 'Anestesióloga pediátrica',
    sobre: 'Acompaño a niñas, niños y a sus familias antes, durante y después de cada procedimiento. Mi prioridad es que lleguen tranquilos y que salgan seguros.',
    modalidades: ['Presencial', 'Virtual'],
    especialidad: 'Anestesia Pediátrica', areas: ['Anestesiología', 'Sedación pediátrica', 'Manejo del dolor'],
    anios: '12',
    estudios: [['Especialidad en Anestesiología', 'UNAN-Managua', '2012'], ['Subespecialidad en Anestesia Pediátrica', 'Hospital Infantil de México', '2015']],
    idiomas: [['Español', 'Nativo'], ['Inglés', 'Avanzado']],
    hechos: [0, 2, 3, 4]
  };
  var CAMPOS_1 = ['nombre', 'cedula', 'telefono', 'whatsapp', 'correo']; // los campos del formulario original, en orden
  var PASOS = ['Información básica', 'Sobre mí', 'Especialidades', 'Servicios', 'Horarios', 'Formación y experiencia', 'Idiomas'];
  var ESPECIALIDADES = ['Anestesia Pediátrica', 'Anestesiología', 'Pediatría', 'Medicina general', 'Medicina interna', 'Cardiología', 'Fisioterapia'];
  var MODALIDADES = ['Presencial', 'Virtual', 'A domicilio'];
  var IDIOMAS = ['Español', 'Inglés', 'Francés', 'Portugués', 'Italiano', 'Alemán', 'Miskito', 'Lengua de señas'];
  var NIVELES = ['Nativo', 'Avanzado', 'Intermedio', 'Básico'];
  var SERVICIOS = [['Consulta', 'Consulta general de anestesiología pediátrica.', '30 min', 'C$800'], ['Valoración preoperatoria', 'Evaluación previa a procedimientos con sedación.', '45 min', 'C$1,500'], ['Control postoperatorio', 'Seguimiento después del procedimiento.', '30 min', 'C$600']];
  var LUGARES = [['Centro Médico Alameda', 'Masaya', 'Lun a vie · 8:00 a. m. – 4:00 p. m.'], ['Clínica Bolonia', 'Managua', 'Sáb · 8:00 a. m. – 12:00 m.'], ['Virtual / Videoconsulta', 'Por videollamada', 'Mar y jue · 5:00 p. m. – 7:00 p. m.']];

  function leer() { try { var d = JSON.parse(localStorage.getItem(K)); if (d) { for (var k in BASE) if (!(k in d)) d[k] = BASE[k]; return d; } } catch (e) {} return JSON.parse(JSON.stringify(BASE)); }
  function guardarDatos() { try { localStorage.setItem(K, JSON.stringify(datos)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var datos = leer(), paso = 0, el = {};

  // ---- Estilos (los mismos de la pantalla) ----
  var S_LABEL = 'font-size: 14px; font-weight: 600; color: #FFFFFF';
  var S_INPUT = 'height: 48px; box-sizing: border-box; border: 1px solid rgba(255,255,255,0.22); border-radius: 14px; padding: 0 16px; font: inherit; font-size: 16px; color: #FFFFFF; background: #0D4963; width: 100%';
  var S_BTN = 'height: 46px; padding: 0 20px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; cursor: pointer; box-sizing: border-box; ';
  var S_PRIMARIO = S_BTN + 'background: #083048; color: #FFFFFF; border: 1px solid rgba(233,244,246,0.45)';
  var S_SECUNDARIO = S_BTN + 'background: #0D4963; color: #FFFFFF; border: 1px solid rgba(255,255,255,0.12)';
  var S_CHIP = 'height: 36px; padding: 0 8px 0 14px; border-radius: 999px; background: #105974; color: #FFFFFF; font-size: 14px; display: inline-flex; align-items: center; gap: 6px';
  var S_X = 'width: 24px; height: 24px; border: none; border-radius: 999px; background: transparent; color: #B8C9D0; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0';
  var S_FILA = 'display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 16px; border-radius: 16px; background: #105974';
  var ICO = {
    flecha: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>',
    atras: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="m12 19-7-7 7-7"></path></svg>',
    x: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"></path></svg>',
    mas: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>',
    ok: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>',
    ojo: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    pc: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><path d="M8 21h8M12 17v4"></path></svg>',
    cel: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="20" x="5" y="2" rx="2"></rect><path d="M12 18h.01"></path></svg>',
    abrir: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path></svg>'
  };

  function campo(etq, html, ayuda) { return '<div style="display: flex; flex-direction: column; gap: 8px"><label style="' + S_LABEL + '">' + etq + '</label>' + html + (ayuda ? '<span style="font-size: 14px; color: #B8C9D0">' + ayuda + '</span>' : '') + '</div>'; }
  function input(nombre, valor, extra) { return '<input type="text" data-pp-campo="' + nombre + '" value="' + esc(valor) + '" style="' + S_INPUT + '"' + (extra || '') + '>'; }
  function select(attr, opciones, valor) { return '<select ' + attr + ' style="' + S_INPUT + '; cursor: pointer">' + opciones.map(function (o) { return '<option' + (o === valor ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>'; }
  function dos(a, b) { return '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px 16px">' + a + b + '</div>'; }
  function cab(t, s) { return '<div><h2 style="margin: 0; font-size: 22px; font-weight: 700; color: #FFFFFF">' + t + '</h2><div style="font-size: 14px; color: #B8C9D0; margin-top: 4px">' + s + '</div></div>'; }
  function chip(txt, quitar) { return '<span style="' + S_CHIP + '">' + esc(txt) + '<button type="button" data-pp-quitar="' + quitar + '" aria-label="Quitar ' + esc(txt) + '" style="' + S_X + '">' + ICO.x + '</button></span>'; }
  function linea() { return '<div style="height: 1px; background: #12627E"></div>'; }
  function pie() {
    var ult = paso === PASOS.length - 1;
    return '<div style="display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap">' +
      (paso ? '<button type="button" data-pp="atras" style="' + S_SECUNDARIO + '">' + ICO.atras + 'Paso anterior</button>' : '<span></span>') +
      '<button class="primary" type="button" data-pp="guardar" style="' + S_PRIMARIO + '"><span style="color: #ACFEC0; display: flex">' + (ult ? ICO.ok : ICO.flecha) + '</span>' + (ult ? 'Guardar y terminar' : 'Guardar y continuar') + '</button></div>';
  }

  // ---- Contenido de cada paso (el 1 es el formulario original de la pantalla) ----
  var VISTA = [null,
    function () {
      var n = datos.sobre.length;
      return cab('Sobre mí', 'Una presentación corta para que los pacientes te conozcan antes de agendar.') +
        campo('Titular', input('titular', datos.titular, ' maxlength="60"'), 'Sale debajo de tu nombre en el directorio. Por ejemplo: “Anestesióloga pediátrica”.') +
        campo('Presentación', '<textarea data-pp-campo="sobre" maxlength="600" rows="5" style="' + S_INPUT + '; height: auto; padding: 14px 16px; line-height: var(--interlineado-texto); resize: vertical">' + esc(datos.sobre) + '</textarea>',
          '<span data-pp-cuenta>' + n + '</span> de 600 caracteres. Cuenta cómo atiendes y qué pueden esperar en la consulta.') +
        linea() +
        campo('Modalidades de atención', '<div style="display: flex; gap: 8px; flex-wrap: wrap">' + MODALIDADES.map(function (m) {
          var on = datos.modalidades.indexOf(m) >= 0;
          return '<button type="button" data-pp-modalidad="' + m + '" aria-pressed="' + on + '" style="height: 40px; padding: 0 16px; border-radius: 999px; font: inherit; font-size: 14px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; ' +
            (on ? 'background: #105974; color: #FFFFFF; border: 1px solid #ACFEC0' : 'background: transparent; color: #B8C9D0; border: 1px solid rgba(255,255,255,0.22)') + '">' + (on ? '<span style="color: #ACFEC0; display: flex">' + ICO.ok + '</span>' : '') + m + '</button>';
        }).join('') + '</div>');
    },
    function () {
      return cab('Especialidades', 'Con esto te encuentran en los filtros del directorio.') +
        campo('Especialidad principal', select('data-pp-campo="especialidad"', ESPECIALIDADES, datos.especialidad), 'Es la que se destaca en tu perfil y en los resultados de búsqueda.') +
        campo('Otras áreas de atención', '<div style="display: flex; gap: 8px; flex-wrap: wrap">' + (datos.areas.map(function (a, i) { return chip(a, 'areas:' + i); }).join('') || '<span style="font-size: 14px; color: #B8C9D0">Todavía no agregas ninguna.</span>') + '</div>') +
        '<div style="display: flex; gap: 10px; align-items: flex-end"><div style="flex: 1">' + campo('Agregar un área', '<input type="text" data-pp-nueva="area" placeholder="Por ejemplo: Anestesia regional" style="' + S_INPUT + '">') + '</div>' +
        '<button type="button" data-pp="agregar-area" style="' + S_SECUNDARIO + '; height: 48px">' + ICO.mas + 'Agregar</button></div>';
    },
    function () {
      return cab('Servicios', 'Lo que ofreces, cuánto dura y cuánto cuesta. Así se muestra en tu perfil.') +
        '<div style="display: flex; flex-direction: column; gap: 10px">' + SERVICIOS.map(function (s) {
          return '<div style="' + S_FILA + '"><div><div style="font-size: 16px; font-weight: 600; color: #FFFFFF">' + s[0] + '</div><div style="font-size: 14px; color: #B8C9D0; margin-top: 3px">' + s[1] + '</div></div>' +
            '<div style="display: flex; align-items: center; gap: 12px; flex-shrink: 0"><span style="font-size: 14px; color: #B8C9D0">' + s[2] + '</span><b style="font-size: 16px; color: #ACFEC0; font-weight: 600">' + s[3] + '</b></div></div>';
        }).join('') + '</div>' +
        '<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 14px; color: #B8C9D0">Los servicios y tarifas se editan en la pestaña Servicios.<a href="P_ConfServicios.dc.html" style="' + S_SECUNDARIO + '; height: 40px">Administrar servicios</a></div>';
    },
    function () {
      return cab('Horarios', 'Dónde y cuándo atiendes. Los pacientes agendan solo en estos horarios.') +
        '<div style="display: flex; flex-direction: column; gap: 10px">' + LUGARES.map(function (l) {
          return '<div style="' + S_FILA + '"><div><div style="font-size: 16px; font-weight: 600; color: #FFFFFF">' + l[0] + '</div><div style="font-size: 14px; color: #B8C9D0; margin-top: 3px">' + l[1] + '</div></div><span style="font-size: 14px; color: #FFFFFF; text-align: right">' + l[2] + '</span></div>';
        }).join('') + '</div>' +
        '<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 14px; color: #B8C9D0">Los horarios y lugares se editan en la pestaña Disponibilidad.<a href="P_ConfDisponibilidad.dc.html" style="' + S_SECUNDARIO + '; height: 40px">Configurar disponibilidad</a></div>';
    },
    function () {
      return cab('Formación y experiencia', 'Tus estudios y tu trayectoria. Dan confianza a quien te elige por primera vez.') +
        '<div style="max-width: 240px">' + campo('Años de experiencia', '<input type="number" min="0" max="70" data-pp-campo="anios" value="' + esc(datos.anios) + '" style="' + S_INPUT + '">') + '</div>' +
        linea() +
        '<div style="display: flex; flex-direction: column; gap: 10px"><span style="' + S_LABEL + '">Estudios</span>' + (datos.estudios.map(function (e, i) {
          return '<div style="' + S_FILA + '"><div><div style="font-size: 16px; font-weight: 600; color: #FFFFFF">' + esc(e[0]) + '</div><div style="font-size: 14px; color: #B8C9D0; margin-top: 3px">' + esc(e[1]) + (e[2] ? ' · ' + esc(e[2]) : '') + '</div></div>' +
            '<button type="button" data-pp-quitar="estudios:' + i + '" aria-label="Quitar ' + esc(e[0]) + '" style="' + S_X + '; width: 32px; height: 32px">' + ICO.x + '</button></div>';
        }).join('') || '<span style="font-size: 14px; color: #B8C9D0">Todavía no agregas estudios.</span>') + '</div>' +
        '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; align-items: end">' +
          campo('Título', '<input type="text" data-pp-nueva="titulo" placeholder="Por ejemplo: Diplomado en Dolor" style="' + S_INPUT + '">') +
          campo('Institución', '<input type="text" data-pp-nueva="institucion" placeholder="Universidad u hospital" style="' + S_INPUT + '">') +
          campo('Año', '<input type="number" data-pp-nueva="anio" placeholder="2020" style="' + S_INPUT + '">') +
          '<button type="button" data-pp="agregar-estudio" style="' + S_SECUNDARIO + '; height: 48px">' + ICO.mas + 'Agregar</button></div>';
    },
    function () {
      var libres = IDIOMAS.filter(function (x) { return !datos.idiomas.some(function (i) { return i[0] === x; }); });
      return cab('Idiomas', 'Los idiomas en que puedes atender una consulta.') +
        '<div style="display: flex; gap: 8px; flex-wrap: wrap">' + (datos.idiomas.map(function (i, n) { return chip(i[0] + ' · ' + i[1], 'idiomas:' + n); }).join('') || '<span style="font-size: 14px; color: #B8C9D0">Agrega al menos un idioma.</span>') + '</div>' +
        (libres.length ? '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; align-items: end">' +
          campo('Idioma', select('data-pp-nueva="idioma"', libres, libres[0])) + campo('Nivel', select('data-pp-nueva="nivel"', NIVELES, 'Avanzado')) +
          '<button type="button" data-pp="agregar-idioma" style="' + S_SECUNDARIO + '; height: 48px">' + ICO.mas + 'Agregar</button></div>' : '');
    }
  ];

  // ---- Pantalla ----
  function buscar() {
    var lat = document.querySelector('[style*="width: 320px"]'), card = document.querySelector('[style*="flex-grow: 1"] > div');
    if (!lat || !card || !lat.firstElementChild || lat.firstElementChild.children.length < PASOS.length) return null;
    var guardar = Array.prototype.filter.call(card.querySelectorAll('button'), function (b) { return /Guardar y continuar/.test(b.textContent); })[0];
    return { pasos: Array.prototype.slice.call(lat.firstElementChild.children, 0, PASOS.length), progreso: lat.children[1], card: card, form: card.firstElementChild, guardar: guardar,
      ver: Array.prototype.filter.call(document.querySelectorAll('a'), function (a) { return /Ver mi perfil público/.test(a.textContent); })[0] };
  }
  function iniciar() {
    var e = buscar(); if (!e || e.card.getAttribute('data-pp')) return;
    el = e; el.card.setAttribute('data-pp', '1');
    el.extra = document.createElement('div');
    el.extra.style.cssText = 'display: none; flex-direction: column; gap: 22px';
    el.card.appendChild(el.extra);
    el.pasos.forEach(function (p, i) { p.setAttribute('data-pp-paso', i); p.setAttribute('role', 'button'); p.tabIndex = 0; p.style.cursor = 'pointer'; });
    if (el.ver) { el.ver.setAttribute('href', 'Directorio_Perfil.html?vista=previa'); el.ver.setAttribute('data-pp', 'vista'); }
    if (el.guardar) el.guardar.setAttribute('data-pp', 'guardar');
    // El formulario del paso 1 muestra lo último que se guardó
    Array.prototype.forEach.call(el.form.querySelectorAll('input'), function (x, i) { var k = CAMPOS_1[i]; if (k && datos[k]) x.value = datos[k]; });
    ir(0);
  }
  function ir(i) {
    paso = Math.max(0, Math.min(PASOS.length - 1, i));
    el.form.style.display = paso ? 'none' : 'flex';
    el.extra.style.display = paso ? 'flex' : 'none';
    if (paso) el.extra.innerHTML = VISTA[paso]() + pie();
    pintarLateral();
  }
  function pintarLateral() {
    el.pasos.forEach(function (p, i) {
      var activo = i === paso, hecho = datos.hechos.indexOf(i) >= 0, n = p.firstElementChild;
      p.style.background = activo ? '#105974' : '';
      p.setAttribute('aria-current', activo ? 'step' : 'false');
      n.textContent = hecho && !activo ? '✓' : i + 1;
      n.style.background = activo ? '#083048' : hecho ? '#ACFEC0' : '#105974';
      n.style.color = activo ? '#FFFFFF' : hecho ? '#083048' : '#B8C9D0';
    });
    var pct = Math.round(datos.hechos.length / PASOS.length * 100), c = el.progreso;
    if (!c) return;
    var num = c.querySelector('[style*="font-size: 24px"]'), barra = c.querySelector('[style*="height: 8px"] > div'), txt = c.lastElementChild;
    if (num) num.textContent = pct + '%';
    if (barra) barra.style.width = pct + '%';
    if (txt) txt.textContent = pct === 100 ? 'Tu perfil está completo y ya aparece en el directorio.' : 'Completa los pasos pendientes para publicar tu perfil en el directorio.';
  }
  // Lee lo escrito en el paso que se ve
  function leerPaso() {
    if (!paso) {
      Array.prototype.forEach.call(el.form.querySelectorAll('input'), function (x, i) { if (CAMPOS_1[i]) datos[CAMPOS_1[i]] = x.value.trim(); });
      return;
    }
    Array.prototype.forEach.call(el.extra.querySelectorAll('[data-pp-campo]'), function (x) { datos[x.getAttribute('data-pp-campo')] = x.value.trim(); });
  }
  function guardar() {
    leerPaso();
    if (datos.hechos.indexOf(paso) < 0) datos.hechos.push(paso);
    guardarDatos();
    var faltan = PASOS.filter(function (x, i) { return datos.hechos.indexOf(i) < 0; });
    if (paso < PASOS.length - 1) { aviso('Se guardó ' + PASOS[paso]); ir(paso + 1); }
    else if (faltan.length) { aviso('Guardado. Te falta: ' + faltan.join(', ')); ir(datos.hechos.length ? PASOS.indexOf(faltan[0]) : 0); }
    else { aviso('¡Listo! Tu perfil está completo y ya aparece en el directorio'); pintarLateral(); }
    if (el.card.getBoundingClientRect().top < 0) el.card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function agregar(tipo) {
    leerPaso();
    var v = function (n) { var x = el.extra.querySelector('[data-pp-nueva="' + n + '"]'); return x ? x.value.trim() : ''; };
    if (tipo === 'area') { if (!v('area')) return foco('area'); datos.areas.push(v('area')); }
    else if (tipo === 'estudio') { if (!v('titulo')) return foco('titulo'); datos.estudios.push([v('titulo'), v('institucion'), v('anio')]); }
    else if (tipo === 'idioma') datos.idiomas.push([v('idioma'), v('nivel')]);
    ir(paso); foco(tipo === 'estudio' ? 'titulo' : tipo);
  }
  function foco(n) { var x = el.extra.querySelector('[data-pp-nueva="' + n + '"]'); if (x) x.focus(); }

  var tAviso;
  function aviso(t) {
    var a = document.getElementById('pp-aviso');
    if (!a) {
      a = document.createElement('div'); a.id = 'pp-aviso'; a.setAttribute('role', 'status');
      a.style.cssText = 'position: fixed; left: 50%; bottom: 32px; transform: translateX(-50%); z-index: 90; min-height: 52px; max-width: calc(100vw - 32px); box-sizing: border-box; padding: 10px 22px 10px 10px; border-radius: 999px; background: #083048; border: 1px solid rgba(255,255,255,0.12); color: #FFFFFF; font-size: 16px; font-weight: 600; display: none; align-items: center; gap: 12px; box-shadow: 0 20px 50px rgba(8,48,72,0.35)';
      document.body.appendChild(a);
    }
    a.innerHTML = '<span style="width: 32px; height: 32px; flex-shrink: 0; border-radius: 999px; background: #ACFEC0; color: #083048; display: flex; align-items: center; justify-content: center">' + ICO.ok + '</span>' + esc(t);
    a.style.display = 'flex'; clearTimeout(tAviso); tAviso = setTimeout(function () { a.style.display = 'none'; }, 2800);
  }

  // ---- Vista previa del perfil público ----
  var modo = 'pc', vista = null, volverA = null;
  function abrirVista() {
    leerPaso();
    try { localStorage.setItem(K_PREVIA, JSON.stringify(datos)); } catch (e) {}
    volverA = document.activeElement;
    modo = window.innerWidth <= 900 ? 'cel' : modo;
    var pct = Math.round(datos.hechos.length / PASOS.length * 100);
    vista = document.createElement('div');
    vista.id = 'pp-vista';
    vista.setAttribute('role', 'dialog'); vista.setAttribute('aria-modal', 'true'); vista.setAttribute('aria-label', 'Vista previa de tu perfil público');
    var chico = window.innerWidth <= 640; // en celular la vista previa ocupa toda la pantalla
    vista.style.cssText = 'position: fixed; inset: 0; z-index: 80; background: rgba(8,48,72,0.72); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: ' + (chico ? 0 : 24) + 'px; box-sizing: border-box';
    var seg = function (m, t, ic) { return '<button type="button" data-pp-modo="' + m + '" aria-pressed="' + (modo === m) + '" style="height: 34px; padding: 0 14px; border: none; border-radius: 999px; font: inherit; font-size: 14px; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; ' + (modo === m ? 'background: #0D4963; color: #FFFFFF; font-weight: 600' : 'background: transparent; color: #B8C9D0') + '">' + ic + t + '</button>'; };
    vista.innerHTML = '<div style="width: 100%; max-width: 1240px; height: 100%; max-height: ' + (chico ? 'none' : '900px') + '; display: flex; flex-direction: column; background: #0D4963; border: 1px solid rgba(255,255,255,0.12); border-radius: ' + (chico ? 0 : 22) + 'px; overflow: hidden">' +
      '<div style="display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding: 18px 22px; border-bottom: 1px solid rgba(255,255,255,0.12)">' +
        '<div><h2 style="margin: 0; font-size: 20px; font-weight: 600; color: #FFFFFF">Vista previa de tu perfil</h2><div style="font-size: 14px; color: #B8C9D0; margin-top: 2px">Así te ven los pacientes en el directorio de Vibinet.</div></div>' +
        '<div style="display: flex; align-items: center; gap: 10px"><div role="group" aria-label="Ver como" style="display: inline-flex; gap: 2px; padding: 3px; border-radius: 999px; background: #105974">' + seg('pc', 'Computadora', ICO.pc) + seg('cel', 'Celular', ICO.cel) + '</div>' +
        '<button type="button" data-pp="cerrar-vista" aria-label="Cerrar vista previa" style="width: 40px; height: 40px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.12); background: transparent; color: #FFFFFF; display: flex; align-items: center; justify-content: center; cursor: pointer">' + ICO.x + '</button></div></div>' +
      '<div data-pp-escena style="flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 24px; background: #083048; overflow: hidden"></div>' +
      '<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 22px; border-top: 1px solid rgba(255,255,255,0.12)">' +
        '<span style="font-size: 14px; color: #B8C9D0; display: inline-flex; align-items: center; gap: 10px">' + (pct === 100
          ? '<span style="width: 10px; height: 10px; border-radius: 999px; background: #ACFEC0; flex-shrink: 0"></span>Tu perfil está publicado.'
          : '<span style="width: 10px; height: 10px; border-radius: 999px; background: #6DB6C5; flex-shrink: 0"></span>Todavía no se publica: tu perfil está al ' + pct + '\u00a0%. Completa los pasos pendientes para aparecer en el directorio.') + '</span>' +
        '<div style="display: flex; gap: 10px; flex-wrap: wrap' + (chico ? '; width: 100%' : '') + '"><a href="Directorio_Perfil.html?vista=previa" target="_blank" rel="noopener" style="' + S_SECUNDARIO + '; height: 42px; flex: 1 1 auto">' + ICO.abrir + 'Abrir en otra pestaña</a>' +
        '<button type="button" data-pp="cerrar-vista" style="' + S_BTN + '; height: 42px; flex: 1 1 auto; background: #ACFEC0; color: #083048; border: 1px solid #ACFEC0">Seguir editando</button></div></div></div>';
    document.body.appendChild(vista);
    document.documentElement.style.overflow = 'hidden';
    escena();
    vista.querySelector('[data-pp="cerrar-vista"]').focus();
  }
  // Dibuja el marco (navegador o celular) con el perfil real adentro, a escala para que quepa entero a lo ancho
  function escena() {
    var cont = vista.querySelector('[data-pp-escena]'), r = cont.getBoundingClientRect();
    var aw = r.width - 48, ah = r.height - 48;
    var src = 'Directorio_Perfil.html?vista=previa';
    if (modo === 'pc') {
      var W = 1280, barra = 40, esc = Math.min(1, aw / W), h = Math.max(300, ah - barra);
      cont.innerHTML = '<div style="width: ' + Math.round(W * esc) + 'px; height: ' + Math.round(h) + 'px; border-radius: 14px; overflow: hidden; border: 1px solid rgba(255,255,255,0.18); background: #FFFFFF; display: flex; flex-direction: column">' +
        '<div style="height: ' + barra + 'px; flex-shrink: 0; display: flex; align-items: center; gap: 8px; padding: 0 14px; background: #105974">' +
          '<i style="width: 10px; height: 10px; border-radius: 999px; background: rgba(233,244,246,0.35)"></i><i style="width: 10px; height: 10px; border-radius: 999px; background: rgba(233,244,246,0.35)"></i><i style="width: 10px; height: 10px; border-radius: 999px; background: rgba(233,244,246,0.35)"></i>' +
          '<span style="flex: 1; max-width: 420px; margin: 0 auto; height: 26px; border-radius: 6px; background: #083048; color: #B8C9D0; font-size: 12px; display: flex; align-items: center; justify-content: center">vibinet.com/directorio/dra-valeria-mora</span></div>' +
        '<div style="flex: 1; position: relative; overflow: hidden"><iframe title="Tu perfil público" src="' + src + '" style="position: absolute; left: 0; top: 0; width: ' + W + 'px; height: ' + Math.round((h - barra) / esc) + 'px; border: 0; transform: scale(' + esc + '); transform-origin: 0 0"></iframe></div></div>';
    } else {
      var PW = 390, PH = 800, e2 = Math.min(1, ah / (PH + 24), aw / (PW + 24));
      cont.innerHTML = '<div style="width: ' + Math.round((PW + 24) * e2) + 'px; height: ' + Math.round((PH + 24) * e2) + 'px; flex-shrink: 0">' +
        '<div style="width: ' + (PW + 24) + 'px; height: ' + (PH + 24) + 'px; transform: scale(' + e2 + '); transform-origin: 0 0; box-sizing: border-box; padding: 12px; border-radius: 52px; background: #0D4963; border: 1px solid rgba(255,255,255,0.22); position: relative">' +
        '<div style="width: ' + PW + 'px; height: ' + PH + 'px; border-radius: 40px; overflow: hidden; background: #083048; display: flex; flex-direction: column">' +
        // Barra de estado con la isla, para que no tape la página
        '<div style="height: 44px; flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 30px; color: #FFFFFF; font-size: 14px; font-weight: 600"><span>9:41</span>' +
        '<span style="width: 110px; height: 30px; border-radius: 999px; background: #000000"></span><span style="display: flex; gap: 4px; align-items: center"><i style="width: 16px; height: 10px; border-radius: 2px; border: 1px solid #FFFFFF; box-sizing: border-box"></i></span></div>' +
        '<iframe title="Tu perfil público en celular" src="' + src + '" style="width: ' + PW + 'px; flex: 1; border: 0; display: block"></iframe></div></div></div>';
    }
    Array.prototype.forEach.call(vista.querySelectorAll('[data-pp-modo]'), function (b) {
      var on = b.getAttribute('data-pp-modo') === modo;
      b.setAttribute('aria-pressed', on); b.style.background = on ? '#0D4963' : 'transparent'; b.style.color = on ? '#FFFFFF' : '#B8C9D0'; b.style.fontWeight = on ? '600' : '400';
    });
  }
  function cerrarVista() {
    if (!vista) return;
    vista.parentNode.removeChild(vista); vista = null;
    document.documentElement.style.overflow = '';
    if (volverA && volverA.focus) volverA.focus();
  }

  // ---- Eventos (en captura: la pantalla no se entera, así no vuelve a dibujar nada) ----
  document.addEventListener('click', function (e) {
    var t = e.target, x;
    if (!t.closest || !el.card) return;
    if ((x = t.closest('[data-pp-modo]'))) { modo = x.getAttribute('data-pp-modo'); escena(); return; }
    if (vista && (t === vista || t.closest('[data-pp="cerrar-vista"]'))) { e.preventDefault(); cerrarVista(); return; }
    if ((x = t.closest('[data-pp-paso]'))) {
      leerPaso(); ir(+x.getAttribute('data-pp-paso'));
      if (el.card.getBoundingClientRect().top > window.innerHeight * 0.7) el.card.scrollIntoView({ behavior: 'smooth', block: 'start' }); // en celular el formulario queda debajo de la lista
      return;
    }
    if ((x = t.closest('[data-pp-modalidad]'))) {
      leerPaso(); var m = x.getAttribute('data-pp-modalidad'), i = datos.modalidades.indexOf(m);
      if (i >= 0) datos.modalidades.splice(i, 1); else datos.modalidades.push(m);
      ir(paso); var b = el.extra.querySelector('[data-pp-modalidad="' + m + '"]'); if (b) b.focus(); return;
    }
    if ((x = t.closest('[data-pp-quitar]'))) { leerPaso(); var q = x.getAttribute('data-pp-quitar').split(':'); datos[q[0]].splice(+q[1], 1); ir(paso); return; }
    if (!(x = t.closest('[data-pp]'))) return;
    var k = x.getAttribute('data-pp');
    e.preventDefault(); e.stopPropagation();
    if (k === 'guardar') guardar();
    else if (k === 'atras') { leerPaso(); ir(paso - 1); }
    else if (k === 'vista') abrirVista();
    else if (k.indexOf('agregar-') === 0) agregar(k.slice(8));
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && vista) { cerrarVista(); return; }
    var t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('[data-pp-paso]')) { e.preventDefault(); leerPaso(); ir(+t.getAttribute('data-pp-paso')); }
    if (e.key === 'Enter' && t.matches && t.matches('input[data-pp-nueva]')) { e.preventDefault(); agregar({ area: 'area', titulo: 'estudio', institucion: 'estudio', anio: 'estudio' }[t.getAttribute('data-pp-nueva')]); }
  });
  document.addEventListener('input', function (e) {
    if (e.target.matches && e.target.matches('[data-pp-campo="sobre"]')) { var c = el.extra.querySelector('[data-pp-cuenta]'); if (c) c.textContent = e.target.value.length; }
  });
  window.addEventListener('resize', function () { if (vista) escena(); });

  // El motor de la pantalla dibuja el contenido después de cargar: se espera a que exista (y se reaplica si lo vuelve a dibujar)
  var tmr = null;
  new MutationObserver(function () { clearTimeout(tmr); tmr = setTimeout(iniciar, 120); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('load', iniciar);
})();
