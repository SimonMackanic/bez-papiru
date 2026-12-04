/* Bez papíru – verze 3: efekty navíc */
(() => {
  const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const jemnyKurzor = matchMedia("(pointer: fine)").matches;

  // úvodní animace (jen při prvním otevření v relaci)
  const intro = document.getElementById("intro");
  if (klid || sessionStorage.getItem("introVideno")) intro.remove();
  else { sessionStorage.setItem("introVideno", "1"); setTimeout(() => { intro.classList.add("pryc"); setTimeout(() => intro.remove(), 800); }, 1350); }

  // živé pozadí – pomalu plovoucí modré záře
  const cv = document.getElementById("aurora"), ctx = cv.getContext("2d");
  const skvrny = [
    { x: .2, y: .1, r: .55, c: [205, 208, 216], a: .32, s: .00011 },
    { x: .85, y: .3, r: .5, c: [110, 112, 120], a: .28, s: .00009 },
    { x: .5, y: 1.05, r: .7, c: [230, 232, 238], a: .3, s: .00007 },
    { x: .05, y: .75, r: .45, c: [60, 62, 70], a: .35, s: .00013 },
  ];
  let w, h, dpr;
  const velikost = () => { dpr = Math.min(1.5, devicePixelRatio || 1); w = cv.width = innerWidth * dpr / 2; h = cv.height = innerHeight * dpr / 2; };
  velikost(); addEventListener("resize", velikost);
  let scrollY0 = 0;
  addEventListener("scroll", () => { scrollY0 = scrollY; }, { passive: true });
  const kresli = t => {
    ctx.clearRect(0, 0, w, h);
    const posun = (scrollY0 / (document.body.scrollHeight || 1)) * h * .6;
    for (const [i, s] of skvrny.entries()) {
      const x = (s.x + Math.sin(t * s.s * 6 + i) * .08) * w, y = (s.y + Math.cos(t * s.s * 5 + i * 2) * .06) * h - posun * (i % 2 ? .4 : .2);
      const r = s.r * Math.max(w, h);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${s.c},${s.a})`); g.addColorStop(1, `rgba(${s.c},0)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    if (!klid) requestAnimationFrame(kresli);
  };
  requestAnimationFrame(kresli);

  // světlo za kurzorem + magnetická tlačítka
  if (jemnyKurzor && !klid) {
    const sv = document.getElementById("kurzorSvetlo");
    addEventListener("pointermove", e => { sv.style.setProperty("--kx", e.clientX + "px"); sv.style.setProperty("--ky", e.clientY + "px"); }, { passive: true });
    document.querySelectorAll(".tl-hlavni").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`; });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  // nadpisy: rozdělit na slova a vyjet je při zobrazení
  document.querySelectorAll(".rozdel").forEach(el => {
    let i = 0;
    const projdi = uzel => [...uzel.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(cast => {
          if (!cast) return;
          if (/^\s+$/.test(cast)) { frag.append(cast); return; }
          const o = document.createElement("span"); o.className = "slovo";
          const v = document.createElement("span"); v.textContent = cast; v.style.setProperty("--i", i++); o.append(v); frag.append(o);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") projdi(n);
    });
    projdi(el);
  });
  const vidim = new IntersectionObserver(z => z.forEach(v => { if (v.isIntersecting) { v.target.classList.add("videt"); vidim.unobserve(v.target); } }), { threshold: .25 });
  document.querySelectorAll(".rozdel, .g-karta, #notebook").forEach(el => vidim.observe(el));

  // štítky: „rozsypaný“ text při objevení
  const znaky = "ABCDEFGHIJKLMNOPRSTUVZ0123456789";
  const rozsyp = el => {
    const cil = el.textContent; let k = 0;
    const krok = () => { el.textContent = cil.split("").map((c, j) => j < k || c === " " ? c : znaky[Math.random() * znaky.length | 0]).join(""); if (k++ < cil.length) setTimeout(krok, 22); };
    krok();
  };
  if (!klid) {
    const stit = new IntersectionObserver(z => z.forEach(v => { if (v.isIntersecting) { rozsyp(v.target); stit.unobserve(v.target); } }), { threshold: 1 });
    document.querySelectorAll("section .stitek.pilulka").forEach(el => stit.observe(el));
  }

  // vodorovná galerie řízená scrollem (jen počítač)
  const gal = document.getElementById("funkce"), pas = document.getElementById("galeriePas"), pruh = document.getElementById("galeriePruh");
  const nastavGalerii = () => {
    if (innerWidth <= 960) { gal.style.height = ""; pas.style.transform = ""; return; }
    gal.style.height = (pas.scrollWidth - innerWidth + innerHeight * 1.15) + "px";
  };
  const posunGalerii = () => {
    if (innerWidth <= 960) return;
    const r = gal.getBoundingClientRect(), rozsah = gal.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / rozsah));
    pas.style.transform = `translateX(${-p * (pas.scrollWidth - innerWidth)}px)`;
    pruh.style.transform = `scaleX(${p})`;
  };
  nastavGalerii(); addEventListener("resize", () => { nastavGalerii(); posunGalerii(); });
  addEventListener("scroll", posunGalerii, { passive: true }); posunGalerii();

  // posuvník před / po
  const sr = document.getElementById("srovnani"), rng = document.getElementById("srovnaniRange");
  rng.addEventListener("input", () => sr.style.setProperty("--pozice", rng.value + "%"));
  // malá nápověda: posuvník se sám jednou zhoupne
  const ukaz = new IntersectionObserver(z => z.forEach(v => {
    if (!v.isIntersecting || klid) return; ukaz.disconnect();
    const t0 = performance.now();
    const krok = t => { const x = (t - t0) / 1600; if (x > 1) { sr.style.setProperty("--pozice", "50%"); return; }
      const p = 50 + Math.sin(x * Math.PI * 2) * 22 * (1 - x); sr.style.setProperty("--pozice", p + "%"); rng.value = p; requestAnimationFrame(krok); };
    requestAnimationFrame(krok);
  }), { threshold: .6 });
  ukaz.observe(sr);

  // notebook – počítadla
  const nb = document.getElementById("notebook");
  const nbPoz = new IntersectionObserver(z => z.forEach(v => {
    if (!v.isIntersecting) return; nbPoz.disconnect();
    nb.querySelectorAll("[data-n]").forEach(el => {
      const cil = +el.dataset.n, des = +(el.dataset.des || 0), t0 = performance.now();
      const krok = t => { const x = Math.min(1, (t - t0) / 1300); el.textContent = (cil * (1 - Math.pow(1 - x, 4))).toFixed(des).replace(".", ","); if (x < 1) requestAnimationFrame(krok); };
      requestAnimationFrame(krok);
    });
  }), { threshold: .4 });
  nbPoz.observe(nb);

  // čára na ose spuštění se kreslí podle scrollu
  const cesta = document.getElementById("osaCesta");
  if (cesta) {
    const delka = cesta.getTotalLength(); cesta.style.strokeDasharray = delka; cesta.style.strokeDashoffset = delka;
    const osa = cesta.closest("section");
    addEventListener("scroll", () => {
      const r = osa.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height * .3)));
      cesta.style.strokeDashoffset = delka * (1 - p);
    }, { passive: true });
  }
})();
