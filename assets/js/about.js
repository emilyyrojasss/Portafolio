/* Sobre mí (rediseño Canva 2026-12-04): entradas suaves al hacer scroll. Sin GSAP o con movimiento reducido, todo queda visible. */
document.addEventListener("DOMContentLoaded", () => {
  const D = window.ER || {};

  /* ---------- Cortina: tocar (o pasar el mouse por) una franja la abre y cierra la anterior ---------- */
  const curts = [...document.querySelectorAll(".cv-curt")];
  const openCurt = (it) => {
    if (it.classList.contains("is-open")) return;
    curts.forEach((x) => { x.classList.toggle("is-open", x === it); x.querySelector(".cv-curt__tab").setAttribute("aria-expanded", String(x === it)); });
    // el contenido del panel entra en cascada y el certificado "cae" girando a su lugar
    if (window.gsap && !(D.reduce || matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      // 12-15: más fluido: el contenido entra MIENTRAS la tarjeta crece (sin esperar), suave y sin rebote ni giro
      gsap.fromTo(it.querySelectorAll(".cv-curt__txt > *"), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: "power2.out", stagger: .05, delay: .28, overwrite: true });
      gsap.fromTo(it.querySelector(".cv-curt__pic"), { y: 16, scale: .97, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .8, ease: "power2.out", delay: .34, overwrite: true });
    }
  };
  let curtT;
  curts.forEach((it) => {
    const tab = it.querySelector(".cv-curt__tab");
    // en iPad y celular (franjas apiladas) tocar la abierta la cierra: se pueden cerrar todas
    tab.addEventListener("click", () => {
      if (it.classList.contains("is-open") && matchMedia("(max-width: 860px)").matches) {
        it.classList.remove("is-open"); tab.setAttribute("aria-expanded", "false");
      } else openCurt(it);
    });
    if (matchMedia("(hover: hover) and (min-width: 861px)").matches) {
      it.addEventListener("pointerenter", () => { clearTimeout(curtT); curtT = setTimeout(() => openCurt(it), 160); });
      it.addEventListener("pointerleave", () => clearTimeout(curtT));
    }
  });

  /* ---------- Reconocimientos y certificaciones: click abre el certificado en grande ---------- */
  const zoom = document.getElementById("certZoom");
  const certRows = [...document.querySelectorAll(".cv-curt__pic")];
  if (zoom) {
    const zImg = zoom.querySelector("img"), zCred = zoom.querySelector(".zoom__cred");
    certRows.forEach((b) => b.addEventListener("click", () => {
      zImg.src = b.dataset.zoom; zImg.alt = b.dataset.alt || "";
      zCred.hidden = !b.dataset.cred; if (b.dataset.cred) zCred.href = b.dataset.cred;
      zoom.showModal();
    }));
    zoom.querySelector(".zoom__close").addEventListener("click", () => zoom.close());
    zoom.addEventListener("click", (e) => { if (e.target !== zImg && !zCred.contains(e.target)) zoom.close(); });
  }
  if (!window.gsap || D.reduce || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  const st = (trigger, start = "top 80%") => ({ trigger, start, once: true });
  const up = { y: 40, opacity: 0, duration: 1, ease: "power3.out" };

  /* Hero al cargar (no usa scroll, 2026-12-12): baja como una cortina el frambuesa liso con el texto,
     y después entra de lado todo el panel de la foto (fondo baya con la flor + Emily). */
  gsap.timeline({ delay: .15 })
    .fromTo(".cv-hero", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power4.inOut", clearProps: "clipPath" })
    .fromTo(".cv-hero__img", { xPercent: 100 }, { xPercent: 0, duration: 1.3, ease: "power4.out" }, .55)
    .from(".cv-hero__copy > *", { ...up, stagger: .1 }, .7);

  const desk = D.fx && matchMedia(D.fx.q).matches;
  /* Secciones al hacer scroll (compu, v2 "fluida"): estructura ER.fx de site.js, todo con inercia y curvas
     · "Soy diseñadora publicitaria…" viene de atrás hacia adelante (de chiquita a grande) sobre el hero, que se oscurece
     · "¿cómo llegué hasta aquí?" sube encima como un panel (borde recto, esquinas estándar)
     · "lo que me representa" entra desde la derecha como panel; la historia se oscurece un poco
     · skills: SIN entrada (12-12, Emily): la banda ya se mueve sola · AI & Beyond: se abre desde el centro, como puertas */
  if (D.fx) {
    const FX = D.fx;
    // la historia y "lo que me representa" comparten pantalla quieta: 1) se rellena el texto · 2) entran los valores ·
    // 3) el scroll pasa las tarjetas una por una. Los reconocimientos igual: se van abriendo uno por uno.
    const NV = document.querySelectorAll(".cv-values .cv-val").length || 4, NC = curts.length || 6;
    const T_FILL = FX.readLen(".cv-story p"), T_IN = 1, T_CARDS = NV * .5; // 12-15: ritmo más ágil
    const hist = FX.stage([".cv-story", ".cv-values"], { hold: T_FILL + T_IN + T_CARDS });
    const certs = FX.stage([".cv-certs"], { hold: NC * .45 });
    // AI & Beyond (12-13): también se queda quieta mientras se lee; antes se rellenaba mientras pasaba y no daba tiempo
    const T_AI = FX.readLen(".cv-ai p"), ai = FX.stage([".cv-ai"], { hold: T_AI });
    const top = FX.stage([".cv-hero", ".cv-intro"], { hold: true, after: [hist.st] });
    FX.desk(() => {
      const S = FX.S, R = () => FX.rp();
      let valIdx = -1, curtIdx = 0; // tramo actual del scroll (valores / reconocimientos)
      gsap.timeline({ scrollTrigger: { trigger: top.hold, start: "top bottom", end: "bottom bottom", scrub: S, invalidateOnRefresh: true } })
        .fromTo(".cv-intro", { scale: .3, borderRadius: R, transformOrigin: "50% 60%" }, { scale: 1, borderRadius: 0, ease: "power2.inOut" }, 0)
        .fromTo(".cv-intro", { opacity: 0 }, { opacity: 1, duration: .2, ease: "power1.out" }, 0)
        .to(FX.dim(".cv-hero"), { opacity: .3, ease: "power1.in" }, 0);
      FX.rise(hist.box);
      gsap.to(FX.dim(".cv-intro"), { opacity: .3, ease: "power1.in", scrollTrigger: { trigger: hist.st, start: "top bottom", end: "top top", scrub: S } });
      // 1 · "¿cómo llegué hasta aquí?": el texto se rellena como si lo fueras leyendo
      FX.fill(".cv-story p", FX.seg(hist.hold, 0, T_FILL), .5); // 12-15: arranca al 50% para que se lea sobre las flores
      // 2 · "lo que me representa" entra de lado
      gsap.timeline({ scrollTrigger: FX.seg(hist.hold, T_FILL, T_FILL + T_IN) })
        .fromTo(".cv-values", { xPercent: 100 }, { xPercent: 0, ease: "power2.inOut" }, 0)
        .fromTo(".cv-values", { borderTopLeftRadius: R, borderBottomLeftRadius: R }, { borderTopLeftRadius: 0, borderBottomLeftRadius: 0, ease: "power2.in" }, 0)
        .to(FX.dim(".cv-story"), { opacity: .3, ease: "power1.in" }, 0)
        .to({}, { duration: .25 });
      // 12-17: mientras se lee la historia y entra "lo que me representa", el carrusel queda quieto en la primera
      // tarjeta (antes avanzaba solo y, al empezar el tramo de las tarjetas, saltaba de vuelta a "Trabajo en equipo")
      ScrollTrigger.create({ ...FX.seg(hist.hold, 0, T_FILL + T_IN), scrub: false,
        onToggle: (st) => { if (st.isActive) { D.valLock && D.valLock(true); valIdx = 0; D.valGo && D.valGo(0); } } });
      // 3 · el scroll pasa las tarjetas (trabajo en equipo, transparencia…) una por una; al terminar se sigue
      // (D.valGo / D.valLock los define el carrusel, más abajo)
      ScrollTrigger.create({ ...FX.seg(hist.hold, T_FILL + T_IN, T_FILL + T_IN + T_CARDS), scrub: false,
        onToggle: (st) => D.valLock && D.valLock(st.isActive), // al pasar, el carrusel sigue solo
        // 12-15: solo cambia de tarjeta al pasar a otro tramo del scroll; así una flecha/toque no se pisa con un temblor del scroll
        onUpdate: (st) => { const i = Math.min(NV - 1, Math.floor(FX.span(st.progress, 0, .85) * NV)); if (i !== valIdx) { valIdx = i; D.valGo && D.valGo(i); } } }); // la última tiene su pausa
      // reconocimientos: primero abierto Effie College 2025 y, con el scroll, se abren los demás uno por uno
      openCurt(curts[0]);
      ScrollTrigger.create({ trigger: certs.hold, start: "top bottom", end: "bottom bottom", invalidateOnRefresh: true,
        // 12-15: igual que arriba. Al tocar una franja cambia el alto, el navegador corrige unos px el scroll y eso
        // reabría la que tocaba por posición: ahora el scroll solo manda cuando entra a otro tramo
        onUpdate: (st) => { const i = Math.min(NC - 1, Math.floor(FX.span(st.progress, 0, .85) * NC)); if (i !== curtIdx) { curtIdx = i; openCurt(curts[i]); } } });
      gsap.fromTo(".cv-ai", { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", scrollTrigger: { trigger: ai.st, start: "top 95%", end: "top top", scrub: S } });
      FX.fill(".cv-ai p", FX.seg(ai.hold, 0, T_AI));
    });
  }

  // Tarjetas con fotos (imagen de Canva): entran girando un poquito (en celular; en compu entra toda la sección)
  if (!desk) {
    gsap.from(".cv-cards", { y: 60, rotate: -4, opacity: 0, duration: 1.1, ease: "back.out(1.3)", scrollTrigger: st(".cv-intro") });
    gsap.from(".cv-intro__text", { ...up, scrollTrigger: st(".cv-intro") });
  }

  // Bloques de texto
  [".cv-story", ".cv-ai"].forEach((s) => { if (!desk) gsap.from(`${s} > :not(.cv-flor)`, { ...up, stagger: .12, scrollTrigger: st(s) }); });
  // AI & Beyond (y la historia en celular): el texto se rellena con el scroll, como si lo fueras leyendo
  if (D.fx) {
    if (!desk) D.fx.fill(".cv-ai p", { trigger: ".cv-ai", start: "top 70%", end: "bottom 75%" });
    if (!desk) D.fx.fill(".cv-story p", { trigger: ".cv-story", start: "top 70%", end: "bottom 80%", scrub: D.fx.S }, .5);
  }
  /* ---------- "lo que me representa": carrusel con zoom, una tarjeta a la vez ---------- */
  const vSec = document.querySelector(".cv-values"), rail = vSec && vSec.querySelector(".cv-values__rail");
  const cards = rail ? [...rail.querySelectorAll(".cv-val")] : [];
  // El título sube línea por línea (máscara)
  gsap.from(".cv-values__title .cv-line > span", { yPercent: 110, duration: 1, ease: "power4.out", stagger: .12, scrollTrigger: st(".cv-values", "top 70%") });

  const mm = gsap.matchMedia();
  // el mismo carrusel (animación + flechas + barritas) en compu, iPad y celular (12-10, ella lo pidió)
  mm.add("all", () => {
    vSec.classList.add("is-auto");
    /* Carrusel en línea: el primer lugar siempre tiene la tarjeta grande. Avanza solo (la barrita de la tarjeta
       activa se va llenando para mostrar cuándo cambia) y también a mano: flechas, barritas, click en una tarjeta,
       arrastrar la fila o las flechas del teclado. Al tocar algo, el contador vuelve a empezar. */
    const logos = cards.map((c) => c.querySelector(".cv-amp"));
    const dots = [...vSec.querySelectorAll(".cv-values__dot")];
    const ON = { scale: 1.1, opacity: 1, zIndex: 5, boxShadow: "0 30px 60px -22px rgba(81, 42, 21, .55)" };
    const OFF = { scale: .94, opacity: .85, zIndex: 1, boxShadow: "0 18px 34px -18px rgba(81, 42, 21, .4)" };
    const n = cards.length, DELAY = 4;
    let base = [], extra = 0, pos = cards.map((_, i) => i), timer = null, hover = false, inView = false, started = false, busyUntil = 0;
    vSec.style.setProperty("--dur", DELAY + "s");

    const measure = () => { gsap.set(cards, { x: 0 }); base = cards.map((c) => c.offsetLeft); extra = cards[0].offsetWidth * .05; };
    const slotX = (sl) => base[sl] + (sl > 0 ? extra : 0);
    const layout = () => cards.forEach((c, i) => gsap.set(c, { x: slotX(pos[i]) - base[i], ...(pos[i] === 0 ? ON : OFF) }));
    const front = () => pos.indexOf(0);
    const sync = () => {
      const f = front();
      dots.forEach((d, i) => { d.classList.toggle("is-on", i === f); d.setAttribute("aria-current", String(i === f)); });
      cards.forEach((c, i) => c.classList.toggle("is-front", i === f));
    };
    measure(); gsap.set(cards, { transformOrigin: "50% 50%" }); layout(); sync();

    // k > 0: avanza k lugares (las de adelante salen y vuelven al final); k < 0: retrocede
    const shift = (k) => {
      if (!k || performance.now() < busyUntil) return false;
      busyUntil = performance.now() + 750;
      cards.forEach((c, i) => {
        const sl = pos[i], to = ((sl - k) % n + n) % n, wraps = k > 0 ? sl < k : sl - k >= n;
        pos[i] = to;
        const look = to === 0 ? ON : OFF;
        gsap.killTweensOf(c);
        if (wraps) {
          const dy = k > 0 ? -1 : 1;
          gsap.timeline()
            .to(c, { y: 26 * dy, opacity: 0, scale: .9, duration: .28, ease: "power2.in" })
            .set(c, { x: slotX(to) - base[i], y: -26 * dy, zIndex: look.zIndex, boxShadow: look.boxShadow })
            .to(c, { y: 0, opacity: look.opacity, scale: look.scale, duration: .5, ease: "power3.out" }, "+=.08");
        } else {
          gsap.to(c, { x: slotX(to) - base[i], y: 0, ...look, duration: .75, ease: "power3.inOut" });
        }
        if (to === 0) gsap.fromTo(logos[i], { rotation: 0 }, { rotation: 360, duration: .9, ease: "power3.inOut", delay: .15 });
      });
      sync();
      return true;
    };
    // la barrita activa se llena en DELAY segundos; al reiniciar vuelve a cero
    const runBar = (on) => { vSec.classList.remove("is-running"); if (on) { void vSec.offsetWidth; vSec.classList.add("is-running"); } };
    const tick = () => {
      clearTimeout(timer);
      const go = !hover && inView && !scrollCtl;
      runBar(go);
      if (go) timer = setTimeout(() => { shift(1); tick(); }, DELAY * 1000);
    };
    const manual = (k) => { if (shift(k)) tick(); };
    // en compu el scroll elige la tarjeta del frente (bloque "Secciones" más arriba): sin avance automático mientras tanto
    let scrollCtl = false, want = null, retry = 0;
    const goTo = () => {
      clearTimeout(retry);
      if (want === null || want === front()) return;
      const sl = pos[want], k = sl > n / 2 ? sl - n : sl;
      if (!shift(k)) retry = setTimeout(goTo, 120);
    };
    D.valGo = (i) => { want = i; goTo(); };
    D.valLock = (v) => { if (scrollCtl !== v) { scrollCtl = v; tick(); } };

    const ac = new AbortController(), on = { signal: ac.signal };
    vSec.querySelectorAll(".cv-values__btn").forEach((b) => b.addEventListener("click", () => manual(+b.dataset.dir), on));
    dots.forEach((d, i) => d.addEventListener("click", () => manual(pos[i]), on));
    // click en una tarjeta de atrás = la trae adelante (si no se arrastró)
    let downX = null, dragged = false;
    rail.addEventListener("pointerdown", (e) => { downX = e.clientX; dragged = false; }, on);
    rail.addEventListener("pointerup", (e) => {
      if (downX === null) return;
      const dx = e.clientX - downX; downX = null;
      if (Math.abs(dx) > 40) { dragged = true; manual(dx < 0 ? 1 : -1); }
    }, on);
    cards.forEach((c, i) => c.addEventListener("click", () => { if (!dragged && pos[i] !== 0) manual(pos[i]); }, on));
    rail.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); manual(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); manual(-1); }
    }, on);
    // con el mouse encima de la fila se pausa (la barrita vuelve a cero)
    rail.addEventListener("pointerenter", () => { hover = true; tick(); }, on);
    rail.addEventListener("pointerleave", () => { hover = false; downX = null; tick(); }, on);
    window.addEventListener("resize", () => { measure(); layout(); }, on);

    // arranca cuando la sección se ve; se detiene cuando sale de pantalla
    const trig = ScrollTrigger.create({ trigger: vSec, start: "top 65%", end: "bottom 20%",
      onToggle: (self) => { inView = self.isActive; if (inView && !started) { started = true; gsap.fromTo(logos[front()], { rotation: 0 }, { rotation: 360, duration: 1, ease: "power3.inOut" }); } tick(); } });

    return () => { clearTimeout(timer); trig.kill(); ac.abort(); runBar(false);
      vSec.classList.remove("is-auto"); gsap.set([...cards, ...logos], { clearProps: "all" }); };
  });

  // Hover: la tarjeta se inclina hacia el cursor y el brillo la sigue
  if (matchMedia("(hover: hover)").matches) cards.forEach((c) => {
    const rx = gsap.quickTo(c, "rotationX", { duration: .5, ease: "power3.out" });
    const ry = gsap.quickTo(c, "rotationY", { duration: .5, ease: "power3.out" });
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      rx((.5 - py) * 12); ry((px - .5) * 14);
      c.style.setProperty("--mx", px * 100 + "%"); c.style.setProperty("--my", py * 100 + "%");
    });
    c.addEventListener("pointerleave", () => { rx(0); ry(0); });
  });

  // Las flores giran lentito con el scroll
  document.querySelectorAll(".cv-flor").forEach((f) => {
    const sec = f.closest("section, figure");
    gsap.to(f, { rotate: "+=25", ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- Cortina: las franjas bajan una por una, como una cortina que se corre ---------- */
  gsap.from(".cv-certs__title .cv-line > span", { yPercent: 110, duration: 1, ease: "power4.out", stagger: .12, scrollTrigger: st(".cv-certs", "top 75%") });
  gsap.timeline({ scrollTrigger: st(".cv-curtain", "top 80%") })
    .from(".cv-curt", { scaleY: 0, duration: 1.1, ease: "power4.inOut", stagger: .08, clearProps: "transform" })
    .from(".cv-curt__tab", { y: -20, opacity: 0, duration: .6, ease: "power3.out", stagger: .06 }, "-=.6")
    // fromTo (no from): openCurt() ya dejó el primer certificado en opacity 0 al cargar, y from() tomaba ese 0 como final: quedaba invisible
    .fromTo(".cv-curt.is-open .cv-curt__panel > *", { x: 30, opacity: 0 }, { x: 0, opacity: 1, duration: .7, ease: "power3.out", stagger: .1 }, "-=.4");

  // "Portafolio" sube al llegar al pie
  // Hay una sección fijada en el medio: reordenar y recalcular los demás disparadores
  ScrollTrigger.sort(); ScrollTrigger.refresh();
});
