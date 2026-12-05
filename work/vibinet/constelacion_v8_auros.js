// Fondo animado del sitio público, en WebGL, hecho de puntitos. Dos modos (atributo data-modo del <canvas id="lienzo">):
//  · "inicio" (Main.dc.html) — lo que sigue.
//  · "latido" (Sobre nosotros y Contacto) — la misma V, pero palpita como un monitor cardíaco en reposo: dos golpes
//    suaves (tum-tum), una pausa larga y un destello tenue que recorre el pulso de izquierda a derecha. Con el scroll se suelta
//    en la misma corriente de agua y, si la página tiene cierre, vuelve a armarse latiendo detrás de él.
// Modo inicio:
//  · Empieza con la V del isotipo (la V con el pulso), armada y siempre en movimiento:
//    oscila en 3D, flota y cada punto deriva un poco. Los puntos se apartan del cursor y vuelven.
//  · Con el scroll se va soltando poco a poco, de abajo hacia arriba, como si se derritiera: primero tiembla como agua
//    y luego se vuelve una corriente ondulada que fluye al pie de la pantalla.
//  · Al llegar al pie, la corriente sube y escribe el logo completo de Vibinet (de izquierda a derecha)
//    en el espacio reservado debajo del cierre (.cierre-logo). Ese espacio se mueve con la página.
//  · Cada punto sigue su destino con un resorte (0.006) y fricción (0.892): por eso todo se ve elástico.
//  · Cada sección marca con data-linea en qué pose va ("valor@ancla"; ancla: arriba = su borde superior en el borde
//    superior de la pantalla, abajo = su borde superior entrando por abajo, centro = su centro en el centro).
//    Entre marcas se interpola. Las poses están en POSES (más abajo).
//  · Detrás flotan puntos grandes desenfocados. Bloom, viñeta y grano. Colores solo de la paleta oficial.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

THREE.ColorManagement.enabled = false; // los hex de la paleta se pintan tal cual

const movil = innerWidth < 768;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MODO = (document.getElementById('lienzo') || {}).dataset?.modo || 'inicio';
const LATE = MODO === 'latido';
const N = movil ? 6000 : 14000;
const OPACIDAD = movil ? .35 : .5; // opacidad de toda la animación (1 = plena); en celular los puntos quedan más juntos
// Latido (modo latido): ritmo en reposo, golpes suaves. Antes era un ciclo cada 1.1 s, la V crecía 5% de golpe,
// toda se iluminaba +45% y el destello casi triplicaba el brillo: se sentía agitado.
const LATIDO = {
  periodo: 2.6,  // segundos por ciclo (dos golpes y una pausa)
  escala: .012,  // cuánto crece la V en el golpe fuerte (1.2%)
  brillo: .1,    // cuánto se ilumina toda la V en el golpe fuerte (+10%)
  destello: .35  // intensidad del destello que recorre el pulso (1 = el de antes)
};
const claro = () => document.documentElement.getAttribute('data-tema') === 'claro';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (k) => k * k * (3 - 2 * k);
const rnd = Math.random;

