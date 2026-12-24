/* 12-17 · Compatibilidad: ER.fx.stage mueve secciones a un contenedor nuevo. En Chrome viejo de Android (p. ej. 113)
   los IntersectionObserver que ya vigilaban esos elementos dejan de avisar al moverlos, y el hero, la rueda o los
   carruseles nunca arrancaban. Registramos qué vigila cada observer para volver a vigilarlo después de moverlo. */
(() => {
  const IO = window.IntersectionObserver;
  if (!IO) return;
  const all = new Set();
  class TrackedIO extends IO {
    constructor(cb, o) { super(cb, o); this._t = new Set(); all.add(this); }
    observe(t) { this._t.add(t); super.observe(t); }
    unobserve(t) { this._t.delete(t); super.unobserve(t); }
    disconnect() { this._t.clear(); super.disconnect(); }
  }
  window.IntersectionObserver = TrackedIO;
  (window.ER = window.ER || {}).reobserve = (root) => all.forEach((o) => o._t.forEach((t) => {
    if (root && root.contains(t)) { IO.prototype.unobserve.call(o, t); IO.prototype.observe.call(o, t); }
  }));
})();

/* Partes compartidas: isotipo, dock, botones, panel "Hablemos", pie, cursor y textos que suben. */
(() => {
  const D = window.ER, C = D.contacto, reduce = D.reduce;
  const hasGsap = !!window.gsap;
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  const isHome = !!document.getElementById("inicio");
  const home = isHome ? "" : "index.html";

  /* ---------- Sin palabras sueltas: las últimas 3 palabras de cada texto van juntas ---------- */
  const noWidows = (root = document) => {
    root.querySelectorAll("p, h1, h2, h3, h4, blockquote, li, small, figcaption, dd").forEach((el) => {
      if (el.closest("nav, button, .btn, .band, [data-nowidow='off']") || el.textContent.trim().split(/\s+/).length < 6) return;
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let last = null; while (w.nextNode()) if (w.currentNode.nodeValue.trim()) last = w.currentNode;
      if (!last) return;
      const v = last.nodeValue, m = v.match(/^([\s\S]*?)(\S+)[ \t\n\r]+(\S+)[ \t\n\r]+(\S+)(\s*)$/);
      if (m && (m[2] + m[3] + m[4]).length < 26) last.nodeValue = `${m[1]}${m[2]}\u00A0${m[3]}\u00A0${m[4]}${m[5]}`;
      else { const m2 = v.match(/^([\s\S]*\S)[ \t\n\r]+(\S+)(\s*)$/); if (m2) last.nodeValue = `${m2[1]}\u00A0${m2[2]}${m2[3]}`; }
    });
  };
  D.noWidows = noWidows;
  noWidows();
  window.addEventListener("load", () => noWidows());

  const isoSVG = (cls = "iso", extra = "") => `<svg class="${cls}" viewBox="${D.isoBox}" aria-hidden="true"${extra}><path d="${D.iso}"/></svg>`;
  D.isoSVG = isoSVG;
  document.querySelectorAll("[data-iso]").forEach((el) => (el.outerHTML = isoSVG(el.className.baseVal || el.className || "iso")));

  const ext = `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9 9 3M4.5 3H9v4.5"/></svg>`;
  const close = `<svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.8"><path d="M2 2l12 12M14 2 2 14"/></svg>`;

  /* ---------- Banda con los logos de las herramientas ---------- */
  document.querySelectorAll("[data-band]").forEach((band) => {
    const item = D.herramientas.map((h) =>
      `<span><i class="tool" style="-webkit-mask-image:url('assets/img/tools/${h.src}');mask-image:url('assets/img/tools/${h.src}');--ar:${h.ar || 1}" role="img" aria-label="${h.alt || h.nombre}"></i>${h.nombre}<i class="band__dot" aria-hidden="true"></i></span>`).join("");
    band.innerHTML = item + item;
  });

  /* ---------- Pie de página (réplica del Canva, igual en todas las páginas) ---------- */
  /* ---------- CV (12-17): español e inglés · vista previa antes de descargar ----------
     Cualquier enlace con [data-cv] (home "Descargar CV", pie) abre la vista previa en el idioma de la página,
     con un selector Español / English. Sin JS el enlace descarga directo. */
  const CV = { es: { pdf: "assets/cv/emily-rojas-cv.pdf?v=3", img: "assets/cv/emily-rojas-cv-preview.webp?v=2", name: "Emily-Rojas-CV.pdf" },
               en: { pdf: "assets/cv/emily-rojas-cv-en.pdf?v=1", img: "assets/cv/emily-rojas-cv-en-preview.webp?v=1", name: "Emily-Rojas-CV-EN.pdf" } };
  const cvLang = () => (window.ER && window.ER.en ? "en" : "es");
  const cvPdf = () => CV[cvLang()].pdf, cvName = () => CV[cvLang()].name;
  let cvBox = null, cvLast = null;
  const cvShow = (k) => {
    cvBox.querySelector(".cvp__dl").href = CV[k].pdf; cvBox.querySelector(".cvp__dl").download = CV[k].name;
    cvBox.querySelector(".cvp__doc img").src = CV[k].img;
    cvBox.querySelectorAll(".cvp__lang").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === k));
  };
  const cvClose = () => { cvBox.classList.remove("is-on"); document.documentElement.classList.remove("cvp-open");
    setTimeout(() => { cvBox.hidden = true; }, 300); if (cvLast) cvLast.focus(); };
  const cvOpen = (from) => {
    const t = (x) => (window.ER && window.ER.t ? window.ER.t(x) : x);
    if (!cvBox) {
      cvBox = document.createElement("div"); cvBox.className = "cvp"; cvBox.hidden = true;
      cvBox.setAttribute("role", "dialog"); cvBox.setAttribute("aria-modal", "true"); cvBox.setAttribute("aria-label", t("Vista previa del CV"));
      cvBox.innerHTML = `
        <div class="cvp__bg" data-close></div>
        <div class="cvp__panel">
          <div class="cvp__bar">
            <div class="cvp__langs" role="group" aria-label="${t("Idioma del CV")}">
              <button type="button" class="cvp__lang" data-k="es" lang="es">Español</button><button type="button" class="cvp__lang" data-k="en" lang="en">English</button>
            </div>
            <div class="cvp__right">
              <a class="cvp__dl" href="#" download>${t("Descargar")} <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v9M4 7.5 8 11.5l4-4M3 14h10"/></svg></a>
              <button class="cvp__x" type="button" data-close aria-label="${t("Cerrar")}">×</button>
            </div>
          </div>
          <div class="cvp__doc"><img src="" alt="${t("CV de Emily Rojas Solórzano")}" decoding="async"></div>
        </div>`;
      document.body.append(cvBox);
      cvBox.addEventListener("click", (e) => {
        const l = e.target.closest(".cvp__lang"); if (l) return cvShow(l.dataset.k);
        if (e.target.closest("[data-close]")) cvClose();
      });
      addEventListener("keydown", (e) => { if (e.key === "Escape" && cvBox && !cvBox.hidden) cvClose(); });
    }
    cvLast = from; cvShow(cvLang());
    cvBox.hidden = false; document.documentElement.classList.add("cvp-open");
    void cvBox.offsetWidth; cvBox.classList.add("is-on");
    cvBox.querySelector(".cvp__x").focus();
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-cv]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); cvOpen(a);
  });
  const hcv = document.getElementById("cvLink"); // el del home, en el idioma de la página
  if (hcv) { hcv.href = cvPdf(); hcv.download = cvName(); }

  const footer = document.querySelector("footer.ft, footer.footer");
  if (footer) {
    footer.className = "ft";
    const here = (location.pathname.split("/").pop() || "index.html");
    const cur = (f) => (here === f ? ' aria-current="page"' : "");
    footer.innerHTML = `
      ${isoSVG("ft__iso")}
      <div class="ft__by"><p class="ft__pre">Diseñado &amp; desarrollado por</p><p class="ft__name">Emily Rojas Solórzano,</p></div>
      <nav class="ft__col ft__col--a" aria-label="Contacto">
        <p class="ft__k">contacto</p>
        <a href="${C.linkedin}" target="_blank" rel="noopener">Linkedin</a>
        <a href="${C.github}" target="_blank" rel="noopener">GitHub</a>
        <a href="${C.instagram}" target="_blank" rel="noopener">Instagram</a>
        <a href="${C.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
        <a class="ft__cv" href="${cvPdf()}" download="${cvName()}" data-cv>CV <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v9M4 7.5 8 11.5l4-4M3 14h10"/></svg></a>
      </nav>
      <nav class="ft__col ft__col--b" aria-label="Menú">
        <p class="ft__k">menú</p>
        <a href="index.html"${cur("index.html")}>Home</a>
        <a href="services.html"${cur("services.html")}>Proyectos</a>
        <a href="about.html"${cur("about.html")}>Sobre mí</a>
        <a href="contact.html"${cur("contact.html")}>Contacto</a>
      </nav>
      <a class="ft__mail" href="mailto:${C.email}">${C.email}</a>
      <p class="ft__big" aria-hidden="true">Portafolio</p>
      <p class="ft__copy"><span>©&nbsp; ${new Date().getFullYear()} Emily Rojas Solórzano</span><span>San José, Costa Rica</span></p>`;
  }

  /* ---------- Panel "Hablemos" ----------
     Un solo diseño (réplica del Canva): la página de contacto (.ct-page) y el panel que abre cualquier botón "Hablemos". */
  const planes = { ux: "Diseño UX/UI", web: "Diseño web", app: "Diseño de apps", front: "Desarrollo front-end", hablar: "Solo hablar", otro: "Otra cosa" };
  const ctInner = (titleTag = "p") => `
    <i class="ct-forma" aria-hidden="true"></i>
    <a class="ct-logo" href="index.html" aria-label="Emily Rojas, volver al inicio">${isoSVG("cv-amp")}</a>
    <div class="ct-grid">
      <form class="tform ct-form" novalidate>
        <label class="sr-only" for="tfName">Nombre</label>
        <input id="tfName" name="name" type="text" placeholder="Nombre" autocomplete="name" required>
        <label class="sr-only" for="tfMail">Correo</label>
        <input id="tfMail" name="email" type="email" placeholder="Correo" autocomplete="email" required>
        <label class="sr-only" for="tfWhat">¿Qué necesitas?</label>
        <div class="tform__sel ct-sel"><select id="tfWhat" name="topic"><option value="">¿Qué necesitas?</option>${Object.entries(planes).map(([k, v]) => `<option value="${v}" data-plan="${k}">${v}</option>`).join("")}</select></div>
        <div class="ct-msg">
          <label class="sr-only" for="tfMsg">Cuéntame tu idea</label>
          <textarea id="tfMsg" name="message" placeholder="Cuéntame tu idea..." required></textarea>
          <button class="ct-send" type="submit">Enviar</button>
        </div>
        <input class="sr-only" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="tform__note ct-note" role="status"></p>
      </form>
      <div class="ct-side">
        <${titleTag} class="ct-title" id="talkQ"><b>hablemos,</b> cuéntame lo que necesitas...</${titleTag}>
        <ul class="ct-links">
          <li><a href="mailto:${C.email}"><span>Escribime</span><b>${C.email}</b></a></li>
          <li><a href="${C.whatsapp}" target="_blank" rel="noopener"><span>WhatsApp</span><b>${C.whatsappTexto}</b></a></li>
          <li><a href="${C.linkedin}" target="_blank" rel="noopener"><span>LinkedIn</span><b>emilyyrojasss</b></a></li>
          <li><a href="${C.github}" target="_blank" rel="noopener"><span>GitHub</span><b>emilyyrojasss</b></a></li>
          <li><a href="${C.instagram}" target="_blank" rel="noopener"><span>Instagram</span><b>@emilyrojas.ptf</b></a></li>
        </ul>
      </div>
    </div>
    <p class="ct-legal"><span>© ${new Date().getFullYear()} Emily Rojas Solórzano</span><span>San José, Costa Rica</span></p>`;

  // En la página de contacto el diseño va en la página; en las demás se abre como panel desde los botones
  const pageTalk = document.querySelector(".ct-page");
  let talk = pageTalk;
  if (pageTalk) pageTalk.insertAdjacentHTML("beforeend", ctInner("h1"));
  else {
    talk = document.createElement("div");
    talk.className = "talk ct-page"; talk.id = "talk";
    talk.setAttribute("role", "dialog"); talk.setAttribute("aria-modal", "true"); talk.setAttribute("aria-labelledby", "talkQ");
    talk.innerHTML = `<button class="talk__close ct-close" id="talkClose" aria-label="Cerrar">${close}</button>${ctInner()}`;
    document.body.append(talk);
  }

  // Formulario: el Worker (resend-worker/) lo envía al correo con Resend
  const form = talk.querySelector(".tform"), note = talk.querySelector(".tform__note"), send = form.querySelector("button");
  const plan = new URLSearchParams(location.search).get("plan");
  const opt = plan && form.querySelector(`option[data-plan="${plan}"]`);
  if (opt) opt.selected = true;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(form));
    const bad = [...form.querySelectorAll("[required]")].find((el) => !el.value.trim() || (el.type === "email" && !el.checkValidity()));
    form.querySelectorAll("[required]").forEach((el) => el.classList.toggle("is-bad", el === bad));
    if (bad) { note.textContent = D.t(bad.type === "email" ? "Revisá el email." : "Completá tu nombre, email y mensaje."); bad.focus(); return; }
    send.disabled = true; note.textContent = D.t("Enviando…");
    try {
      const res = await fetch(C.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: v.name, email: v.email, topic: v.topic, message: v.message, website: v.website })
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) throw new Error(out.error || res.status);
      form.reset(); note.textContent = D.t("¡Listo! Te respondo pronto.");
    } catch (err) {
      note.textContent = D.t("No se pudo enviar. Probá de nuevo o escribime por WhatsApp.");
    }
    send.disabled = false;
  });

  if (!pageTalk) {
    let lastFocus = null;
    const openTalk = (x, y) => {
      lastFocus = document.activeElement;
      talk.style.setProperty("--cx", `${x}px`); talk.style.setProperty("--cy", `${y}px`);
      talk.classList.add("is-open");
      document.body.style.overflow = "hidden";
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      if (hasGsap && !reduce) {
        gsap.fromTo(talk, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)`, duration: .65, ease: "power3.inOut" });
        gsap.fromTo(talk.querySelectorAll(".ct-form > *, .ct-title, .ct-links li"), { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .05, delay: .2, ease: "power3.out" });
      } else talk.style.clipPath = "none";
      talk.querySelector("#talkClose").focus();
    };
    const closeTalk = () => {
      const done = () => { talk.classList.remove("is-open"); talk.style.clipPath = ""; document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
      if (hasGsap && !reduce) gsap.to(talk, { clipPath: `circle(0px at ${talk.style.getPropertyValue("--cx")} ${talk.style.getPropertyValue("--cy")})`, duration: .5, ease: "power3.inOut", onComplete: done });
      else done();
    };
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-talk]");
      if (!b) return;
      e.preventDefault();
      const r = b.getBoundingClientRect();
      openTalk(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
    });
    talk.querySelector("#talkClose").addEventListener("click", closeTalk);
    addEventListener("keydown", (e) => { if (e.key === "Escape" && talk.classList.contains("is-open")) closeTalk(); });
  }

  /* ---------- Menú del celular ---------- */
  const nav = document.getElementById("nav");
  const links = nav && nav.querySelector(".nav__links");
  if (links) {
    const items = [...links.querySelectorAll("a.hide-m")];
    const btn = document.createElement("button");
    btn.className = "nav__menu"; btn.type = "button";
    btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "navSheet"); btn.setAttribute("aria-label", D.t("Abrir menú"));
    btn.innerHTML = "<i></i><i></i>";
    links.insertBefore(btn, links.querySelector(".btn"));
    const sheet = document.createElement("div");
    sheet.className = "nav-sheet"; sheet.id = "navSheet"; sheet.hidden = true;
    sheet.innerHTML = `<nav aria-label="Menú">${items.map((a) => `<a href="${a.getAttribute("href")}"${a.hasAttribute("aria-current") ? ' aria-current="page"' : ""}>${a.textContent}</a>`).join("")}<a class="nav-sheet__talk" href="contact.html" data-talk>Hablemos</a></nav>`;
    document.body.append(sheet);
    const set = (open) => {
      btn.setAttribute("aria-expanded", String(open)); btn.setAttribute("aria-label", D.t(open ? "Cerrar menú" : "Abrir menú"));
      nav.classList.toggle("is-menu", open);
      if (open) { sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add("is-open")); }
      else { sheet.classList.remove("is-open"); setTimeout(() => { if (!sheet.classList.contains("is-open")) sheet.hidden = true; }, 350); }
    };
    btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
    sheet.addEventListener("click", (e) => { if (e.target.closest("a") || e.target === sheet) set(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) { set(false); btn.focus(); } });
  }

  /* ---------- El dock aparece como cápsula con la "e" y se abre a lo ancho ---------- */
  D.navIn = () => {
    if (!links || reduce || !hasGsap) return;
    const logo = nav.querySelector(".nav__logo"), iso = logo.querySelector(".iso");
    const items = [...links.children], w = links.scrollWidth, lw = logo.offsetWidth;
    const cs = getComputedStyle(nav), gap = cs.columnGap, padR = cs.paddingRight, padL = cs.paddingLeft;
    gsap.set(nav, { columnGap: 0, paddingRight: padL });
    gsap.set(logo, { width: iso.getBoundingClientRect().width });
    gsap.set(links, { width: 0, overflow: "hidden" });
    gsap.set(items, { opacity: 0, y: 10 });
    gsap.timeline({ onComplete: () => {
      gsap.set(links, { clearProps: "width,overflow" }); gsap.set(logo, { clearProps: "width" });
      gsap.set(nav, { clearProps: "columnGap,paddingRight,transform,opacity" });
    } })
      .fromTo(nav, { scale: .5, opacity: 0 }, { scale: 1, opacity: 1, duration: .7, ease: "back.out(1.8)" })
      .from(iso, { rotate: -90, scale: .4, duration: .8, ease: "back.out(1.6)" }, "<.1")
      .addLabel("open", "+=.3")
      .to(logo, { width: lw, duration: 1, ease: "power4.inOut" }, "open")
      .to(nav, { columnGap: gap, paddingRight: padR, duration: 1, ease: "power4.inOut" }, "open")
      .to(links, { width: w, duration: 1, ease: "power4.inOut" }, "open")
      .to(items, { opacity: 1, y: 0, duration: .55, stagger: .06, ease: "power3.out" }, "open+=.5");
  };
  if (!document.body.classList.contains("is-loading")) D.navIn();

  /* ---------- El dock lee el color de lo que tiene detrás ---------- */
  if (nav) {
    const parse = (c) => { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return v.length > 3 && v[3] === 0 ? null : v; };
    const colorAt = (x, y) => {
      for (const el of document.elementsFromPoint(x, y)) {
        if (nav.contains(el) || el.closest(".nav-sheet")) continue;
        for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
          const cs = getComputedStyle(n);
          const bg = parse(cs.backgroundColor);
          if (bg) return bg;
          const g = cs.backgroundImage.match(/rgba?\([^)]+\)/g);
          if (g) { // degradado: promedia sus colores
            const cs2 = g.map(parse).filter(Boolean);
            if (cs2.length) return [0, 1, 2].map((k) => cs2.reduce((a, c) => a + c[k], 0) / cs2.length);
          }
        }
      }
      return [255, 255, 255];
    };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
    // Leer el fondo es caro: se mide como máximo cada 120 ms y una vez más al terminar el scroll.
    let light = null, tint = "", last = 0, timer = 0;
    const adapt = () => {
      last = performance.now(); timer = 0;
      const r = nav.getBoundingClientRect(), y = r.top + r.height / 2;
      const pts = [r.left + 30, r.left + r.width / 2, r.right - 30].map((x) => colorAt(x, y));
      const avg = [0, 1, 2].map((k) => pts.reduce((a, c) => a + c[k], 0) / pts.length);
      const L = lum(avg);
      // margen para que no parpadee justo en el borde entre dos secciones
      const next = light === null ? L > .42 : light ? L > .36 : L > .48;
      const sheet = document.getElementById("navSheet"); // el menú del celular es el mismo vidrio que el dock
      if (next !== light) { light = next; nav.classList.toggle("on-light", light); if (sheet) sheet.classList.toggle("on-light", light); }
      const t = `rgba(${avg.map(Math.round).join(",")}, ${light ? .35 : .45})`;
      if (t !== tint) { tint = t; nav.style.setProperty("--nav-tint", t); if (sheet) sheet.style.setProperty("--nav-tint", t); }
    };
    const req = () => {
      if (timer) return;
      const wait = Math.max(0, 120 - (performance.now() - last));
      timer = setTimeout(() => requestAnimationFrame(adapt), wait);
    };
    addEventListener("scroll", req, { passive: true });
    addEventListener("scrollend", req);
    addEventListener("resize", req);
    addEventListener("load", req);
    setInterval(() => { if (!document.hidden) req(); }, 2000); // por si cambia algo sin scroll (splash, pines)
    req();
  }

  /* ---------- Links internos (#de-cerca…): scroll suave y sin quedar tapados por el dock ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute("data-talk")) return;
    const id = a.getAttribute("href").slice(1), el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    const top = id === "inicio" ? 0 : el.getBoundingClientRect().top + scrollY - (nav ? nav.offsetHeight + 24 : 0);
    scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    history.replaceState(null, "", "#" + id);
  });

  /* Cursor normal del sistema: sin cursor de proyecto (se dejó la función vacía para no romper llamadas) */
  D.nameCursor = () => {};

  /* ---------- Pie: el nombre gigante se vuelve líquido al pasar el mouse ---------- */
  const big = document.querySelector(".footer__big svg");
  if (big && hasGsap && !reduce) {
    const NS = "http://www.w3.org/2000/svg";
    const defs = document.createElementNS(NS, "defs");
    defs.innerHTML = `<filter id="ftLiquid" x="-5%" y="-25%" width="110%" height="150%">
      <feTurbulence type="fractalNoise" baseFrequency="0.004 0.012" numOctaves="1" seed="4"/>
      <feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    big.prepend(defs);
    const g = big.querySelector("text"), turb = defs.querySelector("feTurbulence"), disp = defs.querySelector("feDisplacementMap");
    const fx = { s: 0, f: 0 };
    let last = null, on = false;
    const apply = () => {
      disp.setAttribute("scale", fx.s.toFixed(1));
      fx.f += .02;
      turb.setAttribute("baseFrequency", `${(.004 + Math.sin(fx.f) * .001).toFixed(5)} ${(.012 + Math.cos(fx.f * 1.3) * .003).toFixed(5)}`);
      if (fx.s < .3 && !on) { g.removeAttribute("filter"); gsap.ticker.remove(apply); }
    };
    const wrap = big.parentElement;
    wrap.addEventListener("pointerenter", () => { on = true; g.setAttribute("filter", "url(#ftLiquid)"); gsap.ticker.remove(apply); gsap.ticker.add(apply); });
    wrap.addEventListener("pointermove", (e) => {
      if (last) {
        const v = Math.hypot(e.clientX - last[0], e.clientY - last[1]);
        gsap.to(fx, { s: Math.min(26, 8 + v * .7), duration: .25, overwrite: true, onComplete: () => gsap.to(fx, { s: on ? 6 : 0, duration: 1.4, ease: "power2.out" }) });
      }
      last = [e.clientX, e.clientY];
    });
    wrap.addEventListener("pointerleave", () => { on = false; last = null; gsap.to(fx, { s: 0, duration: 1, ease: "power2.out", overwrite: true }); });
  }

  /* ---------- El relleno de los botones nace desde el mouse ---------- */
  document.addEventListener("pointerover", (e) => {
    const b = e.target.closest(".btn, .contact__big");
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--mx", `${e.clientX - r.left}px`);
    b.style.setProperty("--my", `${e.clientY - r.top}px`);
    b.style.setProperty("--grow", Math.ceil((Math.hypot(r.width, r.height) * 2) / 10));
  });

  /* ---------- Demos de cada proyecto: computadora / celular ---------- */
  document.querySelectorAll("[data-demo]").forEach((demo) => {
    const tabs = [...demo.querySelectorAll("[role=tab]")], views = [...demo.querySelectorAll("[data-view]")];
    const show = (name) => {
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.target === name)));
      views.forEach((v) => {
        const on = v.dataset.view === name; v.hidden = !on;
        const f = v.querySelector("iframe");
        if (on && f && !f.src) f.src = f.dataset.src;
      });
    };
    // cada iframe va en un "viewport" que lo escala desde el tamaño real del dispositivo
    views.forEach((v) => {
      const f = v.querySelector("iframe"); if (!f) return;
      const vp = document.createElement("div"); vp.className = "dev-vp";
      f.replaceWith(vp); vp.appendChild(f);
      const base = v.dataset.view === "mobile" ? 390 : 1440;
      new ResizeObserver(() => { if (vp.clientWidth) vp.style.setProperty("--s", vp.clientWidth / base); }).observe(vp);
    });
    tabs.forEach((t) => t.addEventListener("click", () => show(t.dataset.target)));
    // se carga recién cuando la demo está cerca de la pantalla
    // 12-15: se carga con anticipación y solo cuando el scroll se detiene un momento: cargar la web en vivo
    // mientras se baja trababa la animación (tirón de ~¼ s)
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let t; const go = () => { clearTimeout(t); t = setTimeout(() => { removeEventListener("scroll", go); show(matchMedia("(max-width: 720px)").matches ? "mobile" : "desktop"); }, 220); };
      addEventListener("scroll", go, { passive: true }); go();
    }, { rootMargin: "1200px" }).observe(demo);
  });
})();

