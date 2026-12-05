// Dashboard personalizable (P_Inicio): cada profesional elige qué tarjetas ve, en qué orden y de qué tamaño.
// Prototipo sin servidor: la preferencia se guarda en el navegador (localStorage).
(function () {
  var K = 'vibinet-dashboard';
  var TAM = [['s3', 'Pequeña'], ['s4', 'Mediana'], ['s6', 'Grande'], ['s8', 'Ancha'], ['s12', 'Completa']];
  function leer() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }
  function guardar() { try { localStorage.setItem(K, JSON.stringify(pref)); } catch (e) {} }
  var pref = leer(), dash, cards = [], bar, tray;

  function tamDe(c) { for (var i = 0; i < TAM.length; i++) if (c.el.classList.contains(TAM[i][0])) return TAM[i][0]; return 's4'; }
  function aplicar() {
    var orden = pref.orden || [];
    cards.sort(function (a, b) {
      var ia = orden.indexOf(a.id), ib = orden.indexOf(b.id);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.i - b.i;
    });
    cards.forEach(function (c, n) {
      c.el.style.order = n + 1;
      var oculto = ocultas().indexOf(c.id) >= 0;
      c.el.style.display = oculto ? 'none' : '';
      var t = (pref.tam || {})[c.id] || c.base;
      TAM.forEach(function (x) { c.el.classList.remove(x[0]); });
      c.el.classList.add(t);
    });
    acomodar();
    pintarBarra();
  }
  // Acomodo automático: el tamaño elegido es el preferido. Si la siguiente tarjeta no cabe en la fila,
  // las de esa fila se estiran (en proporción a su tamaño) hasta llenar las 12 columnas, así no quedan huecos.
  // Lee el ancho que da el CSS en cada pantalla (en tablet y celular las tarjetas ya ocupan más columnas).
  var COLS = 12;
  function acomodar() {
    var els = cards.map(function (c) { return c.el; }).filter(Boolean), filas = [], fila = [], usadas = 0;
    els.forEach(function (el) { el.style.gridColumn = ''; });
    els.forEach(function (el) {
      var cs = getComputedStyle(el); if (cs.display === 'none') return;
      var m = /span (\d+)/.exec(cs.gridColumnStart + ' ' + cs.gridColumnEnd), n = Math.min(m ? +m[1] : COLS, COLS);
      if (usadas + n > COLS) { filas.push(fila); fila = []; usadas = 0; }
      fila.push({ el: el, n: n }); usadas += n;
    });
    filas.push(fila);
    filas.forEach(function (f) {
      var t = f.reduce(function (s, x) { return s + x.n; }, 0), resto = COLS;
      if (!t || t === COLS) return;
      f.forEach(function (x) { var v = x.n * COLS / t; x.m = Math.floor(v); x.r = v - x.m; resto -= x.m; });
      f.slice().sort(function (a, b) { return b.r - a.r; }).slice(0, resto).forEach(function (x) { x.m++; });
      f.forEach(function (x) { if (x.m !== x.n) x.el.style.gridColumn = 'span ' + x.m; });
    });
  }
  var rszTmr = null;
  window.addEventListener('resize', function () { clearTimeout(rszTmr); rszTmr = setTimeout(function () { if (cards.length) acomodar(); }, 100); });
  // Sin preferencia guardada, las tarjetas con data-oculto empiezan ocultas (el dashboard arranca liviano; se agregan desde el panel)
  function ocultas() { return pref.ocultas || cards.filter(function (c) { return c.ocultaBase; }).map(function (c) { return c.id; }); }
  function ocultar(id, v) {
    var o = ocultas().filter(function (x) { return x !== id; });
    if (v) o.push(id);
    pref.ocultas = o; guardar(); aplicar();
  }
  function ciclar(c) {
    var t = tamDe(c), i = TAM.map(function (x) { return x[0]; }).indexOf(t);
    pref.tam = pref.tam || {}; pref.tam[c.id] = TAM[(i + 1) % TAM.length][0]; guardar(); aplicar();
  }
  // Pone la tarjeta id antes (o después) de destino
  function mover(id, destino, despues) {
    var ids = cards.map(function (c) { return c.id; });
    if (id === destino || ids.indexOf(destino) < 0) return;
    ids.splice(ids.indexOf(id), 1);
    ids.splice(ids.indexOf(destino) + (despues ? 1 : 0), 0, id); pref.orden = ids; guardar(); aplicar();
  }
  function resaltar(id) {
    var c = cards.filter(function (x) { return x.id === id; })[0]; if (!c || !c.el) return;
    c.el.classList.add('hl'); setTimeout(function () { if (c.el) c.el.classList.remove('hl'); }, 900);
  }
  function pintarBarra() {
    var pn = document.getElementById('dpanel'); if (!pn) return;
    var lista = pn.querySelector('.dpl'), oc = ocultas();
    lista.innerHTML = cards.map(function (c) {
      var vis = oc.indexOf(c.id) < 0, t = (pref.tam || {})[c.id] || c.base;
      return '<div class="dpr' + (vis ? '' : ' off') + '" data-row="' + c.id + '">' +
        '<button type="button" class="dpg" title="Arrastra para cambiar el orden" aria-label="Mover ' + c.titulo + ' (flechas arriba y abajo)">⠿</button>' +
        '<label class="dps" title="' + (vis ? 'Visible' : 'Oculta') + '"><input type="checkbox" data-vis="' + c.id + '"' + (vis ? ' checked' : '') + '><i></i></label>' +
        '<span class="dpn">' + (c.kpi ? '<small>Cifra</small> ' : '') + c.titulo + '</span>' +
        '<select data-tam="' + c.id + '" aria-label="Tamaño de ' + c.titulo + '"' + (vis ? '' : ' disabled') + '>' + TAM.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === t ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>';
    }).join('');
  }
  function modo(on) {
    dash = document.getElementById('contenido'); dash.classList.toggle('edit', on);
    btn.style.display = on ? 'none' : ''; btn.title = on ? 'Listo' : 'Editar dashboard'; btn.setAttribute('aria-label', btn.title); btn.innerHTML = on ? ICO_OK : ICO_LAPIZ; document.getElementById('dpanel').classList.toggle('open', on);
  }
  var btn, ICO_LAPIZ = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.4 3.6a2 2 0 0 1 2.8 2.8L7 18.6 3 20l1.4-4z"/></svg>', ICO_OK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  function iniciar() {
    dash = document.getElementById('contenido');
    if (!dash || dash.getAttribute('data-dp')) return; dash.setAttribute('data-dp', '1');
    // El runtime de la página puede volver a dibujar el contenido: se empieza de cero y se reaplica lo guardado
    cards = [];
    ['dpanel'].forEach(function (i) { var o = document.getElementById(i); if (o) o.parentNode.removeChild(o); });
    Array.prototype.forEach.call(document.querySelectorAll('.dfab'), function (o) { o.parentNode.removeChild(o); });
    var fil = dash.querySelector('.dfil');
    Array.prototype.forEach.call(dash.querySelectorAll('.dcard'), function (el, i) {
      var h = el.querySelector('h2');
      var titulo = h ? h.textContent.trim() : 'Tarjeta ' + i;
      var id = (el.classList.contains('dk') ? 'k-' : 'w-') + titulo.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      var base = (el.className.match(/\bs(3|4|6|8|12)\b/) || [0, 4])[0] === 0 ? 's4' : 's' + el.className.match(/\bs(3|4|6|8|12)\b/)[1];
      el.setAttribute('data-did', id);
      var c = { get el() { return document.querySelector('[data-did="' + id + '"]'); }, id: id, titulo: titulo, i: i, base: base };
      cards.push(c);
      c.kpi = el.classList.contains('dk');
      c.ocultaBase = el.hasAttribute('data-oculto');
    });
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dfab'; btn.title = 'Editar dashboard'; btn.setAttribute('aria-label', 'Editar dashboard');
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.4 3.6a2 2 0 0 1 2.8 2.8L7 18.6 3 20l1.4-4z"/></svg>';
    btn.setAttribute('data-act', 'edit');
    document.body.appendChild(btn);
    var pn = document.createElement('aside'); pn.id = 'dpanel'; pn.setAttribute('aria-label', 'Personalizar dashboard');
    pn.innerHTML = '<div class="dph"><h2>Personalizar dashboard</h2><button type="button" data-act="edit" class="dpx" aria-label="Cerrar">✕</button></div>' +
      '<p class="dpt">Elige qué tarjetas ver y de qué tamaño. Para cambiar el orden, arrástralas aquí o directamente en el dashboard. Se acomodan solas para que no queden huecos y los cambios se guardan solos.</p>' +
      '<div class="dpc"><b>Tarjeta</b><b>Tamaño</b></div><div class="dpl"></div>' +
      '<div class="dpf"><button type="button" data-act="reset">Restablecer</button><button type="button" data-act="edit" class="ok">Listo</button></div>';
    document.body.appendChild(pn);
    var head = dash.querySelector('.dhead'); if (head) head.style.order = -3; fil.style.order = -2;
    periodoInit(fil);
    aplicar();
  }

  // ---- Periodo y comparación ----
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'], DIA = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var HOY = new Date(2026, 8, 28);
  var PER = {
    '7': { nombre: 'últimos 7 días', corto: 'Últimos 7 días', ant: 'la semana anterior', antLeg: '7 días anteriores', n: 7, fact: 4300, prev: 3900, activos: 18, prevAct: 16, nuevos: 1, nuevosTxt: 'esta semana',
      citas: [9, 2, 1], serv: [[ 'Consulta general', 7, 6], ['Valoración preoperatoria', 3, 3], ['Seguimiento', 2, 2], ['Control postoperatorio', 0, 1]] },
    '30': { nombre: 'septiembre', corto: 'Últimos 30 días', ant: 'agosto', antLeg: '30 días anteriores', n: 30, fact: 18400, prev: 16400, activos: 24, prevAct: 21.3, nuevos: 3, nuevosTxt: 'este mes',
      citas: [38, 9, 4], serv: [['Consulta general', 29, 24], ['Valoración preoperatoria', 11, 9], ['Seguimiento', 8, 10], ['Control postoperatorio', 3, 2]] },
    'anio': { nombre: '2026', corto: 'Este año', ant: '2025', antLeg: 'Año anterior', n: 12, fact: 168500, prev: 151200, activos: 61, prevAct: 48, nuevos: 13, nuevosTxt: 'este año',
      citas: [412, 61, 33], serv: [['Consulta general', 262, 231], ['Valoración preoperatoria', 98, 81], ['Seguimiento', 91, 70], ['Control postoperatorio', 55, 44]] }
  };
  var CMP = [['ant', 'periodo anterior'], ['anio', 'mismo periodo del año pasado'], ['no', 'sin comparar']];
  var ky = {}, elPer, elCmp;
  function money(n) { return 'C$' + Math.round(n).toLocaleString('en-US'); }
  function moneyK(n) { return n >= 1000 ? 'C$' + (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : money(n); }
  function pct(a, b) { var d = (a - b) / b * 100; return (d >= 0 ? '▲ ' : '▼ ') + Math.abs(d).toFixed(Math.abs(d) % 1 < .05 ? 0 : 1).replace(/\.0$/, '') + ' %'; }
  function sem(i, k) { var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }
  function serie(total, n, k) { var r = [], t = 0; for (var i = 0; i < n; i++) { r.push(.45 + sem(i, k)); t += r[i]; } return r.map(function (v) { return v / t * total; }); }
  function etiqueta(p, i) {
    if (p.n === 12) return MES[i];
    var d = new Date(HOY); d.setDate(d.getDate() - (p.n - 1 - i));
    return p.n === 7 ? DIA[d.getDay()] : d.getDate() + ' ' + MES[d.getMonth()];
  }
  function linea(vals, max) { return vals.map(function (v, i) { return (i ? 'L' : 'M') + (44 + 646 * i / (vals.length - 1)).toFixed(1) + ' ' + (204 - v / max * 194).toFixed(1); }).join(''); }
  function chart(p, prevTot, cmp) {
    var cur = serie(p.fact, p.n, 1), pr = serie(prevTot, p.n, 2);
    var top = Math.max.apply(null, cur.concat(cmp ? pr : [])) * 1.1, paso = Math.pow(10, Math.floor(Math.log10(top / 4)));
    [1, 2, 2.5, 5, 10].some(function (m) { if (m * paso * 4 >= top) { paso *= m; return true; } });
    var max = paso * 4, h = '<svg viewBox="0 0 700 230" width="100%" role="img" aria-label="Ingresos de los ' + p.nombre + ': ' + money(p.fact) + '" style="display:block">';
    for (var g = 0; g <= 4; g++) { var y = 204 - g * 48.5; h += '<line x1="44" x2="690" y1="' + y + '" y2="' + y + '" stroke="#12627E" stroke-width="1"></line><text x="36" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#B8C9D0">' + (g ? moneyK(g * paso) : 'C$0') + '</text>'; }
    for (var j = 0; j < 6; j++) { var ix = Math.round(j * (p.n - 1) / 5); h += '<text x="' + (44 + 646 * ix / (p.n - 1)).toFixed(1) + '" y="224" text-anchor="middle" font-size="11" fill="#B8C9D0">' + etiqueta(p, ix) + '</text>'; }
    var L = linea(cur, max);
    h += '<path d="' + L + 'L690 204L44 204Z" fill="#ACFEC0" opacity="0.12"></path>';
    if (cmp) h += '<path d="' + linea(pr, max) + '" fill="none" stroke="#6DB6C5" stroke-width="1.75" stroke-dasharray="2 5" stroke-linecap="round"></path>';
    h += '<path d="' + L + '" fill="none" stroke="#ACFEC0" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"></path></svg>';
    return h;
  }
  function desglose(f) {
    var cons = Math.round(f * .65 / 100) * 100, val = Math.round(f * .24 / 100) * 100, seg = f - cons - val;
    return [['Facturado', f, 1], ['Cobrado', f - 1600, 0], ['Por cobrar', 1600, 0], ['Consultas', cons, 0], ['Valoraciones', val, 0], ['Seguimientos', seg, 0]];
  }
  function dona(c) {
    var t = c[0] + c[1] + c[2], C = 402.1, off = 0, col = ['#ACFEC0', '#6DB6C5', '#E9F4F6'];
    var h = '<svg width="170" height="170" viewBox="0 0 170 170" role="img" aria-label="' + t + ' citas"><g transform="rotate(-90 85 85)"><circle cx="85" cy="85" r="64" fill="none" stroke="#105974" stroke-width="18"></circle>';
    c.forEach(function (v, i) { h += '<circle cx="85" cy="85" r="64" fill="none" stroke="' + col[i] + '" stroke-width="18" stroke-dasharray="' + Math.max(v / t * C - 3, 0).toFixed(1) + ' ' + C + '" stroke-dashoffset="-' + off.toFixed(1) + '"></circle>'; off += v / t * C; });
    return h + '</g><text x="85" y="88" text-anchor="middle" font-size="30" font-weight="500" fill="#FFFFFF">' + t + '</text><text x="85" y="108" text-anchor="middle" font-size="12" fill="#B8C9D0">citas</text></svg>';
  }
  function body(c, html) { var h = c.el.querySelector('.dh'); while (h.nextSibling) h.parentNode.removeChild(h.nextSibling); h.insertAdjacentHTML('afterend', html); }
  function renderPeriodo() {
    frescos();
    var p = PER[pref.periodo || '30'], cm = pref.cmp || 'ant', sin = cm === 'no';
    var prevF = cm === 'anio' ? p.fact * .82 : p.prev, prevA = cm === 'anio' ? p.activos * .79 : p.prevAct;
    var prevNom = cm === 'anio' ? 'el mismo periodo de ' + (p.n === 12 ? '2025' : 'el año pasado') : p.ant;
    var legPrev = cm === 'anio' ? 'Mismo periodo del año pasado' : p.antLeg.charAt(0).toUpperCase() + p.antLeg.slice(1);
    var chip = function (t) { return sin ? '' : '<span class="dchip">' + t + '</span>'; };
    var ft = ky.fact.el.querySelector('h2 span'); if (ft) ft.textContent = 'Facturado · ' + p.nombre;
    ky.act.el.querySelector('.dkr').innerHTML = '<span class="dnum">' + p.activos + '<span class="dchip">▲ ' + p.nuevos + ' ' + p.nuevosTxt + '</span></span>';
    ky.act.el.querySelector('.dsub').textContent = sin ? '' : pct(p.activos, prevA).slice(2) + ' ' + (p.activos >= prevA ? 'más' : 'menos') + ' que ' + prevNom;
    ky.fact.el.querySelector('.dkr').innerHTML = '<span class="dnum">' + moneyK(p.fact) + chip(pct(p.fact, prevF)) + '</span>';
    ky.fact.el.querySelector('.dsub').textContent = sin ? '' : 'vs. ' + moneyK(prevF) + ' en ' + prevNom;
    body(ky.ing, '<div class="dtot"><span class="dnum">' + money(p.fact) + '</span>' + chip(pct(p.fact, prevF)) + '</div>' + chart(p, prevF, !sin) +
      '<div style="display:flex;gap:18px;justify-content:center;font-size:12px;color:#B8C9D0"><span style="display:inline-flex;align-items:center;gap:7px"><i style="width:14px;border-top:2px solid #ACFEC0"></i>' + p.corto + '</span>' +
      (sin ? '' : '<span style="display:inline-flex;align-items:center;gap:7px"><i style="width:14px;border-top:2px dotted #6DB6C5"></i>' + legPrev + '</span>') + '</div>');
    body(ky.des, '<div style="display:flex;flex-direction:column;gap:6px">' + desglose(p.fact).map(function (r) {
      return '<a class="dd" href="P_Facturacion.dc.html"><span>' + r[0] + '</span><span class="dv">' + money(r[1]) + (r[2] && !sin ? ' <small>' + pct(p.fact, prevF) + '</small>' : '') + '</span></a>'; }).join('') + '<div class="dd"><span>Descuentos</span><span class="dv">C$0</span></div></div>');
    var lab = [['Completadas', '#ACFEC0'], ['Confirmadas', '#6DB6C5'], ['Canceladas', '#E9F4F6']];
    ky.est.el.querySelector('h2 span').textContent = 'Estado de las citas · ' + p.nombre;
    body(ky.est, '<div style="display:flex;flex-direction:column;align-items:center;gap:16px">' + dona(p.citas) + '<ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;width:100%">' + lab.map(function (l, i) {
      return '<li style="display:flex;align-items:center;gap:8px;color:#B8C9D0"><i style="width:10px;height:10px;border-radius:3px;background:' + l[1] + ';flex-shrink:0"></i>' + l[0] + '<b style="margin-left:auto;color:#FFFFFF;font-weight:500">' + p.citas[i] + '</b></li>'; }).join('') + '</ul></div>');
    var mx = Math.max.apply(null, p.serv.map(function (r) { return Math.max(r[1], sin ? 0 : r[2]); }));
    body(ky.srv, '<div style="display:flex;flex-direction:column;gap:14px">' + p.serv.map(function (r) {
      return '<div><div style="display:flex;justify-content:space-between;color:#B8C9D0;font-size:14px;margin-bottom:4px"><span>' + r[0] + '</span><b style="color:#FFFFFF;font-weight:500">' + r[1] + '</b></div><div style="height:12px;border-radius:4px;background:#105974;margin-bottom:4px"><div style="height:100%;width:' + (r[1] / mx * 100) + '%;border-radius:4px;background:#ACFEC0"></div></div>' +
        (sin ? '' : '<div style="height:12px;border-radius:4px;background:#105974"><div style="height:100%;width:' + (r[2] / mx * 100) + '%;border-radius:4px;background:#6DB6C5"></div></div>') + '</div>'; }).join('') + '</div>');
    Array.prototype.forEach.call(elPer, function (e) { var on = e.getAttribute('data-p') === (pref.periodo || '30'); e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); });
    elCmp.textContent = 'Comparar con: ' + CMP.filter(function (x) { return x[0] === cm; })[0][1];
  }
  function frescos() { var f = document.querySelector('.dfil'); elPer = f.querySelectorAll('.dseg span'); elCmp = f.querySelector('.dcmp'); }
  function periodoInit(fil) {
    function por(t) { return cards.filter(function (c) { return c.titulo.indexOf(t) === 0; })[0]; }
    ky = { act: por('Clientes activos'), fact: por('Facturado'), ing: por('Ingresos'), des: por('Desglose'), est: por('Estado de las citas'), srv: por('Citas por servicio') };
    if (!ky.act || !ky.fact || !ky.ing || !ky.des || !ky.est || !ky.srv) return;
    elPer = fil.querySelectorAll('.dseg span');
    ['7', '30', 'anio'].forEach(function (k, i) {
      var e = elPer[i]; e.setAttribute('data-p', k); e.setAttribute('role', 'button'); e.tabIndex = 0; e.style.cursor = 'pointer';
    });
    elCmp = fil.querySelector('.dcmp'); elCmp.setAttribute('data-act', 'cmp'); elCmp.setAttribute('role', 'button'); elCmp.tabIndex = 0; elCmp.style.cursor = 'pointer';
    renderPeriodo();
  }

  function cardDe(t) { var d = t.closest('[data-did]'); return d && cards.filter(function (c) { return c.id === d.getAttribute('data-did'); })[0]; }
  function sigCmp() { var i = CMP.map(function (x) { return x[0]; }).indexOf(pref.cmp || 'ant'); pref.cmp = CMP[(i + 1) % CMP.length][0]; guardar(); renderPeriodo(); }
  function accion(t) {
    var a = t.closest('[data-act]'), pe = t.closest('[data-p]'), c = cardDe(t);
    if (pe) { pref.periodo = pe.getAttribute('data-p'); guardar(); renderPeriodo(); return true; }
    if (!a) return false;
    var k = a.getAttribute('data-act');
    if (k === 'cmp') sigCmp();
    else if (k === 'edit') modo(!document.getElementById('contenido').classList.contains('edit'));
    else if (k === 'reset') { pref = { periodo: pref.periodo, cmp: pref.cmp }; guardar(); cards.sort(function (x, y) { return x.i - y.i; }); aplicar(); }
    else if (k === 'show') ocultar(a.getAttribute('data-id'), false);
    else if (c && k === 'size') ciclar(c);
    else if (c && k === 'hide') ocultar(c.id, true);
    return true;
  }
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches && t.matches('[data-vis]')) ocultar(t.getAttribute('data-vis'), !t.checked);
    else if (t.matches && t.matches('[data-tam]')) { pref.tam = pref.tam || {}; pref.tam[t.getAttribute('data-tam')] = t.value; guardar(); aplicar(); }
  });
  document.addEventListener('mouseover', function (e) {
    var r = e.target.closest && e.target.closest('[data-row]'); cards.forEach(function (c) { c.el.classList.remove('hl'); });
    if (r) { var c = cards.filter(function (x) { return x.id === r.getAttribute('data-row'); })[0]; if (c) c.el.classList.add('hl'); }
  });

  document.addEventListener('click', function (e) {
    var d = document.getElementById('contenido');
    if (accion(e.target)) { e.preventDefault(); return; }
    if (d && d.classList.contains('edit') && e.target.closest('.dcard')) e.preventDefault();
  }, true);
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-p],[data-act="cmp"]')) { e.preventDefault(); accion(e.target); }
  });
  // Ordenar arrastrando (ordenar.js, el mismo del inicio del paciente): filas del panel y tarjetas del dashboard
  function titulo(id) { var c = cards.filter(function (x) { return x.id === id; })[0]; return c ? c.titulo : ''; }
  if (window.VibOrdenar) {
    VibOrdenar({
      raiz: function () { return document.querySelector('#dpanel .dpl'); }, scroll: function () { return document.querySelector('#dpanel .dpl'); },
      item: '.dpr', asa: '.dpg', eje: 'y',
      id: function (el) { return el.getAttribute('data-row'); }, etiqueta: function (el) { return titulo(el.getAttribute('data-row')); },
      soltar: function (id, dest, despues) { mover(id, dest, despues); resaltar(id); },
      teclado: function (id, d) {
        var i = cards.map(function (x) { return x.id; }).indexOf(id), o = cards[i + d]; if (!o) return;
        mover(id, o.id, d > 0); resaltar(id);
        var g = document.querySelector('#dpanel [data-row="' + id + '"] .dpg'); if (g) g.focus();
      }
    });
    VibOrdenar({
      raiz: function () { return document.getElementById('contenido'); },
      activo: function () { var d = document.getElementById('contenido'); return d && d.classList.contains('edit'); },
      item: '.dcard', libre: true, eje: 'auto',
      id: function (el) { return el.getAttribute('data-did'); }, etiqueta: function (el) { return titulo(el.getAttribute('data-did')); },
      soltar: function (id, dest, despues) { mover(id, dest, despues); resaltar(id); }
    });
  }
  var veces = 0, tmr = null;
  function revisar() {
    var d = document.getElementById('contenido');
    if (d && d.querySelector('.dcard') && !d.getAttribute('data-dp') && veces < 6) { veces++; iniciar(); }
  }
  // Si el runtime de la página vuelve a dibujar el contenido, se reaplica el diseño guardado (con límite, por seguridad)
  function pronto() { clearTimeout(tmr); tmr = setTimeout(revisar, 150); }
  revisar();
  new MutationObserver(pronto).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-dp'] });
  window.addEventListener('load', pronto);
})();
