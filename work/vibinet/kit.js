// Kit compartido para las pantallas nuevas.
// Kit.page({ portal, active, tab, body }) arma encabezado + contenido + pie.
// Kit.crud(config) arma una pantalla de catálogo (buscar, tabla/tarjetas, crear,
// editar, eliminar y acciones propias) con datos ficticios en memoria.
(function () {
  // Estándar de botones (hovers, rojo de cancelar, flechas): va después de kit.css, tema.css y los <style> de la pantalla
  var botones = document.createElement('link');
  botones.rel = 'stylesheet';
  botones.href = 'botones.css?v=4';
  document.head.appendChild(botones);
  // Detalles de celular (barras que se deslizan): ver movil.js
  var movil = document.createElement('script');
  movil.src = 'movil.js?v=1';
  document.head.appendChild(movil);

  // ---------- Íconos (lucide) ----------
  var P = {
    home: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    receipt: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M14 8h-3a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3h-3M12 7v1M12 14v1"/>',
    clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
    sliders: '<path d="M20 7h-9M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    pencil: '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    chev: '<path d="m6 9 6 6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    arrowR: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    arrowL: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>',
    coins: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18M7 6h1v4M16.71 13.88l.7.71-2.82 2.82"/>',
    card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
    gem: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6M2 9h20"/>',
    steth: '<path d="M11 2v2M5 2v2M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4M2 7h20M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
    tag: '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    key: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4M21 2l-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    list: '<path d="M3 12h.01M3 18h.01M3 6h.01M8 12h13M8 18h13M8 6h13"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    pin: '<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    star: '<path d="M11.53 2.3a.53.53 0 0 1 .95 0l2.31 4.68a2.12 2.12 0 0 0 1.6 1.16l5.16.76a.53.53 0 0 1 .3.9l-3.74 3.64a2.12 2.12 0 0 0-.61 1.88l.88 5.14a.53.53 0 0 1-.77.56l-4.62-2.43a2.12 2.12 0 0 0-1.97 0L6.4 21.01a.53.53 0 0 1-.77-.56l.88-5.14a2.12 2.12 0 0 0-.61-1.88L2.16 9.8a.53.53 0 0 1 .3-.9l5.16-.76a2.12 2.12 0 0 0 1.6-1.16z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
    msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    video: '<path d="m16 13 5.22 3.48a.5.5 0 0 0 .78-.42V7.89a.5.5 0 0 0-.76-.43L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    pulse: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    menu: '<path d="M4 12h16M4 6h16M4 18h16"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    unlink: '<path d="m18.84 12.25 1.72-1.71h-.02a5 5 0 0 0-7.07-7.07l-1.72 1.71M5.17 11.75l-1.71 1.71a5 5 0 0 0 7.07 7.07l1.71-1.71M8 2v3M2 8h3M16 22v-3M22 16h-3"/>',
    ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
    lang: '<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
    send: '<path d="M14.54 21.69a.5.5 0 0 0 .94-.03l6.5-19a.5.5 0 0 0-.64-.64l-19 6.5a.5.5 0 0 0-.03.94l7.93 3.18a2 2 0 0 1 1.11 1.11z"/><path d="m21.85 2.15-10.94 10.94"/>',
    filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>'
  };
  function ic(n, s) {
    s = s || 16;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';
  }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function ini(nombre) {
    return String(nombre || '?').replace(/^(Dra?\.|Lic\.)\s*/, '').split(/\s+/).slice(0, 2).map(function (p) { return p[0]; }).join('').toUpperCase();
  }

  // ---------- Portales ----------
  var PORTALES = {
    pub: {
      home: 'Main.dc.html',
      nav: [['inicio', 'Inicio', 'Main.dc.html'], ['directorio', 'Directorio', 'Directorio.dc.html'],
        ['sobre', 'Sobre nosotros', 'Sobre.dc.html'], ['contacto', 'Contacto', 'Contacto.dc.html']]
    },
    pac: {
      home: 'U_Inicio.dc.html', user: 'Mariana López', perfil: 'U_Perfil.dc.html', salir: 'U_Login.dc.html',
      // La barra lleva lo de todos los días, sin íconos; lo de la cuenta va en el menú de la cuenta
      nav: [['inicio', 'Inicio', 'U_Inicio.dc.html'], ['agendar', 'Agendar cita', 'U_Agendar.dc.html'],
        ['citas', 'Mis citas', 'U_Citas.dc.html'], ['historial', 'Historial', 'U_Historial.html']],
      cuenta: [['Mi información', 'U_Info.dc.html', 'file'], ['Mi familia', 'U_Familia.dc.html', 'users'], ['Mis facturas', 'U_Facturas.dc.html', 'receipt']]
    },
    pro: {
      home: 'P_Inicio.dc.html', user: 'Dra. Valeria Mora', perfil: 'P_MiPerfil.dc.html', salir: 'P_Login.dc.html',
      nav: [['inicio', 'Inicio', 'P_Inicio.dc.html', 'home'], ['agenda', 'Agenda', 'P_Agenda.dc.html', 'calendar'],
        ['clientes', 'Clientes', 'P_Clientes.dc.html', 'users'], ['facturacion', 'Facturación', 'P_Facturacion.dc.html', 'receipt'],
        ['atenciones', 'Atenciones', 'P_Atenciones.dc.html', 'clipboard'], ['config', 'Configuración', 'P_ConfPerfil.dc.html', 'sliders']]
    },
    adm: {
      home: 'A_Dashboard.html', user: 'Andrea Solís', perfil: 'A_Perfil.html', salir: 'A_Login.dc.html',
      nav: [['dashboard', 'Dashboard', 'A_Dashboard.html', 'home'], ['config', 'Configuración', 'A_Especialidades.html', 'sliders'],
        ['plataforma', 'Plataforma', 'A_Personas.html', 'users'], ['pagos', 'Pagos', 'A_Pagos.html', 'wallet'],
        ['suscripciones', 'Suscripciones', 'A_Suscripciones.html', 'repeat'], ['negocios', 'Negocios', 'A_Negocios.html', 'store'],
        ['seguridad', 'Seguridad', 'A_Usuarios.html', 'shield']]
    }
  };
  // Sub-pestañas del administrador (como "Configuración" en el portal profesional)
  var SUB = {
    config: [['especialidades', 'Especialidades', 'A_Especialidades.html', 'steth'], ['monedas', 'Monedas', 'A_Monedas.html', 'coins'],
      ['paises', 'Países', 'A_Paises.html', 'globe'], ['metodos', 'Métodos de pago', 'A_MetodosPago.html', 'card'],
      ['planes', 'Planes de suscripción', 'A_Planes.html', 'gem']],
    plataforma: [['personas', 'Personas', 'A_Personas.html', 'user'], ['profesionales', 'Profesionales', 'A_Profesionales.html', 'steth']],
    negocios: [['negocios', 'Negocios', 'A_Negocios.html', 'store'], ['categorias', 'Categorías', 'A_Categorias.html', 'tag']],
    seguridad: [['usuarios', 'Usuarios', 'A_Usuarios.html', 'users'], ['roles', 'Roles', 'A_Roles.html', 'key']]
  };

  function header(portal, active) {
    var p = PORTALES[portal];
    var nav = p.nav.map(function (n) {
      return '<a href="' + n[2] + '"' + (n[0] === active ? ' aria-current="page"' : '') + '>' + (n[3] ? ic(n[3]) : '') + n[1] + '</a>';
    }).join('');
    var acts;
    if (portal === 'pub') {
      nav += '<a class="login-m" href="U_Login.dc.html">' + ic('user') + 'Iniciar sesión</a>';
      acts = '<a class="login" href="U_Login.dc.html">' + ic('user') + 'Iniciar sesión</a>' +
        '<a class="btn mint reg" href="U_Registro.dc.html">Registrarme</a>';
    } else {
      acts = '<div class="pill-user" tabindex="0" role="button" aria-haspopup="menu" data-k="umenu">' +
        '<span class="av">' + ini(p.user) + '</span><span class="nm">' + esc(p.user) + '</span><span class="chev">' + ic('chev', 14) + '</span>' +
        '<div class="menu-user" role="menu">' +
        '<a href="' + p.perfil + '">' + ic('user') + 'Mi perfil</a>' + (p.cuenta || []).map(function (c) { return '<a href="' + c[1] + '">' + ic(c[2]) + c[0] + '</a>'; }).join('') + (/^P_/.test(p.perfil) ? '<a href="Directorio_Perfil.html"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Ver mi perfil público</a>' : '') +
        '<button type="button" class="danger" data-k="logout">' + ic('logout') + 'Cerrar sesión</button></div></div>';
    }
    return '<header class="hd"><div class="wrap">' +
      '<a class="logo" href="' + p.home + '" aria-label="Vibinet, inicio"><img src="img/logo-vibinet-blanco.svg" alt="Vibinet"></a>' +
      '<nav aria-label="Principal">' + nav + '</nav>' +
      '<div class="acts">' + acts + '<button class="burger" type="button" aria-label="Menú" data-k="burger">' + ic('menu', 20) + '</button></div>' +
      '</div></header>';
  }

  function footer(portal) {
    if (portal !== 'pub') {
      return '<footer class="ft-portal"><div class="wrap"><img src="img/logo-vibinet-blanco.svg" alt="Vibinet">' +
        '<span>2026 © Vibinet · Todos los derechos reservados</span></div></footer>';
    }
    return '<footer class="ft-pub"><div class="wrap"><div class="cols">' +
      '<div><img class="lockup" src="img/logo-vibinet-lockup-blanco.svg" alt="Vibinet. Conectamos vida y bienestar."><span>El directorio para encontrar especialistas de salud verificados y agendar tu cita en minutos.</span></div>' +
      '<div><b>Navegación</b><a href="Main.dc.html">Inicio</a><a href="Directorio.dc.html">Directorio</a><a href="Sobre.dc.html">Sobre nosotros</a><a href="Contacto.dc.html">Contacto</a></div>' +
      '<div><b>Pacientes</b><a href="U_Login.dc.html">Iniciar sesión</a><a href="U_Registro.dc.html">Crear cuenta</a><a href="Directorio.dc.html">Buscar especialista</a></div>' +
      '<div><b>Profesionales</b><a href="P_Login.dc.html">Ingresar</a><a href="P_Registro.dc.html">Registrar consultorio</a><a href="Terminos.html">Términos y condiciones</a></div>' +
      '<div><b>Contacto</b><span>hola@vibinet.com</span><span>+506 8939-3939</span><span>Lun a sáb · 7:00 a. m. – 7:00 p. m.</span></div>' +
      '</div><div class="bar"><span>2026 © Vibinet · Todos los derechos reservados</span><span>Conectamos vida y bienestar.</span></div></div></footer>';
  }

  function subtabs(group, active) {
    var t = SUB[group];
    if (!t) return '';
    return '<nav class="tabs" aria-label="Secciones">' + t.map(function (s) {
      return '<a href="' + s[2] + '"' + (s[0] === active ? ' aria-current="page"' : '') + '>' + ic(s[3], 15) + s[1] + '</a>';
    }).join('') + '</nav>';
  }

  // ---------- Modal, confirmación y aviso ----------
  var toastT;
  function toast(msg) {
    var old = document.querySelector('.toast');
    if (old) old.remove();
    var t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.innerHTML = '<span class="ok-ic">' + ic('check') + '</span>' + esc(msg);
    document.body.appendChild(t);
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.remove(); }, 2600);
  }
  function closeModal() {
    var o = document.querySelector('.ov');
    if (o) o.remove();
    document.body.style.overflow = '';
  }
  // modal({ title, body (html), size, foot: [{label, cls, onClick}] })
  // Un botón "Cancelar" sin clase va en rojo suave (.cancelar, ver botones.css); los demás, secundarios (.outline)
  function modal(o) {
    closeModal();
    var ov = document.createElement('div');
    ov.className = 'ov';
    ov.innerHTML = '<div class="dlg' + (o.size === 'sm' ? ' sm' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '">' +
      '<div class="dh"><h2>' + esc(o.title) + '</h2><button class="ico" type="button" aria-label="Cerrar" data-x>' + ic('x', 18) + '</button></div>' +
      '<div class="db">' + (o.body || '') + '</div>' +
      (o.foot ? '<div class="df"></div>' : '') + '</div>';
    if (o.foot) {
      var df = ov.querySelector('.df');
      o.foot.forEach(function (b) {
        var el = document.createElement('button');
        el.type = 'button';
        el.className = 'btn ' + (b.cls || (b.label === 'Cancelar' ? 'cancelar' : 'outline'));
        el.innerHTML = b.label;
        el.addEventListener('click', function () { if (b.onClick) { if (b.onClick(ov) !== false) closeModal(); } else closeModal(); });
        df.appendChild(el);
      });
    }
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('[data-x]')) closeModal(); });
    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    var f = ov.querySelector('input, select, textarea');
    if (f) setTimeout(function () { f.focus(); }, 30);
    return ov;
  }
  // confirm({ title, body, ok, danger, reason: {label, placeholder}, onOk(reason) })
  function confirm(o) {
    var body = '<span class="warn-ic"' + (o.danger === false ? ' style="background:var(--bg2);color:var(--teal)"' : '') + '>' + ic(o.icon || 'alert', 22) + '</span>' +
      (o.body ? '<p>' + o.body + '</p>' : '') +
      (o.reason ? '<div class="field"><label for="cf-r">' + esc(o.reason.label) + '</label><textarea id="cf-r" placeholder="' + esc(o.reason.placeholder || '') + '"></textarea></div>' : '');
    modal({
      title: o.title, size: 'sm', body: body,
      // Si lo que se confirma es rojo (eliminar, rechazar, suspender), salir dice "Volver" para no poner dos botones rojos
      foot: [{ label: o.danger === false ? 'Cancelar' : 'Volver' }, {
        label: o.ok || 'Confirmar', cls: o.danger === false ? 'navy' : 'danger',
        onClick: function (ov) { var r = ov.querySelector('#cf-r'); if (o.onOk) o.onOk(r ? r.value : ''); }
      }]
    });
  }

  // ---------- Campos de formulario ----------
  function fieldHtml(f, val) {
    var id = 'f-' + f.key, v = val == null ? (f.value == null ? '' : f.value) : val;
    var cls = 'field' + (f.full ? ' full' : '');
    if (f.type === 'check') {
      return '<label class="check ' + (f.full ? 'full' : '') + '"><input type="checkbox" id="' + id + '" data-f="' + f.key + '"' + (v ? ' checked' : '') + '>' + esc(f.label) + '</label>';
    }
    var inner;
    if (f.type === 'select') {
      inner = '<select id="' + id + '" data-f="' + f.key + '">' +
        (f.placeholder ? '<option value="">' + esc(f.placeholder) + '</option>' : '') +
        f.options.map(function (o) { return '<option' + (String(o) === String(v) ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    } else if (f.type === 'textarea') {
      inner = '<textarea id="' + id + '" data-f="' + f.key + '" placeholder="' + esc(f.placeholder || '') + '">' + esc(v) + '</textarea>';
    } else {
      inner = '<input id="' + id + '" data-f="' + f.key + '" type="' + (f.type || 'text') + '" placeholder="' + esc(f.placeholder || '') + '" value="' + esc(v) + '">';
    }
    return '<div class="' + cls + '"><label for="' + id + '">' + esc(f.label) + '</label>' + inner + (f.help ? '<small>' + esc(f.help) + '</small>' : '') + '</div>';
  }
  function readForm(root) {
    var out = {};
    root.querySelectorAll('[data-f]').forEach(function (el) {
      out[el.getAttribute('data-f')] = el.type === 'checkbox' ? el.checked : el.value;
    });
    return out;
  }

  // ---------- Celdas ----------
  var ESTADOS = {
    'Activo': 'ok', 'Activa': 'ok', 'Aprobado': 'ok', 'Aprobada': 'ok', 'Abierto': 'ok', 'Verificado': 'ok', 'Al día': 'ok', 'Completada': 'ok',
    'Inactivo': 'off', 'Inactiva': 'off', 'Cerrado': 'off', 'Cancelada': 'off', 'Vencida': 'off',
    'Pendiente': 'warn', 'En revisión': 'warn', 'Por vencer': 'warn', 'Propuesta': 'warn',
    'Suspendido': 'bad', 'Suspendida': 'bad', 'Rechazado': 'bad', 'Rechazada': 'bad'
  };
  function cell(col, row) {
    var v = row[col.key];
    switch (col.type) {
      case 'status': return '<span class="chip ' + (ESTADOS[v] || '') + '">' + esc(v) + '</span>';
      case 'chip': return v ? '<span class="chip ' + (col.cls || '') + '">' + esc(v) + '</span>' : '<span style="color:var(--mut)">—</span>';
      case 'who': return '<div class="who"><span class="av">' + ini(v) + '</span><div><b>' + esc(v) + '</b>' + (col.sub ? '<small>' + esc(row[col.sub]) + '</small>' : '') + '</div></div>';
      case 'icon': return '<div class="who"><span class="av" style="background:var(--bg2);color:var(--teal)">' + ic(row[col.icon] || col.def || 'tag') + '</span><div><b>' + esc(v) + '</b>' + (col.sub && row[col.sub] ? '<small>' + esc(row[col.sub]) + '</small>' : '') + '</div></div>';
      default: return esc(v == null || v === '' ? '—' : v);
    }
  }

  // ---------- Pantalla ----------
  function page(o) {
    document.title = 'Vibinet · ' + o.title;
    var app = document.getElementById('app');
    app.innerHTML = header(o.portal, o.active) +
      '<main class="page"><div class="wrap">' + (o.body || '') + '</div></main>' + footer(o.portal);
  }

  // Comportamiento global: menú hamburguesa, menú de usuario, cerrar sesión.
  document.addEventListener('click', function (e) {
    var k = e.target.closest('[data-k]');
    var um = document.querySelector('.menu-user');
    if (k && k.getAttribute('data-k') === 'burger') { document.body.classList.toggle('menu'); return; }
    if (k && k.getAttribute('data-k') === 'logout') {
      e.stopPropagation();
      var portal = document.body.getAttribute('data-portal');
      confirm({
        title: '¿Cerrar sesión?', body: 'Tu sesión actual se cerrará y tendrás que volver a iniciar sesión para acceder.',
        ok: 'Sí, cerrar sesión', danger: false, icon: 'logout',
        onOk: function () { location.href = PORTALES[portal].salir; }
      });
      if (um) um.classList.remove('open');
      return;
    }
    if (k && k.getAttribute('data-k') === 'umenu') { if (!e.target.closest('.menu-user')) um.classList.toggle('open'); return; }
    if (um && !e.target.closest('.pill-user')) um.classList.remove('open');
    if (e.target.closest('.hd nav a')) document.body.classList.remove('menu');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); document.body.classList.remove('menu'); }
  });

  // ---------- Catálogo genérico (administrador) ----------
  // config: { title, subtitle(n), portal, active, group, tab, search, newLabel,
  //   columns:[{key,label,type,sub,icon}], rows:[], form:[fields], noun,
  //   filter:{key,label,all}, views:true, tile(row), actions:[{id,label,icon,cls,when(row),run(row,api)}],
  //   canEdit, canDelete, deleteBody(row), extraTabs:{ key, list:[[value,label]] }, below(html) }
  function crud(c) {
    var state = { rows: c.rows.slice(), q: '', f: '', view: c.views ? 'list' : 'list', tab: c.extraTabs ? c.extraTabs.list[0][0] : null };
    var portal = c.portal || 'adm';
    document.body.setAttribute('data-portal', portal);

    function visibles() {
      var q = state.q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      return state.rows.filter(function (r) {
        if (state.tab && c.extraTabs && r[c.extraTabs.key] !== state.tab) return false;
        if (state.f && c.filter && r[c.filter.key] !== state.f) return false;
        if (!q) return true;
        return c.columns.some(function (col) {
          return String(r[col.key] || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(q) >= 0;
        });
      });
    }

    function acciones(r, i) {
      var h = '';
      (c.actions || []).forEach(function (a) {
        if (a.when && !a.when(r)) return;
        h += '<button class="ico ' + (a.cls || '') + '" type="button" title="' + esc(a.label) + '" aria-label="' + esc(a.label) + '" data-a="' + a.id + '" data-i="' + i + '">' + ic(a.icon) + '</button>';
      });
      if (c.canEdit !== false) h += '<button class="ico" type="button" title="Editar" aria-label="Editar" data-a="edit" data-i="' + i + '">' + ic('pencil') + '</button>';
      if (c.canDelete !== false) h += '<button class="ico red" type="button" title="Eliminar" aria-label="Eliminar" data-a="del" data-i="' + i + '">' + ic('trash') + '</button>';
      return h;
    }

    function render() {
      var vs = visibles();
      var total = state.rows.filter(function (r) { return !state.tab || r[c.extraTabs.key] === state.tab; }).length;
      var head = '<div class="ph"><div><h1>' + esc(c.title) + '</h1><p>' + esc(typeof c.subtitle === 'function' ? c.subtitle(state.rows) : c.subtitle) + '</p></div>' +
        '<div class="acts"><button class="btn outline" type="button" data-a="refresh">' + ic('refresh') + 'Actualizar</button>' +
        (c.newLabel ? '<button class="btn mint" type="button" data-a="new">' + ic('plus') + esc(c.newLabel) + '</button>' : '') + '</div></div>';
      var tabs = c.group ? subtabs(c.group, c.tab) : '';
      var inner = '';
      if (c.extraTabs) {
        inner += '<div class="tabs" role="tablist">' + c.extraTabs.list.map(function (t) {
          var n = state.rows.filter(function (r) { return r[c.extraTabs.key] === t[0]; }).length;
          return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-pressed="' + (state.tab === t[0]) + '">' + esc(t[1]) +
            (t[2] ? '<span class="count">' + n + '</span>' : '') + '</button>';
        }).join('') + '</div>';
      }
      inner += '<div class="tools"><label class="search"><span class="sr">Buscar</span>' + ic('search') +
        '<input type="search" data-q placeholder="' + esc(c.search || 'Buscar…') + '" value="' + esc(state.q) + '"></label>';
      if (c.filter) {
        var opts = []; state.rows.forEach(function (r) { if (opts.indexOf(r[c.filter.key]) < 0) opts.push(r[c.filter.key]); });
        inner += '<select data-filter aria-label="' + esc(c.filter.label) + '"><option value="">' + esc(c.filter.all) + '</option>' +
          opts.map(function (o) { return '<option' + (o === state.f ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
      }
      if (c.views) {
        inner += '<span class="sp"></span><div class="views"><button type="button" data-view="list" aria-label="Vista de lista" aria-pressed="' + (state.view === 'list') + '">' + ic('list') + '</button>' +
          '<button type="button" data-view="grid" aria-label="Vista de tarjetas" aria-pressed="' + (state.view === 'grid') + '">' + ic('grid') + '</button></div>';
      }
      inner += '</div>';

      var idx = function (r) { return state.rows.indexOf(r); };
      if (!vs.length) {
        inner += '<div class="card"><div class="empty"><span class="em-ic">' + ic(c.emptyIcon || 'inbox', 24) + '</span><b>' +
          esc(state.q ? 'Sin resultados' : (c.emptyTitle || 'No hay registros')) + '</b><span>' +
          esc(state.q ? 'Prueba con otro nombre o limpia la búsqueda.' : (c.emptyText || '')) + '</span></div></div>';
      } else if (state.view === 'grid' && c.tile) {
        inner += '<div class="grid">' + vs.map(function (r) {
          return '<article class="tile">' + c.tile(r, ic, esc) + '<div class="row"><span></span><span>' + acciones(r, idx(r)) + '</span></div></article>';
        }).join('') + '</div>';
      } else {
        inner += '<div class="card tbl"><table><thead><tr>' + c.columns.map(function (col) { return '<th>' + esc(col.label) + '</th>'; }).join('') +
          '<th>Acciones</th></tr></thead><tbody>' + vs.map(function (r) {
            return '<tr>' + c.columns.map(function (col, ci) {
              var cls = (ci === 0 ? 'first ' : '') + (col.type === 'strong' ? 'b' : col.type === 'muted' ? 'm' : '');
              return '<td class="' + cls + '" data-l="' + esc(col.label) + '">' + cell(col, r) + '</td>';
            }).join('') + '<td class="acc" data-l="Acciones">' + acciones(r, idx(r)) + '</td></tr>';
          }).join('') + '</tbody></table><div class="foot">Mostrando ' + vs.length + ' de ' + total + ' registros</div></div>';
      }
      if (c.below) inner += c.below(state);

      var main = document.querySelector('.page .wrap');
      var focoQ = document.activeElement && document.activeElement.hasAttribute('data-q');
      var pos = focoQ ? document.activeElement.selectionStart : 0;
      main.innerHTML = head + tabs + inner;
      if (focoQ) { var qi = main.querySelector('[data-q]'); qi.focus(); qi.setSelectionRange(pos, pos); }
    }

    function form(r, i) {
      var nuevo = r == null;
      modal({
        title: (nuevo ? (c.newLabel || 'Nuevo') : 'Editar ' + (c.noun || 'registro')),
        body: (c.formNote ? '<p style="font-size:14px;color:var(--mut)">' + esc(c.formNote) + '</p>' : '') +
          '<div class="fg">' + c.form.map(function (f) { return fieldHtml(f, r ? r[f.key] : null); }).join('') + '</div>',
        foot: [{ label: 'Cancelar' }, {
          label: nuevo ? 'Crear' : 'Guardar cambios', cls: 'navy', onClick: function (ov) {
            var d = readForm(ov);
            var req = c.form.filter(function (f) { return f.required; });
            for (var k = 0; k < req.length; k++) {
              if (!d[req[k].key]) { ov.querySelector('[data-f="' + req[k].key + '"]').focus(); return false; }
            }
            if (c.toRow) d = c.toRow(d, r);
            if (nuevo) {
              if (state.tab && c.extraTabs && !d[c.extraTabs.key]) d[c.extraTabs.key] = state.tab;
              state.rows.unshift(Object.assign({}, c.defaults || {}, d));
            } else state.rows[i] = Object.assign({}, r, d);
            render();
            toast(nuevo ? (c.noun ? cap(c.noun) + ' cread' + (c.fem ? 'a' : 'o') : 'Registro creado') : 'Cambios guardados');
          }
        }]
      });
    }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

    var api = {
      rows: function () { return state.rows; },
      update: function (i, patch) { state.rows[i] = Object.assign({}, state.rows[i], patch); render(); },
      remove: function (i) { state.rows.splice(i, 1); render(); },
      render: render, toast: toast, modal: modal, confirm: confirm, ic: ic, esc: esc, field: fieldHtml, read: readForm
    };

    page({ portal: portal, active: c.active, title: c.title, body: '' });
    render();

    document.addEventListener('input', function (e) {
      if (e.target.hasAttribute('data-q')) { state.q = e.target.value; render(); }
    });
    document.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-filter')) { state.f = e.target.value; render(); }
    });
    document.querySelector('.page').addEventListener('click', function (e) {
      var t = e.target.closest('[data-tab]');
      if (t) { state.tab = t.getAttribute('data-tab'); render(); return; }
      var v = e.target.closest('[data-view]');
      if (v) { state.view = v.getAttribute('data-view'); render(); return; }
      var b = e.target.closest('[data-a]');
      if (!b) return;
      var a = b.getAttribute('data-a'), i = +b.getAttribute('data-i'), r = state.rows[i];
      if (a === 'refresh') { render(); toast('Lista actualizada'); return; }
      if (a === 'new') { form(null); return; }
      if (a === 'edit') { form(r, i); return; }
      if (a === 'del') {
        confirm({
          title: c.deleteTitle || '¿Eliminar registro?',
          body: c.deleteBody ? c.deleteBody(r) : 'Esta acción no se puede deshacer.',
          ok: 'Sí, eliminar',
          onOk: function () { state.rows.splice(i, 1); render(); toast(cap(c.noun || 'registro') + ' eliminad' + (c.fem ? 'a' : 'o')); }
        });
        return;
      }
      var act = (c.actions || []).filter(function (x) { return x.id === a; })[0];
      if (act) act.run(r, i, api);
    });
    return api;
  }

  window.Kit = {
    ic: ic, esc: esc, ini: ini, header: header, footer: footer, subtabs: subtabs, page: function (o) {
      document.body.setAttribute('data-portal', o.portal);
      page(o);
    },
    modal: modal, closeModal: closeModal, confirm: confirm, toast: toast, field: fieldHtml, read: readForm, crud: crud, cell: cell
  };
})();
