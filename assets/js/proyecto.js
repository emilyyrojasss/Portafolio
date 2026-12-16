/* Páginas de proyecto (compartido): hero con mano, celulares en perspectiva, ficha editorial,
   números que cuentan, antes/después y galería ampliable */
/* resultados: cuentan al aparecer · antes/después · galería ampliable */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // hero con mano: el nombre crece hasta meterse debajo del celular (si es corto, se agiganta)
  document.querySelectorAll(".pp-hero--hand").forEach((sec) => {
    const h = sec.querySelector(".pp-hero__title"), s = h.firstElementChild, hand = sec.querySelector(".pp-hh__hand"), txt = sec.querySelector(".pp-hh__txt");
    const fit = () => { hand.style.height = ""; fit1();
      if (innerWidth <= 760) return;
      // el celular siempre sube hasta montarse sobre el nombre: su borde de arriba queda a media altura del título
      for (let i = 0; i < 3; i++) {
        const sr = sec.getBoundingClientRect(), tr = s.getBoundingClientRect();
        const want = sr.bottom - (tr.top + tr.height * .45);
        hand.style.height = `${Math.max(sr.height * .5, Math.min(want, sr.height * .9))}px`;
        fit1(true);
      }
    };
    const fit1 = (keepH) => {
      h.style.fontSize = ""; hand.style.right = "";
      sec.querySelectorAll(".pp-hero__lead, .pp-hero__tags").forEach((el) => (el.style.maxWidth = ""));
      if (innerWidth <= 760) { // celular: el nombre ocupa todo el ancho
        h.style.fontSize = "100px"; h.style.fontSize = `${Math.min(70 * txt.clientWidth / s.offsetWidth, innerWidth * .3)}px`; return; }
      h.style.fontSize = "100px";
      const target = hand.offsetLeft + hand.offsetWidth * .5 - txt.offsetLeft;
      const maxW = 100 * (sec.clientWidth - txt.offsetLeft - innerWidth * .04) / s.offsetWidth; // nunca se sale de la pantalla
      const fs = Math.min(Math.max(Math.min(100 * target / s.offsetWidth, sec.clientHeight * .42), innerWidth * .125), maxW);
      h.style.fontSize = `${fs}px`;
      // si el nombre ya no puede crecer más (por el alto), el celular se acerca hasta montarse sobre su final
      hand.style.right = "";
      const end = txt.offsetLeft + s.offsetWidth, want = end - hand.offsetWidth * .55;
      if (hand.offsetLeft > want) hand.style.right = `${Math.max(sec.clientWidth - want - hand.offsetWidth, sec.clientWidth * .04)}px`;
      // la frase y las etiquetas no se meten debajo de la mano
      const room = hand.getBoundingClientRect().left - txt.getBoundingClientRect().left - 48;
      sec.querySelectorAll(".pp-hero__lead, .pp-hero__tags").forEach((el) => (el.style.maxWidth = `${room}px`));
    };
    let lastW = 0;
    const refit = () => { if (innerWidth !== lastW) { lastW = innerWidth; fit(); } };
    addEventListener("resize", refit); addEventListener("load", fit);
    document.fonts && document.fonts.ready.then(fit); refit(); setTimeout(fit, 800);
  });
  // título gigante: se ajusta para ocupar todo el ancho, sea cual sea el nombre del proyecto
  document.querySelectorAll(".pp-hero--big .pp-hero__title").forEach((h) => {
    const s = h.firstElementChild;
    const fit = () => { h.style.fontSize = "100px"; const fs = Math.min(100 * h.clientWidth / s.getBoundingClientRect().width, innerHeight * .5);
      h.style.fontSize = `${fs}px`; h.parentElement.style.setProperty("--fs", `${fs}px`); };
    new ResizeObserver(fit).observe(h); document.fonts && document.fonts.ready.then(fit); fit();
  });
  // celular inclinado: la pantalla (390×851) se deforma en perspectiva hasta calzar con el hueco del mockup
  document.querySelectorAll(".pp-tilt").forEach((box) => {
    const scr = box.querySelector(".pp-tilt__scr");
    const Q = box.dataset.q ? JSON.parse(box.dataset.q) : [[443.77, 7.27], [922.85, 77.91], [482.18, 1140.27], [-3.73, 1047.4]], IW = +box.dataset.iw || 939, W = 390, H = 851;
    const fit = () => {
      const k = box.clientWidth / IW, d = Q.map(([x, y]) => [x * k, y * k]);
      const s = [[0, 0], [W, 0], [W, H], [0, H]], A = [], b = [];
      s.forEach(([x, y], i) => { const [u, v] = d[i];
        A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
        A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); });
      for (let c = 0; c < 8; c++) { let m = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
        [A[c], A[m]] = [A[m], A[c]]; [b[c], b[m]] = [b[m], b[c]];
        for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let j = c; j < 8; j++) A[r][j] -= f * A[c][j]; b[r] -= f * b[c]; } }
      const h = b.map((v, i) => v / A[i][i]);
      if (!box.clientWidth || h.some((v) => !isFinite(v))) return;
      scr.style.transform = `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
    };
    new ResizeObserver(fit).observe(box); fit();
    addEventListener("load", fit); setTimeout(fit, 600); setTimeout(fit, 1600);
  });
  const nums = document.querySelectorAll(".pp-ed [data-count]");
  if (nums.length && !reduce && window.gsap) {
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return; io.disconnect();
      nums.forEach((n) => { const to = +n.dataset.count, plus = n.textContent.startsWith("+") ? "+" : "", o = { v: 0 };
        gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", onUpdate: () => (n.textContent = plus + Math.round(o.v)) }); });
    }, { threshold: .5 }).observe(nums[0]);
  }
  const items = [...document.querySelectorAll(".pp-ed__list li")];
  if (items.length) {
    let cur = 0, hold = false, seen = false;
    const on = (i) => { cur = i; items.forEach((li, k) => li.classList.toggle("is-on", k === i)); };
    items.forEach((li, i) => { li.addEventListener("mouseenter", () => { hold = true; on(i); }); li.addEventListener("click", () => on(i)); });
    document.querySelector(".pp-ed__list").addEventListener("mouseleave", () => (hold = false));
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: .4 }).observe(document.querySelector(".pp-ed"));
    if (!reduce) setInterval(() => { if (seen && !hold && !document.hidden) on((cur + 1) % items.length); }, 5000);
  }
  const chs = document.querySelectorAll(".pp-rv");
  if (reduce || !("IntersectionObserver" in window)) chs.forEach((c) => c.classList.add("is-in"));
  else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: .2 }); chs.forEach((c) => io.observe(c)); }
  const ba = document.querySelector(".pp-ba__box");
  if (ba) ba.querySelector("input").addEventListener("input", (e) => ba.style.setProperty("--x", e.target.value + "%"));
  const dlg = document.getElementById("ppZoom");
  if (dlg) {
    document.querySelectorAll(".pp-gal img").forEach((im) => {
      im.closest("figure").addEventListener("click", () => { dlg.querySelector("img").src = im.src; dlg.querySelector("img").alt = im.alt; dlg.showModal(); });
    });
    dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest(".pp-zoom__x")) dlg.close(); });
  }
})();
