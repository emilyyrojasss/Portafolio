// Movimiento del sitio público (Inicio, Sobre nosotros, Contacto).
// Todo avanza y retrocede con el scroll: se calcula en un solo ciclo por cuadro según la posición
// de cada elemento en la pantalla. Cada efecto se activa solo si su sección existe en la página.
// Con "reducir movimiento" activado se muestra todo sin animar.
(function () {
  var root = document.documentElement;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var suave = function (k) { return 1 - Math.pow(1 - k, 3); };

  // Entrada del hero. Si hay splash (html.con-splash), arranca cuando se abre su círculo y al terminar se quita
  var listo = function () { document.body.classList.add('listo'); };
  var splash = root.classList.contains('con-splash') && $('.splash');
  if (splash) {
    splash.addEventListener('animationstart', function (e) { if (e.animationName === 'splash-abre') listo(); });
    splash.addEventListener('animationend', function (e) { if (e.animationName === 'splash-abre') root.classList.remove('con-splash'); });
    setTimeout(listo, 2600); // por si el evento ya pasó mientras cargaba este archivo
    // Un clic, un toque, una tecla o el scroll lo adelantan hasta su salida (--splash-salida, en sitio.css)
    var gestos = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    var saltar = function () {
      var salida = parseFloat(getComputedStyle(splash).getPropertyValue('--splash-salida')) * 1000 || 0;
      if (splash.getAnimations) splash.getAnimations({ subtree: true }).forEach(function (a) { if (a.currentTime < salida) a.currentTime = salida; });
      gestos.forEach(function (g) { removeEventListener(g, saltar); });
    };
    gestos.forEach(function (g) { addEventListener(g, saltar, { passive: true }); });
  } else requestAnimationFrame(listo);

  // ---------- Menú del celular ----------
  var burger = $('.burger');
  if (burger) burger.addEventListener('click', function () {
    var abierto = document.body.classList.toggle('menu-abierto');
    burger.setAttribute('aria-expanded', abierto);
  });

  // ---------- Preguntas: una abierta a la vez ----------
  $$('.acc').forEach(function (acc) {
    $('button', acc).addEventListener('click', function () {
      var abrir = !acc.classList.contains('abierta');
      $$('.acc').forEach(function (a) { a.classList.remove('abierta'); $('button', a).setAttribute('aria-expanded', 'false'); });
      if (abrir) { acc.classList.add('abierta'); this.setAttribute('aria-expanded', 'true'); }
    });
  });

  // ---------- Contacto: horario en vivo ----------
  // Atendemos de lunes a sábado, de 7:00 a. m. a 7:00 p. m., hora de Costa Rica
  var hoyCR = {};
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Costa_Rica', weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { hoyCR[p.type] = p.value; });
  } catch (e) {}
  var dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(hoyCR.weekday), hora = +hoyCR.hour;
  var abierto = dia >= 1 && dia <= 6 && hora >= 7 && hora < 19;
  var cuando = abierto ? 'Hoy' : dia >= 1 && dia <= 6 && hora < 7 ? 'Hoy' : dia === 6 ? 'El lunes' : 'Mañana';
  var abrimos = 'Abrimos ' + (cuando === 'Hoy' ? 'hoy' : cuando === 'El lunes' ? 'el lunes' : 'mañana') + ' a las 7:00 a. m.';
  if (dia >= 0) {
    $$('[data-estado]').forEach(function (el) {
      el.classList.toggle('abierto', abierto);
      $('.en-vivo-t', el).textContent = abierto ? 'Abierto ahora' : 'Cerrado ahora';
      $('.en-vivo-s', el).textContent = abierto ? 'Cerramos a las 7:00 p. m.' : abrimos;
    });
    $$('.semana li').forEach(function (li) { li.classList.toggle('hoy', +li.getAttribute('data-dia') === dia); });
  }

  // ---------- Formulario de contacto ----------
  // El motivo (o la tarjeta de tema elegida) cambia quién responde, el campo extra y el ejemplo del mensaje.
  // Se puede abrir con un motivo ya elegido: Contacto.dc.html?tema=profesional
  var form = $('.form-contacto');
  if (form) {
    var caja = form.closest('.contacto-form'), enviado = $('.enviado-ok', caja), boton = $('[type="submit"]', form);
    var TEMAS = {
      paciente: { equipo: 'Atención a pacientes', msj: 'Ej. Necesito cambiar mi cita del jueves.' },
      profesional: { equipo: 'Equipo de profesionales', msj: 'Cuéntanos de tu consulta: especialidad, ciudad y si atiendes en línea.' },
      soporte: { equipo: 'Soporte técnico', msj: 'Describe qué pasó y qué estabas haciendo. Si ves un mensaje de error, cópialo aquí.' },
      otro: { equipo: 'Equipo Vibinet', msj: 'Cuéntanos en qué te ayudamos.' }
    };
    var mensaje = form.elements.mensaje, cuenta = $('.cuenta', form);
    var elegir = function (tema, marcar) {
      if (!TEMAS[tema]) return;
      $$('input[name="motivo"]', form).forEach(function (r) { r.checked = r.value === tema; });
      $$('.extra', form).forEach(function (c) { c.hidden = c.getAttribute('data-para') !== tema; });
      $$('[data-equipo]').forEach(function (e) { e.textContent = TEMAS[tema].equipo; });
      mensaje.placeholder = TEMAS[tema].msj;
      if (marcar) $$('.ruta').forEach(function (r) { r.classList.toggle('elegida', r.getAttribute('data-motivo') === tema); });
    };
    $$('input[name="motivo"]', form).forEach(function (r) {
      r.addEventListener('change', function () { elegir(r.value, true); });
    });
    $$('.ruta').forEach(function (r) {
      r.addEventListener('click', function (e) {
        e.preventDefault();
        elegir(r.getAttribute('data-motivo'), true);
        if (caja.classList.contains('enviado')) return caja.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' });
        caja.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
        setTimeout(function () { form.elements.nombre.focus({ preventScroll: true }); }, quieto ? 0 : 700);
      });
    });
    var pedido = new URLSearchParams(location.search).get('tema');
    if (TEMAS[pedido]) elegir(pedido, true);

    var contar = function () { cuenta.textContent = mensaje.value.length + ' / ' + mensaje.maxLength; };
    mensaje.addEventListener('input', contar);

    // Errores junto a cada campo, no en globos del navegador
    var revisar = function (c) {
      var ok = c.checkValidity();
      c.closest('.campo').classList.toggle('con-error', !ok);
      c.setAttribute('aria-invalid', !ok);
      return ok;
    };
    $$('[required]', form).forEach(function (c) {
      c.addEventListener('blur', function () { if (c.value) revisar(c); });
      c.addEventListener('input', function () { if (c.closest('.campo').classList.contains('con-error')) revisar(c); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var malos = $$('[required]', form).filter(function (c) { return !revisar(c); });
      if (malos.length) return malos[0].focus();
      boton.setAttribute('aria-busy', 'true');
      boton.disabled = true;
      $('span', boton).textContent = 'Enviando…';
      setTimeout(function () {
        $('[data-nombre]', enviado).textContent = form.elements.nombre.value.trim().split(/\s+/)[0];
        $('[data-correo]', enviado).textContent = form.elements.correo.value.trim();
        $('[data-caso]', enviado).textContent = '#VB-' + (24000 + Math.floor(Math.random() * 6000));
        $('[data-revisa]', enviado).textContent = dia < 0 ? 'Hoy' : cuando;
        caja.classList.add('enviado');
        enviado.focus({ preventScroll: true });
        if (caja.getBoundingClientRect().top < 0) caja.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' });
      }, quieto ? 0 : 900);
    });
    var otro = $('.otro-mensaje', caja);
    if (otro) otro.addEventListener('click', function () {
      var tema = form.elements.motivo.value;
      form.reset();
      elegir(tema);
      contar();
      boton.removeAttribute('aria-busy');
      boton.disabled = false;
      $('span', boton).textContent = 'Enviar mensaje';
      caja.classList.remove('enviado');
      form.elements.nombre.focus();
    });
  }

  // ---------- Videos: el visor ----------
  // Un .video (o un botón con data-video) abre el visor. data-video: archivo, enlace de YouTube o de Vimeo; vacío = en preparación.
  // Capítulos: .capitulo dentro del video, o un botón con data-abre="#id" en cualquier parte; data-desde en segundos.
  var visor = null, volverA = null;
  var hms = function (s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
  var esc = function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
  var segundos = function (t) { var p = (t || '').split(':'); return p.length === 2 ? +p[0] * 60 + +p[1] : +t || 0; };
  var PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>';
  function incrustado(src, desde) {
    var yt = src.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
    if (yt) return '<iframe src="https://www.youtube-nocookie.com/embed/' + yt[1] + '?autoplay=1&rel=0&start=' + Math.floor(desde) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Video"></iframe>';
    var vm = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vm) return '<iframe src="https://player.vimeo.com/video/' + vm[1] + '?autoplay=1#t=' + Math.floor(desde) + 's" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Video"></iframe>';
    return '';
  }
  function crearVisor() {
    visor = document.createElement('div');
    visor.className = 'visor';
    visor.setAttribute('role', 'dialog');
    visor.setAttribute('aria-modal', 'true');
    visor.setAttribute('aria-labelledby', 'visor-t');
    visor.innerHTML = '<div class="visor-fondo" data-cierra></div><div class="visor-caja"><div class="visor-cab"><div><span class="visor-etq"></span><h3 id="visor-t"></h3></div>' +
      '<button class="visor-x" type="button" aria-label="Cerrar video" data-cierra><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="visor-marco"></div></div>';
    document.body.appendChild(visor);
    visor.addEventListener('click', function (e) { if (e.target.closest('[data-cierra]')) cerrarVideo(); });
  }
  function abrirVideo(fuente, desde, desdeBoton) {
    if (!visor) crearVisor();
    var src = (fuente.getAttribute('data-video') || '').trim(), titulo = fuente.getAttribute('data-titulo') || 'Video', dur = fuente.getAttribute('data-duracion') || '';
    var marco = $('.visor-marco', visor);
    visor.classList.toggle('vertical', fuente.getAttribute('data-formato') === 'vertical');
    $('#visor-t', visor).textContent = titulo;
    $('.visor-etq', visor).textContent = 'Video' + (dur ? ' · ' + dur : '') + (desde ? ' · desde ' + hms(desde) : '');
    var html = src && incrustado(src, desde);
    if (html) marco.innerHTML = html;
    else if (src) {
      marco.innerHTML = '';
      var v = document.createElement('video');
      v.src = src; v.controls = true; v.autoplay = true; v.playsInline = true;
      if (desde) v.addEventListener('loadedmetadata', function () { v.currentTime = desde; }, { once: true });
      marco.appendChild(v);
    } else {
      // Todavía sin video: la portada de fondo, el aviso y una barra de reproducción de muestra
      var total = segundos(dur);
      marco.innerHTML = '<div class="visor-pendiente"><span class="ico"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3"/></svg></span>' +
        '<h4>Video en preparación</h4><p>Aquí se va a reproducir «' + esc(titulo) + '»' + (desde ? ', desde el minuto ' + hms(desde) : '') + '.</p></div>' +
        '<div class="visor-barra" aria-hidden="true">' + PLAY + '<span>' + hms(desde) + '</span><span class="pista"><i style="--desde:' + (total ? (desde / total * 100).toFixed(1) : 0) + '%"></i></span><span>' + esc(dur) + '</span></div>';
      var portada = $('.video-portada', fuente);
      if (portada) { var copia = portada.cloneNode(true); copia.removeAttribute('style'); $$('[id]', copia).forEach(function (n) { n.removeAttribute('id'); }); marco.insertBefore(copia, marco.firstChild); }
    }
    volverA = desdeBoton;
    visor.classList.add('abierto');
    root.classList.add('con-visor');
    $('.visor-x', visor).focus({ preventScroll: true });
  }
  function cerrarVideo() {
    if (!visor || !visor.classList.contains('abierto')) return;
    visor.classList.remove('abierto');
    root.classList.remove('con-visor');
    setTimeout(function () { if (!visor.classList.contains('abierto')) $('.visor-marco', visor).innerHTML = ''; }, 400); // así el video deja de sonar
    if (volverA) volverA.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.video-marco, .capitulo, [data-abre], button[data-video]');
    if (!b) return;
    var fuente = b.hasAttribute('data-abre') ? $(b.getAttribute('data-abre')) : b.closest('[data-video]');
    if (!fuente) return;
    e.preventDefault();
    abrirVideo(fuente, +b.getAttribute('data-desde') || 0, b);
  });
  document.addEventListener('keydown', function (e) {
    if (!visor || !visor.classList.contains('abierto')) return;
    if (e.key === 'Escape') return cerrarVideo();
    if (e.key !== 'Tab') return;
    // El foco se queda dentro del visor
    var f = $$('button, video, iframe', $('.visor-caja', visor)), i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });

  // ---------- Texto que se enciende palabra por palabra ----------
  var textos = $$('.texto-scroll').map(function (t) {
    var acentos = (t.getAttribute('data-acentos') || '').split(' ');
    t.innerHTML = t.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="w' + (acentos.indexOf(w) >= 0 ? ' acento' : '') + '">' + w + '</span>';
    }).join(' ');
    return { el: t, ws: $$('.w', t) };
  });

  // ---------- Títulos de sección: cada palabra en su propia ranura ----------
  function partir(el) {
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 1) { if (n.tagName !== 'BR') partir(n); return; }
      if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
      var f = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (t) {
        if (!t) return;
        if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
        var a = document.createElement('span'), b = document.createElement('span');
        a.className = 'pal'; b.textContent = t; a.appendChild(b); f.appendChild(a);
      });
      el.replaceChild(f, n);
    });
  }
  var titulos = quieto ? [] : $$('.h2, .cierre h2').map(function (h) {
    partir(h);
    h.classList.remove('rv');
    return { el: h, ws: $$('.pal > span', h), p: 0 };
  });

  // ---------- Piezas que entran con el scroll ----------
  var piezas = $$('.rv').map(function (el) {
    return { el: el, p: 0, d: parseFloat(el.style.getPropertyValue('--d')) || 0, nums: $$('[data-contar]', el), foto: $('.foto', el) };
  });

  // El 10 grande de especialidades cuenta al aparecer (va dentro de la pista horizontal)
  function contar(el) {
    var meta = +el.getAttribute('data-contar'), t0 = performance.now();
    (function paso(t) {
      var k = clamp((t - t0) / 1400, 0, 1);
      el.textContent = Math.round(meta * suave(k));
      if (k < 1) requestAnimationFrame(paso);
    })(t0);
  }
  var ioPortada = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { if (!quieto) contar(e.target); ioPortada.unobserve(e.target); } });
  });
  $$('.esp-card [data-contar]').forEach(function (n) { ioPortada.observe(n); });

  if (quieto) {
    piezas.forEach(function (o) { o.el.style.opacity = 1; });
    return;
  }

  var barra = $('.progreso'), hd = $('.hd'), heroIn = $('.hero-in'), orbe = $('.hero .orbe'), heroFoto = $('.hero-foto');
  var pasos = $('.pasos'), listaPasos = $$('.paso'), fotos = $$('.pasos-media img'), contador = $('.pasos-media .contador'), barraPaso = $('.pasos-media .barra');
  var esp = $('.esp'), pista = $('.esp-pista'), barraEsp = $('.esp-barra i'), tarjetas = $$('.esp-card');
  var franja = $('.franja-pista'), halo = $('.cierre .halo'), desliza = $('.pista-scroll .pista');
  var lineas = $$('.linea-tiempo');
  var fijo = function () { return innerWidth > 1080 && innerHeight > 620; };
  var n = listaPasos.length || 1;

  // La sección de especialidades mide lo necesario para recorrer toda la pista de lado
  function medir() {
    if (esp) esp.style.height = fijo() ? (innerHeight + Math.max(0, pista.scrollWidth - innerWidth)) + 'px' : '';
  }
  medir();
  addEventListener('resize', medir);
  addEventListener('load', medir);

  // 0 cuando el elemento asoma abajo, 1 cuando ya subió un tramo de la pantalla
  function avance(top, vh, retraso) {
    return clamp((vh * 0.95 - top) / (vh * 0.42) - retraso * 2.5, 0, 1);
  }
  // Acerca el valor actual al de destino con un poco de inercia
  function acercar(o, meta) {
    o.p += (meta - o.p) * 0.16;
    if (Math.abs(meta - o.p) < 0.002) o.p = meta;
  }

  var crecen = $$('.video.crece');
  var pasosVideo = $('.pasos-media .video-chip'), desdes = pasosVideo ? (pasosVideo.getAttribute('data-desdes') || '').split(',') : [];
  var yAntes = scrollY, vel = 0, xFranja = 0, pasoActual = -1;

  function cuadro() {
    var y = scrollY, vh = innerHeight, docH = root.scrollHeight - vh;
    var dy = y - yAntes; yAntes = y;
    vel += (dy - vel) * 0.12;

    // Progreso de lectura y encabezado (se esconde al bajar, vuelve al subir)
    if (barra) barra.style.transform = 'scaleX(' + (docH > 0 ? y / docH : 0) + ')';
    if (hd) {
      hd.classList.toggle('solido', y > 40);
      if (dy > 3 && y > vh * 0.6 && !document.body.classList.contains('menu-abierto')) hd.classList.add('oculto');
      else if (dy < -3 || y < 40) hd.classList.remove('oculto');
    }

    // Hero: el texto sube y se desvanece, el orbe crece y gira, la foto baja más lento
    var h = clamp(y / vh, 0, 1);
    if (heroIn) { heroIn.style.transform = 'translateY(' + (h * -120) + 'px)'; heroIn.style.opacity = 1 - h * 1.4; }
    if (orbe) {
      orbe.style.transform = 'scale(' + (1 + h * 0.5) + ') rotate(' + (h * 25) + 'deg)';
      orbe.style.opacity = (innerWidth <= 720 ? 0.45 : 0.9) * (1 - h * 0.8);
    }
    if (heroFoto) heroFoto.style.transform = 'translateY(' + (h * 90) + 'px) scale(' + (1 - h * 0.06) + ')';
    // Desliza: se apaga en cuanto empiezas a bajar (ya cumplió su función)
    if (desliza) {
      var kp = clamp(1 - y / (vh * 0.12), 0, 1);
      desliza.style.opacity = kp;
      desliza.style.transform = 'translateY(' + ((1 - kp) * 16) + 'px)';
      desliza.style.visibility = kp < 0.02 ? 'hidden' : '';
    }

    // Franja: avanza sola y acelera con el scroll (cambia de sentido al subir)
    if (franja) {
      xFranja -= 0.6 + vel * 0.45;
      var mitad = franja.scrollWidth / 2;
      if (xFranja <= -mitad) xFranja += mitad;
      if (xFranja > 0) xFranja -= mitad;
      franja.style.transform = 'translateX(' + xFranja + 'px)';
    }

    // Textos que se encienden palabra por palabra
    textos.forEach(function (t) {
      var r = t.el.getBoundingClientRect();
      var pt = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.45), 0, 1);
      var on = Math.round(pt * t.ws.length);
      for (var i = 0; i < t.ws.length; i++) t.ws[i].classList.toggle('on', i < on);
    });

    if (fijo()) {
      // Pasos: el bloque queda fijo; el paso activo y la foto cambian según el avance
      if (pasos) {
        var rp = pasos.getBoundingClientRect();
        var pp = clamp(-rp.top / (rp.height - vh), 0, 0.999);
        var idx = Math.floor(pp * n);
        if (idx !== pasoActual) {
          pasoActual = idx;
          listaPasos.forEach(function (li, k) { li.classList.toggle('activo', k === idx); });
          if (contador) contador.textContent = '0' + (idx + 1) + ' / 0' + n;
          // El chip de video abre el video de cómo funciona en el capítulo de este paso
          if (pasosVideo) {
            pasosVideo.setAttribute('data-desde', desdes[idx] || 0);
            $('small', pasosVideo).textContent = 'Paso 0' + (idx + 1) + ' · ' + $('h3', listaPasos[idx]).textContent;
          }
        }
        if (barraPaso) barraPaso.style.transform = 'scaleX(' + ((pp * n) % 1) + ')';
        var xp = clamp(pp * n, 0.5, n - 0.5);
        fotos.forEach(function (im, k) {
          im.style.transition = 'none';
          im.style.opacity = clamp((0.65 - Math.abs(xp - (k + 0.5))) / 0.3, 0, 1);
          im.style.transform = 'scale(' + (1.14 - 0.14 * clamp(pp * n - k, 0, 1)) + ')';
        });
      }

      // Especialidades: el scroll vertical mueve la pista de lado
      if (esp) {
        var re = esp.getBoundingClientRect();
        var pe = clamp(-re.top / Math.max(1, re.height - vh), 0, 1);
        pista.style.transform = 'translateX(' + (-pe * Math.max(0, pista.scrollWidth - innerWidth)) + 'px)';
        barraEsp.style.transform = 'scaleX(' + pe + ')';
        tarjetas.forEach(function (c) {
          var k = suave(clamp((innerWidth - c.getBoundingClientRect().left) / (innerWidth * 0.32), 0, 1));
          c.style.setProperty('--s', (0.86 + 0.14 * k).toFixed(3));
          c.style.setProperty('--o', (0.2 + 0.8 * k).toFixed(3));
        });
      }
    }

    // Línea de tiempo: se llena con el scroll y enciende cada punto al pasar
    lineas.forEach(function (l) {
      var r = l.getBoundingClientRect(), hitos = $$('.hito', l);
      // En fila (Sobre nosotros, .pasos-verif) la línea corre de lado mientras la fila sube del 85 % al 40 % de la pantalla,
      // y cada paso se enciende cuando la línea llega a él
      var deLado = l.classList.contains('pasos-verif') && innerWidth > 1080;
      var pl = deLado ? clamp((vh * 0.85 - r.top) / (vh * 0.45), 0, 1) : clamp((vh * 0.6 - r.top) / r.height, 0, 1);
      l.style.setProperty('--lleno', pl.toFixed(4));
      hitos.forEach(function (hito, i) {
        if (deLado) return hito.classList.toggle('on', pl > 0 && pl >= i / Math.max(1, hitos.length - 1) - 0.01);
        var rh = hito.getBoundingClientRect();
        hito.classList.toggle('on', rh.top + 14 < vh * 0.6);
      });
    });

    // Piezas que se arman con el scroll
    piezas.forEach(function (o) {
      var meta = avance(o.el.getBoundingClientRect().top, vh, o.d);
      if (meta === o.p && o.hecho === meta) return;
      acercar(o, meta);
      o.hecho = o.p;
      var e = suave(o.p);
      if (o.foto) {
        o.el.style.opacity = Math.min(1, e * 1.6);
        o.el.style.transform = 'translateY(' + ((1 - e) * 90) + 'px)';
        o.foto.style.clipPath = 'inset(' + ((1 - e) * 35) + '% 0 0 0 round 16px)';
      } else {
        o.el.style.opacity = e;
        o.el.style.transform = 'translateY(' + ((1 - e) * 60) + 'px)';
      }
      o.nums.forEach(function (num) { num.textContent = Math.round(+num.getAttribute('data-contar') * e); });
    });

    // Títulos: las palabras suben una tras otra al ritmo del scroll
    titulos.forEach(function (t) {
      var meta = clamp((vh * 0.98 - t.el.getBoundingClientRect().top) / (vh * 0.5), 0, 1);
      if (meta === t.p && t.hecho === meta) return;
      acercar(t, meta);
      t.hecho = t.p;
      var cuantas = t.ws.length;
      t.ws.forEach(function (w, i) {
        var k = suave(clamp(t.p * 1.7 - (i / cuantas) * 0.7, 0, 1));
        w.style.transform = 'translateY(' + ((1 - k) * 110) + '%)';
      });
    });

    // Fotos que se desplazan dentro de su marco (se buscan en cada cuadro: el carrusel de destacados cambia sus tarjetas)
    $$('[data-parallax]').forEach(function (im) {
      var c = im.parentElement.getBoundingClientRect();
      if (c.bottom < 0 || c.top > vh) return;
      var d = (c.top + c.height / 2 - vh / 2) / vh;
      im.style.transform = 'translateY(' + (d * -100 * +im.getAttribute('data-parallax')) + '%)';
    });

    // Videos grandes: el marco se abre mientras sube a la pantalla
    crecen.forEach(function (v) {
      var r = v.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      v.style.setProperty('--k', suave(clamp((vh - r.top) / (vh * 0.8), 0, 1)).toFixed(3));
    });

    // Cierre: el halo crece al acercarse
    if (halo) {
      var rc = halo.parentElement.getBoundingClientRect();
      if (rc.top < vh && rc.bottom > 0) halo.style.transform = 'scale(' + (0.6 + clamp(1 - rc.top / vh, 0, 1.5) * 0.5) + ')';
    }

    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
})();
