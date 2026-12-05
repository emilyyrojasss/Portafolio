// Menú de la cuenta del portal de paciente (pantallas .dc.html).
// La barra solo lleva lo de todos los días (Inicio, Agendar cita, Mis citas, Historial); lo de la cuenta
// (perfil, información, familia, facturas) vive en este menú, que se abre desde "Mariana López".
// El encabezado lo dibuja support.js y puede redibujarse: por eso el menú se escucha por delegación y se
// pinta en <body>, fuera del encabezado. Los colores van en la paleta oscura; tema-claro.js los traduce.
(function () {
  var CUENTA = [
    ['U_Perfil.dc.html', 'Mi perfil', '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'],
    ['U_Info.dc.html', 'Mi información', '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 13h4M10 17h4M8 9h2"/>'],
    ['U_Familia.dc.html', 'Mi familia', '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'],
    ['U_Facturas.dc.html', 'Mis facturas', '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M14 8h-3a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3h-3M12 7v1M12 14v1"/>']
  ];
  var SALIR = '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>';
  var ico = function (d) { return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var aqui = location.pathname.split('/').pop();
  // Las pantallas de detalle cuentan como su sección (una factura es parte de Mis facturas)
  var seccion = aqui === 'U_FacturaDetalle.dc.html' ? 'U_Facturas.dc.html' : aqui;
  var enCuenta = CUENTA.some(function (c) { return c[0] === seccion; });

  var css = document.createElement('style');
  css.textContent =
    '.mc-menu{position:absolute;z-index:60;min-width:240px;padding:6px;border-radius:12px;background:#083048;border:1px solid rgba(255,255,255,0.12);box-shadow:0 20px 50px rgba(8,48,72,0.35);opacity:0;transform:translateY(-6px);pointer-events:none;transition:opacity .2s,transform .25s cubic-bezier(.2,.7,.1,1)}' +
    '.mc-menu.abierto{opacity:1;transform:none;pointer-events:auto}' +
    '.mc-menu .mc-quien{padding:10px 12px 12px;margin-bottom:4px;border-bottom:1px solid rgba(255,255,255,0.07)}' +
    '.mc-menu .mc-quien b{display:block;font-size:14px;font-weight:500;color:#FFFFFF}' +
    '.mc-menu .mc-quien small{font-size:12px;color:#B8C9D0}' +
    '.mc-menu a{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:8px;font-size:14px;color:#E9F4F6;text-decoration:none}' +
    '.mc-menu a svg{color:#B8C9D0}' +
    '.mc-menu a:hover{background:rgba(255,255,255,0.06);color:#C5FDFF}' +
    '.mc-menu a[aria-current]{background:rgba(255,255,255,0.06);color:#C5FDFF;font-weight:500}' +
    '.mc-menu a[aria-current] svg,.mc-menu a:hover svg{color:#C5FDFF}' +
    '.mc-menu a.mc-salir{margin-top:4px;border-top:1px solid rgba(255,255,255,0.07);border-radius:0 0 8px 8px;color:#FF8A80}' +
    '.mc-menu a.mc-salir svg{color:#FF8A80}' +
    // Si la pantalla es de la cuenta, el botón de la cuenta se marca como la sección activa
    'header a.mc-activo{border-color:#ACFEC0 !important}' +
    '@media (prefers-reduced-motion: reduce){.mc-menu{transition:none}}';
  document.head.appendChild(css);

  var menu = null, boton = null;
  function crear() {
    menu = document.createElement('div');
    menu.className = 'mc-menu';
    menu.setAttribute('role', 'menu');
    menu.innerHTML = '<div class="mc-quien"><b>Mariana López Ruiz</b><small>mariana.lopez@correo.com</small></div>' +
      CUENTA.map(function (c) {
        return '<a role="menuitem" href="' + c[0] + '"' + (c[0] === seccion ? ' aria-current="page"' : '') + '>' + ico(c[2]) + c[1] + '</a>';
      }).join('') +
      '<a role="menuitem" class="mc-salir" href="U_Login.dc.html">' + ico(SALIR) + 'Cerrar sesión</a>';
    document.body.appendChild(menu);
  }
  function colocar() {
    var r = boton.getBoundingClientRect();
    menu.style.top = (r.bottom + scrollY + 8) + 'px';
    menu.style.left = (r.right + scrollX - menu.offsetWidth) + 'px';
  }
  function abrir(b) {
    if (!menu) crear();
    boton = b;
    colocar();
    menu.classList.add('abierto');
    b.setAttribute('aria-expanded', 'true');
  }
  function cerrar() {
    if (!menu || !menu.classList.contains('abierto')) return;
    menu.classList.remove('abierto');
    if (boton) boton.setAttribute('aria-expanded', 'false');
  }
  var esBoton = function (t) { return t.closest && t.closest('header a[href="U_Perfil.dc.html"]'); };

  document.addEventListener('click', function (e) {
    var b = esBoton(e.target);
    if (b) {
      e.preventDefault();
      if (menu && menu.classList.contains('abierto') && boton === b) cerrar(); else abrir(b);
      return;
    }
    if (menu && !menu.contains(e.target)) cerrar();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cerrar(); if (boton) boton.focus(); } });
  addEventListener('resize', function () { if (menu && menu.classList.contains('abierto')) colocar(); });

  // El encabezado aparece (y puede redibujarse) después: se le ponen los atributos del menú cada vez
  function marcar() {
    document.querySelectorAll('header a[href="U_Perfil.dc.html"]').forEach(function (b) {
      if (b.getAttribute('aria-haspopup')) return;
      b.setAttribute('aria-haspopup', 'menu');
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-label', 'Mi cuenta: Mariana López');
      if (enCuenta) b.classList.add('mc-activo');
    });
  }
  function vigilar() {
    marcar();
    new MutationObserver(marcar).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) vigilar(); else document.addEventListener('DOMContentLoaded', vigilar);
})();
