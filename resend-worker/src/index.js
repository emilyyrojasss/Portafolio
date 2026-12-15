/* Recibe el formulario "Hablemos" del portafolio y lo envía por correo con Resend.
   La clave de Resend vive como secreto del Worker (RESEND_API_KEY), nunca en el sitio. */

const ORIGINS = [
  "https://portafolio.emilyyrojasss.com",
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "http://localhost:8000",
  "http://localhost:3000"
];

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clip = (s, n) => String(s ?? "").trim().slice(0, n);

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const allowed = ORIGINS.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": allowed ? origin : ORIGINS[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return json({ ok: false, error: "Método no permitido" }, 405);
    if (!allowed) return json({ ok: false, error: "Origen no permitido" }, 403);

    let d;
    try { d = await req.json(); } catch { return json({ ok: false, error: "JSON inválido" }, 400); }

    // Honeypot: los bots llenan el campo oculto; se responde "ok" sin enviar nada
    if (d.website) return json({ ok: true });

    const name = clip(d.name, 120), email = clip(d.email, 200), topic = clip(d.topic, 80) || "Mensaje", message = clip(d.message, 5000);
    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "Faltan datos" }, 400);

    const html = `
      <div style="font-family:system-ui,sans-serif;font-size:15px;color:#222;line-height:1.5">
        <h2 style="margin:0 0 16px;color:#b22357">Nuevo mensaje del portafolio</h2>
        <p><b>Nombre:</b> ${esc(name)}</p>
        <p><b>Correo:</b> <a href="mailto:${esc(email)}">${esc(email)}</a></p>
        <p><b>Qué necesita:</b> ${esc(topic)}</p>
        <p><b>Mensaje:</b></p>
        <p style="white-space:pre-wrap;background:#f6f6f6;padding:12px 16px;border-radius:8px">${esc(message)}</p>
      </div>`;

    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.FROM_EMAIL || "Portafolio <onboarding@resend.dev>",
        to: [env.TO_EMAIL || "contact.emilyrojas@gmail.com"],
        reply_to: email,
        subject: `Portafolio: ${topic} — ${name}`,
        html,
        text: `Nombre: ${name}\nCorreo: ${email}\nQué necesita: ${topic}\n\n${message}`
      })
    });

    if (!r.ok) {
      console.error("Resend", r.status, await r.text());
      return json({ ok: false, error: "No se pudo enviar" }, 502);
    }
    return json({ ok: true });
  }
};
