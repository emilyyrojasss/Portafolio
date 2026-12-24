/* Proyectos · hero (2026-12-23): los mockups giran en ÓRBITA alrededor de "proyectos" (antes: espiral que tapaba las letras).
   Los de adelante pasan por debajo de la palabra, grandes y nítidos; los de atrás por encima, chicos y fundidos con el lila.
   La posición se calcula a mano (elipse + profundidad) y cada tarjeta mira siempre al frente: nunca se ve un mockup al revés.
   Scroll: la órbita se abre y avanza ligada al scroll (al subir vuelve igual), sin zoom ni transparencias.
   Solo corre mientras el hero se ve. */
(() => {
  const stage = document.getElementById("pgHx"), hx = document.getElementById("pgHxIn");
  if (!stage || !hx || !window.gsap) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const word = hx.querySelector(".pg-hx__word");
  // elegidos y ordenados para que no queden juntos dos del mismo proyecto ni del mismo color (en vertical van los 10 primeros)
  const FOTOS = [12, 20, 13, 3, 14, 8, 16, 1, 10, 24, 21, 19, 17, 7];
  hx.insertAdjacentHTML("afterbegin", FOTOS.map((n) => `<div class="pg-hx__card"><img src="assets/img/espiral/${String(n).padStart(2, "0")}.jpg?v=3" alt="" decoding="async" draggable="false"><i></i></div>`).join(""));
  const cards = [...hx.querySelectorAll(".pg-hx__card")], tints = cards.map((c) => c.lastElementChild);
  const TAU = Math.PI * 2, INCL = -2.5 * Math.PI / 180, cosI = Math.cos(INCL), sinI = Math.sin(INCL);
  let W, H, N, cw, Rx, Ry;
  const medir = () => {
    W = stage.clientWidth || innerWidth; H = stage.clientHeight || innerHeight;
    const vertical = H > W * 1.05; // celular y tablet parada: la órbita se sale por los lados
    N = vertical ? 10 : FOTOS.length;
    cw = vertical ? Math.min(W * .29, H * .2) : Math.min(W * .118, H * .215);
    Rx = W * (vertical ? .68 : .575);
    Ry = H * (vertical ? .285 : .315);
    hx.style.setProperty("--cw", `${cw.toFixed(1)}px`);
    cards.forEach((c, i) => (c.style.display = i < N ? "" : "none"));
  };
  // rot: giro propio · abre: 0→1 entrada · p: avance del scroll (suavizado) · mx, my: mouse (suavizado)
  const s = { rot: 0, abre: 1, p: 0, mx: 0, my: 0 };
  const pintar = () => {
    const rx = Rx * (.35 + .65 * s.abre) * (1 + s.p * .22), ry = Ry * s.abre * (1 + s.p * .5) * (1 + s.my * .07);
    const giro = s.rot + s.p * 1.1 + (1 - s.abre) * -1.6;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU + giro, z = Math.cos(a), f = (z + 1) / 2; // f: 1 = adelante, 0 = atrás
      const x0 = Math.sin(a) * rx, y0 = Math.sign(z) * Math.pow(Math.abs(z), .65) * ry; // .65: arcos más planos, cruza la altura de la palabra ya fuera de los lados
      const x = x0 * cosI - y0 * sinI + s.mx * cw * (.04 + .16 * f), y = x0 * sinI + y0 * cosI;
      const sc = .52 + .48 * f;
      const c = cards[i];
      c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(${(-4 + Math.sin(a) * 5).toFixed(2)}deg)`;
      const zi = z > 0 ? 51 + Math.round(z * 40) : 49 + Math.round(z * 40); // la palabra está en 50
      if (c._z !== zi) c.style.zIndex = c._z = zi;
      c.style.opacity = Math.min(1, s.abre * 1.6).toFixed(3);
      tints[i].style.opacity = (.62 * Math.pow(1 - f, 1.3)).toFixed(3);
    }
    word.style.transform = `translate(-50%, -50%) translate3d(${(-s.mx * cw * .05).toFixed(1)}px, 0, 0) scale(${(1 - s.p * .08).toFixed(4)})`;
  };
  medir(); pintar();
  addEventListener("resize", () => { medir(); pintar(); });
  if (reduce) return;

  let corre = false, lastT = 0, tx = 0, ty = 0;
  const meta = () => Math.min(1, Math.max(0, scrollY / (H || 1)));
  const tick = (time) => {
    const dt = Math.min(.064, time - (lastT || time)); lastT = time;
    const p = meta();
    if (p >= 1 && s.p > .995) return; // ya lo tapa "los más actuales"
    const k = 1 - Math.exp(-dt * 7), km = 1 - Math.exp(-dt * 3.5); // misma suavidad a 60 o 120 Hz
    s.p += (p - s.p) * k; s.mx += (tx - s.mx) * km; s.my += (ty - s.my) * km;
    s.rot += dt * .115; // una vuelta cada ~55 s
    pintar();
  };
  const play = (on) => {
    if (on === corre) return; corre = on;
    if (on) { lastT = 0; gsap.ticker.add(tick); } else gsap.ticker.remove(tick);
  };
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  // entrada: salen de detrás de la palabra y la órbita se abre girando hasta su lugar
  s.p = meta(); s.abre = 0; pintar();
  gsap.to(s, { abre: 1, duration: 2.2, ease: "expo.out", delay: .25 });
  new IntersectionObserver(([e]) => play(e.isIntersecting)).observe(stage);
})();
