/* Bez papíru – verze 6: hvězdné nebe, padající hvězdy, animovaná černá díra */
(() => {
  const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- hvězdné nebe (2 vrstvy, mihotání, posun se scrollem) ---------- */
  const hc = document.getElementById("hvezdy"), hx = hc.getContext("2d");
  let W, H, dpr, hvezdy = [], meteor = null;
  const nove = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    hc.width = W * dpr; hc.height = H * dpr; hx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pocet = Math.round(W * H / 3200);
    hvezdy = Array.from({ length: pocet }, () => ({
      x: Math.random() * W, y: Math.random() * H * 3, r: Math.random() < .92 ? Math.random() * .9 + .2 : Math.random() * 1.4 + .9,
      v: Math.random() < .7 ? .08 : .2, f: Math.random() * Math.PI * 2, s: .4 + Math.random() * 1.6,
    }));
  };
  nove(); addEventListener("resize", nove);
  const kresliHvezdy = t => {
    hx.clearRect(0, 0, W, H);
    const sy = scrollY;
    for (const h of hvezdy) {
      const y = ((h.y - sy * h.v) % (H * 3) + H * 3) % (H * 3);
      if (y > H) continue;
      const a = klid ? .7 : .45 + .55 * Math.abs(Math.sin(t / 1000 * h.s + h.f));
      hx.globalAlpha = a; hx.fillStyle = "#fff";
      hx.beginPath(); hx.arc(h.x, y, h.r, 0, 6.283); hx.fill();
      if (h.r > 1.3) { hx.globalAlpha = a * .25; hx.beginPath(); hx.arc(h.x, y, h.r * 3.2, 0, 6.283); hx.fill(); }
    }
    // občas padající hvězda
    if (!klid) {
      if (!meteor && Math.random() < .004) meteor = { x: Math.random() * W * .8 + W * .1, y: Math.random() * H * .4, d: 0 };
      if (meteor) {
        meteor.d += 1; const p = meteor.d / 50, x = meteor.x + p * 260, y = meteor.y + p * 120;
        const g = hx.createLinearGradient(x - 120, y - 55, x, y); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,255,255,${.9 * (1 - p)})`);
        hx.globalAlpha = 1; hx.strokeStyle = g; hx.lineWidth = 1.4; hx.beginPath(); hx.moveTo(x - 120, y - 55); hx.lineTo(x, y); hx.stroke();
        if (meteor.d > 50) meteor = null;
      }
    }
    hx.globalAlpha = 1;
    if (!klid) requestAnimationFrame(kresliHvezdy);
  };
  requestAnimationFrame(kresliHvezdy);

  /* ---------- černá díra (gravitační čočka + akreční disk) ---------- */
  const dc = document.getElementById("cernaDira"); if (!dc) return;
  const dx = dc.getContext("2d");
  const S = 900; dc.width = S; dc.height = S;
  const c = S / 2, R = S * .085;                       // poloměr „horizontu“
  const castice = Array.from({ length: 2600 }, () => {
    const r = R * (1.6 + Math.pow(Math.random(), 1.8) * 3.4);
    return { r, a: Math.random() * Math.PI * 2, w: .0028 * Math.pow(R * 1.6 / r, 1.5) + .0004, s: Math.random() * 1.3 + .3, j: .35 + Math.random() * .65 };
  });
  let viditelna = false;
  new IntersectionObserver(z => { viditelna = z[0].isIntersecting; }, { rootMargin: "200px" }).observe(dc);
  const sklon = .26; // zploštění disku (pohled z boku)
  const kresliDiru = () => {
    if (viditelna || klid) {
      dx.clearRect(0, 0, S, S);
      // vnější záře
      let g = dx.createRadialGradient(c, c, R, c, c, R * 6);
      g.addColorStop(0, "rgba(255,255,255,.18)"); g.addColorStop(.25, "rgba(255,255,255,.05)"); g.addColorStop(1, "rgba(255,255,255,0)");
      dx.fillStyle = g; dx.fillRect(0, 0, S, S);
      dx.globalCompositeOperation = "lighter";
      // zadní část disku (nad dírou – ohnutá gravitační čočkou do oblouku)
      for (const p of castice) {
        if (!klid) p.a += p.w;
        const sn = Math.sin(p.a), cs = Math.cos(p.a);
        if (sn > 0) continue; // přední polovina se kreslí později
        const x = c + cs * p.r, y = c + sn * p.r * sklon - Math.max(0, 1 - Math.abs(cs)) * R * 1.15 * (R * 2.4 / p.r);
        const jas = p.j * (.55 + .45 * (cs > 0 ? 1 : .6));
        dx.fillStyle = `rgba(255,255,255,${(jas * .5).toFixed(3)})`; dx.fillRect(x, y, p.s, p.s);
      }
      // prstenec fotonů nahoře a dole (čočka)
      dx.globalCompositeOperation = "source-over";
      g = dx.createRadialGradient(c, c, R * .95, c, c, R * 1.55);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.18, "rgba(255,255,255,.95)"); g.addColorStop(.35, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
      dx.fillStyle = g; dx.beginPath(); dx.arc(c, c, R * 1.55, 0, 6.283); dx.fill();
      // horizont událostí
      dx.fillStyle = "#000"; dx.beginPath(); dx.arc(c, c, R * 1.02, 0, 6.283); dx.fill();
      // přední část disku (přes dírou)
      dx.globalCompositeOperation = "lighter";
      for (const p of castice) {
        const sn = Math.sin(p.a), cs = Math.cos(p.a);
        if (sn <= 0) continue;
        const x = c + cs * p.r, y = c + sn * p.r * sklon;
        const jas = p.j * (cs > 0 ? 1 : .55); // relativistické zjasnění jedné strany
        dx.fillStyle = `rgba(255,255,255,${(jas * .75).toFixed(3)})`; dx.fillRect(x, y, p.s * 1.1, p.s * 1.1);
      }
      dx.globalCompositeOperation = "source-over";
    }
    if (!klid) requestAnimationFrame(kresliDiru);
  };
  requestAnimationFrame(kresliDiru);

  /* ---------- štítky „papírování“ padají do díry ---------- */
  const pad = document.getElementById("padajici");
  if (pad && !klid) {
    const stitky = [...pad.children];
    stitky.forEach((el, i) => {
      const uhel = (i / stitky.length) * Math.PI * 2 + .4, vzd = 34 + (i % 3) * 5;
      el.style.left = "50%"; el.style.top = "50%";
      el.animate([
        { opacity: 0, transform: `translate(-50%, -50%) translate(${Math.cos(uhel) * vzd}vw, ${Math.sin(uhel) * vzd * .55}vw) scale(1) rotate(0deg)` },
        { opacity: .9, offset: .25 },
        { opacity: 0, transform: "translate(-50%, -50%) translate(0, 0) scale(.05) rotate(" + (i % 2 ? 260 : -260) + "deg)" },
      ], { duration: 7000, delay: i * 1150, iterations: Infinity, easing: "cubic-bezier(.55,0,.85,.4)" });
    });
  }
})();