/* Títulos de sección: la última palabra va en fucsia (como "Fashion Minds — … inspiration" de la referencia).
   Se hace después de traducir, así funciona igual en inglés. */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".sec-title > span").forEach((sp) => {
    if (sp.querySelector("em")) return;
    const t = sp.textContent.trim(), i = t.lastIndexOf(" ");
    if (i < 0) return;
    sp.textContent = t.slice(0, i + 1);
    const em = document.createElement("em"); em.className = "acc-word"; em.textContent = t.slice(i + 1);
    sp.append(em);
  });
});

/* Textos que suben línea por línea y títulos que se enfocan; cerca del cursor las letras de los títulos se afinan. */
document.addEventListener("DOMContentLoaded", () => {
  if (!window.gsap || window.ER.reduce) return;
  const REVEAL = ".footer__head, .about__title, .about__text, .social__label, .contact__kicker, .contact__note, .a-kicker, .a-title, .reveal";
  const splitWords = (el) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement.closest(".sticker, svg, .wm") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach((n) => {
      if (!n.nodeValue.trim()) return;
      const frag = document.createDocumentFragment();
      n.nodeValue.split(/([ \t\n\r]+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const m = document.createElement("span"); m.className = "wm";
        const i = document.createElement("span"); i.className = "wi"; i.textContent = part;
        m.append(i); frag.append(m);
      });
      n.replaceWith(frag);
    });
    return [...el.querySelectorAll(".wi")];
  };
  document.querySelectorAll(REVEAL).forEach((el) => {
    if (el.closest("[hidden]")) return;
    const ws = splitWords(el);
    if (!ws.length) return;
    let line = -1, lastTop = null;
    const lines = ws.map((w) => {
      const top = w.parentElement.getBoundingClientRect().top;
      if (lastTop === null || Math.abs(top - lastTop) > 6) { line++; lastTop = top; }
      return line;
    });
    const hold = !!el.closest("[data-hold]");
    const tl = gsap.timeline({ paused: hold, scrollTrigger: hold ? undefined : { trigger: el, start: "top 88%" }, onComplete: () => el.classList.add("is-in") });
    el._reveal = tl;
    ws.forEach((w, k) => tl.from(w, { yPercent: 110, opacity: .3, duration: 1, ease: "power4.out" }, lines[k] * .1));
  });

  document.querySelectorAll(".rv-title, .services__sub, .sec-sub, .work__count").forEach((el) => {
    const head = el.closest(".sec-head, .services__head, .work__head, .feat__head") || el;
    gsap.set(el, { filter: "blur(18px)", opacity: 0, scale: 1.03 });
    gsap.to(el, {
      filter: "blur(0px)", opacity: 1, scale: 1, duration: .9, ease: "power2.out",
      delay: el.classList.contains("rv-title") ? 0 : .2, clearProps: "filter,transform",
      scrollTrigger: { trigger: head, start: "top 72%" }
    });
  });

  if (!matchMedia("(hover: hover)").matches) return;
  const titles = [...document.querySelectorAll(".rv-title > span")].map((sp) => {
    const chs = (txt) => [...txt].map((c) => (c === " " ? " " : `<span class="wch" style="--w:700">${c}</span>`)).join("");
    sp.innerHTML = [...sp.childNodes].map((n) => (n.nodeType === 3 ? chs(n.nodeValue) : `<em class="${n.className}">${chs(n.textContent)}</em>`)).join("");
    const chars = [...sp.querySelectorAll(".wch")];
    return { sp, chars, set: chars.map((c) => gsap.quickTo(c, "--w", { duration: .35, ease: "power3.out" })), on: false, pos: [] };
  });
  const measure = (T) => { T.pos = T.chars.map((c) => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2 + scrollX, r.top + r.height / 2 + scrollY]; }); };
  titles.forEach((T) => (T.R = parseFloat(getComputedStyle(T.sp).fontSize) * 1.6));
  let pe = null, raf = 0;
  const onMove = () => {
    raf = 0; const e = pe;
    titles.forEach((T) => {
      const r = T.sp.getBoundingClientRect(), R = T.R;
      if (r.bottom < -R || r.top > innerHeight + R) { if (T.on) { T.on = false; T.set.forEach((f) => f(700)); } return; }
      const inside = e.clientX > r.left - R && e.clientX < r.right + R && e.clientY > r.top - R && e.clientY < r.bottom + R;
      if (inside && !T.on) { T.on = true; measure(T); }
      if (!inside) { if (T.on) { T.on = false; T.set.forEach((f) => f(700)); } return; }
      const px = e.clientX + scrollX, py = e.clientY + scrollY;
      T.pos.forEach(([x, y], k) => {
        const d = Math.min(1, Math.hypot(px - x, (py - y) * 1.4) / R);
        T.set[k](100 + 600 * d * d);
      });
    });
  };
  addEventListener("pointermove", (e) => { pe = e; if (!raf) raf = requestAnimationFrame(onMove); }, { passive: true });
  addEventListener("resize", () => titles.forEach((T) => { T.R = parseFloat(getComputedStyle(T.sp).fontSize) * 1.6; T.on && measure(T); }));
});

