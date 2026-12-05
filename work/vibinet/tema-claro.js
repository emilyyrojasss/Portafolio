// Modo claro de los portales de paciente (U_*) y profesional (P_*). El sitio público y la administración no lo cargan.
// Los colores del prototipo están escritos en el HTML (estilos en línea), en los <style> de cada pantalla
// y en las hojas .css, todos con la paleta oscura. Este archivo, cuando el modo claro está activo,
// traduce cada color a su equivalente claro según dónde se usa (texto, fondo o borde) y lo vuelve a
// traducir si una pantalla redibuja algo. Al volver al modo oscuro deja todo como estaba.
// Agrega un botón (sol / luna) en el encabezado de cada pantalla (menos en las de acceso) y recuerda la elección en el navegador.
// Se carga en el <head> de cada pantalla de los portales, antes que todo lo demás, para que no se vea un destello oscuro.
(function () {
  var CLAVE = 'vibinet-tema';
  var root = document.documentElement;

  // ---------- Paleta: color oscuro → color claro, según el uso ----------
  // Todo sale de la paleta oficial: navy #083048, teal #146F8B, cian #C5FDFF, menta #ACFEC0, hielo #E9F4F6
  // y blanco (los tonos intermedios son mezclas de esos colores). El rojo solo se usa para errores.
  // Un solo acento por modo: en oscuro es menta; en claro es petróleo (botones, enlaces, íconos, cifras, lo que se toca).
  // En claro menta y aqua quedan solo como relleno (chips, avatares, avisos) con texto navy encima, como dice el libro de marca.
  // Navy es la tinta y "lo elegido" (pestañas, menú activo). El degradado es la firma (menú activo, progreso, saludo).
  // Fondos: navy → blanco, tarjetas → hielo, superficies dentro de tarjeta → blanco. Menta, cian y teal no cambian.
  // El hielo de las tarjetas se escribe en minúsculas a propósito: tema.css pinta navy (con !important) todo lo que hay dentro
  // de un [style*="background: #E9F4F6"], pensado para chips claros del modo oscuro; en una tarjeta clara eso borraba la
  // jerarquía (texto secundario y enlaces salían navy). En minúsculas el selector no coincide y cada texto conserva su color.
  var FONDO = {
    '083048': 'FFFFFF', '0D4963': 'e9f4f6', '105974': 'FFFFFF', '12627E': 'D2DDDF', '0A3952': 'FFFFFF',
    '2A5F76': 'BCC6C8' // interruptor apagado (dashboard profesional)
  };
  // Texto: blanco y hielo → navy; grises → hielo 700 / noche 700; menta y cian (el acento del oscuro) → petróleo.
  var TEXTO = {
    'FFFFFF': '083048', 'E9F4F6': '083048', 'F4FAFB': '083048', 'D7E4E8': '2F546E', 'B8C9D0': '495253',
    '8BA2AD': '495253', '7D96A3': '495253', 'C5FDFF': '146F8B', 'ACFEC0': '146F8B', '6DB6C5': '146F8B',
    'FF8A80': 'B42318', 'FFB3AB': 'B42318'
  };
  // Gráficas (trazos y rellenos de SVG, marcas de leyenda): solo colores base de la paleta, sin tonos intermedios.
  // La serie principal (menta en oscuro) va en petróleo y la segunda (celeste o cian) en navy; la tercera (hielo, "Canceladas")
  // va en menta como relleno (ver más abajo).
  var GRAFICA = { 'ACFEC0': '146F8B', 'ADFEC1': '146F8B', '6DB6C5': '083048', 'C5FDFF': '083048' };
  var GRAFICA_RGB = { '146F8B': '20,111,139', '083048': '8,48,72' };
  // Bordes: las superficies oscuras usadas como línea pasan a hielo con un toque de navy.
  // Los bordes de tarjetas y paneles van en hielo 300 (#BCC6C8): con #D2DDDF las tarjetas hielo casi no se separaban del blanco.
  // Un borde menta (selección, foco, hover) es acento: va en petróleo. El celeste de las leyendas, en navy (segunda serie).
  var BORDE = { '083048': 'D2DDDF', '0D4963': 'BCC6C8', '105974': 'BCC6C8', '12627E': 'BCC6C8', 'ACFEC0': '146F8B', '6DB6C5': '083048' };
  // Variables CSS (no se sabe dónde se usan): oscuros como fondo, claros como texto.
  var VARIABLE = Object.assign({}, TEXTO, FONDO, { 'ACFEC0': 'ACFEC0', 'C5FDFF': 'C5FDFF' });
  // Fondos sobre los que el texto blanco se queda blanco (botones teal, rojos).
  // Sobre teal o rojo los grises del texto se aclaran para llegar a 4.5:1
  var TEXTO_FIJO = { 'B8C9D0': 'F4FAFB', '8BA2AD': 'EAF3F5', '7D96A3': 'EAF3F5', 'D7E4E8': 'F4FAFB' };
  var FONDO_FIJO = { '146F8B': 1, 'B42318': 1, 'D92D20': 1, '6DB6C5': 1 };

  function claveRGB(r, g, b) {
    return [r, g, b].map(function (n) { return ('0' + (+n).toString(16)).slice(-2); }).join('').toUpperCase();
  }
  function aclarar(valor) {
    return valor.replace(/#([0-9a-fA-F]{6})\b|rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g, function (m, h, r, g, bl) {
      var t = TEXTO_FIJO[h ? h.toUpperCase() : claveRGB(r, g, bl)];
      return t ? '#' + t : m;
    });
  }
  function hex(h) { return '#' + h; }
  function rgba(rgb, a) { return 'rgba(' + rgb + ',' + (+a.toFixed(3)) + ')'; }

  function traducir(r, g, b, a, uso, grafica) {
    var k = claveRGB(r, g, b);
    // Marcas de gráfica: trazos y rellenos de SVG, o las marcas de leyenda (<i>) que pide quien llama
    if (GRAFICA[k] && uso !== 'texto' && (grafica || uso === 'relleno' || uso === 'trazo')) {
      return a < 1 ? rgba(GRAFICA_RGB[GRAFICA[k]], a) : hex(GRAFICA[k]);
    }
    // Tercera serie (hielo o blanco en oscuro, "Canceladas"): menta como relleno, en la dona y en su leyenda
    if (grafica && uso !== 'texto' && a >= 1 && (k === 'E9F4F6' || k === 'FFFFFF')) return '#ACFEC0';
    // SVG: un relleno o trazo claro es texto/ícono; uno oscuro es superficie (fondo de mapa) o línea
    if (uso === 'relleno' || uso === 'trazo') uso = TEXTO[k] || a < 1 ? 'texto' : uso === 'relleno' ? 'fondo' : 'borde';
    var blanco = k === 'FFFFFF' || k === 'E9F4F6';
    if (a < 1) {
      // Bordes: los de tarjeta (≥ 0.1) quedan entre hielo 200 y 300 sobre blanco; los divisores finos, más suaves.
      // Fondos translúcidos (pozos de íconos, chips): un velo navy que se alcance a ver sobre blanco y sobre hielo.
      if (blanco) return rgba('8,48,72', uso === 'texto' ? Math.max(a, 0.9) : uso === 'borde' ? (a === 0 ? 0 : a < 0.1 ? 0.13 : Math.min(Math.max(a * 1.6, 0.19), 0.3)) : a === 0 ? 0 : Math.min(Math.max(a * 0.9, 0.045), 0.12));
      // Menta y cian: como texto se oscurecen para leerse; como fondo o borde conservan su color (más opaco, porque
      // sobre claro un velo tenue casi no se ve) para que la paleta completa aparezca en chips, íconos y líneas
      if (k === 'C5FDFF') return uso === 'texto' ? rgba('11,106,133', Math.max(a, 0.9)) : uso === 'borde' ? rgba('20,111,139', Math.min(a * 2.5, 0.55)) : rgba('197,253,255', Math.min(a * 3.5, 0.8));
      if (k === 'ACFEC0') return uso === 'texto' ? rgba('20,111,139', Math.max(a, 0.9)) : rgba('172,254,192', Math.min(a * (uso === 'borde' ? 4 : 3.5), 0.9));
      if (k === '083048') {
        if (uso === 'texto') return rgba('8,48,72', a);
        if (a === 0) return 'rgba(244,250,251,0)';
        // Casi opaco = barra o panel (va blanco translúcido); más transparente = velo de modal o sombra
        if (a >= 0.7) return rgba('255,255,255', a);
        return rgba('8,48,72', a >= 0.5 ? a * 0.6 : a * 0.22); // velo de modal / pozo de íconos y barras
      }
      if (k === '146F8B' && uso !== 'texto') return rgba('20,111,139', Math.min(a, 0.16));
      return null;
    }
    var tabla = uso === 'texto' ? TEXTO : uso === 'borde' ? (BORDE[k] ? BORDE : FONDO) : uso === 'variable' ? VARIABLE : FONDO;
    return tabla[k] ? hex(tabla[k]) : null;
  }

  var RE_COLOR = /#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b|rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+%?)\s*)?\)/g;

  function traducirValor(valor, uso, grafica) {
    return valor.replace(RE_COLOR, function (m, h, r, g, b, a) {
      var al = 1;
      if (h) {
        if (h.length === 3) h = h.replace(/./g, '$&$&');
        r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16);
        if (h.length === 8) al = parseInt(h.slice(6, 8), 16) / 255;
      } else if (a != null) {
        al = /%$/.test(a) ? parseFloat(a) / 100 : parseFloat(a);
      }
      return traducir(r, g, b, al, uso, grafica) || m;
    });
  }

  // Chip con relleno menta o aqua (estado, "Nueva", delta positivo, "Confirmada"): su texto menta o cian va navy, como pide
  // el libro de marca ("acento: siempre con texto noche-800 encima"); en petróleo sobre el relleno parecería un enlace.
  var RE_ACENTO = /#ACFEC0\b|#ADFEC1\b|#C5FDFF\b|rgba?\(\s*(17[23]\s*,\s*254\s*,\s*19[23]|197\s*,\s*253\s*,\s*255)\s*[,)]/i;
  var ACENTOS = { 'ACFEC0': 1, 'ADFEC1': 1, 'C5FDFF': 1 };
  function sobreAcento(bg) { return !!bg && RE_ACENTO.test(bg); }
  function textoNavy(v) {
    return v.replace(RE_COLOR, function (m, h, r, g, b) {
      var k = h ? (h.length === 3 ? h.replace(/./g, '$&$&') : h).slice(0, 6).toUpperCase() : claveRGB(r, g, b);
      return ACENTOS[k] ? '#083048' : m;
    });
  }

  function usoDe(prop) {
    if (/^--/.test(prop)) return 'variable';
    if (prop === 'fill') return 'relleno';
    if (prop === 'stroke') return 'trazo';
    if (/^(color|caret-color|text-decoration-color|-webkit-text-fill-color|-webkit-text-stroke-color)$/.test(prop)) return 'texto';
    if (/^(border|outline|column-rule)/.test(prop)) return 'borde';
    if (/^(background|box-shadow|stop-color|flood-color)/.test(prop)) return 'fondo';
    return null; // accent-color, filtros, etc. se quedan igual
  }

  function tieneColor(v) { RE_COLOR.lastIndex = 0; var t = RE_COLOR.test(v); RE_COLOR.lastIndex = 0; return t; }

  // ---------- Variables CSS: se reemplazan por su valor ya traducido para el uso de cada propiedad ----------
  var variables = {};
  function expandirVars(valor, vueltas) {
    if ((vueltas || 0) > 4 || valor.indexOf('var(') < 0) return valor;
    var nuevo = valor.replace(/var\(\s*(--[\w-]+)\s*\)/g, function (m, nombre) {
      var v = variables[nombre];
      return v && tieneColor(v) ? v : m;
    });
    return nuevo === valor ? valor : expandirVars(nuevo, (vueltas || 0) + 1);
  }

  // Bloque de declaraciones (CSSStyleDeclaration): traduce cada propiedad con color.
  function traducirBloque(st, guardar, soloVar) {
    var fondoFijo = false;
    // Texto con degradado (background-clip: text): el degradado se traduce como texto
    var clipTexto = /text/.test(st.getPropertyValue('-webkit-background-clip') + st.getPropertyValue('background-clip'));
    var props = [];
    for (var i = 0; i < st.length; i++) props.push(st[i]);
    var bg = st.getPropertyValue('background-color') || st.getPropertyValue('background');
    if (bg) {
      var m = /#([0-9a-fA-F]{6})\b/.exec(expandirVars(bg)) || /rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/.exec(expandirVars(bg));
      if (m) fondoFijo = !!FONDO_FIJO[m[2] ? claveRGB(m[1], m[2], m[3]) : m[1].toUpperCase()];
    }
    var menta = sobreAcento(bg && expandirVars(bg));
    props.forEach(function (p) {
      var uso = usoDe(p);
      if (!uso) return;
      if (clipTexto && uso === 'fondo') uso = 'texto';
      var v = st.getPropertyValue(p);
      if (!v || (soloVar && v.indexOf('var(') < 0)) return;
      var exp = uso === 'variable' ? v : expandirVars(v);
      if (/^(texto|relleno|trazo)$/.test(uso) && fondoFijo) {
        // Sobre teal o rojo el texto claro se queda claro: se fija el valor original de la variable
        var fx = aclarar(exp);
        if (fx !== v && tieneColor(fx)) { guardar(p, v, st.getPropertyPriority(p)); st.setProperty(p, fx, st.getPropertyPriority(p)); }
        return;
      }
      if (!tieneColor(exp)) return;
      if (menta && uso === 'texto') exp = textoNavy(exp);
      var nuevo = traducirValor(exp, uso);
      if (nuevo !== v) {
        var prio = st.getPropertyPriority(p);
        guardar(p, v, prio);
        st.setProperty(p, nuevo, prio);
      }
    });
    // Fondo original (oscuro) de la regla: el repaso de contraste lo usa para saber qué se distinguía en oscuro
    var o = !soloVar && bg && fondoSolido(expandirVars(bg));
    if (o) { guardar('--tc-fondo', '', ''); st.setProperty('--tc-fondo', 'o' + o); }
  }

  // Color sólido de un valor de fondo ('105974'), o null si no tiene o es translúcido
  function fondoSolido(v) {
    var m = /#([0-9a-fA-F]{6})\b/.exec(v);
    if (m) return m[1].toUpperCase();
    m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/.exec(v);
    return m && (m[4] == null || parseFloat(m[4]) >= 1) ? claveRGB(m[1], m[2], m[3]) : null;
  }

  // ---------- Hojas de estilo (.css y <style>) ----------
  var hechas = new WeakMap(); // declaración → 1 cuando ya se tradujo completa (las reglas pueden llegar a medias)
  var cambiosCSS = []; // [declaración, propiedad, valor original, prioridad]

  function reglas(hoja) { try { return hoja.cssRules; } catch (e) { return null; } } // las de otro dominio no se pueden leer

  function juntarVariables(lista) {
    for (var i = 0; i < lista.length; i++) {
      var r = lista[i];
      if (r.cssRules && !r.style) juntarVariables(r.cssRules);
      // Un :root ya traducido no se vuelve a leer: sus variables quedarían en claro y las reglas que llegan después
      // (p. ej. las del mapa del cuerpo, que fichas.js agrega al abrir la ficha) se traducirían dos veces
      if (r.style && hechas.has(r.style)) continue;
      if (r.style && /^(:root|html)$/.test((r.selectorText || '').trim())) {
        for (var j = 0; j < r.style.length; j++) {
          var p = r.style[j];
          if (/^--/.test(p)) variables[p] = r.style.getPropertyValue(p).trim();
        }
      }
    }
  }

  function traducirReglas(lista) {
    for (var i = 0; i < lista.length; i++) {
      var r = lista[i];
      if (r.style) {
        var guardar = function (p, v, prio) { cambiosCSS.push([r.style, p, v, prio]); };
        if (!hechas.has(r.style)) { hechas.set(r.style, 1); traducirBloque(r.style, guardar, false); }
        // Una variable que llegó después (otra hoja que cargó más tarde): solo se retraducen los var() pendientes
        else if (r.style.cssText.indexOf('var(') >= 0) traducirBloque(r.style, guardar, true);
      }
      if (r.cssRules) traducirReglas(r.cssRules);
    }
  }

  function procesarHojas() {
    var todas = [];
    for (var i = 0; i < document.styleSheets.length; i++) {
      var h = document.styleSheets[i];
      if (h.ownerNode && /^tema-claro-(css|repaso|quieto)$/.test(h.ownerNode.id)) continue;
      var lista = reglas(h);
      if (lista) todas.push(lista);
    }
    // Se revisan todas cada vez: una hoja puede estar a medio leer (se completa después) y las reglas ya traducidas se saltan
    todas.forEach(juntarVariables);
    todas.forEach(traducirReglas);
  }

  // ---------- Elementos (estilos en línea, colores de SVG, logos) ----------
  var originales = new Map();   // elemento → { style, fill, stroke, src }
  var escritos = new WeakMap(); // elemento → lo último que escribimos (para no traducir dos veces)

  function textoSobreFondoFijo(el) {
    for (var n = el, i = 0; n && n.nodeType === 1 && i < 8; n = n.parentElement, i++) {
      var o = originales.get(n);
      var s = o && o.style != null ? o.style : n.getAttribute('style');
      var m = s && /background(?:-color)?\s*:\s*([^;]+)/i.exec(s);
      var c = m ? m[1] : null;
      if (!c || /transparent|none/.test(c)) {
        if (n.classList && (n.classList.contains('danger') || n.classList.contains('info'))) return true;
        continue;
      }
      var h = /#([0-9a-fA-F]{6})\b/.exec(c), g = /rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/.exec(c);
      var k = h ? h[1].toUpperCase() : g ? claveRGB(g[1], g[2], g[3]) : null;
      return !!(k && FONDO_FIJO[k]);
    }
    return false;
  }

  function guardarOriginal(el, attr, valor) {
    var o = originales.get(el);
    if (!o) { o = {}; originales.set(el, o); }
    if (!(attr in o)) o[attr] = valor;
  }

  // Forma comparable de un valor: el navegador puede reescribir "#083048" como "rgb(8, 48, 72)"
  function normal(v) {
    return v.replace(RE_COLOR, function (m, h, r, g, b, a) {
      if (h) {
        if (h.length === 3) h = h.replace(/./g, '$&$&');
        return claveRGB(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)) + (h.length === 8 ? h.slice(6) : '');
      }
      return claveRGB(r, g, b) + (a != null && parseFloat(a) !== 1 ? '/' + parseFloat(a) : '');
    }).replace(/\s+/g, '').toLowerCase();
  }

  var RE_DECL = /(^|;)(\s*)([\w-]+)(\s*:\s*)([^;]+)/g;

  function procesarEstilo(el, s, esc) {
    // Si el atributo cambió porque otro script tocó una propiedad (p. ej. la luz que sigue al cursor),
    // las propiedades que ya traducimos se reconocen y se parte de su valor original.
    var antes = esc.props || {};
    var props = {};
    var original = s.replace(RE_DECL, function (m, sep, sp, prop, dos, val) {
      var a = antes[prop.toLowerCase()];
      return a && a.nuevo === normal(val) ? sep + sp + prop + dos + a.orig : m;
    });
    var fo = /(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/i.exec(original);
    el.__tcFondo = fo ? fondoSolido(expandirVars(fo[1])) : null;
    if (!tieneColor(expandirVars(original))) { esc.style = s; return; }
    var o = originales.get(el);
    if (o) o.style = original; else guardarOriginal(el, 'style', original);
    var fijo = /(^|;)\s*color\s*:/.test(original) && textoSobreFondoFijo(el);
    var menta = !!fo && sobreAcento(expandirVars(fo[1]));
    // Las <i> sin texto son marcas de leyenda de las gráficas: van con los colores de gráfica
    var grafica = el.tagName === 'I';
    el.__tcGrafica = grafica; // ya va con su color de gráfica: el repaso no la vuelve a cambiar
    var nuevo = original.replace(RE_DECL, function (m, sep, sp, prop, dos, val) {
      var p = prop.toLowerCase(), uso = usoDe(p);
      if (!uso) return m;
      var exp = uso === 'variable' ? val : expandirVars(val);
      if (!tieneColor(exp)) return m;
      if (/^(texto|relleno|trazo)$/.test(uso) && fijo) {
        var fx = aclarar(exp);
        if (fx === val) return m;
        props[p] = { orig: val, nuevo: normal(fx) };
        return sep + sp + prop + dos + fx;
      }
      if (menta && uso === 'texto') exp = textoNavy(exp);
      var t = traducirValor(exp, uso, grafica);
      props[p] = { orig: val, nuevo: normal(t) };
      return sep + sp + prop + dos + t;
    });
    esc.props = props;
    esc.style = nuevo;
    if (nuevo !== s) el.setAttribute('style', nuevo);
  }

  function procesarElemento(el) {
    if (el.id === 'tema-claro-boton' || el.closest && el.closest('#tema-claro-boton')) return;
    var esc = escritos.get(el) || {};
    var s = el.getAttribute('style');
    if (s && esc.style !== s && (tieneColor(s) || s.indexOf('var(') >= 0 || esc.props)) procesarEstilo(el, s, esc);
    ['fill', 'stroke', 'stop-color'].forEach(function (a) {
      var v = el.getAttribute(a);
      if (v && esc[a] !== v && tieneColor(v)) {
        var o = originales.get(el);
        if (o) o[a] = v; else guardarOriginal(el, a, v);
        // Trazo grueso (segmento de dona): es una marca de gráfica, como las de leyenda
        var gruesa = a === 'stroke' && parseFloat(el.getAttribute('stroke-width')) >= 8;
        var t = traducirValor(v, a === 'stop-color' ? 'fondo' : a === 'fill' ? 'relleno' : 'trazo', gruesa);
        if (t !== v) { esc[a] = t; el.setAttribute(a, t); }
      }
    });
    if (el.tagName === 'IMG') {
      var src = el.getAttribute('src') || '';
      // Logos oficiales: el blanco pasa al navy y el lockup blanco al teal (los .png quedan para las versiones viejas del inicio)
      var claro = src.replace(/logo-vibinet-blanco\.(png|svg)/, 'logo-vibinet-navy.$1').replace('logo-vibinet-lockup-blanco.svg', 'logo-vibinet-lockup.svg');
      if (claro !== src && esc.src !== src) {
        guardarOriginal(el, 'src', src);
        esc.src = claro;
        el.setAttribute('src', esc.src);
      }
    }
    escritos.set(el, esc);
  }

  function procesarArbol(n) {
    if (n.nodeType !== 1) return;
    procesarElemento(n);
    var todos = n.getElementsByTagName('*');
    for (var i = 0; i < todos.length; i++) procesarElemento(todos[i]);
  }

  // ---------- Repaso de contraste ----------
  // La traducción por tabla no sabe qué hay detrás de cada cosa. Este repaso mira la pantalla ya pintada y corrige lo que
  // la tabla no alcanza, con clases propias (tc-*) que se quitan al volver al modo oscuro:
  //  · Superficies que en oscuro se distinguían de lo que tienen detrás y en claro quedan blanco sobre blanco
  //    (rieles de pestañas, menús de configuración, cifras sueltas): las más claras en oscuro pasan a hielo;
  //    las más oscuras (la pestaña o la vista activa dentro de su riel) pasan a navy con texto blanco.
  //  · Botones más oscuros que el riel claro que los contiene (menú de configuración, filtros, Lista / Mapa): igual.
  //  · Círculos navy con un número o iniciales (paso actual, día de hoy, numeración de secciones): navy con texto blanco.
  //  · Marcas de gráficas en menta o celeste (barras, puntos de leyenda, progreso), que sobre blanco casi no se ven:
  //    van en mezclas más fuertes de la misma paleta (menta + menta 700, celeste + petróleo), ≥ 3:1.
  //  · Opciones elegidas (aria-pressed): navy con texto blanco, como las pestañas.
  //  · Texto e íconos que quedan por debajo de 4.5:1 (3:1 en títulos grandes e íconos) con lo que tienen detrás:
  //    blanco sobre petróleo, navy o rojo; navy sobre los fondos claros.
  try { CSS.registerProperty({ name: '--tc-fondo', syntax: '*', inherits: false }); } catch (e) {}

  var CLASES = ['tc-activo', 'tc-elevado', 'tc-elevado-b', 'tc-pozo', 'tc-pozo-h', 'tc-marca-v', 'tc-marca-a', 'tc-marca-n', 'tc-txt-claro', 'tc-txt-tinta',
    'tc-trazo-claro', 'tc-trazo-tinta', 'tc-relleno-claro', 'tc-relleno-tinta', 'tc-avatar'];
  var BLANCO = { r: 255, g: 255, b: 255, a: 1 }, NAVY = { r: 8, g: 48, b: 72, a: 1 }, HIELO = { r: 233, g: 244, b: 246, a: 1 },
    MENTA = { r: 172, g: 254, b: 192, a: 1 };
  // Los mismos colores de gráfica que GRAFICA (arriba): petróleo para la serie principal, navy para la segunda
  var MARCA = { 'ACFEC0': ['tc-marca-v', { r: 20, g: 111, b: 139, a: 1 }], 'ADFEC1': ['tc-marca-v', { r: 20, g: 111, b: 139, a: 1 }],
    'C5FDFF': ['tc-marca-a', NAVY], '6DB6C5': ['tc-marca-a', NAVY],
    // Hielo como marca ("Canceladas" en la dona): en claro la dona lo pinta navy, la leyenda lo sigue
    'E9F4F6': ['tc-marca-n', NAVY] };
  var repasoCSS = document.createElement('style');
  repasoCSS.id = 'tema-claro-repaso';
  repasoCSS.textContent =
    ':root[data-tema="claro"] .tc-activo{background-color:#083048 !important;color:#FFFFFF !important}' +
    ':root[data-tema="claro"] .tc-elevado{background-color:#E9F4F6 !important}' +
    ':root[data-tema="claro"] .tc-elevado-b{background-color:#FFFFFF !important;box-shadow:inset 0 0 0 1px #BCC6C8 !important}' +
    ':root[data-tema="claro"] .tc-pozo{background-color:#FFFFFF !important}' +
    ':root[data-tema="claro"] .tc-pozo-h{background-color:#E9F4F6 !important}' +
    ':root[data-tema="claro"] .tc-marca-v{background-color:#146F8B !important}' +
    ':root[data-tema="claro"] .tc-marca-a{background-color:#083048 !important}' +
    ':root[data-tema="claro"] .tc-marca-n{background-color:#083048 !important}' +
    ':root[data-tema="claro"] .tc-avatar{background-color:#ACFEC0 !important;color:#083048 !important}' +
    ':root[data-tema="claro"] .tc-txt-claro{color:#FFFFFF !important}' +
    ':root[data-tema="claro"] .tc-txt-tinta{color:#083048 !important}' +
    // tema.css pinta navy (con !important) todo lo que está dentro de una superficie hielo; dentro de un ícono corregido manda el ícono
    ':root[data-tema="claro"] svg:is(.tc-txt-claro,.tc-txt-tinta) *{color:inherit !important}' +
    ':root[data-tema="claro"] :is(.tc-trazo-claro,.tc-trazo-claro [stroke]:not([stroke="none"])){stroke:#FFFFFF !important}' +
    ':root[data-tema="claro"] :is(.tc-trazo-tinta,.tc-trazo-tinta [stroke]:not([stroke="none"])){stroke:#083048 !important}' +
    ':root[data-tema="claro"] :is(.tc-relleno-claro,.tc-relleno-claro [fill]:not([fill="none"])){fill:#FFFFFF !important}' +
    ':root[data-tema="claro"] :is(.tc-relleno-tinta,.tc-relleno-tinta [fill]:not([fill="none"])){fill:#083048 !important}';

  // Sin transición en lo que el repaso ajusta: para medir, el repaso apaga sus estilos un instante; con transición,
  // el navegador devolvería un color a medio camino. Esta hoja no se apaga nunca.
  var quietoCSS = document.createElement('style');
  quietoCSS.id = 'tema-claro-quieto';
  quietoCSS.textContent = ':root[data-tema="claro"] :is(.' + CLASES.join(',.') + '){transition:none !important}';

  function colorDe(v) {
    var m = /rgba?\(([^)]+)\)/.exec(v);
    if (!m) return null;
    var n = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    return { r: n[0], g: n[1], b: n[2], a: n.length > 3 ? n[3] : 1 };
  }
  function luz(c) {
    function f(x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function luzHex(h) { return luz({ r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) }); }
  function contraste(a, b) { var x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function encima(c, f) { return { r: c.r * c.a + f.r * (1 - c.a), g: c.g * c.a + f.g * (1 - c.a), b: c.b * c.a + f.b * (1 - c.a), a: 1 }; }
  function igual(a, b) { return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 6; }
  function textoPropio(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
    return false;
  }
  var SALTAR = { SCRIPT: 1, STYLE: 1, TEMPLATE: 1, CANVAS: 1, IMG: 1, VIDEO: 1, IFRAME: 1, INPUT: 1, SELECT: 1, TEXTAREA: 1, OPTION: 1 };
  var CAMPO = { INPUT: 1, SELECT: 1, TEXTAREA: 1 };
  // Campo dentro de una tarjeta hielo: blanco, como pide el libro de marca. En oscuro tenía el color de la tarjeta o un velo,
  // y en claro quedaba hielo sobre hielo o gris. Sobre el fondo blanco se queda como está (hielo con borde).
  function campo(el, fondo, quiere) {
    if (!fondo || luz(fondo) > 0.95 || /^(checkbox|radio|range|color|file|hidden|submit|button)$/.test(el.type)) return;
    var c = colorDe(getComputedStyle(el).backgroundColor);
    if (!c || c.a === 0) return;
    var velo = c.a <= 0.15 && Math.abs(c.r - 8) + Math.abs(c.g - 48) + Math.abs(c.b - 72) < 6;
    if (velo || igual(c.a < 1 ? encima(c, fondo) : c, fondo)) quiere.set(el, ['tc-pozo']);
  }

  // fondo: color claro de lo que hay detrás tal como queda (null si es una foto); natural: el mismo antes de este repaso;
  // oscuro: su color original en modo oscuro (null si no se sabe); op: opacidad acumulada
  function recorrer(el, fondo, natural, oscuro, op, quiere) {
    if (CAMPO[el.tagName]) { campo(el, fondo, quiere); return; }
    if (SALTAR[el.tagName] || el.id === 'tema-claro-boton') return;
    var cs = getComputedStyle(el);
    if (cs.display === 'none') return;
    op *= parseFloat(cs.opacity);
    var clases = [];
    var propio = colorDe(cs.backgroundColor);
    var foto = /url\(/.test(cs.backgroundImage);
    if (propio && propio.a >= 0.99) {
      var o = el.__tcFondo || (cs.getPropertyValue('--tc-fondo').trim().slice(1) || null);
      var nuevo = propio, r;
      var choca = fondo && o && oscuro && o !== oscuro && igual(propio, natural);
      var masOscuro = fondo && o && oscuro && o !== oscuro && luzHex(o) < luzHex(oscuro);
      // Botón o enlace más oscuro que el riel claro que lo contiene (pestaña, filtro o vista elegida)
      var enRiel = masOscuro && (oscuro === '105974' || oscuro === '12627E') && /^(BUTTON|A|SPAN|LABEL)$/.test(el.tagName) && !el.querySelector('input,select,textarea');
      // Opción elegida entre varias (fecha, hora, días, método de pago): en oscuro es la más oscura de sus hermanas
      var elegida = masOscuro && (el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-selected') === 'true');
      var tx = el.textContent.trim();
      if ((choca && masOscuro) || enRiel || elegida) { clases.push('tc-activo'); nuevo = NAVY; }
      else if (choca) {
        if (luz(fondo) > 0.95) { clases.push('tc-elevado'); nuevo = HIELO; }
        else { clases.push('tc-elevado-b'); nuevo = BLANCO; }
      } else if (o === '083048' && fondo && luz(fondo) > 0.5 && tx && tx.length <= 3) {
        r = el.getBoundingClientRect();
        if (r.width <= 44 && r.height <= 44 && (parseFloat(cs.borderTopLeftRadius) || 0) >= Math.min(r.width, r.height) / 2 - 1) { clases.push('tc-activo'); nuevo = NAVY; }
      } else if (o === '146F8B' && fondo && luz(fondo) > 0.5 && /^[A-ZÁÉÍÓÚÑ]{1,3}$/.test(tx)) {
        // Círculo petróleo con iniciales (lista de clientes, facturación): avatar, menta con iniciales navy como los demás
        r = el.getBoundingClientRect();
        if (r.width <= 48 && r.height <= 48 && (parseFloat(cs.borderTopLeftRadius) || 0) >= Math.min(r.width, r.height) / 2 - 1) { clases.push('tc-avatar'); nuevo = MENTA; }
      } else {
        var k = claveRGB(Math.round(propio.r), Math.round(propio.g), Math.round(propio.b));
        if (MARCA[k] && fondo && !el.__tcGrafica && !el.firstElementChild && !el.textContent.trim() && contraste(propio, fondo) < 3) {
          r = el.getBoundingClientRect();
          if (el.tagName === 'I' || Math.min(r.width, r.height) <= 16) { clases.push(MARCA[k][0]); nuevo = MARCA[k][1]; }
        }
      }
      // Si no se sabe su color oscuro: si es igual a lo de atrás se toma como la misma superficie
      oscuro = o || (igual(propio, natural) ? oscuro : null);
      natural = propio;
      fondo = foto ? null : nuevo;
    } else if (propio && propio.a > 0) {
      // Velo navy (pozos de datos, filas, cifras, chips, cuadros de íconos) dentro de una tarjeta clara: en gris se veía
      // apagado, un tercer neutro que no está en el libro de marca; va blanco (superficie dentro de tarjeta), o hielo si
      // está directo sobre el fondo blanco. Los rieles finos de progreso (menos de 20 px) se quedan como velo.
      var velo = fondo && !foto && luz(fondo) > 0.8 && propio.a <= 0.15 && Math.abs(propio.r - 8) + Math.abs(propio.g - 48) + Math.abs(propio.b - 72) < 6;
      var rv = velo && (el.firstElementChild || textoPropio(el)) && el.getBoundingClientRect();
      natural = encima(propio, natural);
      if (rv && rv.height >= 20 && rv.width >= 20) {
        var hielo = luz(fondo) > 0.95;
        clases.push(hielo ? 'tc-pozo-h' : 'tc-pozo');
        fondo = hielo ? HIELO : BLANCO;
      } else if (fondo) fondo = foto ? null : encima(propio, fondo);
    } else if (foto) fondo = null;

    // Texto e íconos (los SVG con currentColor)
    var svg = el.tagName.toLowerCase() === 'svg';
    if (fondo && op > 0.9 && clases.indexOf('tc-activo') < 0 &&
      (svg ? /currentColor/i.test((el.getAttribute('stroke') || '') + (el.getAttribute('fill') || '')) : textoPropio(el))) {
      var c = colorDe(cs.color);
      if (c) {
        if (c.a < 1) c = encima(c, fondo);
        var t = parseFloat(cs.fontSize), grande = t >= 24 || (t >= 18.6 && +cs.fontWeight >= 700);
        if (contraste(c, fondo) < (svg || grande ? 3 : 4.5)) clases.push(contraste(BLANCO, fondo) > contraste(NAVY, fondo) ? 'tc-txt-claro' : 'tc-txt-tinta');
      }
    }
    // Íconos con el color escrito en el trazo o el relleno (no heredan del texto): mismo criterio, 3:1
    if (svg && fondo && op > 0.9 && clases.indexOf('tc-activo') < 0) {
      var ri = el.getBoundingClientRect();
      var atr = el.getAttribute('stroke') && el.getAttribute('stroke') !== 'none' ? 'stroke' : el.getAttribute('fill') && el.getAttribute('fill') !== 'none' ? 'fill' : null;
      var ci = atr && ri.width <= 32 && ri.height <= 32 && !/currentColor/i.test(el.getAttribute(atr)) && colorDe(cs[atr]);
      if (ci && contraste(ci.a < 1 ? encima(ci, fondo) : ci, fondo) < 3) {
        clases.push((atr === 'stroke' ? 'tc-trazo-' : 'tc-relleno-') + (contraste(BLANCO, fondo) > contraste(NAVY, fondo) ? 'claro' : 'tinta'));
      }
    }
    if (clases.length) quiere.set(el, clases);
    if (svg) return;
    for (var h = el.firstElementChild; h; h = h.nextElementSibling) recorrer(h, fondo, natural, oscuro, op, quiere);
  }

  // Se espera a que la pantalla deje de cambiar, pero nunca más de ~0.4 s (hay pantallas que se redibujan seguido)
  var repasoEspera = 0, repasoDesde = 0;
  function pedirRepaso() {
    var ahora = Date.now();
    if (!repasoEspera) repasoDesde = ahora;
    else if (ahora - repasoDesde > 400) return;
    clearTimeout(repasoEspera);
    repasoEspera = setTimeout(function () { repasoEspera = 0; repasar(); }, 120);
  }

  function repasar() {
    if (!activo || !document.body) return;
    if (!repasoCSS.parentNode) document.head.appendChild(repasoCSS);
    if (!quietoCSS.parentNode) document.head.appendChild(quietoCSS);
    // Se mide sin las clases del repaso (lo que hay de verdad) y luego solo se cambian las que difieren
    var quiere = new Map();
    repasoCSS.sheet.disabled = true;
    try { recorrer(document.body, BLANCO, BLANCO, '083048', 1, quiere); } finally { repasoCSS.sheet.disabled = false; }
    document.querySelectorAll('.' + CLASES.join(',.')).forEach(function (el) {
      var q = quiere.get(el) || [];
      CLASES.forEach(function (c) { if (q.indexOf(c) < 0 && el.classList.contains(c)) el.classList.remove(c); });
    });
    quiere.forEach(function (q, el) { q.forEach(function (c) { if (!el.classList.contains(c)) el.classList.add(c); }); });
  }

  function quitarRepaso() {
    clearTimeout(repasoEspera);
    repasoEspera = 0;
    document.querySelectorAll('.' + CLASES.join(',.')).forEach(function (el) { el.classList.remove.apply(el.classList, CLASES); });
  }

  // ---------- Observador: traduce lo que se agrega o se redibuja ----------
  var obs = new MutationObserver(function (lista) {
    var hojas = false;
    lista.forEach(function (m) {
      if (m.type === 'attributes') { if (m.attributeName !== 'class') procesarElemento(m.target); return; }
      m.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1) return;
        if (n.tagName === 'STYLE' || n.tagName === 'LINK') { hojas = true; if (n.tagName === 'LINK') n.addEventListener('load', procesarHojas); }
        else if (n.querySelector && n.querySelector('style, link[rel=stylesheet]')) hojas = true;
        procesarArbol(n);
      });
    });
    if (hojas) procesarHojas();
    pedirRepaso();
  });

  // ---------- Activar / desactivar ----------
  var css = document.createElement('style');
  css.id = 'tema-claro-css';
  css.textContent =
    ':root[data-tema="claro"]{color-scheme:light}' +
    ':root[data-tema="claro"],:root[data-tema="claro"] body{background-color:#FFFFFF !important;background-image:none !important}' +
    // Botón principal: petróleo con texto blanco (libro de marca: "marca" = color de acción); menta queda para chips y acentos.
    // Dentro de los paneles teal (cita, únete) el botón menta se queda menta: sobre teal sí se ve.
    ':root[data-tema="claro"] :is(.btn.mint,.btn-mint,.dbtn:not([style*="transparent"]),.dfab,a.mint,button.mint,a[style*="background: #ACFEC0"],button[style*="background: #ACFEC0"],a[style*="background: rgb(172, 254, 192)"],button[style*="background: rgb(172, 254, 192)"]):not(:where(.cita,.unete,.esp-card.portada) *){background:#146F8B !important;color:#FFFFFF !important;border-color:#146F8B !important}' +
    ':root[data-tema="claro"] :is(.btn.mint,.btn-mint,.dbtn:not([style*="transparent"]),.dfab,a.mint,button.mint,a[style*="background: #ACFEC0"],button[style*="background: #ACFEC0"],a[style*="background: rgb(172, 254, 192)"],button[style*="background: rgb(172, 254, 192)"]):not(:where(.cita,.unete,.esp-card.portada) *) *{color:#FFFFFF !important}' +
    ':root[data-tema="claro"] :is(a,button).primary:not(:where(.cita,.unete,.esp-card.portada) *){background:#146F8B !important;color:#FFFFFF !important;border-color:transparent !important}' +
    ':root[data-tema="claro"] :is(a,button).primary:not(:where(.cita,.unete,.esp-card.portada) *):hover{background:#065870 !important;border-color:transparent !important}' +
    ':root[data-tema="claro"] .btn-mint:not(:where(.cita,.unete,.esp-card.portada) *) .flecha{background:rgba(255,255,255,.18) !important}' +
    ':root[data-tema="claro"] :is(.btn.mint,.btn-mint,.dbtn:not([style*="transparent"]),.dfab,a.mint,button.mint):not(:where(.cita,.unete,.esp-card.portada) *):hover{background:#065870 !important;border-color:#065870 !important;filter:none !important}' +
    // El logo largo viejo (.png) solo existe en blanco: se pinta navy con un filtro. El .svg cambia de archivo (arriba)
    ':root[data-tema="claro"] img[src*="logo-vibinet-lockup.png"]{filter:brightness(0) saturate(100%) invert(14%) sepia(43%) saturate(1890%) hue-rotate(176deg) brightness(92%)}' +
    ':root[data-tema="claro"] ::selection{background:#146F8B;color:#fff}' +
    // Controles segmentados (7 días / 30 días / Este año del profesional; Yo / Sofía / Roberto del paciente): la opción activa en navy, como las pestañas
    ':root[data-tema="claro"] :is(.dseg span.on,.seg button[aria-pressed="true"]){background:#083048 !important;color:#FFFFFF !important}' +
    // Menú activo, igual en los tres encabezados (portales .dc.html, inicio del paciente, pantallas del kit): texto navy
    // (lo elegido), ícono petróleo (el acento) y la raya en el degradado oficial, petróleo → menta.
    ':root[data-tema="claro"] :is(header,.hd) nav a[aria-current]{color:#083048 !important}' +
    ':root[data-tema="claro"] :is(header,.hd) nav a[aria-current] svg{color:#146F8B !important}' +
    ':root[data-tema="claro"] a.navp[aria-current] > span[aria-hidden="true"],:root[data-tema="claro"] .hd nav a::after{background:linear-gradient(90deg,#146F8B,#ACFEC0) !important}' +
    // Saludo del inicio del paciente: la segunda línea en petróleo, el acento (el final menta del degradado no se lee sobre blanco)
    // Punto de las etiquetas de sección ("Lunes 28 de septiembre"): menta 100 no se ve sobre blanco; va en el acento
    ':root[data-tema="claro"] .eyebrow::before{background:#146F8B}' +
    ':root[data-tema="claro"] .saludo h1 span{color:#146F8B}' +
    // Avisos (alergias en Nueva atención) y chips de advertencia: en oscuro son cian sobre petróleo; en claro, relleno
    // aqua (acento frío del libro de marca) con texto navy e ícono petróleo
    // Avatares con iniciales: el mismo en todas las pantallas, relleno menta con iniciales navy (en oscuro, las pantallas del
    // kit los tenían en petróleo con letras menta y las del canvas en menta). Cuenta del encabezado del kit en blanco, como en el canvas.
    ':root[data-tema="claro"] .av{background:#ACFEC0 !important;color:#083048 !important}' +
    ':root[data-tema="claro"] .hd .pill-user{background:#FFFFFF !important}' +
    ':root[data-tema="claro"] .hd .pill-user:hover{background:#E9F4F6 !important}' +
    // Persona elegida en el historial (Yo / Sofía / Roberto): navy, como toda opción elegida
    ':root[data-tema="claro"] .who-pick button[aria-pressed="true"]{background:#083048;color:#FFFFFF;border-color:#083048}' +
    // Botones de ícono (editar, compartir, favorita, eliminar en las tablas): sólidos, no velos translúcidos.
    // Petróleo con ícono blanco; eliminar en rojo sólido; favorita elegida en menta con ícono navy. Al pasar, navy.
    ':root[data-tema="claro"] .ico{background:#146F8B !important;color:#FFFFFF !important;border-color:#146F8B !important}' +
    ':root[data-tema="claro"] .ico:hover{background:#083048 !important;border-color:#083048 !important}' +
    ':root[data-tema="claro"] .ico.red{background:#B42318 !important;border-color:#B42318 !important}' +
    ':root[data-tema="claro"] .ico.red:hover{background:#083048 !important;border-color:#083048 !important}' +
    ':root[data-tema="claro"] .ico[aria-pressed="true"]{background:#ACFEC0 !important;color:#083048 !important;border-color:#ACFEC0 !important}' +
    ':root[data-tema="claro"] :is(.alerta,.chip.warn){background:#C5FDFF !important;color:#083048 !important}' +
    ':root[data-tema="claro"] .alerta svg{color:#146F8B !important}' +
    // Mapa del cuerpo (fichas.js): zonas en hielo con contorno hielo 400, como una hoja de evaluación; al pasar, hielo 200.
    // Las zonas marcadas se repiten aquí porque la regla de la zona vacía tiene más peso; la tratada va en menta, como su muestra.
    ':root[data-tema="claro"] .mapa-svg .zs{fill:#E9F4F6;stroke:#A0AAAC;stroke-opacity:1}' +
    ':root[data-tema="claro"] .mapa-svg g[role="button"]:hover .zs{fill:#D2DDDF}' +
    ':root[data-tema="claro"] .mapa-svg [data-s="dolor"] .zs{fill:#E5484F;fill-opacity:.82}' +
    ':root[data-tema="claro"] .mapa-svg [data-s="trat"] .zs{fill:#ACFEC0;fill-opacity:1}' +
    ':root[data-tema="claro"] .mapa-tools .dot.trat{background-color:#ACFEC0 !important}' +
    ':root[data-tema="claro"] .mapa-svg [data-s="lim"] .zs{fill:#F2B545;fill-opacity:.88}' +
    ':root[data-tema="claro"] .mapa-svg :is(.silu,.det){stroke:#818B8D}' +
    // Texto con degradado del inicio: el tramo menta no se lee sobre claro, va en teal
    ':root[data-tema="claro"] .hero h1 em{background-image:linear-gradient(90deg,#146F8B 0%,#146F8B 100%) !important}' +
    // Paneles teal que vienen de clases (no de estilos en línea): su texto sigue claro
    ':root[data-tema="claro"] :is(.cita,.unete,.esp-card.portada) :is(h3,p,.tipo,.doc b,.doc small,.hora-cita,.faltan){color:#E9F4F6 !important}' +
    ':root[data-tema="claro"] :is(.cita,.unete,.esp-card.portada) :is(h3,.doc b,.hora-cita){color:#FFFFFF !important}' +
    ':root[data-tema="claro"] :is(.cita,.unete,.esp-card.portada) :is(.big,.hora-cita svg,.unete .tipo){color:#ACFEC0 !important}' +
    ':root[data-tema="claro"] .cita .doc small{opacity:1 !important}' +
    // El brillo menta de la esquina de la tarjeta de cita: como velo se volvía casi opaco y tapaba el chip "Confirmada"
    ':root[data-tema="claro"] .cita::after{background:radial-gradient(closest-side,rgba(172,254,192,.22),rgba(172,254,192,0)) !important}' +
    ':root[data-tema="claro"] :is(.cita,.unete) .btn-line{color:#FFFFFF !important;border-color:rgba(233,244,246,.35) !important}' +
    ':root[data-tema="claro"] :is(.cita,.unete) .btn-line .flecha{background:rgba(255,255,255,.12) !important}' +
    // Botón sol / luna en el encabezado (junto a la cuenta o a "Iniciar sesión")
    '#tema-claro-boton{width:40px;height:40px;flex-shrink:0;display:inline-grid;place-items:center;padding:0;margin:0;cursor:pointer;' +
    'border-radius:6px !important;border:1px solid rgba(233,244,246,.25);background:transparent;color:#E9F4F6;transition:background-color .25s,color .25s,border-color .25s}' +
    '#tema-claro-boton:hover{background:rgba(233,244,246,.08);color:#ACFEC0}' +
    '#tema-claro-boton:focus-visible{outline:2px solid #C5FDFF;outline-offset:3px}' +
    '#tema-claro-boton svg{width:18px;height:18px;transition:transform .45s cubic-bezier(.2,.7,.1,1)}' +
    '#tema-claro-boton:hover svg{transform:rotate(-25deg)}' +
    ':root[data-tema="claro"] #tema-claro-boton{color:#083048;border-color:rgba(8,48,72,.18)}' +
    ':root[data-tema="claro"] #tema-claro-boton:hover{background:rgba(8,48,72,.05);color:#146F8B}' +
    // Encabezados de los portales (.dc.html): el menú queda centrado y el botón pegado a la cuenta
    'header > div > #tema-claro-boton{margin-right:12px}' +
    'header > div:has(> #tema-claro-boton) > nav{margin-left:auto !important;margin-right:auto !important}' +
    '.r-nav header > div > #tema-claro-boton{margin-left:auto}' +
    '.r-nav header > div > #tema-claro-boton ~ a.outline{margin-left:0 !important}' +
    // Rayitas del menú hamburguesa de los portales (son un fondo blanco, no texto)
    ':root[data-tema="claro"] .r-burger span{background:#083048 !important}' +
    // Pantallas sin encabezado (ingreso, registro): flota abajo a la izquierda
    '#tema-claro-boton.flota{position:fixed;left:20px;bottom:20px;z-index:2147483000;width:44px;height:44px;background:#0D4963;border-color:rgba(233,244,246,.18)}' +
    ':root[data-tema="claro"] #tema-claro-boton.flota{background:#FFFFFF}' +
    '@media print{#tema-claro-boton{display:none}}';
  document.head.appendChild(css);

  var activo = false;

  function activar() {
    if (activo) return;
    activo = true;
    root.setAttribute('data-tema', 'claro');
    procesarHojas();
    procesarArbol(root);
    // 'class' solo para volver a repasar: hay pantallas que cambian de pestaña o de estado cambiando la clase
    obs.observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'fill', 'stroke', 'stop-color', 'src'] });
    window.addEventListener('load', procesarHojas);
    window.addEventListener('load', pedirRepaso);
    window.addEventListener('resize', pedirRepaso);
    // Paneles y modales que entran con transición: se vuelve a repasar cuando terminan (a medio camino no se puede medir)
    document.addEventListener('transitionend', pedirRepaso, true);
    document.addEventListener('animationend', pedirRepaso, true);
    // Interruptores y casillas cambian de estado sin tocar el HTML
    document.addEventListener('change', pedirRepaso, true);
    document.addEventListener('click', pedirRepaso, true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(pedirRepaso);
    pedirRepaso();
    avisar();
  }

  function desactivar() {
    if (!activo) return;
    activo = false;
    obs.disconnect();
    window.removeEventListener('load', procesarHojas);
    window.removeEventListener('load', pedirRepaso);
    window.removeEventListener('resize', pedirRepaso);
    document.removeEventListener('transitionend', pedirRepaso, true);
    document.removeEventListener('animationend', pedirRepaso, true);
    document.removeEventListener('change', pedirRepaso, true);
    document.removeEventListener('click', pedirRepaso, true);
    quitarRepaso();
    root.removeAttribute('data-tema');
    for (var i = cambiosCSS.length - 1; i >= 0; i--) { var c = cambiosCSS[i]; c[0].setProperty(c[1], c[2], c[3]); }
    cambiosCSS = [];
    hechas = new WeakMap();
    variables = {};
    originales.forEach(function (o, el) {
      Object.keys(o).forEach(function (a) { if (o[a] == null) el.removeAttribute(a); else el.setAttribute(a, o[a]); });
    });
    originales.clear();
    escritos = new WeakMap();
    avisar();
  }

  // Otras partes (el orbe del inicio) escuchan este evento para cambiar sus colores
  function avisar() {
    actualizarBoton();
    try { window.dispatchEvent(new CustomEvent('vibinet-tema', { detail: { claro: activo } })); } catch (e) {}
  }

  // ---------- Botón sol / luna ----------
  var SOL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  var LUNA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  var boton = null;

  function actualizarBoton() {
    if (!boton) return;
    boton.innerHTML = activo ? LUNA : SOL;
    boton.setAttribute('aria-label', activo ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
    boton.title = boton.getAttribute('aria-label');
    boton.setAttribute('aria-pressed', activo ? 'true' : 'false');
  }

  // Lugar del botón: en el encabezado (sitio, portales y administración) o flotando si la pantalla no tiene.
  function lugar() {
    var acts = document.querySelector('.hd .acts');
    if (acts) return { fila: acts, antes: acts.firstElementChild === boton ? boton.nextElementSibling : acts.firstElementChild };
    var header = document.querySelector('header');
    if (header) {
      var nav = header.querySelector('nav');
      var fila = nav ? nav.parentNode : (header.firstElementChild || header);
      var antes = nav ? nav.nextElementSibling : fila.lastElementChild;
      if (antes === boton) antes = boton.nextElementSibling;
      return { fila: fila, antes: antes };
    }
    return null;
  }

  function colocar() {
    if (!boton || !document.body) return;
    var l = lugar();
    if (!l) {
      boton.classList.add('flota');
      if (boton.parentNode !== document.body) document.body.appendChild(boton);
      return;
    }
    boton.classList.remove('flota');
    if (boton.parentNode !== l.fila || boton.nextElementSibling !== l.antes) l.fila.insertBefore(boton, l.antes);
  }

  function ponerBoton() {
    if (boton || !document.body) return;
    if (document.body.classList.contains('acceso')) return; // login, registro y recuperar: sin botón (siguen el modo guardado)
    boton = document.createElement('button');
    boton.type = 'button';
    boton.id = 'tema-claro-boton';
    boton.addEventListener('click', function () {
      if (activo) desactivar(); else activar();
      try { localStorage.setItem(CLAVE, activo ? 'claro' : 'oscuro'); } catch (e) {}
    });
    actualizarBoton();
    colocar();
    // Los encabezados se dibujan después (support.js, kit.js) y a veces se redibujan: el botón los sigue
    var pendiente = false;
    new MutationObserver(function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(function () { pendiente = false; colocar(); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  window.VibinetTema = { claro: function () { return activo; } };

  var guardado = null;
  try { guardado = localStorage.getItem(CLAVE); } catch (e) {}
  if (guardado === 'claro') activar();

  if (document.body) ponerBoton(); else document.addEventListener('DOMContentLoaded', ponerBoton);

  // Si se cambia el modo en otra pestaña, esta lo sigue
  window.addEventListener('storage', function (e) {
    if (e.key !== CLAVE) return;
    if (e.newValue === 'claro') activar(); else desactivar();
  });
})();