// ---------- Poses por sección (en el orden de las marcas data-linea) ----------
// xf: posición horizontal como fracción de media pantalla (1 = borde derecho) · y: altura en la escena (±3.4 aprox.)
// tam: tamaño · giro: vuelta sobre su eje vertical · osc: cuánto oscila · disp: 0 V armada → 1 corriente de agua
// fin: 1 = logo completo · dom: selector de un elemento de la página; la figura se centra en él y se mueve con él
//   (con fin: 1 el ancho del logo es el del elemento; si no, se usa tam). dy: desplazamiento vertical extra.
const POSES_LATIDO = movil ? [
  { dom: '.hero-media', dy: .6, tam: 2.9, giro: -.15, osc: .18, disp: 0, fin: 0 },  // 0 hero: detrás de la foto, asoma arriba
  { xf: 0, y: -2.8, tam: 1.6, giro: 0, osc: .1, disp: .8, fin: 0 },               // 1 se suelta en la corriente
  { xf: 0, y: -3, tam: 1.7, giro: 0, osc: .08, disp: 1, fin: 0 },                  // 2 corriente
  { dom: '.cierre .wrap', dy: 0, tam: 2.8, giro: 0, osc: .15, disp: 0, fin: 0 }     // 3 cierre: vuelve a latir
] : [
  { dom: '.hero-media', dy: 1, tam: 7, giro: -.25, osc: .18, disp: 0, fin: 0 },
  { xf: 0, y: -2.6, tam: 4, giro: 0, osc: .12, disp: .8, fin: 0 },
  { xf: 0, y: -2.7, tam: 4.2, giro: 0, osc: .1, disp: 1, fin: 0 },
  { dom: '.cierre .wrap', dy: 0, tam: 5.6, giro: 0, osc: .15, disp: 0, fin: 0 }
];
// Inicio con la diagramación de Auros: la V ocupa el lugar de su esfera, debajo del texto del hero, y sube detrás del rótulo gigante
const POSES_INICIO = movil ? [
  { xf: 0, y: -1.3, tam: 3.3, giro: -.1, osc: .22, disp: 0, fin: 0 },    // 0 hero: la V grande, debajo del buscador
  { xf: 0, y: 0, tam: 3.5, giro: -.15, osc: .22, disp: .06, fin: 0 },    // 1 rótulo gigante: al centro, detrás de las letras
  { xf: 0, y: -.2, tam: 2.6, giro: -.2, osc: .22, disp: .3, fin: 0 },     // 2 primera frase: empieza a soltarse
  { xf: 0, y: -2.8, tam: 1.6, giro: 0, osc: .1, disp: .65, fin: 0 },      // 3 pasos
  { xf: 0, y: -3, tam: 1.7, giro: 0, osc: .08, disp: 1, fin: 0 },         // 4 cifras, especialidades, profesionales y preguntas
  { dom: '.cierre-logo', giro: 0, osc: .05, disp: 1, fin: 1 }            // 5 pie
] : [
  { xf: 0, y: -2.1, tam: 6.4, giro: -.12, osc: .22, disp: 0, fin: 0 },   // 0 hero: la V grande, debajo del texto
  { xf: 0, y: 0, tam: 7, giro: -.2, osc: .24, disp: .06, fin: 0 },        // 1 rótulo gigante: al centro, detrás de las letras
  { xf: 0, y: -.3, tam: 5.4, giro: -.3, osc: .24, disp: .32, fin: 0 },    // 2 primera frase: empieza a soltarse
  { xf: 0, y: -2.5, tam: 4, giro: 0, osc: .12, disp: .65, fin: 0 },       // 3 pasos: baja y se vuelve corriente
  { xf: 0, y: -2.7, tam: 4.2, giro: 0, osc: .1, disp: 1, fin: 0 },        // 4 cifras, especialidades, profesionales y preguntas
  { dom: '.cierre-logo', giro: 0, osc: .05, disp: 1, fin: 1 }            // 5 pie: el logo completo
];
const POSES = LATE ? POSES_LATIDO : POSES_INICIO;

// ---------- Paleta (índices compartidos entre modo oscuro y claro) ----------
// 0 menta · 1 blanco · 2 cian · 3 teal claro · 4 teal medio · 5 hielo · 6 menta-teal · 7 teal oficial
const HEX_OSC = ['#ACFEC0', '#FFFFFF', '#C5FDFF', '#6DB6C5', '#3FA3C0', '#E9F4F6', '#76D7B0', '#146F8B'];
const HEX_CLA = ['#135F30', '#083048', '#146F8B', '#0E5069', '#146F8B', '#083048', '#135F30', '#146F8B'];
const PAL_OSC = HEX_OSC.map((h) => new THREE.Color(h)), PAL_CLA = HEX_CLA.map((h) => new THREE.Color(h));
const elegir = (pesos) => { let t = rnd() * pesos.reduce((a, p) => a + p[1], 0); for (const [i, p] of pesos) { if ((t -= p) <= 0) return i; } return pesos[0][0]; };
const colorV = (t) => rnd() < .06 ? 1 : t < .33 ? elegir([[7, 3], [4, 4], [3, 2]]) : t < .66 ? elegir([[3, 3], [2, 3], [6, 2], [4, 1]]) : elegir([[0, 6], [6, 3], [2, 1]]);

