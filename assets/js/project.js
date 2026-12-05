/* Página de proyecto: el nombre sube letra por letra y la portada se acerca. */
(() => {
  if (!window.gsap || window.ER.reduce) return;
  const title = document.getElementById("pjTitle");
  title.querySelectorAll(".pj-word").forEach((w) => {
    w.innerHTML = [...w.textContent].map((c) => `<span class="ch">${c}</span>`).join("");
  });
  gsap.from(title.querySelectorAll(".ch"), { yPercent: 120, rotate: 8, duration: 1, stagger: .035, ease: "power4.out", delay: .15 });
  gsap.from(".pj-hero__lead", { y: 20, opacity: 0, duration: .9, delay: .45, ease: "power3.out" });
  gsap.from(".pj-hero__media", { clipPath: "inset(6% 6% 6% 6% round 24px)", duration: 1.4, ease: "power4.out" });
  // A3 Sports y Kiriux todavía no tienen foto de portada
  if (document.querySelector(".pj-hero__media img")) gsap.from(".pj-hero__media img", { scale: 1.15, duration: 1.8, ease: "power3.out" });
  gsap.utils.toArray(".pj-row figure").forEach((f) => gsap.from(f, { y: 60, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: f, start: "top 90%" } }));
  gsap.from(".pj-list li", { x: -30, opacity: 0, duration: .7, stagger: .06, ease: "power3.out", scrollTrigger: { trigger: ".pj-list", start: "top 85%" } });
})();