/* ---------- Animaciones al hacer scroll (todas las páginas) ----------
   Cada bloque entra cuando aparece en pantalla: textos suben y se aclaran, fotos se destapan de abajo hacia arriba.
   Usa Web Animations con "translate"/"opacity"/"clip-path", así no pisa los transform, hovers ni transiciones que ya existen.
   Lo que ya tiene su propia animación (hero del home, .h-rv, Sobre mí con GSAP) no se toca. */
document.addEventListener("DOMContentLoaded", () => {
  const D = window.ER || {};
  if (D.reduce || !("IntersectionObserver" in window) || !Element.prototype.animate) return;
  // [selector, tipo]; los hermanos que entran juntos salen en cascada
  const GROUPS = [
    // home
    [".h-gusta__stage, .h-tools", "up"],
    // proyectos
    [".pg-hero__big", "big"], [".pg-title", "up"], [".pg-fan", "up"], [".pg-obra", "up"], 
    // páginas de proyecto
    [".pp-hero__top > *", "up"], [".pp-hero__img", "img"], [".pp-col > *", "up"],
    [".pp-journey__head > *", "up"], [".pp-demo__head > *", "up"], [".pp-stage", "up"],
    [".pp-gal__row > *", "img"], [".pp-skills__k, .pp-skills__win", "up"], [".pp-next", "img"],
    // contacto
    [".ct-page .ct-title, .ct-page .ct-side > *, .ct-page .ct-form", "up"],
    // "¿tienes algo en mente?" y pie de página: la misma entrada en todas las páginas
    [".mt > :not(.mt__flor)", "up"],
    [".ft > :not(.ft__big):not(.ft__iso)", "up"], [".ft__big", "big"]
  ];
  const EASE = "cubic-bezier(.16, 1, .3, 1)";
  const FX = {
    up: (el) => [{ opacity: 0, translate: "0 48px" }, { opacity: 1, translate: "0 0" }],
    big: (el) => [{ opacity: 0, translate: "0 35%" }, { opacity: 1, translate: "0 0" }],
    img: (el) => [{ opacity: .4, clipPath: "inset(100% 0 0 0)" }, { opacity: 1, clipPath: "inset(0 0 0 0)" }]
  };
  const DUR = { up: 850, big: 1100, img: 1100 }; // 12-15: un poco más ágiles
  const items = new Map();
  const deskFx = matchMedia("(prefers-reduced-motion: no-preference)").matches;
  GROUPS.forEach(([sel, kind]) => {
    if (!sel) return;
    document.querySelectorAll(sel).forEach((el) => {
      if (items.has(el) || el.closest("[hidden], .h-rv, .h-end, .talk:not(.ct-page)") || el.classList.contains("h-rv")) return;
      // la galería de Proyectos tiene su propia animación con el scroll en compu (bloque "Proyectos" más abajo)
      if (el.closest(".pg-grid")) return; // la galería de Proyectos entra con su propio batch (bloque "Proyectos")
      // si el elemento ya usa "translate" (centrados, etc.), solo se aclara
      const k = kind !== "img" && getComputedStyle(el).translate !== "none" ? "fade" : kind;
      items.set(el, k);
      el.style.opacity = "0";
    });
  });
  if (!items.size) return;
  // la línea del journey (CSS ya preparado: .is-armed → .is-in)
  const steps = [...document.querySelectorAll(".pp-steps")];
  steps.forEach((s) => s.classList.add("is-armed"));

  const play = (el, i) => {
    const k = items.get(el);
    const frames = k === "fade" ? [{ opacity: 0 }, { opacity: 1 }] : FX[k](el);
    el.style.opacity = "";
    el.animate(frames, { duration: DUR[k] || 900, delay: i * 90, easing: EASE, fill: "backwards" });
    if (k === "img") {
      const img = el.matches("img") ? null : el.querySelector("img");
      if (img) img.animate([{ scale: 1.18 }, { scale: 1 }], { duration: 1600, delay: i * 90, easing: EASE, fill: "backwards" });
    }
  };
  const io = new IntersectionObserver((es) => {
    // los que entran en el mismo momento van en cascada, en orden de lectura
    const vis = es.filter((e) => e.isIntersecting).map((e) => e.target);
    vis.forEach((el, i) => {
      io.unobserve(el);
      if (el.classList.contains("pp-steps")) { el.classList.add("is-in"); return; }
      play(el, Math.min(i, 6));
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  items.forEach((_, el) => io.observe(el));
  steps.forEach((s) => io.observe(s));
  // lo que vive pegado al final (p. ej. "Portafolio" del pie) nunca cruza el -10%: al llegar al fondo, entra lo que esté a la vista
  const atEnd = () => {
    if (innerHeight + scrollY < document.documentElement.scrollHeight - 4) return;
    let i = 0;
    items.forEach((_, el) => {
      if (el.style.opacity !== "0") return;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) { io.unobserve(el); play(el, i++); }
    });
  };
  addEventListener("scroll", atEnd, { passive: true });
});

/* ---------- Textos centrados: mismo ancho máximo (--measure) (2026-12-07; 12-10: ya NO se justifican) ----------
   Todo párrafo centrado recibe .txt-just = centrado + ancho de lectura parejo.
   Se decide por el estilo real (así sirve para cualquier texto nuevo, en cualquier tamaño de pantalla). */
(() => {
  const NO_JUST = ".cv-val, .h-ref, .h-carta, [data-no-just]";
  let raf = 0;
  const run = () => {
    raf = 0;
    document.querySelectorAll("p, blockquote, figcaption, dd").forEach((el) => {
      el.classList.remove("txt-just");
      // excepciones (no se justifican): textos de tarjetas, p. ej. "lo que me representa" (12-08, ella lo pidió)
      if (el.closest(NO_JUST)) return;
      if (getComputedStyle(el).textAlign === "center") el.classList.add("txt-just");
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(run); };
  document.addEventListener("DOMContentLoaded", () => {
    run();
    new MutationObserver((list) => {
      if (list.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1))) ask();
    }).observe(document.body, { childList: true, subtree: true });
  });
  addEventListener("load", ask);
  addEventListener("resize", ask);
})();

/* Galería de proyecto · CELULAR: collage hacia abajo — filas de 1 y 2 fotos alternadas (1·2·2·1·2·1…),
   cada fila justificada con la proporción real de sus fotos (sin recortes). En compu vuelven sus filas originales. */
(() => {
  const gals = [...document.querySelectorAll(".pp-gal")];
  if (!gals.length) return;
  const mq = matchMedia("(max-width: 760px)");
  const orig = gals.map((g) => [...g.querySelectorAll(".pp-gal__row")].map((r) => [...r.children]));
  const pattern = [1, 2, 2];
  const build = () => {
    gals.forEach((g, gi) => {
      const figs = orig[gi].flat();
      g.querySelectorAll(".pp-gal__row").forEach((r) => r.remove());
      const groups = mq.matches ? (() => { const out = []; let i = 0, k = 0; while (i < figs.length) { const n = Math.min(pattern[k++ % pattern.length], figs.length - i); out.push(figs.slice(i, i + n)); i += n; } return out; })() : orig[gi];
      groups.forEach((grp) => { const row = document.createElement("div"); row.className = "pp-gal__row"; grp.forEach((f) => row.appendChild(f)); g.appendChild(row); });
    });
  };
  build();
  mq.addEventListener("change", build);
})();

/* ---------- Secciones al hacer scroll: herramientas compartidas (2026-12-12, v2 "fluida") ----------
   Estructura (CSS al final de site.css, solo compu >900px; en celular todo queda en flujo normal):
     .fx-stage
       .fx-box   → sticky: se queda quieta. Sus hijos se apilan en la misma celda (la 2.ª capa entra ENCIMA de la 1.ª)
       .fx-hold  → (opcional) una pantalla extra de scroll mientras la 2.ª capa entra
       …después  → (opcional) la sección que sube por encima de la caja quieta
   ER.fx.stage([prev, next?], { hold, after }) arma eso. Las animaciones usan scrub con inercia (ER.fx.S) y curvas,
   así se sienten fluidas: como ya no hay que compensar posiciones, la inercia no hace temblar nada.
   ER.fx.rise(el) → la sección sube como un panel: borde recto y esquinas con el radio estándar (--r-panel) que se aplanan.
   El pie (contacto "¿tienes algo en mente?" + .ft, juntos en .h-end) se descubre como telón en TODAS las páginas. */
(() => {
  const D = window.ER = window.ER || {};
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  // 12-13: en celular/iPad la barra del navegador cambia el alto al hacer scroll; sin esto todo se recalcula y "salta"
  ScrollTrigger.config({ ignoreMobileResize: true });
  const $ = (x) => (typeof x === "string" ? document.querySelector(x) : x);
  const clear = (x) => /rgba?\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(x).backgroundColor);
  const solid = (el) => { // lo que tapa necesita fondo propio (el de <main> o el de la página)
    if (!clear(el)) return;
    for (let n = el.parentElement; n; n = n.parentElement) if (!clear(n)) { el.style.backgroundColor = getComputedStyle(n).backgroundColor; return; }
  };
  const H = () => innerHeight;
  const boxes = [];
  // 12-16: alto de la pantalla completa (--vfull de site.css: 100lvh y, en iOS, el tramo bajo la barra): las secciones miden eso y,
  // si se comparara con innerHeight (más bajo con la barra extendida), quedarían subidas al pegarse
  let probe = null;
  const VH = () => {
    if (!probe && document.body) { probe = document.createElement("i"); probe.setAttribute("aria-hidden", "true");
      probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100vh;height:var(--vfull);visibility:hidden;pointer-events:none"; document.body.append(probe); }
    return Math.max(H(), probe ? probe.offsetHeight : 0);
  };
  // 12-16: cada sección quieta debe caber ENTERA en la parte visible (alto completo menos la franja de la barra, debajo del
  // menú). Si su contenido no cabe (pantallas bajas, textos largos, EN), se achica lo justo con zoom; nunca se corta.
  const fit = () => boxes.forEach((b) => [...b.children].forEach((sec) => {
    const kids = [...sec.children].filter((k) => !/absolute|fixed/.test(getComputedStyle(k).position) && !k.classList.contains("fx-dim"));
    kids.forEach((k) => (k.style.zoom = ""));
    const cs = getComputedStyle(sec), full = VH();
    // solo las de pantalla completa (min-height = la pantalla, o alto fijo de hero); las de scroll normal no se tocan
    if (!kids.length || ((parseFloat(cs.minHeight) || 0) < full - 2 && !sec.matches(".h-hero, .pg-hero, .cv-hero"))) return;
    const pads = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
    const rueda = sec.matches(".h-inspira, .pg-actuales");
    for (let i = 0; i < 4; i++) {
      // lo que sobra (incluye márgenes). En las ruedas de tarjetas solo cuenta el alto de la sección: las de los lados, giradas,
      // sobresalen a propósito y scrollHeight las contaba como contenido que no cabe (encogía todo a menos de la mitad)
      const over = Math.max(sec.offsetHeight - full, rueda ? 0 : sec.scrollHeight - sec.clientHeight);
      if (over <= 1) return;
      const content = full - pads + over, z = (parseFloat(kids[0].style.zoom) || 1) * ((full - pads) / content) * .99;
      kids.forEach((k) => (k.style.zoom = z.toFixed(3)));
    }
  }));
  const tops = () => { fit(); boxes.forEach((b) => b.style.setProperty("--fx-top", Math.min(0, VH() - b.offsetHeight) + "px")); };
  ScrollTrigger.addEventListener("refreshInit", tops);
  D.fx = {
    q: "(prefers-reduced-motion: no-preference)", // 12-13: igual en compu, iPad y celular (Emily)
    S: .9, // inercia del scrub (12-15: 1.2 se sentía lento, como que la animación llegaba tarde)
    // 12-13: tramo útil de un progreso 0→1, con respiro al inicio (a) y pausa al final (b): la animación se completa
    // y se queda quieta un momento antes de que se siga bajando, así nunca queda "a medias"
    span(p, a = .08, b = .82) { return Math.min(1, Math.max(0, (p - a) / (b - a))); },
    desk(fn) { gsap.matchMedia().add(D.fx.q, fn); },
    stage(layers, { hold = false, after = [] } = {}) {
      layers = layers.map($).filter(Boolean); after = after.map($).filter(Boolean);
      if (!layers.length) return {};
      const st = document.createElement("div"); st.className = "fx-stage";
      const box = document.createElement("div"); box.className = "fx-box";
      layers[0].before(st); st.append(box); layers.forEach((l) => box.append(l));
      layers.slice(1).forEach(solid);
      let hd = null;
      if (hold) {
        hd = document.createElement("div"); hd.className = "fx-hold"; hd.setAttribute("aria-hidden", "true"); st.append(hd);
        if (typeof hold === "number") hd.style.height = hold * 100 + "svh"; // cuántas pantallas de scroll se queda quieta
      }
      after.forEach((el) => { st.append(el); solid(el.classList.contains("fx-stage") ? el.querySelector(".fx-box > *") : el); });
      boxes.push(box); tops();
      D.reobserve && D.reobserve(st); // 12-17: ver arriba (Chrome viejo de Android)
      return { st, box, hold: hd };
    },
    dim(el) { // velo oscuro para la sección que queda atrás
      el = $(el); let d = el.querySelector(":scope > .fx-dim");
      if (!d) { d = document.createElement("i"); d.className = "fx-dim"; d.setAttribute("aria-hidden", "true"); el.append(d); if (getComputedStyle(el).position === "static") el.style.position = "relative"; el.style.isolation = "isolate"; } // isolate: el velo no tapa a la que entra encima
      return d;
    },
    // tramo [a, b] (en pantallas) del scroll extra de un .fx-hold: para encadenar pasos mientras la sección está quieta
    seg(hold, a, b, vars = {}) {
      return { trigger: hold, start: () => `top+=${a * H()} bottom`, end: () => `top+=${b * H()} bottom`, scrub: D.fx.S, invalidateOnRefresh: true, ...vars };
    },
    // texto que se "rellena" al leer: cada palabra pasa de tenue a llena con el scroll (respeta <b>, <br>, etc.)
    words(el) {
      if (el._fxW) return el._fxW;
      const out = [], walk = (n) => [...n.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(t); return; }
            const w = document.createElement("span"); w.className = "fx-w"; w.textContent = t; frag.append(w); out.push(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && !c.classList.contains("fx-w")) walk(c);
      });
      walk(el); el._fxW = out; return out;
    },
    // 12-13: una ola suave (cada palabra tarda en llenarse y se solapa con ~12 más), más inercia para que leer
    // rápido no se vea brusco, y una pausa al final con todo el texto lleno
    // "from" = qué tan visible arranca el texto sin leer (12-15: sobre fondos con patrón se usa más alto para que no se pierda)
    fill(els, scrollTrigger, from = .16) {
      const ws = [...(typeof els === "string" ? document.querySelectorAll(els) : els)].flatMap((e) => D.fx.words(e));
      if (!ws.length) return null;
      const tl = gsap.timeline({ scrollTrigger: { ...scrollTrigger, scrub: 1.1 } });
      tl.fromTo(ws, { opacity: from }, { opacity: 1, ease: "sine.inOut", duration: 1.2, stagger: .1 }, 0);
      tl.to({}, { duration: tl.duration() * .15 });
      return tl;
    },
    // cuántas pantallas de scroll necesita un texto para leerse con calma (≈ 55 palabras por pantalla)
    readLen(els) { const n = [...document.querySelectorAll(els)].reduce((a, e) => a + e.textContent.trim().split(/\s+/).length, 0); return Math.max(1.1, n / 70); },
    // radio estándar de panel (--r-panel en site.css) en px, para animarlo
    rp() { const k = (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16; return Math.min(52 * k, Math.max(26, innerWidth * .036)); }, // = --r-panel
    // la sección que sube entra como un panel: borde recto, esquinas de arriba con el radio estándar que se aplanan al llegar
    rise(el, vars = {}) {
      el = $(el);
      return gsap.fromTo(el, { borderTopLeftRadius: () => D.fx.rp(), borderTopRightRadius: () => D.fx.rp() },
        { borderTopLeftRadius: 0, borderTopRightRadius: 0, ease: "power2.in",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: D.fx.S, invalidateOnRefresh: true, ...vars } });
    }
  };
  // pie como telón: .h-end = "¿tienes algo en mente?" (si es la última sección) + footer.ft, pegado abajo detrás de <main>
  document.addEventListener("DOMContentLoaded", () => {
    const main = document.querySelector("main"), ft = document.querySelector("footer.ft");
    if (!main || !ft) return;
    let end = document.querySelector(".h-end");
    if (!end) {
      end = document.createElement("div"); end.className = "h-end";
      main.after(end);
      const mt = main.querySelector(":scope > .mt");
      const last = [...main.children].filter((x) => x.matches("section")).pop();
      if (mt && mt === last) end.append(mt);
      end.append(ft);
    }
    document.documentElement.classList.add("has-end");
    const dim = document.createElement("i"); dim.className = "h-end__dim"; dim.setAttribute("aria-hidden", "true"); end.append(dim);
    D.fx.desk(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: main, start: "bottom bottom", end: () => `bottom ${H() - end.offsetHeight}px`, scrub: D.fx.S, invalidateOnRefresh: true, refreshPriority: -1 } });
      tl.fromTo(dim, { opacity: .55 }, { opacity: 0, ease: "none" }, 0);
      const txt = end.querySelectorAll(".mt > :not(.mt__flor)"), flor = end.querySelector(".mt__flor");
      if (txt.length) tl.fromTo(txt, { yPercent: 60 }, { yPercent: 0, ease: "power2.out" }, 0);
      if (flor) tl.fromTo(flor, { rotation: -35, scale: .8 }, { rotation: 0, scale: 1, ease: "power1.out" }, 0);
    });
  });
})();

