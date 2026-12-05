// Orbe de partículas del tema Auros: esfera 3D de puntos teal/blanco/lavanda que gira lento.
// Se dibuja dentro de cualquier <div class="orbe"> (las pantallas .dc.html se renderizan después,
// por eso se vigila el DOM). Respeta "reducir movimiento": en ese caso queda quieta.
(function () {
  var N = 1400;
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function puntos() {
    var p = [], g = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = g * i;
      p.push([Math.cos(t) * r, y, Math.sin(t) * r]);
    }
    return p;
  }

  function montar(el) {
    if (el.__orbe) return;
    el.__orbe = true;
    var cv = document.createElement('canvas');
    el.appendChild(cv);
    var ctx = cv.getContext('2d'), P = puntos(), a = 0, w = 0, h = 0, dpr = 1;

    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth; h = el.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
    }

    function dibujar() {
      if (!el.isConnected) return;
      if (cv.width !== Math.round(el.clientWidth * dpr)) medir();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      var R = Math.min(w, h) * 0.46, cx = w / 2, cy = h / 2;
      var ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(0.35), st = Math.sin(0.35);
      // En modo claro (tema-claro.js) los puntos blancos pasan a navy y la menta a teal
      var claro = document.documentElement.getAttribute('data-tema') === 'claro';
      ctx.globalAlpha = claro ? 0.5 : 1; // en claro los puntos no deben competir con el texto del hero
      for (var i = 0; i < P.length; i++) {
        var x = P[i][0], y = P[i][1], z = P[i][2];
        var x1 = x * ca - z * sa, z1 = x * sa + z * ca;
        var y1 = y * ct - z1 * st, z2 = y * st + z1 * ct;
        var d = (z2 + 1) / 2;                      // 0 atrás · 1 al frente
        var px = cx + x1 * R, py = cy + y1 * R;
        var borde = Math.abs(x1) > 0.82 || Math.abs(y1) > 0.86;
        ctx.fillStyle = borde && d > 0.4 ? (claro ? 'rgba(20,111,139,' : 'rgba(172,254,192,') + (0.25 + d * 0.6) + ')'
          : d > 0.62 ? (claro ? 'rgba(8,48,72,' : 'rgba(233,244,246,') + (0.35 + d * 0.6) + ')'
          : (claro ? 'rgba(20,111,139,' : 'rgba(109,182,197,') + (0.12 + d * 0.55) + ')';
        ctx.beginPath();
        ctx.arc(px, py, 0.5 + d * 1.3, 0, 6.2832);
        ctx.fill();
      }
      if (!quieto) { a += 0.0022; requestAnimationFrame(dibujar); }
    }
    medir(); dibujar();
    window.addEventListener('resize', medir);
  }

  function buscar() { document.querySelectorAll('.orbe').forEach(montar); }
  new MutationObserver(buscar).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', buscar);
})();