// ---------- Figuras a partir de los SVG oficiales: el logo (917 × 312) y el isotipo (334 × 312) ----------
// Devuelve los píxeles de la imagen como [x, y, esBorde] en unidades de la altura de la imagen.
async function pixelesLogo(src) {
  const img = new Image(); img.src = src;
  await img.decode();
  const W = img.naturalWidth, H = img.naturalHeight, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
  const d = cx.getImageData(0, 0, W, H).data, a = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : d[(y * W + x) * 4 + 3];
  const px = [];
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (a(x, y) > 128) px.push([x, y, a(x - 3, y) < 128 || a(x + 3, y) < 128 || a(x, y - 3) < 128 || a(x, y + 3) < 128]);
  return { px, H };
}
// Reparte N puntos sobre unos píxeles (bordes y relleno), centrados, con altura .86 y algo de grosor
function figura(px, H, grosor) {
  const P = new Float32Array(N * 3);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of px) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, esc = .86 / (y1 - y0);
  const borde = px.filter((p) => p[2]);
  for (let n = 0; n < N; n++) {
    const lado = rnd() < .45, p = lado ? borde[rnd() * borde.length | 0] : px[rnd() * px.length | 0];
    P[n * 3] = (p[0] - mx) * esc + (rnd() - .5) * .008;
    P[n * 3 + 1] = -(p[1] - my) * esc + (rnd() - .5) * .008;
    P[n * 3 + 2] = lado ? (rnd() * 2 - 1) * grosor : (rnd() < .5 ? -grosor : grosor);
  }
  return { P, ancho: (x1 - x0) * esc };
}
async function formas() {
  let px = [], H = 312, iso = [];
  try { ({ px, H } = await pixelesLogo('img/logo-vibinet-blanco.svg')); ({ px: iso } = await pixelesLogo('img/isotipo-vibinet.svg')); } catch (e) { /* sin imagen: se dibuja el pulso a mano */ }
  if (!px.length) {
    const tr = [[0, 155], [78, 155], [125, 72], [238, 300], [355, 5]];
    for (let i = 0; i < 5000; i++) { const k = rnd() * 4 | 0, t = rnd(), A = tr[k], B = tr[k + 1]; px.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + (rnd() - .5) * 30, rnd() < .4]); }
  }
  // La V con el pulso sale del isotipo oficial; el logo completo, del logo oficial
  const V = figura(iso.length ? iso : px, H, .12);
  const L = figura(px, H, .05);
  const anchoV = iso.length ? V.ancho : .98; // ancho del isotipo, que en el logo arranca en el borde izquierdo
  // Colores: la V en el degradado oficial teal → menta; en el logo, el isotipo igual y la palabra en tonos claros
  const CV = new Float32Array(N), CL = new Float32Array(N);
  for (let n = 0; n < N; n++) {
    CV[n] = colorV(clamp((V.P[n * 3] + anchoV / 2) / anchoV, 0, 1));
    const x = L.P[n * 3], enIsotipo = x < -L.ancho / 2 + anchoV;
    CL[n] = enIsotipo ? colorV(clamp((x + L.ancho / 2) / anchoV, 0, 1)) : elegir([[1, 5], [5, 3], [2, 2], [0, 1]]);
  }
  return { V: V.P, L: L.P, anchoL: L.ancho, CV, CL };
}

// Rango de cada punto al ordenar por una coordenada (para que soltarse y armarse barran la figura)
function rango(P, eje, asc) {
  const idx = Array.from({ length: N }, (_, i) => i).sort((a, b) => asc ? P[a * 3 + eje] - P[b * 3 + eje] : P[b * 3 + eje] - P[a * 3 + eje]);
  const r = new Float32Array(N); idx.forEach((i, k) => { r[i] = k; }); return r;
}