/* ---------- Proyectos (services.html): secciones al hacer scroll (2026-12-12, v2) ----------
   Al entrar solo se ve el hero · "los más actuales" sube como un panel por encima del hero (que se oscurece un poco),
   se queda quieta mientras el scroll gira el abanico (pasan todos) y luego la galería sube encima ·
   "galería de proyectos": las filas entran una sola vez y se quedan (12-12: se pueden ver todas al bajar/subir) · pie = telón. */
document.addEventListener("DOMContentLoaded", () => {
  const D = window.ER || {};
  if (!D.fx || !document.querySelector(".pg-hero")) return;
  // "los más actuales" se queda quieta mientras el scroll hace girar el abanico (pasan todos); después la galería sube encima
  // 12-15: solo las tarjetas reales (las copias del carrusel infinito tienen aria-hidden); en celular la pausa es más corta
  const nFan = document.querySelectorAll('#fan > .pg-act:not([aria-hidden="true"])').length || 4;
  const cel = matchMedia("(max-width: 760px)").matches;
  const act = D.fx.stage([".pg-actuales"], { hold: nFan * (cel ? .4 : .5), after: [".pg-galeria"] });
  D.fx.stage([".pg-hero"], { after: [act.st] });
  D.fx.desk(() => {
    const S = D.fx.S;
    D.fx.rise(act.box);
    gsap.to(D.fx.dim(".pg-hero"), { opacity: .3, ease: "power1.in", scrollTrigger: { trigger: act.st, start: "top bottom", end: "top top", scrub: S } });
    if (D.fan) {
      const o = { p: 0 };
      gsap.to(o, { p: 1, ease: "none", scrollTrigger: { trigger: act.hold, start: "top bottom", end: "bottom bottom", scrub: S,
        onToggle: (st) => D.fan.lock(st.isActive) } /* al pasar, sigue girando solo */, onUpdate: () => D.fan.scroll(D.fx.span(o.p)) });
    }
    D.fx.rise(".pg-galeria");
    gsap.to(D.fx.dim(".pg-actuales"), { opacity: .3, ease: "power1.in", scrollTrigger: { trigger: ".pg-galeria", start: "top bottom", end: "top top", scrub: S } });
    return () => D.fan && D.fan.lock(false);
  });
  // galería: cada fila entra UNA vez (sube y aparece) y se queda; al volver a subir no desaparece nada
  if (window.gsap && !(D.reduce || matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    const obras = [...document.querySelectorAll(".pg-grid > .pg-obra")];
    gsap.set(obras, { opacity: 0, y: 50 });
    ScrollTrigger.batch(obras, { start: "top 88%", once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: .12, overwrite: true }) });
  }
});
