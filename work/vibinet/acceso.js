// Pantallas de acceso de los dos portales (ingreso, registro y recuperar contraseña). Estilos en acceso.css.
// Es un prototipo: no se valida contra ningún servidor. Al enviar, el botón muestra que está cargando y lleva a la
// pantalla siguiente (data-destino del formulario). En el registro el consentimiento es una línea legal debajo del botón;
// si una pantalla vuelve a usar una casilla obligatoria, basta con ponerle data-obligatorio.
(function () {
  var body = document.body;
  requestAnimationFrame(function () { body.classList.add('listo'); });

  // ---------- Mostrar / ocultar contraseña ----------
  document.querySelectorAll('.ver').forEach(function (btn) {
    var input = btn.parentNode.querySelector('input');
    btn.addEventListener('click', function () {
      var ver = input.type === 'password';
      input.type = ver ? 'text' : 'password';
      btn.setAttribute('aria-pressed', ver ? 'true' : 'false');
      btn.setAttribute('aria-label', ver ? 'Ocultar contraseña' : 'Mostrar contraseña');
      input.focus();
    });
  });

  // ---------- Fuerza de la contraseña: largo, número y símbolo (más un punto si mezcla mayúsculas) ----------
  document.querySelectorAll('.fuerza').forEach(function (caja) {
    var input = document.getElementById(caja.getAttribute('data-para'));
    var reqs = caja.querySelectorAll('[data-req]');
    var nivel = caja.querySelector('.nivel');
    var NOMBRES = ['', 'Débil', 'Aceptable', 'Buena', 'Fuerte'];
    function medir() {
      var v = input.value, ok = { largo: v.length >= 8, numero: /\d/.test(v), simbolo: /[^A-Za-z0-9\s]/.test(v) };
      reqs.forEach(function (li) { li.classList.toggle('ok', ok[li.getAttribute('data-req')]); });
      var n = v ? (ok.largo ? 1 : 0) + (ok.numero ? 1 : 0) + (ok.simbolo ? 1 : 0) + (/[a-z]/.test(v) && /[A-Z]/.test(v) ? 1 : 0) : 0;
      if (v && !n) n = 1;
      caja.setAttribute('data-n', n);
      caja.style.setProperty('--n', n);
      nivel.textContent = NOMBRES[n] || 'Sin escribir';
    }
    input.addEventListener('input', medir);
    medir();
  });

  // ---------- Términos obligatorios en el registro ----------
  function terminosOk(form) {
    var check = form.querySelector('[data-obligatorio]');
    if (!check || check.closest('[hidden]')) return true;
    var label = check.closest('.check');
    if (check.checked) { label.classList.remove('con-error'); return true; }
    label.classList.add('con-error');
    label.classList.remove('sacude'); void label.offsetWidth; label.classList.add('sacude');
    check.focus();
    return false;
  }
  document.querySelectorAll('[data-obligatorio]').forEach(function (check) {
    check.addEventListener('change', function () { if (check.checked) check.closest('.check').classList.remove('con-error'); });
  });

  // ---------- Botón cargando y pantalla siguiente ----------
  function cargando(btn, listo) {
    btn.setAttribute('aria-busy', 'true');
    var texto = btn.querySelector('span');
    if (texto && btn.dataset.cargando) { btn.dataset.original = btn.dataset.original || texto.textContent; texto.textContent = btn.dataset.cargando; }
    setTimeout(listo, 750);
  }
  function restaurar(btn) {
    btn.removeAttribute('aria-busy');
    var texto = btn.querySelector('span');
    if (texto && btn.dataset.original) texto.textContent = btn.dataset.original;
  }

  // ---------- Tarjetas de pasos de la escena: siguen al formulario (la activa va en blanco) ----------
  function pasoEscena(n) {
    document.querySelectorAll('.escena-pasos [data-paso]').forEach(function (li) {
      var i = +li.getAttribute('data-paso');
      li.classList.toggle('activo', i === n);
      li.classList.toggle('hecho', i < n);
      if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
  }

  document.querySelectorAll('.acceso-form').forEach(function (form) {
    var pasos = form.querySelectorAll('.etapa');
    var paso = 1;

    function irPaso(n) {
      paso = n;
      pasos.forEach(function (p, i) {
        var activo = i + 1 === n;
        p.hidden = !activo;
        if (activo) { p.classList.remove('entra-paso'); void p.offsetWidth; p.classList.add('entra-paso'); }
      });
      var guia = document.querySelector('.pasos-reg');
      if (guia) {
        guia.style.setProperty('--paso', n);
        guia.querySelectorAll('li').forEach(function (li, i) {
          li.classList.toggle('activo', i + 1 === n);
          li.classList.toggle('hecho', i + 1 < n);
          if (i + 1 === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
        });
      }
      pasoEscena(n);
      var primero = pasos[n - 1] && pasos[n - 1].querySelector('input, select');
      if (primero) primero.focus({ preventScroll: true });
    }
    form.querySelectorAll('[data-atras]').forEach(function (b) { b.addEventListener('click', function () { irPaso(paso - 1); }); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = e.submitter || form.querySelector('[type=submit]');
      if (btn && btn.getAttribute('aria-busy') === 'true') return;
      if (pasos.length && paso < pasos.length) { irPaso(paso + 1); return; }
      if (!terminosOk(form)) return;

      // Recuperar contraseña: no cambia de pantalla, muestra "Revisa tu correo"
      var enviado = form.getAttribute('data-enviado');
      if (enviado) {
        cargando(btn, function () {
          restaurar(btn);
          pasoEscena(2);
          var correo = form.querySelector('input[type=email]');
          var caja = document.getElementById(enviado);
          var destino = caja.querySelector('[data-correo]');
          if (correo && correo.value.trim()) destino.textContent = correo.value.trim();
          form.hidden = true;
          caja.hidden = false;
          caja.classList.add('aparece');
          caja.querySelector('h1').focus();
          esperar(caja.querySelector('[data-reenviar]'));
        });
        return;
      }
      cargando(btn, function () { location.href = form.getAttribute('data-destino'); });
    });
  });

  // ---------- Entrar con Google, Facebook o Apple (prototipo: simula la cuenta y entra al portal) ----------
  document.querySelectorAll('.social[data-destino]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.getAttribute('aria-busy') === 'true') return;
      btn.setAttribute('aria-busy', 'true');
      setTimeout(function () { location.href = btn.getAttribute('data-destino'); }, 750);
    });
  });

  // ---------- Recuperar: reenviar el enlace después de 30 s ----------
  function esperar(btn) {
    if (!btn) return;
    var texto = btn.querySelector('span'), base = btn.dataset.texto || texto.textContent, s = 30;
    btn.dataset.texto = base;
    btn.disabled = true;
    (function tic() {
      if (s <= 0) { btn.disabled = false; texto.textContent = base; return; }
      texto.textContent = base + ' en 0:' + ('0' + s).slice(-2);
      s--; setTimeout(tic, 1000);
    })();
  }
  document.querySelectorAll('[data-reenviar]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      cargando(btn, function () {
        restaurar(btn);
        aviso('Te enviamos un enlace nuevo.');
        esperar(btn);
      });
    });
  });
  document.querySelectorAll('[data-otro-correo]').forEach(function (b) {
    b.addEventListener('click', function () {
      var caja = b.closest('.listo-envio'), form = document.querySelector('[data-enviado="' + caja.id + '"]');
      caja.hidden = true; form.hidden = false;
      pasoEscena(1);
      form.querySelector('input').focus();
    });
  });

  // ---------- Aviso breve (abajo al centro) ----------
  var tAviso;
  function aviso(msg) {
    var el = document.getElementById('aviso');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('visible');
    clearTimeout(tAviso);
    tAviso = setTimeout(function () { el.classList.remove('visible'); }, 2600);
  }

  // ---------- Diálogos ----------
  document.querySelectorAll('[data-dialogo]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var d = document.getElementById(b.getAttribute('data-dialogo'));
      if (d && d.showModal) d.showModal();
    });
  });
  document.querySelectorAll('dialog.dlg').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); // clic afuera
    d.querySelectorAll('[data-cerrar]').forEach(function (b) { b.addEventListener('click', function () { d.close(); }); });
  });
})();