// ---------- Puntos ----------
function materialPuntos() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false,
    uniforms: {
      uTiempo: { value: 0 }, uTam: { value: movil ? 2.4 : 3.4 }, uDpr: { value: 1 }, uMover: { value: 1 }, uSuelto: { value: 0 }, uFin: { value: 0 }, uOpacidad: { value: OPACIDAD },
      uLatido: { value: 0 }, uBarrido: { value: -9 }, uFuerza: { value: 0 }, uTamFig: { value: 1 }, uDestello: { value: LATIDO.destello }, uBrillo: { value: LATIDO.brillo },
      uMouse: { value: new THREE.Vector2(99, 99) }, uPal: { value: PAL_OSC.map((c) => c.clone()) }
    },
    vertexShader: /* glsl */`
      uniform float uTiempo, uTam, uDpr, uMover, uSuelto, uFin, uOpacidad, uLatido, uBarrido, uFuerza, uTamFig, uDestello, uBrillo; uniform vec2 uMouse; uniform vec3 uPal[8];
      attribute float aCol, aColF; attribute vec4 aRnd;
      varying vec3 vCol; varying float vAlfa;
      void main() {
        vec3 p = position;
        // cada punto deriva un poco por su cuenta (más cuando está suelto, menos en el logo final)
        float d = .02 * (1. + uSuelto * 2.) * (1. - uFin * .6) * uMover;
        p += vec3(sin(uTiempo * (.5 + aRnd.y) + aRnd.w), cos(uTiempo * (.45 + aRnd.z) + aRnd.w * 1.3), sin(uTiempo * (.4 + aRnd.x * .5) + aRnd.w * .7)) * d;
        vec4 wp = modelMatrix * vec4(p, 1.);
        // se apartan del cursor y vuelven
        vec2 dm = wp.xy - uMouse; float L = length(dm);
        wp.xy += (L > 1e-4 ? dm / L : vec2(0.)) * smoothstep(1.1, 0., L) * .32;
        vec4 mv = viewMatrix * wp;
        gl_Position = projectionMatrix * mv;
        // latido: el destello recorre el pulso de izquierda a derecha (solo en el modo latido)
        float b = exp(-pow((position.x / uTamFig - uBarrido) / .1, 2.)) * uFuerza * uDestello;
        gl_PointSize = uTam * aRnd.x * uDpr * (10. / max(1., -mv.z)) * (1. - uFin * .25) * (1. + b * .8);
        vCol = mix(mix(uPal[int(aCol + .5)], uPal[int(aColF + .5)], uFin), uPal[1], b * .55);
        float brillo = .82 + .18 * sin(uTiempo * (1. + aRnd.y * 2.) + aRnd.w * 3.) * uMover;
        vAlfa = (.65 + .35 * smoothstep(-3., 3., mv.z + 10.)) * brillo * (1. - uSuelto * .1) * uOpacidad * (1. + b * 1.6 + uLatido * uFuerza * uBrillo);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vCol; varying float vAlfa;
      void main() {
        float a = smoothstep(.5, .3, length(gl_PointCoord - .5));
        if (a < .01) discard;
        gl_FragColor = vec4(vCol, a * vAlfa);
      }`
  });
}

// ---------- Puntos grandes del fondo: cuanto más cerca de la cámara, más grandes y desenfocados ----------
function materialFondo() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false,
    uniforms: { uTiempo: { value: 0 }, uDpr: { value: 1 }, uVista: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2() }, uMover: { value: 1 }, uLuz: { value: 1 } },
    vertexShader: /* glsl */`
      uniform float uTiempo, uDpr, uMover, uLuz; uniform vec2 uVista, uMouse;
      attribute vec4 aBase, aColor, aPar;
      varying vec3 vCol; varying float vAlfa, vBlur;
      void main() {
        float zf = mix(.5, .2, aBase.z / 9.);
        vec3 p = vec3(aBase.x * uVista.x * zf - uMouse.x * aPar.x + sin(uTiempo * aPar.w * .5) * aPar.y * .15 * uMover,
                      aBase.y * uVista.y * zf - uMouse.y * aPar.x + cos(uTiempo * aPar.w * .5) * aPar.z * .15 * uMover,
                      aBase.z);
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float blur = clamp((aBase.z - 2.5) / 5.5, 0., 1.);
        gl_PointSize = (2.5 + blur * 34.) * aBase.w * uDpr;
        vCol = aColor.rgb; vAlfa = aColor.a / (1. + blur * 4.) * uLuz; vBlur = blur;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vCol; varying float vAlfa, vBlur;
      void main() {
        float a = smoothstep(.5, mix(.3, .0, vBlur), length(gl_PointCoord - .5));
        if (a < .01) discard;
        gl_FragColor = vec4(vCol, a * vAlfa);
      }`
  });
}

