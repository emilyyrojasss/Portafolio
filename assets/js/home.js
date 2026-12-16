/* Inicio: splash de la "e", espiral de proyectos y frases (sin cambios) + home nuevo del Canva (2026-12-04):
   hola, mazo de cartas, herramientas, proyectos, referentes, contacto y pie. */
(() => {
  const D = window.ER, P = D.proyectos, reduce = D.reduce;
  // "Descargar CV": se oculta mientras el PDF no esté en assets/cv/ (así nunca queda un enlace roto)
  const cvLink = document.getElementById("cvLink");
  if (cvLink) fetch(cvLink.getAttribute("href"), { method: "HEAD" }).then((r) => { if (!r.ok) cvLink.hidden = true; }).catch(() => { cvLink.hidden = true; });
  // (12-13) al tocar "Descargar CV" primero se ve el CV (vista previa) y desde ahí se descarga.
  // Sin JS el enlace sigue descargando directo.
  if (cvLink) {
    const pdf = cvLink.getAttribute("href");
    const dl = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v9M4 7.5 8 11.5l4-4M3 14h10"/></svg>`;
    const box = document.createElement("div");
    box.className = "cvp"; box.hidden = true;
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", D.t("Vista previa del CV"));
    box.innerHTML = `
      <div class="cvp__bg" data-close></div>
      <div class="cvp__panel">
        <div class="cvp__bar">
          <a class="cvp__dl" href="${pdf}" download="Emily-Rojas-CV.pdf">${D.t("Descargar")} ${dl}</a>
          <button class="cvp__x" type="button" data-close aria-label="${D.t("Cerrar")}">×</button>
        </div>
        <div class="cvp__doc"><img src="assets/cv/emily-rojas-cv-preview.webp?v=1" alt="${D.t("CV de Emily Rojas Solórzano")}" decoding="async"></div>
      </div>`;
    document.body.append(box);
    let last = null;
    const cerrar = () => { box.classList.remove("is-on"); document.documentElement.classList.remove("cvp-open");
      setTimeout(() => { box.hidden = true; }, 300); if (last) last.focus(); };
    cvLink.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); last = cvLink;
      box.hidden = false; document.documentElement.classList.add("cvp-open");
      void box.offsetWidth; box.classList.add("is-on"); // reflow para que la entrada se anime
      box.querySelector(".cvp__x").focus();
    });
    box.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) cerrar(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) cerrar(); });
  }
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s) => document.querySelector(s);
  const byslug = (s) => P.find((p) => p.slug === s);
  const shot = (slug, kind, n) => `assets/img/pantallas/${slug}-${kind}${n}.jpg`;

  /* ---------- Splash: la "e" se pinta a pincel, se rellena, rebota y la pantalla sube ---------- */
  const intro = $("#intro"), logo = $("#introLogo");
  logo.setAttribute("viewBox", D.isoBox);
  const [bx, by, bw, bh] = D.isoBox.split(" ").map(Number);
  // La pincelada gruesa recorre la forma y la máscara (la "e" con bordes ásperos) la recorta: se pinta rellena.
  logo.innerHTML = `
    <defs>
      <filter id="introBrush" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="7" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <mask id="introMask" maskUnits="userSpaceOnUse" x="${bx - 20}" y="${by - 20}" width="${bw + 40}" height="${bh + 40}">
        <path d="${D.iso}" fill="#fff" stroke="#fff" stroke-width="1.5" filter="url(#introBrush)"/>
      </mask>
    </defs>
    <g mask="url(#introMask)"><path class="intro__stroke" d="${D.iso}" filter="url(#introBrush)"/></g>
    <path class="intro__clean" d="${D.iso}"/>`;
  const stroke = logo.querySelector(".intro__stroke"), clean = logo.querySelector(".intro__clean");
  const L = stroke.getTotalLength();
  // Hasta dónde hay que recorrer el contorno para que la "e" quede toda pintada (la vuelta de regreso ya no se ve).
  const paintEnd = (() => {
    const n = 360, r = 8.5, pts = [];
    for (let i = 0; i <= n; i++) { const p = stroke.getPointAtLength(L * i / n); pts.push([p.x, p.y]); }
    let end = 0;
    for (let i = 0; i <= n; i++) {
      let j = 0;
      while (j < i && Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]) > r) j++;
      end = Math.max(end, j);
    }
    return Math.min(L, L * (end + 6) / n);
  })();
  const finishIntro = () => {
    document.body.classList.remove("is-loading");
    intro.remove();
    ScrollTrigger.refresh();
    D.introDone = true; if (D.heroIn) D.heroIn();
  };
  let seen = false;
  try { seen = sessionStorage.getItem("er-intro") === "1"; } catch (e) {}
  // sin splash (llegó desde otra página del sitio): entra directo y el dock se abre igual
  if (reduce || document.documentElement.classList.contains("no-intro")) { finishIntro(); D.navIn(); }
  else {
    const sp = seen ? .45 : 1;
    gsap.set(stroke, { strokeDasharray: L, strokeDashoffset: L });
    gsap.set(clean, { opacity: 0 });
    gsap.set("#nav", { opacity: 0 });
    gsap.timeline({ onComplete: finishIntro })
      .to(stroke, { strokeDashoffset: L - paintEnd, duration: 1.7 * sp, ease: "sine.inOut" }, .2)
      .to(clean, { opacity: 1, duration: .45 * sp, ease: "power2.out" }, "-=.25")
      .to(stroke, { opacity: 0, duration: .45 * sp, ease: "power2.out" }, "<")
      .to(logo, { scaleY: .9, scaleX: 1.06, transformOrigin: "50% 100%", duration: .16, ease: "power2.in" })
      .to(logo, { scaleY: 1.05, scaleX: .97, y: -18, duration: .22, ease: "power2.out" })
      .to(logo, { scaleY: 1, scaleX: 1, y: 0, duration: .4, ease: "bounce.out" })
      .to(intro, { yPercent: -100, duration: 1.15, ease: "power4.inOut" }, "+=.2")
      .to(logo, { y: -60, duration: 1.15, ease: "power4.inOut" }, "<")
      .add(() => D.navIn(), "-=1.1");
    try { sessionStorage.setItem("er-intro", "1"); } catch (e) {}
  }

  /* ---------- Textos que entran al aparecer ---------- */
  const rv = [...document.querySelectorAll(".h-rv")];
  if (reduce || !("IntersectionObserver" in window)) rv.forEach((el) => el.classList.add("is-in"));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    rv.forEach((el) => io.observe(el));
  }

  /* ---------- Lo que me gusta hacer: cinta de palabras + mazo de cartas ----------
     Cada carta tiene dos caras (imágenes de Emily): el título vertical y el texto.
     La de adelante se da vuelta y muestra el texto; clic, deslizar o flechas = siguiente; si nadie la toca, reparte sola. */
  // cinta quieta detrás del mazo (lo que se mueve son las cartas)
  const palabras = D.en ? ["research", "create", "design", "prototype", "research", "create"] : ["investigar", "crear", "diseñar", "prototipar", "investigar", "crear"];
  // separador: florcita de 8 pétalos (tallito fino + punta redonda), un poco irregular como dibujada a mano
  const flor = (() => {
    // [ángulo, largo, radio de la punta]: cada pétalo es una gota (fina en el centro, redonda en la punta)
    const pet = [[-92, .74, .2], [-46, .78, .19], [0, .72, .2], [44, .8, .18], [89, .74, .2], [136, .77, .19], [181, .73, .2], [-134, .79, .18]];
    const g = pet.map(([a, l, r]) => {
      const c = l - r, k = (n) => n.toFixed(3);
      return `<path transform="rotate(${a})" d="M.08 -.045L${k(c)} ${k(-r * .92)}A${r} ${r} 0 1 1 ${k(c)} ${k(r * .92)}L.08 .045Z"/>`;
    }).join("");
    return `<svg viewBox="-1 -1 2 2" aria-hidden="true"><g fill="currentColor">${g}<circle r=".17"/></g></svg>`;
  })();
  $("#cinta").innerHTML = palabras.map((w, i) => `${i ? `<i>${flor}</i>` : ""}<span>${w}</span>`).join("");

  /* ---------- Hero: texto animado sobre la base de Emily (frambuesa + flor + esquinas), sin decoraciones ----------
     ¡hola! → bienvenidos → creo que la creatividad… → cobra sentido → personas →
     explorar (crear / conectar / resolver) → propósito → la diferencia (se queda). Corre una vez. */
  const hero = $("#inicio"), hv = $("#heroVideo");
  const S = (n) => hv.querySelector(`.h-v__s[data-s="${n}"]`);
  // parte en palabras (las etiquetas como <b> quedan como una sola pieza)
  hv.querySelectorAll(".h-v__w").forEach((el) => {
    [...el.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) frag.append(" "); else { const w = document.createElement("span"); w.className = "wd"; w.textContent = t; frag.append(w); } });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) n.classList.add("wd");
    });
  });
  // "¡hola!" letra por letra
  const hola = S(1).querySelector(".h-v__big");
  hola.innerHTML = [...hola.textContent].map((c) => `<span class="wd">${c}</span>`).join("");
  // escritura a máquina
  const tipo = S(2).querySelector(".h-v__type");
  tipo.innerHTML = [...tipo.textContent].map((c) => `<span class="ch">${c}</span>`).join("");

  // espiral de proyectos: hélice vertical que gira detrás del texto (base: la del diseño anterior)
  const hx = $("#hx"), hxStage = $("#hxStage");
  const N = 24, STEP_A = 720 / N; // dos vueltas justas: ninguna tarjeta cae encima de otra
  const order = Array.from({ length: N }, (_, i) => (i * 7) % N + 1);
  hx.innerHTML = order.map((n) => `<div class="h-v__card"><img src="assets/img/espiral/${String(n).padStart(2, "0")}.jpg?v=3" alt="" decoding="async"><i></i></div>`).join("");
  const cards = [...hx.children], tints = cards.map((c) => c.lastElementChild);
  let cw, R, stepY, total, movil = false;
  const medirHx = () => {
    const m = movil = innerWidth < 700;
    // (12-15) celular: tarjetas un poco más chicas, hélice más ancha y más alta = aire entre mockups (antes quedaban pegados)
    cw = m ? Math.max(76, Math.min(110, innerWidth * .22)) : Math.max(92, Math.min(175, innerWidth * .115));
    R = cw * (m ? 2.45 : 3.1);
    stepY = Math.max(cw * (m ? .85 : .3), innerHeight * (m ? 2.1 : 1.5) / N);
    total = stepY * N;
    hx.style.setProperty("--cw", `${cw}px`);
  };
  medirHx(); addEventListener("resize", medirHx);
  const giro = { rot: 0, extra: 0 }; // extra = impulso de la entrada (frena hasta 0)
  let vel = 0, lastY = scrollY;
  const pintarHx = () => {
    const shift = (giro.rot / STEP_A) * stepY;
    for (let i = 0; i < N; i++) {
      let y = (i * stepY - shift) % total; if (y < 0) y += total;
      y -= total / 2;
      const ang = i * STEP_A + giro.rot, rad = ang * Math.PI / 180;
      const face = (Math.cos(rad) + 1) / 2;                       // 1 = de frente
      const x = Math.sin(rad) * R;                                  // posición horizontal en pantalla
      const edge = 1 - Math.min(1, Math.max(0, (Math.abs(y) - total * .3) / (total * .18)));
      // (12-15) celular: el texto ocupa todo el ancho, así que se apaga toda la franja del texto (no solo el centro)
      const centro = face > .5 ? (movil ? 1 : Math.max(0, 1 - Math.abs(x) / (cw * 2.2))) * Math.max(0, 1 - Math.abs(y) / (cw * (movil ? 2.3 : 1.6))) : 0;
      cards[i].style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotateY(${ang.toFixed(2)}deg) translateZ(${R.toFixed(0)}px)`;
      cards[i].style.opacity = (edge * (.35 + .65 * face)).toFixed(3);
      tints[i].style.opacity = Math.min(movil ? .9 : .82, .5 * (1 - face) + (movil ? .95 : .75) * centro).toFixed(3);
    }
  };
  hx.style.transform = "rotateX(-6deg) rotateZ(-4deg)";
  let hxCorre = false, lastT = 0;
  const tickHx = (time) => {
    const dt = Math.min(.064, time - (lastT || time)); lastT = time;
    const dy = scrollY - lastY; lastY = scrollY;
    vel += dy * (movil ? .025 : .06); vel *= .92;            // (12-15) celular: el scroll empuja menos el giro
    giro.rot += dt * ((movil ? 5 : 9) + giro.extra) + vel;   // y gira más lento solo
    pintarHx();
  };
  const hxPlay = (on) => {
    if (on === hxCorre) return; hxCorre = on;
    if (on) { lastT = 0; lastY = scrollY; vel = 0; gsap.ticker.add(tickHx); } else gsap.ticker.remove(tickHx);
  };
  pintarHx();
  if (!reduce) gsap.to(hxStage, { scale: .85, opacity: .3, ease: "none", scrollTrigger: { trigger: "#inicio", start: "top top", end: "bottom top", scrub: true } });

  const vt = gsap.timeline({ paused: true });
  // entrada: las tarjetas llegan girando rápido desde cerca y frenan hasta formar la hélice
  vt.fromTo(hxStage, { scale: 1.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.6, ease: "power3.out" }, 0)
    .fromTo(giro, { extra: 320 }, { extra: 0, duration: 3.4, ease: "power2.out" }, 0);
  const IN = { y: 0, opacity: 1, filter: "blur(0px)", duration: .9, ease: "power3.out" };
  const entra = (n, at, stagger = .07) => {
    vt.set(S(n), { visibility: "visible" }, at)
      .fromTo(S(n).querySelectorAll(".wd"), { y: 46, opacity: 0, filter: "blur(10px)" }, { ...IN, stagger }, at);
  };
  const sale = (n, at) => {
    vt.to(S(n).querySelectorAll(".wd, .h-v__swap span, .h-v__type"), { y: -34, opacity: 0, filter: "blur(8px)", duration: .5, stagger: .025, ease: "power2.in" }, at)
      .set(S(n), { visibility: "hidden" }, at + .75);
  };

  // 1 · ¡hola!
  vt.set(S(1), { visibility: "visible" }, 0)
    .fromTo(S(1).querySelectorAll(".wd"), { yPercent: 90, opacity: 0, rotate: (i) => (i % 2 ? 12 : -12) }, { yPercent: 0, opacity: 1, rotate: 0, duration: .8, stagger: .06, ease: "back.out(2.6)" }, .1);
  sale(1, 4.0);
  // 2 · bienvenidos + "Creo que la creatividad…" escrito
  entra(2, 4.5);
  vt.set(tipo, { opacity: 1, y: 0, filter: "blur(0px)" }, 4.5)
    .fromTo(tipo.querySelectorAll(".ch"), { display: "none" }, { display: "inline", duration: .01, stagger: .055 }, 5.2);
  sale(2, 8.1);
  // 3 · …cobra verdadero sentido / cuando parte de las personas.
  entra(3, 8.6);
  sale(3, 11.9);
  // 4 · Me gusta explorar nuevas formas de crear / conectar / resolver
  entra(4, 12.4, .06);
  const swaps = [...S(4).querySelectorAll(".h-v__swap span")];
  swaps.forEach((w, i) => {
    const t = 13.2 + i * 1.25;
    vt.fromTo(w, { yPercent: 55, opacity: 0, filter: "blur(12px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: .55, ease: "power3.out" }, t);
    if (i < swaps.length - 1) vt.to(w, { yPercent: -55, opacity: 0, filter: "blur(10px)", duration: .4, ease: "power2.in" }, t + .9);
  });
  sale(4, 16.9);
  // 5 · siempre buscando que las ideas / tengan un propósito
  entra(5, 17.4);
  sale(5, 20.3);
  // 6 · y hagan la diferencia.
  entra(6, 20.8, .12);
  // termina aquí: la frase final se queda (una sola pasada, sin repetir)

  // solo corre cuando el hero se ve
  let enVista = true, arrancó = false;
  const sync = () => {
    const on = arrancó && enVista && !document.hidden;
    on ? vt.play() : vt.pause();
    hxPlay(on);
  };
  new IntersectionObserver(([e]) => { enVista = e.isIntersecting; sync(); }).observe(hero);
  document.addEventListener("visibilitychange", sync);
  const heroIn = () => { arrancó = true; sync(); };
  if (!reduce) { if (D.introDone) heroIn(); else D.heroIn = heroIn; }

  // [imagen, título del frente (vertical; | = salto de línea), título del dorso, texto] — orden pedido por Emily
  const CARTAS = [
    ["front-end", "front-end", "front-end", "Me encanta no solo diseñar, sino también desarrollar toda esta parte visual de productos digitales."],
    ["ux-ui", "diseño ux/ui", "diseño ux/ui", "Me gusta poder dar cara y personalidad a las ideas, que sean más allá de un logo bonito, sino que puedan transmitir una esencia real."],
    ["diseno-grafico", "diseño|gráfico", "diseño gráfico", "Me gusta comunicar ideas visualmente, jugar con composiciones, colores y tipografías para crear piezas que llamen la atención."],
    ["direccion-de-arte", "dirección|de arte", "dirección de arte", "Me encanta llevar una idea a lo visual, definir estilos, explorar referencias y cuidar cada detalle para construir un concepto coherente."],
    ["branding", "branding", "branding", "Me gusta poder dar cara y personalidad a las ideas, que sean más allá de un logo bonito, sino que puedan transmitir una esencia real."],
    ["estrategia", "estrategia", "estrategia", "Me gusta investigar, conectar ideas y encontrar conceptos que tengan sentido y propósito detrás de cada proyecto."]
  ];
  const mazo = $("#mazo");
  // el fondo de cada carta es la imagen de Emily sin texto; el texto va encima en HTML (se lee nítido y se traduce)
  mazo.innerHTML = CARTAS.map(([f, v, t, d]) => `
    <li class="h-carta">
      <div class="h-carta__tilt">
        <div class="h-carta__in">
          <div class="h-carta__cara" aria-hidden="true">
            <img src="assets/img/cartas/${f}.jpg" alt="" draggable="false">
            <p class="h-carta__v">${D.t(v).split("|").map((l) => `<span>${l}</span>`).join("")}</p>
          </div>
          <div class="h-carta__cara h-carta__cara--texto">
            <img src="assets/img/cartas/${f}.jpg" alt="" draggable="false">
            <div class="h-carta__txt" data-nowidow="off"><h3>${t}</h3><p>${d}</p></div>
          </div>
        </div>
      </div>
    </li>`).join("");
  const cartas = [...mazo.children], NC = cartas.length, orden = cartas.map((_, i) => i);
  const tilts = cartas.map((c) => c.querySelector(".h-carta__tilt"));
  // lugar de cada carta según su puesto (0 = adelante), como en el Canva: las de atrás asoman giradas
  const SLOT = [
    { x: 0, y: 0, r: 3 }, { x: -6, y: 1, r: -6 }, { x: 4, y: 3, r: 9 },
    { x: -3, y: 4, r: -3 }, { x: 2, y: 5, r: 2 }, { x: -1, y: 2, r: -9 }
  ];
  let ocupado = false, abrirT = 0, flota = null;
  const colocar = (dur = 0, skip = -1) => orden.forEach((ci, k) => {
    const c = cartas[ci], p = SLOT[Math.min(k, SLOT.length - 1)];
    c.style.zIndex = NC - k;
    c.classList.toggle("is-top", k === 0);
    c.setAttribute("aria-hidden", k === 0 ? "false" : "true");
    if (ci === skip) return;
    const to = { xPercent: p.x, yPercent: p.y, rotation: p.r, x: 0, y: 0, scale: 1 - k * .012 };
    if (dur) gsap.to(c, { ...to, duration: dur, delay: k * .045, ease: "back.out(1.6)", overwrite: "auto" }); else gsap.set(c, to);
  });
  const abrirTop = (ms = 350) => { clearTimeout(abrirT); abrirT = setTimeout(() => cartas[orden[0]].classList.add("is-open"), ms); };
  const resetTilt = (t) => gsap.to(t, { rotationX: 0, rotationY: 0, "--sx": "50%", "--sy": "30%", duration: .6, ease: "power3.out" });
  // siguiente: la de adelante se levanta, sale girando por la derecha y vuelve a meterse al fondo
  const pasar = (dir = 1) => {
    if (ocupado) return; ocupado = true; clearTimeout(abrirT);
    if (flota) { flota.pause(); clearTimeout(pasar.t); pasar.t = setTimeout(() => flota.resume(), 2100); } // quieto mientras pasa y se da vuelta
    const w = mazo.offsetWidth;
    if (dir > 0) {
      const top = cartas[orden[0]], last = SLOT[Math.min(NC - 1, SLOT.length - 1)];
      resetTilt(tilts[orden[0]]);
      top.classList.remove("is-open");
      gsap.timeline({ onComplete: () => (ocupado = false) })
        .to(top, { yPercent: -10, scale: 1.07, rotation: -3, duration: .22, ease: "power2.out" })
        .to(top, { x: w * 1.05, yPercent: -4, rotation: 24, duration: .42, ease: "power2.in" })
        .add(() => { orden.push(orden.shift()); colocar(.75, orden[NC - 1]); top.style.zIndex = 0; abrirTop(380); })
        .to(top, { x: 0, xPercent: last.x, yPercent: last.y, rotation: last.r, scale: 1 - (NC - 1) * .012, duration: .7, ease: "power3.out" });
    } else {
      cartas[orden[0]].classList.remove("is-open");
      const ci = orden.pop(); orden.unshift(ci); const c = cartas[ci];
      c.style.zIndex = NC + 1;
      gsap.timeline({ onComplete: () => (ocupado = false) })
        .to(c, { x: -w * 1.05, yPercent: -6, rotation: -22, duration: .35, ease: "power2.in" })
        .add(() => { colocar(.7, ci); abrirTop(350); })
        .to(c, { x: 0, xPercent: SLOT[0].x, yPercent: SLOT[0].y, rotation: SLOT[0].r, scale: 1, duration: .65, ease: "back.out(1.5)" });
    }
  };
  // arrastrar = siguiente / anterior · clic = siguiente
  let arr = null;
  mazo.addEventListener("pointerdown", (e) => {
    if (e.button || ocupado) return;
    arr = { x0: e.clientX, y0: e.clientY, id: e.pointerId, mov: false, top: cartas[orden[0]] };
  });
  addEventListener("pointermove", (e) => {
    if (!arr || e.pointerId !== arr.id) return;
    const dx = e.clientX - arr.x0;
    if (!arr.mov && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - arr.y0)) arr.mov = true;
    if (arr.mov) gsap.set(arr.top, { x: dx, rotation: SLOT[0].r + dx / 14 });
  });
  const soltar = (e) => {
    if (!arr || e.pointerId !== arr.id) return;
    const a = arr; arr = null; const dx = e.clientX - a.x0;
    if (a.mov) {
      if (Math.abs(dx) > 70) { if (dx > 0) pasar(1); else { gsap.set(a.top, { x: 0, rotation: SLOT[0].r }); pasar(-1); } }
      else gsap.to(a.top, { x: 0, rotation: SLOT[0].r, duration: .5, ease: "back.out(2.2)" });
    } else if (e.type === "pointerup") pasar(1);
    autoMazo();
  };
  addEventListener("pointerup", soltar); addEventListener("pointercancel", soltar);
  mazo.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") { e.preventDefault(); pasar(1); autoMazo(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); pasar(-1); autoMazo(); }
  });
  colocar();

  // la carta de adelante se inclina siguiendo el mouse y el brillo se corre con ella
  let sobreMazo = false;
  if (!reduce && matchMedia("(hover: hover)").matches) {
    mazo.addEventListener("pointermove", (e) => {
      if (arr && arr.mov) return;
      const r = mazo.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      gsap.to(tilts[orden[0]], { rotationY: px * 18, rotationX: -py * 14, "--sx": `${50 + px * 90}%`, "--sy": `${30 + py * 80}%`, duration: .5, ease: "power3.out", overwrite: "auto" });
    });
    mazo.addEventListener("pointerenter", () => (sobreMazo = true));
    mazo.addEventListener("pointerleave", () => { sobreMazo = false; resetTilt(tilts[orden[0]]); });
  }

  // el mazo flota suave, y SOLO si nadie lo toca ni lo mueve por 15 s pasa a la siguiente (12-15, Emily)
  // cualquier toque, arrastre, mouse encima o tecla vuelve a empezar la cuenta de 15 s
  let mazoVisible = false, mazoT = 0;
  const QUIETO = 15000;
  const autoMazo = () => { clearInterval(mazoT); if (!reduce) mazoT = setInterval(() => { if (mazoVisible && !sobreMazo && !arr && !document.hidden) pasar(1); }, QUIETO); };
  ["pointerdown", "pointermove", "wheel", "keydown", "touchstart"].forEach((t) => mazo.addEventListener(t, autoMazo, { passive: true }));
  if (!reduce) {
    flota = gsap.to(mazo, { y: -10, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 }); // solo sube y baja (girar el mazo trababa el giro de la carta)
    new IntersectionObserver(([e]) => (mazoVisible = e.isIntersecting), { threshold: .5 }).observe(mazo);
  }

  // entrada: las cartas caen una sobre otra; después la de adelante se da vuelta
  if (reduce) cartas[orden[0]].classList.add("is-open");
  else {
    gsap.set(cartas, { y: -innerHeight * .5, opacity: 0, rotation: (i) => (i % 2 ? -25 : 25) });
    ScrollTrigger.create({ id: "mazo", trigger: mazo, start: "top 80%", once: true, onEnter: () => {
      [...orden].reverse().forEach((ci, k) => {
        const p = SLOT[Math.min(orden.indexOf(ci), SLOT.length - 1)];
        gsap.to(cartas[ci], { y: 0, opacity: 1, rotation: p.r, duration: .8, delay: k * .09, ease: "back.out(1.3)" });
      });
      abrirTop(NC * 90 + 750); setTimeout(autoMazo, NC * 90 + 750);
    } });
  }

  /* ---------- Herramientas ---------- */
  const tool = (h) => `<span class="h-tool"><i style="-webkit-mask-image:url('assets/img/tools/${h.src}');mask-image:url('assets/img/tools/${h.src}');--s:${h.s || 1}" role="img" aria-label="${h.alt || h.nombre}"></i>${h.nombre}</span>`;
  const tl = D.herramientas.map(tool).join("");
  $("#tools").innerHTML = tl + `<span aria-hidden="true" style="display:contents">${tl}</span>`;

  /* ---------- Proyectos ---------- */
  const OBRAS = [
    ["eatsy", "Eatsy", "Rediseño Web", "var(--h-frambuesa)", "home-eatsy.jpg"],
    ["yellowmaps", "Yellowmaps", "Diseño integral de producto digital", "var(--h-naranja)", "home-yellowmaps.jpg"],
    ["sybe", "Sybe", "Rediseño Web", "var(--h-oliva)", "home-sybe.jpg?v=2"],
    ["a3-sports", "A3Sports", "Diseño integral de producto digital", "var(--h-baya)", "home-a3sports.jpg"],
    ["vibinet", "Vibinet", "Diseño integral de producto digital", "var(--h-lavanda)", "home-vibinet.jpg?v=2"]
  ];
  $("#obras").innerHTML = OBRAS.map(([slug, n, t, c, img]) => `
    <a class="h-obra h-rv" href="${slug}.html" style="--c:${c}">
      <span class="h-obra__img"><img src="assets/img/mockups/${img}" alt="${n}" loading="lazy" decoding="async"></span>
      <span class="h-obra__name">${n}</span>
      <span class="h-obra__tag">${D.t(t)}</span>
    </a>`).join("") + `
    <a class="h-obra h-obra--mas h-rv" href="services.html">
      <!-- "ver más": fotos que NO están en la cuadrícula de arriba (12-10, no repetir mockups); la de adelante es Kiriux, que no sale en el home -->
      <span class="h-obra__img" aria-hidden="true">
        <span><img src="assets/img/mockups/cover-yellowmaps-wide.jpg" alt="" loading="lazy"></span>
        <span><img src="assets/img/mockups/cover-vibinet.jpg" alt="" loading="lazy"></span>
        <span><img src="assets/img/mockups/cover-kiriux.jpg" alt="" loading="lazy"></span>
      </span>
      <span class="h-obra__mas">${D.t("ver más proyectos")}</span>
    </a>`;
  if (!reduce) {
    const io2 = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io2.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    [...$("#obras").children].forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * .08}s`; io2.observe(el); });
  } else [...$("#obras").children].forEach((el) => el.classList.add("is-in"));

  /* ---------- Referentes: rueda de tarjetas (la del centro derecha, las de los lados giradas) ---------- */
  const REFS = [
    // frases en español (fuente); i18n.js las devuelve a su versión original en inglés
    ["Susan Kare", "ref-susan-kare-2.jpg", "var(--h-lavanda)", "La simplicidad intuitiva.", "Uno siente que algo es fácil de usar cuando el diseño es ", "sencillo y está bien pulido."],
    ["Steve Jobs", "ref-steve-jobs.jpg", "var(--h-baya)", "La conexión entre tecnología y humanidades.", "La tecnología por sí sola no basta. Es la tecnología ", "unida a las humanidades", " lo que hace cantar al corazón."],
    ["Paula Scher", "ref-paula-scher.jpg", "var(--h-frambuesa)", "Aprender a través de la experimentación.", "Es a través de los errores que realmente podés crecer. Tenés que ", "hacerlo mal para llegar a hacerlo bien."],
    ["Don Norman", "ref-don-norman.jpg", "var(--h-naranja)", "Diseñar para las personas.", "Debemos diseñar ", "para cómo se comporta la gente,", " no para cómo quisiéramos que se comportara."],
    ["Dieter Rams", "ref-dieter-rams-retrato.jpg", "var(--h-ocre)", "La simplicidad y lo esencial.", "El buen diseño es ", "el menor diseño posible."]
  ];
  const rueda = $("#rueda");
  // riel sin fin (12-15): las tarjetas van dos veces (la copia, oculta para lectores) para que la rueda
  // siempre esté llena a los dos lados y gire sin cortes, en cualquier dirección
  const refHTML = (copia) => REFS.map(([n, img, c, concepto, a, b, z = ""]) => `
    <figure class="h-ref" style="--c:${c}" ${copia ? 'aria-hidden="true"' : `aria-label="${n}. ${D.t(concepto)}"`}>
      <div class="h-ref__foto" data-ini="${n.split(" ").map((w) => w[0]).join("")}"><img src="assets/img/referentes/${img}" alt="${n}" draggable="false" loading="lazy" onerror="this.parentNode.classList.add('is-missing')"></div>
      <figcaption class="h-ref__body"><p class="h-ref__name">${n}</p><blockquote class="h-ref__quote" data-nowidow="off"><span>“</span>${a}<b>${b}</b>${z}<span>”</span></blockquote></figcaption>
    </figure>`).join("");
  rueda.innerHTML = refHTML(false) + refHTML(true);
  const refs = [...rueda.children], NR = refs.length, NREAL = REFS.length;
  // puntitos (solo se ven en celular): cuál está al centro
  const dots = document.createElement("div"); dots.className = "h-rueda__dots"; dots.setAttribute("aria-hidden", "true");
  dots.innerHTML = REFS.map(() => "<i></i>").join(""); rueda.after(dots);
  let centro = 2, pos = 2, ruedaT = 0, ruedaTw = null;
  const off = (i, p) => { let k = i - p; while (k > NR / 2) k -= NR; while (k < -NR / 2) k += NR; return k; };
  const pintarRueda = () => {
    const w = refs[0].offsetWidth, cel = innerWidth <= 560;
    // celular: la del centro grande y las de los lados asoman (más chicas), sin cortar frases a medias
    const gap = cel ? w * 1.02 : Math.max(w * 1.28, Math.min(innerWidth * .305, w * 1.36));
    refs.forEach((el, i) => {
      const k = off(i, pos), ak = Math.abs(k);
      const sc = cel ? Math.max(.78, 1 - ak * .14) : 1, rot = cel ? k * 5 : k * 7 + (ak > 1.5 ? Math.sign(k) * 6 : 0);
      el.style.transform = `translate3d(${(k * gap).toFixed(1)}px, ${(ak * ak * w * .07 + ak * w * .05).toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      el.style.zIndex = 10 - Math.round(ak);
      el.style.opacity = ak > 2.3 ? Math.max(0, 1 - (ak - 2.3) * 3).toFixed(2) : 1;
      // celular: la frase se ve solo en la del centro y se desvanece según se aleja (sin cortes a medias en los lados)
      el.querySelector(".h-ref__quote").style.opacity = cel ? Math.max(0, 1 - ak * 1.6).toFixed(2) : "";
    });
    const c = ((Math.round(pos) % NREAL) + NREAL) % NREAL;
    [...dots.children].forEach((d, i) => d.classList.toggle("is-on", i === c));
  };
  const irA = (to) => {
    centro = ((to % NR) + NR) % NR;
    const k = off(centro, pos);
    const o = { p: pos };
    if (ruedaTw) ruedaTw.kill();
    ruedaTw = gsap.to(o, { p: pos + k, duration: reduce ? 0 : .9, ease: "power3.inOut", overwrite: true, onUpdate: () => { pos = o.p; pintarRueda(); }, onComplete: () => { pos = ((o.p % NR) + NR) % NR; pintarRueda(); } });
    refs.forEach((el, i) => el.setAttribute("aria-current", i === centro ? "true" : "false"));
  };
  pintarRueda(); addEventListener("resize", pintarRueda);
  irA(2);
  // clic en una de los lados = la trae al centro · arrastrar = rueda
  let rd = null;
  rueda.addEventListener("pointerdown", (e) => { if (e.button) return; rd = { x0: e.clientX, y0: e.clientY, id: e.pointerId, p0: pos, mov: false }; });
  addEventListener("pointermove", (e) => {
    if (!rd || e.pointerId !== rd.id) return;
    const dx = e.clientX - rd.x0;
    if (!rd.mov && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - rd.y0)) { rd.mov = true; rueda.classList.add("is-drag"); if (ruedaTw) ruedaTw.kill(); rd.p0 = pos; }
    if (rd.mov) { pos = rd.p0 - dx / (refs[0].offsetWidth * 1.3); pintarRueda(); }
  });
  const soltarRueda = (e) => {
    if (!rd || e.pointerId !== rd.id) return;
    const r = rd; rd = null; rueda.classList.remove("is-drag");
    if (r.mov) irA(Math.round(pos));
    else { const f = e.target.closest(".h-ref"); if (f) irA(refs.indexOf(f)); }
    auto();
  };
  addEventListener("pointerup", soltarRueda); addEventListener("pointercancel", soltarRueda);
  rueda.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); irA(centro + 1); auto(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); irA(centro - 1); auto(); }
  });
  // pasa sola cada tanto mientras se ve (se frena con el mouse encima)
  let ruedaVisible = false, ruedaHover = false;
  let ruedaLock = false; // en compu el scroll mueve la rueda (bloque "Secciones"): mientras tanto no avanza sola
  const auto = () => { clearInterval(ruedaT); if (!reduce) ruedaT = setInterval(() => { if (ruedaVisible && !ruedaHover && !rd && !ruedaLock && !document.hidden) irA(centro + 1); }, 4200); };
  new IntersectionObserver(([e]) => (ruedaVisible = e.isIntersecting)).observe(rueda);
  rueda.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") ruedaHover = true; });
  rueda.addEventListener("pointerleave", () => (ruedaHover = false));
  auto();


  /* ---------- Secciones al hacer scroll (2026-12-12, v2 "fluida": estructura ER.fx de site.js) ----------
     1. El hero se queda quieto (se oscurece un poco) y "hola, soy Emi" sube encima como un panel (ER.fx.rise).
     2. "Lo que me gusta hacer" entra desde la derecha como panel: borde recto, esquinas estándar que se aplanan; "hola" se oscurece.
     3. Herramientas y proyectos: scroll normal.
     4. "Me inspiran" sube como panel sobre los proyectos y se queda quieta: el scroll gira la rueda hasta que pasan todos.
     5. Final (contacto + pie, juntos): telón compartido en site.js, igual en todas las páginas.
     Todo con inercia (scrub ER.fx.S); igual en compu, iPad y celular (12-13). */
  const FX = D.fx;
  if (FX) {
    const hola = FX.stage([".h-hola", ".h-gusta"], { hold: 1.4 });
    FX.stage(["#inicio"], { after: [hola.st] });
    // "me inspiran" se queda quieta mientras el scroll hace pasar a todos por la rueda; después se sigue
    const insp = FX.stage([".h-inspira"], { hold: NREAL * .6 });
    FX.stage([".h-obras"], { after: [insp.st] });
    FX.desk(() => {
      const S = FX.S, R = () => FX.rp();
      // 1 · hola sube como panel sobre el hero, que se oscurece un poco
      FX.rise(hola.box);
      gsap.to(FX.dim("#inicio"), { opacity: .3, ease: "power1.in", scrollTrigger: { trigger: hola.st, start: "top bottom", end: "top top", scrub: S } });
      // 2 · "lo que me gusta hacer" entra de lado como panel (borde recto, esquinas estándar que se aplanan al llegar)
      gsap.timeline({ scrollTrigger: { trigger: hola.hold, start: "top bottom", end: "bottom bottom", scrub: S, invalidateOnRefresh: true } })
        .fromTo(".h-gusta", { xPercent: 100 }, { xPercent: 0, ease: "power2.inOut" }, 0)
        .fromTo(".h-gusta", { borderTopLeftRadius: R, borderBottomLeftRadius: R }, { borderTopLeftRadius: 0, borderBottomLeftRadius: 0, ease: "power2.in" }, 0)
        .to(FX.dim(".h-hola"), { opacity: .3, ease: "power1.in" }, 0)
        .to({}, { duration: .35 }); // pausa: la sección ya llegó y se queda quieta un momento antes de seguir
      // el mazo se reparte cuando "lo que me gusta hacer" ya casi llegó (no antes, que está fuera de pantalla)
      const m = ScrollTrigger.getById("mazo");
      if (m) { const v = m.vars; m.kill(); ScrollTrigger.create({ ...v, id: "mazo-fx", trigger: hola.hold, start: "60% bottom" }); }
      // 4 · "me inspiran" sube como panel sobre los proyectos y, quieta, el scroll gira la rueda hasta que pasan todos
      FX.rise(insp.box);
      gsap.to(FX.dim(".h-obras"), { opacity: .3, ease: "power1.in", scrollTrigger: { trigger: insp.st, start: "top bottom", end: "top top", scrub: S } });
      const o = { p: 0 }, p0 = 2;
      gsap.to(o, { p: 1, ease: "none", onUpdate: () => {
          if (rd && rd.mov) return;
          if (ruedaTw) ruedaTw.kill();
          pos = p0 + FX.span(o.p) * (NREAL - 1); centro = ((Math.round(pos) % NR) + NR) % NR; pintarRueda();
          refs.forEach((el, i) => el.setAttribute("aria-current", i === centro ? "true" : "false"));
        },
        scrollTrigger: { trigger: insp.hold, start: "top bottom", end: "bottom bottom", scrub: S, onToggle: (st) => (ruedaLock = st.isActive) } }); // al pasar la sección la rueda sigue girando sola
    });
  }

})();
