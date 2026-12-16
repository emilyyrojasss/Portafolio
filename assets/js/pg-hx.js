/* Proyectos · hero: la espiral de mockups que tenía el hero del inicio (home.js hasta 12-15), ahora sobre el lila.
   Gira sola, el scroll le da un empujón, y solo corre mientras el hero está en pantalla. */
(() => {
  const stage = document.getElementById("pgHx"), hx = document.getElementById("pgHxIn");
  if (!stage || !hx || !window.gsap) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = 24, STEP_A = 720 / N; // dos vueltas justas: ninguna tarjeta cae encima de otra
  const order = Array.from({ length: N }, (_, i) => (i * 7) % N + 1);
  hx.insertAdjacentHTML("afterbegin", order.map((n) => `<div class="pg-hx__card"><img src="assets/img/espiral/${String(n).padStart(2, "0")}.jpg?v=3" alt="" decoding="async"><i></i></div>`).join(""));
  const cards = [...hx.querySelectorAll(".pg-hx__card")], tints = cards.map((c) => c.lastElementChild);
  let cw, R, stepY, total, movil = false;
  const medir = () => {
    const m = movil = innerWidth < 700, h = stage.clientHeight || innerHeight;
    cw = m ? Math.max(70, Math.min(100, innerWidth * .2)) : Math.max(92, Math.min(170, innerWidth * .11));
    R = cw * (m ? 2.45 : 3.1);
    stepY = Math.max(cw * (m ? .85 : .3), h * (m ? 2.1 : 1.5) / N);
    total = stepY * N;
    hx.style.setProperty("--cw", `${cw}px`);
  };
  medir(); addEventListener("resize", medir);
  const giro = { rot: 0, extra: 0 };
  let vel = 0, lastY = scrollY;
  const pintar = () => {
    const shift = (giro.rot / STEP_A) * stepY;
    for (let i = 0; i < N; i++) {
      let y = (i * stepY - shift) % total; if (y < 0) y += total;
      y -= total / 2;
      const ang = i * STEP_A + giro.rot, rad = ang * Math.PI / 180;
      const face = (Math.cos(rad) + 1) / 2; // 1 = de frente
      const edge = 1 - Math.min(1, Math.max(0, (Math.abs(y) - total * .3) / (total * .18)));
      cards[i].style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotateY(${ang.toFixed(2)}deg) translateZ(${R.toFixed(0)}px)`;
      cards[i].style.opacity = (edge * (.35 + .65 * face)).toFixed(3);
      tints[i].style.opacity = Math.min(.8, .6 * (1 - face)).toFixed(3); // las de atrás se funden con el lila
    }
  };
  hx.style.transform = "rotateX(-6deg) rotateZ(-4deg)";
  let corre = false, lastT = 0;
  const tick = (time) => {
    const dt = Math.min(.064, time - (lastT || time)); lastT = time;
    const dy = scrollY - lastY; lastY = scrollY;
    vel += dy * (movil ? .025 : .06); vel *= .92;
    giro.rot += dt * ((movil ? 5 : 9) + giro.extra) + vel;
    pintar();
  };
  const play = (on) => {
    if (on === corre) return; corre = on;
    if (on) { lastT = 0; lastY = scrollY; vel = 0; gsap.ticker.add(tick); } else gsap.ticker.remove(tick);
  };
  pintar();
  if (reduce) return;
  // entrada: llega de cerca con un impulso de giro que frena; al bajar se aleja y se apaga
  gsap.fromTo(stage, { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.4, ease: "power3.out", delay: .2 });
  gsap.fromTo(giro, { extra: 140 }, { extra: 0, duration: 2.6, ease: "power2.out", delay: .2 });
  if (window.ScrollTrigger) gsap.to(stage, { scale: .85, opacity: .3, ease: "none", scrollTrigger: { trigger: stage.parentElement, start: "top top", end: "bottom top", scrub: true } });
  new IntersectionObserver(([e]) => play(e.isIntersecting)).observe(stage);
})();