// ---------- Pase final: viñeta, grano y apertura circular ----------
const PaseFinal = {
  uniforms: { tDiffuse: { value: null }, uFondo: { value: new THREE.Color('#083048') }, uOscuro: { value: new THREE.Color('#041B29') }, uRevela: { value: 0 }, uTiempo: { value: 0 }, uAspecto: { value: 1 }, uClaro: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform vec3 uFondo, uOscuro; uniform float uRevela, uTiempo, uAspecto, uClaro; varying vec2 vUv;
    float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float vig = smoothstep(.45, 1.15, length((vUv - .5) * 2.));
      c = mix(c, uOscuro, vig * .85 * (1. - uClaro));
      c += (azar(vUv * 900. + fract(uTiempo) * 37.) - .5) * mix(.05, .03, uClaro);
      float dist = length((vUv - .5) * vec2(uAspecto, 1.)) * 2.;
      c = mix(c, uFondo, smoothstep(uRevela - .1, uRevela + .1, dist));
      gl_FragColor = vec4(c, 1.);
    }`
};

// =================================================================================================
async function iniciar() {
  const canvas = document.getElementById('lienzo');
  if (!canvas) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { return; }

  const dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, .1, 30);
  camara.setFocalLength(35);
  camara.position.set(0, 0, 10);

  // --- Figuras ---
  const F = await formas();
  const ordMostrar = rango(F.V, 1, false); // la V se arma de arriba hacia abajo
  const ordSuelta = rango(F.V, 1, true);   // y se suelta de abajo hacia arriba
  const ordLogo = rango(F.L, 0, true);     // el logo se escribe de izquierda a derecha
  const rx = new Float32Array(N), resorteX = new Float32Array(N), ola = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    rx[i] = i % 2 ? -rnd() : rnd(); resorteX[i] = 2e-4 * rnd() - 1e-4;
    ola.set([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 6.283], i * 4); // largo, profundidad, grosor, fase
  }

  const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), aRnd = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) aRnd.set([.6 + rnd() * .8, rnd(), rnd(), rnd() * 6.283], i * 4);
  const geo = new THREE.BufferGeometry();
  const atrPos = new THREE.BufferAttribute(pos, 3); atrPos.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', atrPos);
  geo.setAttribute('aCol', new THREE.BufferAttribute(F.CV, 1));
  geo.setAttribute('aColF', new THREE.BufferAttribute(F.CL, 1));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(aRnd, 4));
  const matP = materialPuntos();
  const puntos = new THREE.Points(geo, matP); puntos.frustumCulled = false;

  // Jerarquía: base (posición y giro de entrada) → giro (oscilación y pose) → puntos
  const base = new THREE.Group(), giro = new THREE.Group();
  base.rotation.y = -.25 * Math.PI;
  giro.add(puntos); base.add(giro); escena.add(base);

  // --- Fondo: puntos grandes desenfocados ---
  const NA = movil ? 90 : 160, geoA = new THREE.BufferGeometry();
  const aBase = new Float32Array(NA * 4), aColor = new Float32Array(NA * 4), aPar = new Float32Array(NA * 4);
  const COL_AMB = [[.44, .65, .5], [.08, .44, .55], [.46, .6, .6], [.55, .58, .6]]; // menta, teal, cian y hielo apagados
  for (let i = 0; i < NA; i++) {
    aBase.set([rnd() * 2 - 1, rnd() * 2 - 1, 9 * rnd(), .6 + rnd() * .8], i * 4);
    const c = COL_AMB[i % 4]; aColor.set([c[0], c[1], c[2], .45 + rnd() * .45], i * 4);
    aPar.set([rnd(), rnd(), rnd(), rnd()], i * 4);
  }
  geoA.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NA * 3), 3));
  geoA.setAttribute('aBase', new THREE.BufferAttribute(aBase, 4));
  geoA.setAttribute('aColor', new THREE.BufferAttribute(aColor, 4));
  geoA.setAttribute('aPar', new THREE.BufferAttribute(aPar, 4));
  const matA = materialFondo();
  const fondo = new THREE.Points(geoA, matA); fondo.frustumCulled = false;
  escena.add(fondo);

  // --- Posprocesado ---
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(dpr);
  composer.addPass(new RenderPass(escena, camara));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), .45, .8, .42);
  composer.addPass(bloom);
  const final = new ShaderPass(PaseFinal);
  composer.addPass(final);

  let vistaW = 1, vistaH = 1;
  function medir() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    camara.aspect = w / h; camara.updateProjectionMatrix();
    vistaH = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)) * 10; vistaW = vistaH * camara.aspect;
    matP.uniforms.uDpr.value = dpr; matA.uniforms.uDpr.value = dpr;
    const h99 = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)) * 9.9;
    matA.uniforms.uVista.value.set(h99 * camara.aspect * 2, h99 * 2);
    final.uniforms.uAspecto.value = w / h;
  }
  medir();
  addEventListener('resize', medir);

  // --- Mouse ---
  const m = { x: 0, y: 0 }, mSuave = { x: 0, y: 0 }, mFondo = { x: 0, y: 0 };
  let hayMouse = false;
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    hayMouse = true;
    m.x = 2 * (e.clientX / innerWidth - .5); m.y = -2 * (e.clientY / innerHeight - .5);
  }, { passive: true });
  document.addEventListener('mouseleave', () => { hayMouse = false; });

  // --- Línea de tiempo según el scroll (marcas data-linea) ---
  let marcas = [];
  function medirMarcas() {
    const y0 = scrollY, vh = innerHeight;
    marcas = [];
    document.querySelectorAll('[data-linea]').forEach((el) => {
      const r = el.getBoundingClientRect(), top = r.top + y0;
      el.dataset.linea.trim().split(/\s+/).forEach((mk) => {
        const [v, ancla] = mk.split('@');
        const y = ancla === 'abajo' ? top - vh : ancla === 'centro' ? top + r.height / 2 - vh / 2 : top;
        marcas.push({ y: Math.max(0, y), v: +v });
      });
    });
    marcas.sort((a, b) => a.y - b.y);
  }
  function lineaTiempo() {
    const y = scrollY;
    if (!marcas.length) return 0;
    if (y <= marcas[0].y) return marcas[0].v;
    for (let i = 1; i < marcas.length; i++) {
      if (y <= marcas[i].y) { const a = marcas[i - 1], b = marcas[i]; return a.v + (b.v - a.v) * (y - a.y) / Math.max(1, b.y - a.y); }
    }
    return marcas[marcas.length - 1].v;
  }
  // Poses atadas a un elemento de la página: su centro, pasado a coordenadas de la escena
  const anclas = {};
  function poseDom(P) {
    const el = anclas[P.dom] || (anclas[P.dom] = document.querySelector(P.dom));
    const o = Object.assign({}, P, { xf: 0, y: -9, tam: P.tam || 3 });
    if (!el) return o;
    const r = el.getBoundingClientRect(), pxMundo = (2 * vistaH) / innerHeight;
    o.xf = ((r.left + r.width / 2) / innerWidth * 2 - 1);
    o.y = -((r.top + r.height / 2) / innerHeight * 2 - 1) * vistaH + (P.dy || 0);
    if (P.fin) o.tam = r.width * pxMundo / F.anchoL;
    return o;
  }
  function pose(e) {
    const i = clamp(Math.floor(e), 0, POSES.length - 1), j = Math.min(i + 1, POSES.length - 1), k = suave(clamp(e - i, 0, 1));
    const A = POSES[i].dom ? poseDom(POSES[i]) : POSES[i], B = POSES[j].dom ? poseDom(POSES[j]) : POSES[j], o = {};
    for (const c of ['xf', 'y', 'tam', 'giro', 'osc', 'disp', 'fin']) o[c] = A[c] + (B[c] - A[c]) * k;
    o.anclada = (A.dom && k < 1) || (B.dom && k > 0); // atada a la página: sigue al scroll de cerca
    return o;
  }
  medirMarcas();
  addEventListener('resize', medirMarcas);
  addEventListener('load', medirMarcas);
  new ResizeObserver(medirMarcas).observe(document.body);

  // --- Estado: cada valor se acerca a su meta con suavidad .1 por cuadro (la posición del logo final, un poco más rápido) ---
  const est = Object.assign({ mostrar: 0 }, pose(lineaTiempo()));
  const dS = .5 / N, dD = 1.6 / N, dF = 1.8 / N;
  const qintic = (x) => x < .5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;

  function simular(t) {
    const r0 = est.tam, mostrar = est.mostrar, disp = est.disp, fin = est.fin;
    const kS = 1 + dS * (N - 1), kD = 1 + dD * (N - 1), kF = 1 + dF * (N - 1);
    const V = F.V, L = F.L;
    const agita = .07 * clamp(disp * 3, 0, 1); // antes de soltarse, la V tiembla como agua
    for (let i = 0; i < N; i++) {
      const j = i * 3, o = i * 4;
      // la V (al inicio cada punto parte un poco más afuera o adentro y llega a su sitio)
      const sv = qintic(clamp(mostrar * kS - dS * ordMostrar[i], 0, 1));
      const r = r0 * (1 + rx[i] * .35 * (1 - sv));
      let tx = V[j] * r, ty = V[j + 1] * r, tz = V[j + 2] * r;
      if (agita > 0) {
        tx += Math.sin(t * .9 + V[j + 1] * 5 + ola[o + 3]) * agita * r0;
        ty += Math.cos(t * .8 + V[j] * 5 + ola[o + 3]) * agita * r0 * .6;
      }
      // corriente de agua: una cinta ondulada que fluye
      const k = clamp(disp * kD - dD * ordSuelta[i], 0, 1);
      if (k > 0) {
        const u = ola[o], v = ola[o + 1];
        const wx = u * 1.6, wz = v * .5;
        const wy = .12 * Math.sin(wx * 3.2 + t * 1.3 + v * .8) + .06 * Math.sin(wx * 5.1 - t * 1.7 + v * 2.3) + .035 * Math.sin(wx * 9 + t * 2.4 + v * 4) + ola[o + 2] * .05;
        const kk = suave(k);
        tx += (wx * r0 - tx) * kk; ty += (wy * r0 - ty) * kk; tz += (wz * r0 - tz) * kk;
      }
      // logo completo, escrito de izquierda a derecha
      const kf = clamp(fin * kF - dF * ordLogo[i], 0, 1);
      if (kf > 0) { const kk = suave(kf); tx += (L[j] * r0 - tx) * kk; ty += (L[j + 1] * r0 - ty) * kk; tz += (L[j + 2] * r0 - tz) * kk; }
      const sp = .006 + resorteX[i];
      vel[j] = (vel[j] + (tx - pos[j]) * sp) * .892;
      vel[j + 1] = (vel[j + 1] + (ty - pos[j + 1]) * sp) * .892;
      vel[j + 2] = (vel[j + 2] + (tz - pos[j + 2]) * sp) * .892;
      pos[j] += vel[j]; pos[j + 1] += vel[j + 1]; pos[j + 2] += vel[j + 2];
    }
  }
  // Primer cuadro: cada punto ya cerca de su lugar en la V (se ve desde el inicio)
  for (let i = 0; i < N; i++) { const r = est.tam * (1 + rx[i] * .35), j = i * 3; pos[j] = F.V[j] * r; pos[j + 1] = F.V[j + 1] * r; pos[j + 2] = F.V[j + 2] * r; }

  // Entrada: 3 s; la V se arma de arriba hacia abajo mientras gira de -45° a 0° y la capa se abre en círculo
  const t0 = performance.now();
  const easeOut2 = (t) => 1 - (1 - t) * (1 - t);
  let antes = t0, acum = 0, tiempo = 0;

  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    const dt = Math.min(100, ahora - antes); antes = ahora;
    tiempo += quieto ? 0 : dt / 1000;
    const luz = claro();

    const kE = clamp((ahora - t0) / 3000, 0, 1);
    est.mostrar = kE;
    base.rotation.y = -.25 * Math.PI * (1 - easeOut2(kE));
    final.uniforms.uRevela.value = kE * 3;

    acum += dt;
    let pasos = 0;
    while (acum >= 16.67 && pasos < 4) {
      const M = pose(lineaTiempo());
      const ez = .1, ezPos = M.anclada ? .25 : .1;
      est.xf += (M.xf - est.xf) * ezPos; est.y += (M.y - est.y) * ezPos; est.tam += (M.tam - est.tam) * ez;
      est.giro += (M.giro - est.giro) * ez * .75; est.osc += (M.osc - est.osc) * ez;
      est.disp += (M.disp - est.disp) * ez; est.fin += (M.fin - est.fin) * ez;
      mSuave.x += ((hayMouse ? m.x : 0) - mSuave.x) * ez; mSuave.y += ((hayMouse ? m.y : 0) - mSuave.y) * ez;
      mFondo.x += (.25 * m.x - mFondo.x) * ez; mFondo.y += (.25 * m.y - mFondo.y) * ez;
      camara.rotation.y += .1 * (-.075 * m.x - camara.rotation.y);
      camara.rotation.x += .1 * (.05 * m.y - camara.rotation.x);
      simular(tiempo);
      acum -= 16.67; pasos++;
    }
    if (acum > 100) acum = 0;
    atrPos.needsUpdate = true;

    // siempre en movimiento: oscila, cabecea y flota
    const t = tiempo, osc = est.osc;
    // latido (modo latido): dos golpes suaves por ciclo (subida y bajada de ≈ .2 s), una pausa y un barrido de luz
    let golpe = 0, barrido = -9;
    const fuerza = LATE ? (1 - est.disp) * (quieto ? 0 : 1) : 0;
    if (fuerza > 0) {
      const ph = (t % LATIDO.periodo) / LATIDO.periodo;
      golpe = Math.exp(-Math.pow((ph - .1) / .06, 2)) + .45 * Math.exp(-Math.pow((ph - .3) / .07, 2));
      barrido = -.62 + 1.24 * suave(clamp(ph / .55, 0, 1));
    }
    giro.scale.setScalar(1 + LATIDO.escala * golpe * fuerza);
    base.position.set(est.xf * vistaW, est.y + Math.sin(t * .5) * .06 * (1 - est.fin), 0);
    giro.rotation.set(Math.sin(t * .27) * .08 * osc / .28, est.giro + Math.sin(t * .35) * osc, Math.sin(t * .21) * .03 * osc / .28);

    const u = matP.uniforms;
    u.uTiempo.value = tiempo; u.uMover.value = quieto ? 0 : 1;
    u.uSuelto.value = est.disp * (1 - est.fin); u.uFin.value = est.fin;
    u.uLatido.value = golpe; u.uBarrido.value = barrido; u.uFuerza.value = fuerza; u.uTamFig.value = est.tam;
    u.uMouse.value.set(hayMouse ? mSuave.x * vistaW : 99, hayMouse ? mSuave.y * vistaH : 99);
    matA.uniforms.uTiempo.value = tiempo; matA.uniforms.uMouse.value.set(mFondo.x, mFondo.y); matA.uniforms.uMover.value = quieto ? 0 : 1;

    // tema
    const P = luz ? PAL_CLA : PAL_OSC;
    for (let i = 0; i < 8; i++) u.uPal.value[i].copy(P[i]);
    matA.uniforms.uLuz.value = (luz ? .5 : 1) * (.4 + OPACIDAD * .6);
    bloom.enabled = !luz;
    renderer.setClearColor(luz ? 0xFFFFFF : 0x083048, 1);
    final.uniforms.uFondo.value.set(luz ? '#FFFFFF' : '#083048');
    final.uniforms.uClaro.value = luz ? 1 : 0;
    final.uniforms.uTiempo.value = tiempo;

    composer.render();
  }
  requestAnimationFrame(cuadro);
}

iniciar().catch((e) => console.error(e));
