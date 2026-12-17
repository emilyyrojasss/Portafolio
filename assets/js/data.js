/* Contenido del portafolio: proyectos, servicios, herramientas y contacto. */
window.ER = {
  // La "e" (isotipo oficial)
  iso: "M119.82,138.73l-6.65-2.45c-32.15-16.04-28.57-58.14,5.96-69.26,14.71-4.74,39.99-3.54,51.68,7.76,1.85,1.79,1.68,3.58,1.92,6,.87,8.8,1.58,18.87,2.15,27.63.05.76.14,1.92.17,2.49.17,3.19-3.08,3.34-3.51.21-.21-1.5-.49-4.53-.8-6.27-3.01-16.93-11.8-35.44-31.32-36.6-40.11-2.4-36.74,68.65-3.66,69.87,3.46.13,6.73.34,8.36.43,2.78.15,2.68,3.25-.02,3.21-3.57-.06-8.76-.04-13.68,0-41.22.38-40.42,61.58-10.03,78.59,23.94,13.4,61.05.55,65.57-28.19,1.03-6.53.65-18.69-4.11-23.83-2.39-2.58-5.24-1.4-8.22-.71-13,3.02-33.91,10.03-29.22,26.28.44,1.54,1.04,5.64-.94,5.7-2.33.07-2.88-4.45-3.2-6.19-3.47-18.71,2.95-30.28,19.89-37.97,10.85-4.92,25.41-7.22,32.68-17.46,5.46-7.69,5.25-18.02,4.15-26.91-.27-2.95,2.79-3.09,3.36-.67.67,2.86,2.87,11.78,3.22,14.99,1.5,13.87-.59,26.56-12.33,35.18-1.24.91-3.9,2.22-4.79,3.14-1.68,1.74.5,4.83,1.18,6.77,7.09,20.5-.79,41.26-19.53,51.8-16.52,9.29-41.28,9.19-58.49,1.79-20.83-8.95-34.02-29.52-29.11-52.53,3.95-18.47,21.28-30.52,39.32-32.78Z",
  isoBox: "78 56 132 186",

  contacto: {
    email: "contact.emilyrojas@gmail.com",
    // URL del Cloudflare Worker (carpeta resend-worker/) que envía el formulario con Resend
    formEndpoint: "https://portafolio-contacto.TU-SUBDOMINIO.workers.dev",
    whatsapp: "https://wa.me/50683122993?text=Hola%20Emily%2C%20vi%20tu%20portafolio%20y%20me%20gustar%C3%ADa%20hablar%20contigo.",
    whatsappTexto: "+506 8312 2993",
    linkedin: "https://www.linkedin.com/in/emilyyrojasss/",
    github: "https://github.com/emilyyrojasss",
    instagram: "https://www.instagram.com/emilyrojas.ptf/"
  },

  // En el orden en que se muestran
  proyectos: [
    { slug: "eatsy", logo: "assets/img/logos/eatsy.png", nombre: "Eatsy", bajada: "Link-apps para restaurantes", tag: "Rediseño · Desarrollo web", color: "#e8475a", url: "https://www.eatsycr.com" },
    { slug: "sybe", nombre: "Sybe", bajada: "Marketplace de empresas", tag: "Landing · Diseño y desarrollo web", color: "#4b3fd6", url: "https://usesybe.com" },
    { slug: "yellowmaps", logo: "assets/img/logos/yellowmaps.svg", nombre: "Yellowmaps", bajada: "Promociones cerca de vos", tag: "Branding · App y web", color: "#1d1d1b", url: "https://yellowmaps.net" },
    { slug: "vibinet", logo: "assets/img/logos/vibinet.svg", nombre: "Vibinet", bajada: "Directorio médico", tag: "Branding · UX/UI", color: "#0d5b63", url: "work/vibinet/index.html" },
    { slug: "a3-sports", nombre: "A3 Sports", bajada: "Reserva de canchas", tag: "Branding · UX/UI", color: "#442F2A" },
    { slug: "kiriux", nombre: "Kiriux", bajada: "Clases en vivo", tag: "Branding · UX/UI", color: "#442F2A" }
  ],

  servicios: [
    { nombre: "Investigación UX", frase: "Escuchar a quien lo va a usar", desc: "Miro a la competencia y hablo con quien va a usar el producto antes de diseñar." },
    { nombre: "Arquitectura y flujos", frase: "Ordenar los caminos", desc: "Ordeno la información y los caminos para que cada paso tenga sentido." },
    { nombre: "Wireframes y prototipos", frase: "Probar antes de construir", desc: "Pruebo la idea en Figma antes de construirla, para corregir a tiempo." },
    { nombre: "Diseño de interfaces", frase: "Pantallas que se entienden solas", desc: "Pantallas claras y consistentes, pensadas para que se entiendan solas." },
    { nombre: "Sistemas de diseño", frase: "Que todo hable igual", desc: "Colores, tipografías y componentes ordenados para que todo hable igual." },
    { nombre: "Diseño web", frase: "Sitios que se ven bien en todos lados", desc: "Sitios y landings que se ven bien en cualquier pantalla." },
    { nombre: "Diseño de apps", frase: "Apps que dan ganas de usar", desc: "Interfaces para iOS y Android, del primer flujo a la entrega a desarrollo." },
    { nombre: "Desarrollo front‑end", frase: "Llevar el diseño a código", desc: "Llevo el diseño a código y lo dejo publicado." },
    { nombre: "Branding", frase: "Darle cara a una marca", desc: "Logo, colores y tipografía para que tu marca se reconozca en todos lados." },
    { nombre: "Diseño gráfico", frase: "Piezas que se entienden rápido", desc: "Afiches, flyers y piezas impresas que llaman la atención y se entienden rápido." },
    { nombre: "Contenido para redes", frase: "Contenido con la misma voz", desc: "Posts e historias con la misma cara de tu marca." },
    { nombre: "Aplicaciones de marca", frase: "Llevar la marca al mundo real", desc: "Tarjetas, papelería, empaques y merch para llevar la marca al mundo real." }
  ],

  // Herramientas que uso (logos en assets/img/tools), todas en una caja cuadrada igual. s = ajuste óptico si el logo se ve chico.
  herramientas: [
    { nombre: "Illustrator", src: "adobeillustrator.svg" },
    { nombre: "Photoshop", src: "adobephotoshop.svg" },
    { nombre: "Lightroom", src: "adobelightroom.svg" },
    { nombre: "InDesign", src: "adobeindesign.svg" },
    { nombre: "Canva", src: "canva.svg" },
    { nombre: "CapCut", src: "capcut-icon.png" },
    { nombre: "Figma", src: "figma.svg" },
    { nombre: "Claude", src: "claude.svg" },
    { nombre: "Claude Code", src: "claudecode.svg", s: 1.25 },
    { nombre: "ChatGPT", src: "chatgpt.svg" },
    { nombre: "Grok", src: "grok.svg" },
    { nombre: "Visual Studio Code", src: "visualstudiocode.svg" },
    { nombre: "GitHub", src: "github.svg" }
  ],

  principios: [
    ["Investigar antes de asumir.", "Primero entiendo qué pasa y después diseño."],
    ["Escuchar y entender el contexto.", "Cada proyecto tiene su historia y su gente."],
    ["Experimentar sin modas.", "Uso una herramienta cuando suma, no porque está de moda."],
    ["Equilibrar lo visual y lo funcional.", "Que se vea bien, que funcione y que le sirva a quien lo usa."]
  ],

  // Capturas de cada proyecto (assets/img/pantallas)
  pantallas: {
    vitrina: ["eatsy", "sybe", "vibinet", "yellowmaps"],
    recorridos: ["eatsy", "yellowmaps", "vibinet"]
  },

  reduce: matchMedia("(prefers-reduced-motion: reduce)").matches
};
