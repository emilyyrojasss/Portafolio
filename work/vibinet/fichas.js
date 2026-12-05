// Fichas de atención editables (compartido por P_ConfFichas, P_NuevaAtencion, U_Historial y U_Inicio).
// - Plantillas: cada profesional arma sus fichas con los campos que necesita (texto, números con unidad, listas, casillas…).
// - Atenciones: al guardar una ficha se guarda también una copia de sus campos, así el historial del paciente se ve igual
//   aunque después se edite la plantilla.
// Prototipo sin servidor: todo se guarda en el navegador (localStorage), como la preferencia de modo claro.
(function () {
  var K_PL = 'vibinet-fichas-plantillas', K_AT = 'vibinet-atenciones';

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function leer(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var n = 0;
  function nuevoId(p) { return (p || 'x') + Date.now().toString(36) + (n++).toString(36); }

  var TIPOS = [
    ['texto', 'Texto corto'], ['parrafo', 'Texto largo'], ['numero', 'Número'], ['opciones', 'Lista de opciones'],
    ['casillas', 'Casillas (varias)'], ['si_no', 'Sí / No'], ['escala', 'Escala de 0 a 10'], ['fecha', 'Fecha'],
    ['odontograma', 'Odontograma (dientes)'], ['cuerpo', 'Mapa del cuerpo'], ['titulo', 'Título de sección']
  ];
  var ESPECIALIDADES = ['Medicina general', 'Anestesiología', 'Nutrición', 'Psicología', 'Odontología', 'Fisioterapia', 'Otra'];

  // Atajos para escribir las plantillas sugeridas
  function C(tipo, etiqueta, o) { return Object.assign({ id: nuevoId('c'), tipo: tipo, etiqueta: etiqueta, unidad: '', opciones: [], ayuda: '', req: false, ancho: (tipo === 'parrafo' || tipo === 'titulo' || tipo === 'casillas' || tipo === 'escala' || tipo === 'odontograma' || tipo === 'cuerpo') ? 'full' : 'half' }, o || {}); }
  var SUGERIDAS = [
    { id: 's-consulta', nombre: 'Consulta médica', especialidad: 'Medicina general', campos: [
      C('parrafo', 'Motivo de consulta', { req: true, ayuda: '¿Por qué viene hoy el paciente?' }),
      C('titulo', 'Signos vitales'),
      C('texto', 'Presión', { unidad: 'mmHg' }), C('numero', 'Frec. cardíaca', { unidad: 'lpm' }), C('numero', 'Temperatura', { unidad: '°C' }), C('numero', 'SpO₂', { unidad: '%' }),
      C('titulo', 'Valoración'),
      C('cuerpo', 'Zona de molestia o examen', { ayuda: 'Opcional: marca la zona del cuerpo que se examinó' }),
      C('parrafo', 'Antecedentes relevantes'), C('parrafo', 'Examen físico y evolución'),
      C('texto', 'Diagnóstico', { req: true }), C('fecha', 'Próximo control'),
      C('parrafo', 'Plan e indicaciones', { ayuda: 'Medicamentos, cuidados y recomendaciones' })] },
    { id: 's-pre', nombre: 'Valoración preoperatoria', especialidad: 'Anestesiología', campos: [
      C('parrafo', 'Antecedentes', { req: true }), C('opciones', 'ASA', { opciones: ['I', 'II', 'III', 'IV', 'V'] }),
      C('opciones', 'Vía aérea (Mallampati)', { opciones: ['I', 'II', 'III', 'IV'] }), C('numero', 'Ayuno', { unidad: 'horas' }),
      C('parrafo', 'Indicaciones')] },
    { id: 's-post', nombre: 'Control postoperatorio', especialidad: 'Anestesiología', campos: [
      C('parrafo', 'Evolución', { req: true }), C('escala', 'Dolor'), C('si_no', 'Náuseas o vómito'), C('parrafo', 'Observaciones'), C('fecha', 'Próximo control')] },
    { id: 's-nutri', nombre: 'Consulta nutricional', especialidad: 'Nutrición', campos: [
      C('parrafo', 'Motivo de consulta', { req: true }),
      C('titulo', 'Medidas'),
      C('numero', 'Peso', { unidad: 'kg' }), C('numero', 'Talla', { unidad: 'cm' }), C('numero', 'IMC'), C('numero', '% de grasa corporal', { unidad: '%' }),
      C('numero', 'Circunferencia de cintura', { unidad: 'cm' }), C('numero', 'Circunferencia de cadera', { unidad: 'cm' }),
      C('titulo', 'Hábitos'),
      C('parrafo', 'Recordatorio de 24 horas', { ayuda: 'Lo que comió ayer, por tiempo de comida' }),
      C('numero', 'Agua al día', { unidad: 'litros' }), C('opciones', 'Actividad física', { opciones: ['Sedentario', 'Ligera', 'Moderada', 'Intensa'] }),
      C('casillas', 'Alergias o intolerancias', { opciones: ['Lactosa', 'Gluten', 'Frutos secos', 'Mariscos', 'Ninguna'] }),
      C('titulo', 'Plan'),
      C('opciones', 'Objetivo', { opciones: ['Bajar de peso', 'Mantener peso', 'Subir masa muscular', 'Control de enfermedad', 'Otro'] }),
      C('parrafo', 'Plan alimentario'), C('fecha', 'Próxima cita')] },
    { id: 's-psico', nombre: 'Sesión de terapia', especialidad: 'Psicología', campos: [
      C('parrafo', 'Motivo o tema de la sesión', { req: true }),
      C('escala', 'Estado de ánimo'), C('escala', 'Nivel de ansiedad'),
      C('parrafo', 'Temas tratados'),
      C('casillas', 'Técnicas utilizadas', { opciones: ['Terapia cognitivo-conductual', 'Mindfulness', 'Psicoeducación', 'Exposición', 'Reestructuración cognitiva', 'Otra'] }),
      C('opciones', 'Valoración de riesgo', { opciones: ['Sin riesgo', 'Bajo', 'Moderado', 'Alto'] }),
      C('parrafo', 'Tareas para la casa'), C('parrafo', 'Observaciones privadas'), C('fecha', 'Próxima sesión')] },
    { id: 's-dental', nombre: 'Consulta odontológica', especialidad: 'Odontología', campos: [
      C('parrafo', 'Motivo de consulta', { req: true }), C('escala', 'Dolor'),
      C('odontograma', 'Odontograma', { ayuda: 'Marca los dientes que se trabajaron o tienen algo que registrar' }), C('si_no', 'Se aplicó anestesia'),
      C('parrafo', 'Hallazgos clínicos'),
      C('casillas', 'Procedimientos realizados', { opciones: ['Limpieza', 'Resina', 'Endodoncia', 'Extracción', 'Control de ortodoncia', 'Blanqueamiento', 'Radiografía'] }),
      C('texto', 'Material utilizado'), C('parrafo', 'Indicaciones posteriores'), C('fecha', 'Próxima cita')] },
    { id: 's-fisio', nombre: 'Sesión de fisioterapia', especialidad: 'Fisioterapia', campos: [
      C('cuerpo', 'Zonas afectadas y tratadas', { req: true, ayuda: 'Marca en el cuerpo dónde duele y qué zonas trataste' }), C('escala', 'Dolor'), C('parrafo', 'Movilidad y fuerza'),
      C('casillas', 'Técnicas aplicadas', { opciones: ['Masaje', 'Electroterapia', 'Ultrasonido', 'Ejercicio terapéutico', 'Terapia manual', 'Vendaje'] }),
      C('parrafo', 'Ejercicios para la casa'), C('texto', 'Sesión', { ayuda: 'Ej: 4 de 6' }), C('fecha', 'Próxima sesión')] },
    { id: 's-blanco', nombre: 'Ficha en blanco', especialidad: 'Otra', campos: [C('parrafo', 'Motivo de consulta', { req: true }), C('parrafo', 'Notas')] }
  ];

  function copiar(p) { return JSON.parse(JSON.stringify(p)); }
  function desdeSugerida(s) {
    var p = copiar(s); p.id = nuevoId('p'); p.estado = 'Activa'; p.fav = false;
    p.campos.forEach(function (c) { c.id = nuevoId('c'); });
    return p;
  }

  // Fichas de ejemplo para que se vean distintos ámbitos desde el primer momento (médico, dentista, psicólogo, nutricionista, fisioterapeuta)
  var EJEMPLOS = ['s-consulta', 's-dental', 's-psico', 's-nutri', 's-fisio', 's-pre', 's-post'];
  var K_EJ = 'vibinet-fichas-ejemplos';
  var K_MAPAS = 'vibinet-fichas-mapas';
  function agregarMapas(l) {
    function tiene(p, t) { return p.campos.some(function (c) { return c.tipo === t; }); }
    l.forEach(function (p) {
      if (p.nombre === 'Consulta odontológica' && !tiene(p, 'odontograma')) {
        var i = p.campos.map(function (c) { return c.etiqueta; }).indexOf('Piezas dentales');
        var c = C('odontograma', 'Odontograma', { ayuda: 'Marca los dientes que se trabajaron o tienen algo que registrar' });
        if (i > -1) p.campos.splice(i, 1, c); else p.campos.splice(Math.min(2, p.campos.length), 0, c);
      } else if (p.nombre === 'Sesión de fisioterapia' && !tiene(p, 'cuerpo')) {
        p.campos.splice(Math.min(1, p.campos.length), 0, C('cuerpo', 'Zonas afectadas y tratadas', { ayuda: 'Marca en el cuerpo dónde duele y qué zonas trataste' }));
      } else if (p.nombre === 'Consulta médica' && !tiene(p, 'cuerpo')) {
        var j = p.campos.map(function (c) { return c.etiqueta; }).indexOf('Antecedentes relevantes');
        p.campos.splice(j > -1 ? j : p.campos.length, 0, C('cuerpo', 'Zona de molestia o examen', { ayuda: 'Opcional: marca la zona del cuerpo que se examinó' }));
      }
    });
  }
  function plantillas() {
    var l = leer(K_PL, null), nuevo = !l;
    if (!l) l = [];
    // Una sola vez por navegador: agrega los ejemplos que falten (por nombre), sin tocar lo que el profesional ya tenga
    if (nuevo || !leer(K_EJ, false)) {
      EJEMPLOS.forEach(function (id) {
        var s = SUGERIDAS.filter(function (x) { return x.id === id; })[0];
        if (!l.some(function (p) { return p.nombre === s.nombre; })) l.push(desdeSugerida(s));
      });
      if (!l.some(function (p) { return p.fav; })) l[0].fav = true;
      guardar(K_PL, l); guardar(K_EJ, true);
    }
    if (!leer(K_MAPAS, false)) { agregarMapas(l); guardar(K_PL, l); guardar(K_MAPAS, true); }
    return l;
  }
  function guardarPlantillas(l) { guardar(K_PL, l); }
  function atenciones() { return leer(K_AT, []); }
  function agregarAtencion(a) { var l = atenciones(); l.unshift(a); guardar(K_AT, l); return a; }

  // ---------- Pacientes de ejemplo (los tres primeros son la cuenta de paciente del prototipo) ----------
  var PACIENTES = [
    { k: 'mi', n: 'Mariana López', info: '34 años · O+', alerta: 'Alérgica a la penicilina y al polen.', ult: '23/09/2026 · Control' },
    { k: 'sofia', n: 'Sofía López', info: '8 años', alerta: '', ult: 'Sin atenciones previas' },
    { k: 'roberto', n: 'Roberto López', info: '64 años', alerta: '', ult: 'Sin atenciones previas' },
    { k: 'cm', n: 'Carlos Méndez Ruiz', info: '41 años · A+', alerta: 'Alérgico a ibuprofeno. Revisa antes de indicar analgésicos.', ult: '21/09/2026 · Control' },
    { k: 'sr', n: 'Sofía Ramírez Solís', info: '29 años', alerta: '', ult: 'Primera atención' },
    { k: 'jc', n: 'Jorge Castillo Vega', info: '52 años', alerta: '', ult: '10/08/2026 · Consulta' }
  ];

  // ---------- Expediente del paciente: las fichas que sus especialistas llenaron en cada cita ----------
  // Fichas de ejemplo de la cuenta de paciente del prototipo, armadas con las mismas plantillas que usan los profesionales.
  // Los valores se escriben por etiqueta del campo; los ids son fijos para recordar cuáles ya abrió el paciente.
  var FOTOS = {
    'Dra. Lucía Herrera Solís': 'img/pro-lucia-herrera.jpg', 'Lic. Andrés Vargas Rojas': 'img/pro-andres-vargas.jpg',
    'Dra. Valeria Mora': 'img/pro-valeria-mora.jpg', 'Dra. Valeria Mora Quesada': 'img/pro-valeria-mora.jpg'
  };
  function ejemplo(id, sugerida, datos, val) {
    var s = SUGERIDAS.filter(function (x) { return x.id === sugerida; })[0], campos = copiar(s.campos), valores = {};
    campos.forEach(function (c, i) { c.id = id + '-' + i; if (val[c.etiqueta] != null) valores[c.id] = val[c.etiqueta]; });
    return Object.assign({ id: id, estado: 'Guardada', ejemplo: true, plantillaId: sugerida, plantillaNombre: s.nombre, campos: campos, valores: valores, archivos: [] }, datos);
  }
  var LUCIA = { profesional: 'Dra. Lucía Herrera Solís', especialidad: 'Cardiología', lugar: 'Clínica Bolonia · Managua' };
  var ANDRES = { profesional: 'Lic. Andrés Vargas Rojas', especialidad: 'Fisioterapia Deportiva', lugar: 'Centro de Rehabilitación Santa Fe · Managua' };
  var VALERIA = { profesional: 'Dra. Valeria Mora Quesada', especialidad: 'Anestesia Pediátrica', lugar: 'Centro Médico Alameda · Masaya' };
  function de(pro, o) { return Object.assign({}, pro, o); }
  var EXPEDIENTE = [
    ejemplo('ej-mi-5', 's-fisio', de(ANDRES, { pacienteKey: 'mi', pacienteNombre: 'Mariana López', fecha: '23/09/2026', hora: '9:00 a. m.', nueva: true, archivos: ['Rutina de ejercicios.pdf'] }), {
      'Zonas afectadas y tratadas': { 'f-hombro-d': 'dolor', 'b-hombro-d': 'trat' }, 'Dolor': 3,
      'Movilidad y fuerza': 'Eleva el brazo derecho completo, con una molestia leve al final del movimiento. Fuerza del hombro: 4 de 5.',
      'Técnicas aplicadas': ['Terapia manual', 'Ejercicio terapéutico', 'Vendaje'],
      'Ejercicios para la casa': 'Rotación externa con banda elástica: 3 series de 12, mañana y noche. Estiramiento de pectoral, 30 segundos por lado. Hielo 15 minutos si hay dolor.',
      'Sesión': '4 de 6', 'Próxima sesión': '2026-10-07' }),
    ejemplo('ej-mi-4', 's-consulta', de(LUCIA, { pacienteKey: 'mi', pacienteNombre: 'Mariana López', fecha: '23/09/2026', hora: '7:30 a. m.', nueva: true, plantillaNombre: 'Control cardiológico', archivos: ['Electrocardiograma.pdf', 'Orden de Holter 24 h.pdf'] }), {
      'Motivo de consulta': 'Palpitaciones ocasionales por la noche y control de la presión arterial.',
      'Presión': '118/76', 'Frec. cardíaca': 72, 'Temperatura': 36.5, 'SpO₂': 98,
      'Antecedentes relevantes': 'Alergia a la penicilina. Madre con hipertensión arterial.',
      'Examen físico y evolución': 'Ritmo cardíaco regular, sin soplos. Electrocardiograma dentro de lo normal.',
      'Diagnóstico': 'Palpitaciones benignas, en estudio', 'Próximo control': '2026-09-30',
      'Plan e indicaciones': 'Usar el Holter de 24 horas antes del próximo control. Caminar 30 minutos, 5 días por semana. Bajar el café a una taza al día.' }),
    ejemplo('ej-mi-3', 's-fisio', de(ANDRES, { pacienteKey: 'mi', pacienteNombre: 'Mariana López', fecha: '11/09/2026', hora: '9:00 a. m.' }), {
      'Zonas afectadas y tratadas': { 'f-hombro-d': 'dolor', 'b-hombro-d': 'trat' }, 'Dolor': 4,
      'Movilidad y fuerza': 'Eleva el brazo derecho hasta 150°. Todavía molesta al cargar peso por encima del hombro.',
      'Técnicas aplicadas': ['Terapia manual', 'Ultrasonido', 'Ejercicio terapéutico'],
      'Ejercicios para la casa': 'Rotación externa con banda elástica: 3 series de 10. Péndulos de hombro, 2 minutos.',
      'Sesión': '3 de 6', 'Próxima sesión': '2026-09-15' }),
    ejemplo('ej-mi-2', 's-fisio', de(ANDRES, { pacienteKey: 'mi', pacienteNombre: 'Mariana López', fecha: '02/09/2026', hora: '9:00 a. m.' }), {
      'Zonas afectadas y tratadas': { 'f-hombro-d': 'dolor', 'b-hombro-d': 'trat' }, 'Dolor': 5,
      'Movilidad y fuerza': 'Mejora la movilidad del hombro derecho. Se agregan ejercicios con banda elástica.',
      'Técnicas aplicadas': ['Masaje', 'Electroterapia', 'Ejercicio terapéutico'],
      'Ejercicios para la casa': 'Péndulos de hombro, 2 minutos, 3 veces al día. Banda elástica suave: 2 series de 10.',
      'Sesión': '2 de 6', 'Próxima sesión': '2026-09-11' }),
    ejemplo('ej-mi-1', 's-fisio', de(ANDRES, { pacienteKey: 'mi', pacienteNombre: 'Mariana López', fecha: '19/08/2026', hora: '9:00 a. m.', plantillaNombre: 'Evaluación de fisioterapia' }), {
      'Zonas afectadas y tratadas': { 'f-hombro-d': 'dolor', 'f-brazo-d': 'lim' }, 'Dolor': 6,
      'Movilidad y fuerza': 'Dolor en el hombro derecho al levantar el brazo. Eleva hasta 120°. Fuerza del hombro: 3 de 5. Plan de 6 sesiones.',
      'Técnicas aplicadas': ['Terapia manual', 'Electroterapia'],
      'Ejercicios para la casa': 'Péndulos de hombro, 2 minutos, 3 veces al día. No cargar peso con el brazo derecho.',
      'Sesión': '1 de 6', 'Próxima sesión': '2026-09-02' }),
    ejemplo('ej-sofia-1', 's-pre', de(VALERIA, { pacienteKey: 'sofia', pacienteNombre: 'Sofía López', fecha: '21/09/2026', hora: '10:00 a. m.' }), {
      'Antecedentes': 'Sana, vacunas al día y sin alergias conocidas. Cirugía programada: extracción de amígdalas.',
      'ASA': 'I', 'Vía aérea (Mallampati)': 'I', 'Ayuno': 6,
      'Indicaciones': 'Apta para sedación. Ayuno de 6 horas antes del procedimiento (agua hasta 2 horas antes). Puede traer su peluche favorito.' })
  ];
  function momento(a) {
    var f = String(a.fecha || '').split('/'), h = /(\d+):(\d+)\s*([ap])/.exec(a.hora || '') || [0, 0, 0, 'a'];
    return new Date(+f[2], +f[1] - 1, +f[0], (+h[1] % 12) + (h[3] === 'p' ? 12 : 0), +h[2]).getTime();
  }
  // Fichas de un paciente (o de toda la cuenta si no se indica), de la más reciente a la más antigua:
  // las que guardaron los profesionales en este navegador + las de ejemplo
  function expediente(who) {
    var l = atenciones().filter(function (a) { return a.estado === 'Guardada'; }).concat(EXPEDIENTE);
    if (who) l = l.filter(function (a) { return a.pacienteKey === who; });
    l.forEach(function (a) { if (!a.foto) a.foto = FOTOS[a.profesional] || ''; });
    return l.sort(function (x, y) { return momento(y) - momento(x); });
  }

  // ---------- Formulario a partir de una plantilla ----------
  var CSS = '.fg2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.fg2 .full{grid-column:1/-1}' +
    '.f-tit{grid-column:1/-1;margin:6px 0 -6px;padding-top:16px;border-top:1px solid var(--br2);font-size:16px}.fg2>.f-tit:first-child{border-top:0;padding-top:0;margin-top:0}' +
    '.f-unit{position:relative;display:flex;align-items:center}.f-unit input{width:100%;padding-right:72px}.f-unit span{position:absolute;right:16px;font-size:14px;color:var(--mut);pointer-events:none}' +
    '.f-opts{display:flex;flex-wrap:wrap;gap:8px}.f-opts label{cursor:pointer;position:relative}.f-opts input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}' +
    '.f-opts span{min-width:42px;height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--br);display:inline-flex;align-items:center;justify-content:center;font-size:14px;font-weight:600;color:var(--navy);transition:background .15s,border-color .15s}' +
    '.f-opts label:hover span{background:var(--bg2)}.f-opts input:checked+span{background:var(--mint);border-color:var(--mint);color:#083048}.f-opts input:focus-visible+span{outline:2px solid var(--teal);outline-offset:2px}' +
    '.f-req{color:var(--teal)}.f-det{display:flex;flex-direction:column}.f-det h4{margin:16px 0 2px;font-size:14px;color:var(--navy)}.f-det .kv:first-child{border-top:0}' +
    '.f-det .blk{padding:12px 14px;border-radius:14px;background:var(--bg2);font-size:14px;line-height:22px;margin:6px 0;white-space:pre-wrap}.f-det .blk b{display:block;color:var(--navy);margin-bottom:2px}';

  CSS += '.mapa{display:flex;flex-direction:column;gap:12px;padding:14px;border:1px solid var(--br);border-radius:16px;background:var(--bg)}' +
    '.mapa-tools{display:flex;flex-wrap:wrap;align-items:flex-start;gap:10px 18px}.mapa-tools .gr{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.mapa-tools .gr>small{color:var(--mut);font-size:12px;font-weight:700;margin-right:2px}' +
    '.mapa-tools button{height:34px;padding:0 12px;border-radius:999px;border:1px solid var(--br);background:#0D4963;color:var(--navy);font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:7px;cursor:pointer}' +
    '.mapa-tools button:hover{background:var(--bg2)}.mapa-tools button[aria-pressed="true"]{background:var(--bg2);border-color:var(--navy);font-weight:700}' +
    '.mapa-tools .dot{width:12px;height:12px;border-radius:4px;border:1.5px solid var(--br);flex-shrink:0}' +
    '.dot.caries,.dot.dolor,.dot.ext{background:#E5484F;border-color:#E5484F}.dot.rest,.dot.endo,.dot.cor,.dot.imp,.dot.aus{background:#2F7DE2;border-color:#2F7DE2}.dot.trat{background:#ADFEC1;border-color:#ADFEC1}.dot.lim{background:#F2B545;border-color:#F2B545}' +
    '.mapa-sc{overflow-x:auto}.mapa-svg{display:block;width:100%;min-width:640px;max-width:780px;margin:0 auto}.mapa-svg.cuerpo{min-width:0;max-width:520px}' +
    '.mapa-svg g[role="button"],.mapa-svg [data-sf]{cursor:pointer;outline:none}' +
    '.mapa-svg text{font-family:inherit;pointer-events:none}.mapa-svg .num{fill:var(--mut);font-size:12px;font-weight:600;text-anchor:middle}.mapa-svg .cap{fill:var(--mut);font-size:12px;font-weight:700;text-anchor:middle}.mapa-svg .mid{stroke:var(--br);stroke-width:1.5}' +
    '.mapa-svg .cor{fill:#F5F0E6;stroke:#8C8A82;stroke-width:1.2;stroke-linejoin:round}.mapa-svg .rz{fill:#E6DDCB;stroke:#8C8A82;stroke-width:1.2;stroke-linejoin:round}' +
    '.mapa-svg .sf{fill:#F5F0E6;stroke:#6F6D66;stroke-width:1;stroke-linejoin:round;transition:fill .12s}.mapa-svg .sf:hover{fill:#D7E9EE}' +
    '.mapa-svg .sf[data-s="caries"]{fill:#E5484F}.mapa-svg .sf[data-s="rest"]{fill:#2F7DE2}' +
    '.mapa-svg .mk{fill:none;stroke:#2F7DE2;stroke-width:2.4;stroke-linecap:round;pointer-events:none}.mapa-svg .mk.rojo{stroke:#E5484F}.mapa-svg .mk.sol{fill:#2F7DE2;stroke:none}' +
    '.mapa-svg .glow{fill:#ADFEC1;fill-opacity:.28;stroke:#ADFEC1;stroke-width:1.5;stroke-dasharray:4 3}' +
    '.mapa-svg [data-t].tn .num{fill:#ADFEC1}.mapa-svg .dd:focus-visible .cor,.mapa-svg .dd:focus-visible .rz{stroke:var(--navy);stroke-width:2.2}' +
    '.mapa-svg .dd:hover .cor{fill:#E4EEF0}.mapa-svg .dd.off{opacity:.35}' +
    '.mapa-svg .silu{fill:none;stroke:var(--mut);stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}.mapa-svg .zs{fill:var(--bg2);stroke:var(--mut);stroke-opacity:.55;stroke-width:1;transition:fill .15s}' +
    '.mapa-svg g[role="button"]:hover .zs{fill:var(--br)}.mapa-svg g[role="button"]:focus-visible .zs{stroke:var(--navy);stroke-opacity:1;stroke-width:2.4}' +
    '.mapa-svg [data-s="dolor"] .zs{fill:#E5484F;fill-opacity:.82}.mapa-svg [data-s="trat"] .zs{fill:#ADFEC1;fill-opacity:.9}.mapa-svg [data-s="lim"] .zs{fill:#F2B545;fill-opacity:.88}' +
    '.mapa-svg .det{fill:none;stroke:var(--mut);stroke-opacity:.55;stroke-width:1.1;stroke-linecap:round;pointer-events:none}' +
    '.mapa-pie{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.mapa-lim{flex-shrink:0;height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--br);background:#0D4963;color:var(--navy);font-size:14px;font-weight:600;cursor:pointer}.mapa-lim:hover{background:var(--bg2)}' +
    '.mapa-res{font-size:14px;color:var(--mut);line-height:20px}.mapa-res b{color:var(--navy)}.mapa-hint{font-size:12px;color:var(--mut)}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  // ---------- Mapas: odontograma y cuerpo (marcar qué dientes, superficies o zonas se trabajaron) ----------
  // Odontograma: dientes anatómicos con el cuadro de 5 superficies (oclusal, vestibular, palatino/lingual, mesial, distal)
  // y la convención habitual: rojo = patología, azul = tratamiento realizado.
  // v (valor) = { "16": { s: { o: 'caries', m: 'rest' }, t: 'endo', w: 1 } }   s = superficies, t = diente completo, w = en tratamiento hoy
  var PINCELES = {
    odontograma: [['caries', 'Caries', 's'], ['rest', 'Restauración', 's'], ['endo', 'Endodoncia', 't'], ['cor', 'Corona', 't'], ['imp', 'Implante', 't'], ['ext', 'Extracción indicada', 't'], ['aus', 'Ausente', 't'], ['trat', 'En tratamiento hoy', 'w']],
    cuerpo: [['dolor', 'Dolor', 'z'], ['trat', 'Zona tratada', 'z'], ['lim', 'Limitación', 'z']]
  };
  var SUPERF = { o: 'Oclusal', v: 'Vestibular', m: 'Mesial', d: 'Distal' };
  function nombrePincel(tipo, k) { return PINCELES[tipo].filter(function (p) { return p[0] === k; })[0][1]; }
  function clasePincel(tipo, k) { return PINCELES[tipo].filter(function (p) { return p[0] === k; })[0][2]; }
  function esMapa(t) { return t === 'odontograma' || t === 'cuerpo'; }

  function tipoDiente(t, den) { var d = t % 10; return d === 1 ? 'i1' : d === 2 ? 'i2' : d === 3 ? 'can' : den === 'n' ? 'mol' : d <= 5 ? 'pre' : 'mol'; }
  function rango(a, b) { var r = []; for (var i = a; a < b ? i <= b : i >= b; a < b ? i++ : i--) r.push(i); return r; }
  // Siluetas (cuello en y=0, corona hacia abajo, raíces hacia arriba) como en un dibujo anatómico
  var DIENTE = {
    i1: { w: 26, cor: 'M-11 0C-13 11-13 23-9.5 29Q0 32.5 9.5 29C13 23 13 11 11 0Z', rz: ['M-8 0C-7.5 -14-3.5 -30 0 -38C3.5 -30 7.5 -14 8 0Z'], fis: '' },
    i2: { w: 22, cor: 'M-9.5 0C-11 10-11 21-8 27Q0 30.5 8 27C11 21 11 10 9.5 0Z', rz: ['M-6.5 0C-6 -14-3 -30 0 -37C3 -30 6 -14 6.5 0Z'], fis: '' },
    can: { w: 24, cor: 'M-10.5 0C-12.5 9-11 19-6 25Q-2 30 0 34Q2 30 6 25C11 19 12.5 9 10.5 0Z', rz: ['M-7.5 0C-7 -16-3 -34 0 -44C3 -34 7 -16 7.5 0Z'], fis: '' },
    pre: { w: 26, cor: 'M-11.5 0C-13.5 10-12.5 21-8.5 26Q-4.5 23.5 0 26.5Q4.5 23.5 8.5 26C12.5 21 13.5 10 11.5 0Z', rz: ['M-8 0C-7.5 -14-3.5 -28 0 -36C3.5 -28 7.5 -14 8 0Z'], fis: 'M-4 9Q0 14 4 9' },
    mol: { w: 38, cor: 'M-17 0C-20.5 9-19.5 20-15 26Q-10 23 -5.5 26.5Q0 22.5 5.5 26.5Q10 23 15 26C19.5 20 20.5 9 17 0Z', rz: ['M-16 0C-17 -13-15 -26-11.5 -33C-8 -25-6.5 -12-5.5 0Z', 'M16 0C17 -13 15 -26 11.5 -33C8 -25 6.5 -12 5.5 0Z', 'M-4.5 0C-4.5 -13-1.5 -24 0 -29C1.5 -24 4.5 -13 4.5 0Z'], fis: 'M-9 8Q0 13 9 8M0 5V19' }
  };
  var SQ = { c: '9,9 19,9 19,19 9,19', t: '0,0 28,0 19,9 9,9', b: '0,28 28,28 19,19 9,19', l: '0,0 9,9 9,19 0,28', r: '28,0 28,28 19,19 19,9' };
  var SQ_POS = ['c', 't', 'b', 'l', 'r'];
  // Qué superficie queda en cada posición del cuadro (la mesial siempre mira hacia la línea media)
  function mapaSup(sup, izqImg) {
    return { c: 'o', t: sup ? 'v' : 'l', b: sup ? 'l' : 'v', l: izqImg ? 'd' : 'm', r: izqImg ? 'm' : 'd' };
  }
  function nombreSupDiente(t, f) { var arc = (t >= 11 && t <= 28) || (t >= 51 && t <= 65); return f === 'l' ? (arc ? 'Palatino' : 'Lingual') : SUPERF[f]; }
  function diente(t, cx, sup, d, den, izqImg) {
    var k = tipoDiente(t, den), D = DIENTE[k], estados = d || {}, neck = sup ? 62 : 232, sqY = sup ? 100 : 166, st = estados.s || {}, tt = estados.t, mp = mapaSup(sup, izqImg);
    var lowSc = !sup && (k === 'i1' || k === 'i2') ? ' scale(.84 1)' : '';
    var marcas = '', root = D.rz.map(function (r) { return '<path class="rz" d="' + r + '"/>'; }).join('');
    if (tt === 'imp') root = '<rect class="mk sol" x="-4" y="-36" width="8" height="35" rx="1.5"/><path class="mk" d="M-6 -30H6M-6 -23H6M-6 -16H6M-6 -9H6" style="stroke-width:1.6"/>';
    if (tt === 'endo') marcas += '<path class="mk" d="M0 -3V-' + (k === 'can' ? 38 : 31) + '"/>';
    if (tt === 'cor') marcas += '<ellipse class="mk" cx="0" cy="14" rx="' + (D.w / 2 + 3) + '" ry="19"/>';
    var x = '<path class="mk ' + (tt === 'ext' ? 'rojo' : '') + '" d="M-' + (D.w / 2) + ' -30L' + (D.w / 2) + ' 28M' + (D.w / 2) + ' -30L-' + (D.w / 2) + ' 28"/>';
    var nom = 'Diente ' + t, info = [];
    Object.keys(st).forEach(function (f) { info.push(nombreSupDiente(t, f) + ': ' + nombrePincel('odontograma', st[f]).toLowerCase()); });
    if (tt) info.push(nombrePincel('odontograma', tt).toLowerCase()); if (estados.w) info.push('en tratamiento hoy');
    var aria = nom + (info.length ? ', ' + info.join(', ') : '');
    var cuadro = SQ_POS.map(function (pos) {
      var f = mp[pos], sv = st[f];
      return '<polygon class="sf" points="' + SQ[pos] + '" data-t="' + t + '" data-sf="' + f + '" data-s="' + (sv || '') + '"><title>' + nom + ' · ' + nombreSupDiente(t, f) + (sv ? ': ' + nombrePincel('odontograma', sv).toLowerCase() : '') + '</title></polygon>';
    }).join('');
    var glow = estados.w ? '<rect class="glow" x="' + (cx - 21) + '" y="' + (sup ? 20 : 160) + '" width="42" height="' + (sup ? 114 : 114) + '" rx="10"/>' : '';
    return '<g class="dz' + (estados.w ? ' tn' : '') + '" data-t="' + t + '">' + glow +
      '<g class="dd' + (tt === 'aus' ? ' off' : '') + '" role="button" tabindex="0" data-t="' + t + '" aria-label="' + aria + '" aria-describedby="tec-ayuda">' +
        '<rect x="' + (cx - 21) + '" y="' + (sup ? 22 : 196) + '" width="42" height="' + (sup ? 74 : 74) + '" fill="transparent"/>' +
        '<g transform="translate(' + cx + ' ' + neck + ')' + (sup ? '' : ' scale(1 -1)') + lowSc + '">' + root + '<path class="cor" d="' + D.cor + '"/>' + (D.fis && !tt ? '<path class="det" d="' + D.fis + '"/>' : '') + marcas + ((tt === 'aus' || tt === 'ext') ? x : '') + '</g></g>' +
      '<g transform="translate(' + (cx - 14) + ' ' + sqY + ')">' + cuadro + '</g>' +
      '<text class="num" x="' + cx + '" y="' + (sup ? 15 : 290) + '">' + t + '</text></g>';
  }
  function odontoSvg(den, val) {
    var n = den === 'n', up = n ? rango(55, 51).concat(rango(61, 65)) : rango(18, 11).concat(rango(21, 28)), lo = n ? rango(85, 81).concat(rango(71, 75)) : rango(48, 41).concat(rango(31, 38));
    var CW = 46, W = 760, x0 = (W - up.length * CW) / 2, half = up.length / 2;
    var s = '<svg class="mapa-svg" viewBox="0 0 760 304" role="group" aria-label="Odontograma ' + (n ? 'de dentición infantil' : 'de dentición adulta') + '">';
    s += '<line class="mid" x1="380" y1="6" x2="380" y2="298"/><line class="mid" x1="10" y1="148" x2="750" y2="148"/>' +
      '<text class="cap" x="52" y="143">Derecha</text><text class="cap" x="708" y="143">Izquierda</text>';
    up.forEach(function (t, i) { s += diente(t, x0 + CW * i + CW / 2, true, val[t], den, i < half); });
    lo.forEach(function (t, i) { s += diente(t, x0 + CW * i + CW / 2, false, val[t], den, i < half); });
    return s + '</svg>';
  }

  // Cuerpo: silueta humana de frente y de espalda con las zonas recortadas dentro de ella (como las hojas de evaluación de fisioterapia)
  var CONTORNO = 'M100 4C113 4 122 15 122 30C122 44 116 56 107 61C107 66 108 70 108 74C122 77 140 80 150 89C160 93 166 104 166 118C167 132 168 144 170 156C173 172 177 192 182 210C186 218 190 232 188 244C187 252 180 254 177 248C174 238 171 226 168 216C165 200 160 184 157 168C154 154 153 138 152 124C150 112 146 104 144 100C143 126 140 148 138 168C137 182 143 196 146 214C148 240 143 268 139 304C137 320 140 336 139 352C138 372 136 388 135 398C140 402 146 408 144 414L116 414C113 410 112 404 112 396C112 384 114 366 113 346C112 330 112 318 110 304C107 268 103 236 100 214';
  var ESPEJO = 'translate(200 0) scale(-1 1)';
  // [clave, etiqueta frente, etiqueta espalda, polígono (lado derecho de la imagen) o null si es central]
  var Z_CENTRO = [['torsoA', 'Pecho', 'Espalda alta', '56,78 144,78 144,132 56,132'], ['torsoB', 'Abdomen', 'Zona lumbar', '56,132 144,132 144,182 56,182'], ['pelvis', 'Pelvis', 'Glúteos', '56,182 144,182 150,224 50,224'],
    ['cabeza', 'Cabeza', 'Cabeza (nuca)', '60,0 140,0 140,60 60,60'], ['cuello', 'Cuello', 'Cervical', '82,60 118,60 118,80 82,80']];
  var Z_PAR = [['hombro', 'Hombro', 'Hombro (posterior)', '122,76 174,76 174,112 146,112 146,100 122,100'], ['brazo', 'Brazo', 'Brazo (posterior)', '146,112 180,112 180,156 146,156'],
    ['antebrazo', 'Antebrazo', 'Antebrazo (posterior)', '146,156 190,156 190,210 146,210'], ['mano', 'Mano', 'Mano (dorso)', '160,210 196,210 196,262 160,262'],
    ['muslo', 'Muslo', 'Muslo (posterior)', '100,222 160,222 160,306 100,306'], ['rodilla', 'Rodilla', 'Detrás de la rodilla', '100,306 160,306 160,336 100,336'],
    ['pierna', 'Pierna', 'Pantorrilla', '100,336 160,336 160,396 100,396'], ['pie', 'Pie', 'Talón y planta', '100,396 160,396 160,420 100,420']];
  var CUERPO = [], CUERPO_ETQ = {};
  ['f', 'b'].forEach(function (v) {
    var i = v === 'f' ? 1 : 2;
    Z_CENTRO.forEach(function (z) { CUERPO.push({ id: v + '-' + z[0], label: z[i], pts: z[3], v: v, espejo: false }); });
    Z_PAR.forEach(function (z) {
      // De frente, la mitad derecha de la imagen es el lado izquierdo del paciente; de espalda, el derecho
      CUERPO.push({ id: v + '-' + z[0] + '-' + (v === 'f' ? 'i' : 'd'), label: z[i] + (v === 'f' ? ' izq.' : ' der.'), pts: z[3], v: v, espejo: false });
      CUERPO.push({ id: v + '-' + z[0] + '-' + (v === 'f' ? 'd' : 'i'), label: z[i] + (v === 'f' ? ' der.' : ' izq.'), pts: z[3], v: v, espejo: true });
    });
  });
  CUERPO.forEach(function (z) { CUERPO_ETQ[z.id] = z.label; });
  var ORDEN_Z = ['torsoA', 'torsoB', 'pelvis', 'muslo', 'rodilla', 'pierna', 'pie', 'hombro', 'brazo', 'antebrazo', 'mano', 'cabeza', 'cuello'];
  function cuerpoSvg(val, uid) {
    var s = '<svg class="mapa-svg cuerpo" viewBox="0 0 440 436" role="group" aria-label="Mapa del cuerpo, de frente y de espalda"><defs>';
    ['f', 'b'].forEach(function (v) { s += '<clipPath id="cp-' + uid + v + '"><path d="' + CONTORNO + 'L100 4Z"/><path d="' + CONTORNO + 'L100 4Z" transform="' + ESPEJO + '"/></clipPath>'; });
    s += '<linearGradient id="sh-' + uid + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".10"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs>';
    ['f', 'b'].forEach(function (v) {
      s += '<g transform="translate(' + (v === 'f' ? 0 : 240) + ' 0)">';
      s += '<g clip-path="url(#cp-' + uid + v + ')">';
      CUERPO.filter(function (z) { return z.v === v; }).sort(function (a, b) { return ORDEN_Z.indexOf(a.id.split('-')[1]) - ORDEN_Z.indexOf(b.id.split('-')[1]); }).forEach(function (z) {
        var e = val[z.id], lab = e ? z.label + ': ' + nombrePincel('cuerpo', e).toLowerCase() : z.label;
        s += '<g role="button" tabindex="0" data-z="' + z.id + '" data-s="' + (e || '') + '" aria-pressed="' + !!e + '" aria-label="' + lab + '"><title>' + lab + '</title><polygon class="zs" points="' + z.pts + '"' + (z.espejo ? ' transform="' + ESPEJO + '"' : '') + '/></g>';
      });
      s += '<rect x="58" y="0" width="84" height="424" fill="url(#sh-' + uid + ')" style="pointer-events:none"/></g>';
      // Contorno y detalles anatómicos (no son zonas)
      s += '<path class="silu" fill="none" d="' + CONTORNO + '"/><path class="silu" fill="none" d="' + CONTORNO + '" transform="' + ESPEJO + '"/>';
      if (v === 'f') s += '<path class="det" d="M100 80V190M88 84Q100 90 112 84M72 96Q86 90 98 96M128 96Q114 90 102 96M94 120Q100 124 106 120"/><ellipse class="det" cx="100" cy="166" rx="2" ry="3"/><path class="det" d="M90 70H110M92 24Q100 28 108 24M94 40Q100 44 106 40"/><path class="det" d="M118 316Q112 322 118 328M82 316Q88 322 82 328" transform="translate(0 0)"/>';
      else s += '<path class="det" d="M100 66V196M80 90Q92 112 100 100Q108 112 120 90M92 150H108M94 196Q100 202 106 196"/><path class="det" d="M92 40Q100 44 108 40"/>';
      s += '<text class="cap" x="100" y="432">' + (v === 'f' ? 'Frente' : 'Espalda') + '</text></g>';
    });
    return s + '</svg>';
  }

  // Texto de lo marcado (resumen en pantalla y detalle guardado)
  function listaMapa(tipo, val) {
    var out = [];
    if (!val || typeof val !== 'object') return out;
    var ks = Object.keys(val);
    if (tipo === 'cuerpo') {
      PINCELES.cuerpo.forEach(function (p) { var l = ks.filter(function (k) { return val[k] === p[0]; }).map(function (k) { return CUERPO_ETQ[k]; }); if (l.length) out.push([p[1], l.join(', ')]); });
      return out;
    }
    ks.sort(function (a, b) { return a - b; }).forEach(function (k) {
      var d = val[k], parts = [];
      Object.keys(d.s || {}).forEach(function (f) { parts.push(nombreSupDiente(+k, f) + ' ' + nombrePincel('odontograma', d.s[f]).toLowerCase()); });
      if (d.t) parts.push(nombrePincel('odontograma', d.t).toLowerCase());
      if (d.w) parts.push('en tratamiento hoy');
      if (parts.length) out.push(['Diente ' + k, parts.join(', ')]);
    });
    return out;
  }
  function textoMapa(tipo, val) { return listaMapa(tipo, val).map(function (x) { return tipo === 'cuerpo' ? x[0] + ': ' + x[1] : x[0] + ' (' + x[1] + ')'; }).join(' · '); }
  function resumenMapa(tipo, val) {
    var l = listaMapa(tipo, val);
    if (!l.length) return tipo === 'odontograma' ? 'Elige un estado y toca el diente o una de las 5 superficies de su cuadro.' : 'Elige un estado y toca la zona del cuerpo.';
    return l.map(function (x) { return '<b>' + esc(x[0]) + '</b>' + (tipo === 'cuerpo' ? ': ' : ' · ') + esc(x[1]); }).join('<br>');
  }
  function vacio(d) { return !(d.t || d.w || Object.keys(d.s || {}).length); }
  function mapaHtml(c, val, id) {
    var v = val && typeof val === 'object' && !Array.isArray(val) ? val : {}, odo = c.tipo === 'odontograma', pin = PINCELES[c.tipo];
    function boton(p, i) { return '<button type="button" data-brush="' + p[0] + '" aria-pressed="' + (i === 0) + '"><span class="dot ' + p[0] + '"></span>' + p[1] + '</button>'; }
    var tools = '<div class="mapa-tools">' + (odo
      ? '<div class="gr" role="group" aria-label="Superficie del diente"><small>Superficie</small>' + boton(pin[0], 0) + boton(pin[1], 1) + '</div>' +
        '<div class="gr" role="group" aria-label="Diente completo"><small>Diente completo</small>' + [2, 3, 4, 5, 6].map(function (i) { return boton(pin[i], i); }).join('') + '</div>' +
        '<div class="gr" role="group" aria-label="Hoy"><small>Hoy</small>' + boton(pin[7], 7) + '</div>' +
        '<div class="gr" role="group" aria-label="Dentición"><small>Dentición</small><button type="button" data-den="a" aria-pressed="true">Adulto</button><button type="button" data-den="n" aria-pressed="false">Niño</button></div>'
      : '<div class="gr" role="group" aria-label="Marcar como"><small>Marcar como</small>' + pin.map(boton).join('') + '</div>') + '</div>';
    return '<div class="mapa" id="' + id + '" role="group" aria-labelledby="' + id + '-l" data-c="' + c.id + '" data-kind="' + c.tipo + '" data-den="a" data-brush="' + pin[0][0] + '" data-val="' + esc(JSON.stringify(v)) + '">' + tools +
      '<div class="mapa-sc">' + (odo ? odontoSvg('a', v) : cuerpoSvg(v, id)) + '</div>' +
      (odo ? '<span class="mapa-hint" id="tec-ayuda">Con el teclado: Tab hasta el diente y pulsa O, V, L, M o D para marcar una superficie, o Enter para el diente completo.</span>' : '') +
      '<div class="mapa-pie"><div class="mapa-res" aria-live="polite">' + resumenMapa(c.tipo, v) + '</div><button type="button" class="mapa-lim" data-clear>Limpiar</button></div>' +
      (c.ayuda ? '<small style="color:var(--mut)">' + esc(c.ayuda) + '</small>' : '') + '</div>';
  }
  function repintarMapa(box) {
    var kind = box.getAttribute('data-kind'), val = JSON.parse(box.getAttribute('data-val') || '{}'), den = box.getAttribute('data-den');
    box.querySelector('.mapa-sc').innerHTML = kind === 'odontograma' ? odontoSvg(den, val) : cuerpoSvg(val, box.id);
    box.querySelector('.mapa-res').innerHTML = resumenMapa(kind, val);
    Array.prototype.forEach.call(box.querySelectorAll('[data-brush]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-brush') === box.getAttribute('data-brush')); });
    Array.prototype.forEach.call(box.querySelectorAll('[data-den]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-den') === den); });
  }
  function aplicar(box, val, sel) {
    var kind = box.getAttribute('data-kind'), brush = box.getAttribute('data-brush');
    if (kind === 'cuerpo') { if (val[sel.z] === brush) delete val[sel.z]; else val[sel.z] = brush; return true; }
    var d = val[sel.t] = val[sel.t] || {}, cl = clasePincel(kind, brush);
    if (cl === 's') {
      if (!sel.f) { if (vacio(d)) delete val[sel.t]; return 'Para ' + nombrePincel(kind, brush).toLowerCase() + ' toca una de las 5 superficies del cuadro del diente.'; }
      d.s = d.s || {}; if (d.s[sel.f] === brush) delete d.s[sel.f]; else d.s[sel.f] = brush;
    } else if (cl === 't') { if (d.t === brush) delete d.t; else d.t = brush; }
    else { if (d.w) delete d.w; else d.w = 1; }
    if (vacio(d)) delete val[sel.t];
    return true;
  }
  function accionMapa(el, letra) {
    var box = el.closest('.mapa'); if (!box) return false;
    var val = JSON.parse(box.getAttribute('data-val') || '{}'), foco = null, msg = true;
    if (el.hasAttribute('data-brush')) box.setAttribute('data-brush', el.getAttribute('data-brush'));
    else if (el.hasAttribute('data-den')) box.setAttribute('data-den', el.getAttribute('data-den'));
    else if (el.hasAttribute('data-clear')) val = {};
    else if (el.hasAttribute('data-z')) { foco = el.getAttribute('data-z'); msg = aplicar(box, val, { z: foco }); }
    else { foco = el.getAttribute('data-t'); msg = aplicar(box, val, { t: foco, f: el.getAttribute('data-sf') || letra || null }); }
    box.setAttribute('data-val', JSON.stringify(val));
    repintarMapa(box);
    if (typeof msg === 'string') box.querySelector('.mapa-res').innerHTML = esc(msg);
    if (foco) { var g = box.querySelector('.dd[data-t="' + foco + '"],[data-z="' + foco + '"]'); if (g) g.focus(); }
    return true;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('.mapa [data-sf],.mapa .dd,.mapa [data-z],.mapa [data-brush],.mapa [data-den],.mapa [data-clear]') : null;
    if (t) accionMapa(t);
  });
  document.addEventListener('keydown', function (e) {
    var t = e.target.closest ? e.target.closest('.mapa g[role="button"]') : null;
    if (!t) return;
    var k = e.key.toLowerCase();
    if (t.classList.contains('dd') && 'ovlmd'.indexOf(k) > -1 && k.length === 1) { e.preventDefault(); accionMapa(t, k); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); accionMapa(t); }
  });

  function campoHtml(c, val, pre) {
    var id = (pre || 'fc') + '-' + c.id, full = c.ancho === 'full' || c.tipo === 'parrafo' || c.tipo === 'casillas' || c.tipo === 'escala';
    if (c.tipo === 'titulo') return '<h3 class="f-tit">' + esc(c.etiqueta) + '</h3>';
    var lab = esc(c.etiqueta) + (c.req ? ' <span class="f-req" aria-hidden="true">*</span>' : ''), inner, v = val == null ? '' : val;
    if (esMapa(c.tipo)) return '<div class="field full"><span id="' + id + '-l" style="font-size:14px;font-weight:700;color:var(--navy)">' + lab + '</span>' + mapaHtml(c, v, id) + '</div>';
    var ph = esc(c.ayuda || '');
    if (c.tipo === 'parrafo') inner = '<textarea id="' + id + '" data-c="' + c.id + '" placeholder="' + ph + '">' + esc(v) + '</textarea>';
    else if (c.tipo === 'texto' || c.tipo === 'numero' || c.tipo === 'fecha') {
      var inp = '<input id="' + id + '" data-c="' + c.id + '" type="' + (c.tipo === 'numero' ? 'number" step="any' : c.tipo === 'fecha' ? 'date' : 'text') + '" placeholder="' + ph + '" value="' + esc(v) + '">';
      inner = c.unidad && c.tipo !== 'fecha' ? '<div class="f-unit">' + inp + '<span>' + esc(c.unidad) + '</span></div>' : inp;
    } else if (c.tipo === 'opciones') {
      inner = '<select id="' + id + '" data-c="' + c.id + '"><option value="">Selecciona…</option>' + c.opciones.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    } else if (c.tipo === 'casillas') {
      var vs = Array.isArray(v) ? v : [];
      return '<fieldset class="field full" style="border:0;padding:0;margin:0;min-width:0"><legend style="padding:0;margin-bottom:8px;font-size:14px;font-weight:700;color:var(--navy)">' + lab + '</legend><div class="f-opts" data-c="' + c.id + '">' +
        c.opciones.map(function (o) { return '<label><input type="checkbox" value="' + esc(o) + '"' + (vs.indexOf(o) > -1 ? ' checked' : '') + '><span>' + esc(o) + '</span></label>'; }).join('') + '</div>' + (c.ayuda ? '<small>' + ph + '</small>' : '') + '</fieldset>';
    } else { // escala y sí/no
      var op = c.tipo === 'si_no' ? ['Sí', 'No'] : ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
      return '<fieldset class="field' + (full ? ' full' : '') + '" style="border:0;padding:0;margin:0;min-width:0"><legend style="padding:0;margin-bottom:8px;font-size:14px;font-weight:700;color:var(--navy)">' + lab + '</legend><div class="f-opts" data-c="' + c.id + '">' +
        op.map(function (o) { return '<label><input type="radio" name="' + id + '" value="' + o + '"' + (o === v ? ' checked' : '') + '><span>' + o + '</span></label>'; }).join('') + '</div>' + (c.ayuda ? '<small>' + ph + '</small>' : '') + '</fieldset>';
    }
    return '<div class="field' + (full ? ' full' : '') + '"><label for="' + id + '">' + lab + '</label>' + inner + (c.ayuda && c.tipo !== 'texto' && c.tipo !== 'numero' && c.tipo !== 'parrafo' ? '<small>' + ph + '</small>' : '') + '</div>';
  }
  function formHtml(campos, valores, pre) {
    valores = valores || {};
    return '<div class="fg2">' + campos.map(function (c) { return campoHtml(c, valores[c.id], pre); }).join('') + '</div>';
  }
  // Lee lo escrito en el formulario → { valores, faltan: [etiquetas de requeridos vacíos] }
  function leerForm(root, campos) {
    var valores = {}, faltan = [];
    campos.forEach(function (c) {
      if (c.tipo === 'titulo') return;
      var el = root.querySelector('[data-c="' + c.id + '"]'), v = '';
      if (!el) return;
      if (esMapa(c.tipo)) { try { v = JSON.parse(el.getAttribute('data-val') || '{}'); } catch (x) { v = {}; } }
      else if (c.tipo === 'casillas') v = Array.prototype.map.call(el.querySelectorAll('input:checked'), function (i) { return i.value; });
      else if (c.tipo === 'escala' || c.tipo === 'si_no') { var r = el.querySelector('input:checked'); v = r ? r.value : ''; }
      else v = el.value.trim();
      valores[c.id] = v;
      if (c.req && (esMapa(c.tipo) ? !Object.keys(v).length : Array.isArray(v) ? !v.length : v === '')) faltan.push(c.etiqueta);
    });
    return { valores: valores, faltan: faltan };
  }

  // ---------- Mostrar lo guardado ----------
  function fechaCorta(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); return m ? m[3] + '/' + m[2] + '/' + m[1] : v; }
  function texto(c, v) {
    if (esMapa(c.tipo)) return textoMapa(c.tipo, v);
    if (Array.isArray(v)) return v.join(', ');
    if (v === '' || v == null) return '';
    if (c.tipo === 'fecha') return fechaCorta(v);
    if (c.tipo === 'escala') return v + ' / 10';
    if (c.tipo === 'numero' && c.unidad) return v + ' ' + c.unidad;
    if (c.tipo === 'texto' && c.unidad) return v + ' ' + c.unidad;
    return v;
  }
  // Campos con respuesta, en el orden de la ficha. Los títulos se conservan solo si tienen algo debajo.
  function filas(a) {
    var out = [], tit = null;
    a.campos.forEach(function (c) {
      if (c.tipo === 'titulo') { tit = c.etiqueta; return; }
      var t = texto(c, a.valores[c.id]);
      if (!t) return;
      if (tit) { out.push({ titulo: tit }); tit = null; }
      out.push({ c: c, t: t });
    });
    return out;
  }
  function detalleHtml(a) {
    var f = filas(a);
    if (!f.length) return '<p style="color:var(--mut)">Esta atención no tiene campos completados.</p>';
    return '<div class="f-det">' + f.map(function (x) {
      if (x.titulo) return '<h4>' + esc(x.titulo) + '</h4>';
      return (x.c.tipo === 'parrafo' || esMapa(x.c.tipo)) ? '<div class="blk"><b>' + esc(x.c.etiqueta) + '</b>' + esc(x.t) + '</div>' : '<div class="kv"><span>' + esc(x.c.etiqueta) + '</span><span>' + esc(x.t) + '</span></div>';
    }).join('') + '</div>';
  }
  // Resumen de una línea: el primer texto largo completado
  function resumen(a) {
    var f = filas(a).filter(function (x) { return x.c && x.c.tipo === 'parrafo'; })[0];
    if (!f) f = filas(a).filter(function (x) { return x.c; })[0];
    return f ? (f.t.length > 160 ? f.t.slice(0, 157) + '…' : f.t) : 'Sin detalle registrado';
  }

  window.Fichas = {
    TIPOS: TIPOS, ESPECIALIDADES: ESPECIALIDADES, SUGERIDAS: SUGERIDAS, PACIENTES: PACIENTES,
    plantillas: plantillas, guardarPlantillas: guardarPlantillas, atenciones: atenciones, agregarAtencion: agregarAtencion,
    expediente: expediente, momento: momento,
    nuevoId: nuevoId, nuevoCampo: C, desdeSugerida: desdeSugerida, copiar: copiar,
    formHtml: formHtml, leerForm: leerForm, detalleHtml: detalleHtml, filas: filas, resumen: resumen, esc: esc
  };
})();
