/* Bez papíru – verze 4 */
(() => {
  const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mys = matchMedia("(pointer: fine)").matches;

  // vlastní kurzor
  if (mys && !klid) {
    const k = document.getElementById("kurzor"), txt = document.getElementById("kurzorText");
    let x = -100, y = -100, cx = -100, cy = -100;
    addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const smyc = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; k.style.setProperty("--x", cx + "px"); k.style.setProperty("--y", cy + "px"); requestAnimationFrame(smyc); };
    smyc();
    document.addEventListener("pointerover", e => {
      const t = e.target.closest("[data-kurzor], a, button, .vzor, .obor, input[type=range]");
      const popis = t?.closest("[data-kurzor]")?.dataset.kurzor;
      k.classList.toggle("popis", !!popis); k.classList.toggle("nad", !!t && !popis); txt.textContent = popis || "";
    });
    document.getElementById("srovnani")?.setAttribute("data-kurzor", "‹ Táhni ›");
    document.querySelector(".video")?.setAttribute("data-kurzor", "Přehrát");
  }

  // manifest: slova se rozsvěcují podle scrollu
  const mt = document.getElementById("manifestText");
  const akcenty = ["papírování", "vteřinách,", "míru", "pevnou", "cenu."];
  mt.innerHTML = mt.textContent.split(" ").map(w => `<span class="m${akcenty.includes(w) ? " akcent" : ""}">${w}</span>`).join(" ");
  const slova = [...mt.querySelectorAll(".m")];
  const svit = () => {
    const r = mt.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .78 - r.top) / (r.height + innerHeight * .35)));
    const n = Math.round(p * slova.length);
    slova.forEach((s, i) => s.classList.toggle("svit", i < n));
  };
  if (klid) slova.forEach(s => s.classList.add("svit")); else { addEventListener("scroll", svit, { passive: true }); svit(); }

  // úvodní scéna se při scrollu odkloní dozadu
  const scena = document.querySelector(".uvod .scena");
  if (scena && !klid) addEventListener("scroll", () => {
    const p = Math.min(1, Math.max(0, (scrollY - 120) / 700));
    scena.style.transform = `perspective(1400px) rotateX(${p * 22}deg) scale(${1 - p * .12})`;
    scena.style.opacity = 1 - p * .7;
  }, { passive: true });

  // přepínač oborů v ukázce
  const OBORY = {
    makler: { titul: "Poznámka z prohlídky", vzory: VZORY.slice() },
    hypo: { titul: "Poznámka ze schůzky s klientem", vzory: [
      { nazev: "Mladý pár, první byt",
        poznamka: "Schůzka s Dvořákovými, první byt, chtějí do pěti milionů. Oba zaměstnaní, ona na rodičovské od jara, to je problém pro příjem. Mají našetřeno asi osm set tisíc. Chtějí fixaci na pět let. Musím jim poslat seznam dokladů a do čtvrtka modelaci od dvou bank.",
        zprava: "Dobrý den, paní a pane Dvořákovi,\n\nděkuji za dnešní schůzku. Jak jsme se domluvili, posílám seznam dokladů, které budu potřebovat (potvrzení o příjmu, výpisy z účtu za 3 měsíce, doklady totožnosti).\n\nDo čtvrtka vám pošlu porovnání nabídek od dvou bank s fixací na 5 let.\n\nS pozdravem\nVáš poradce",
        zapis: "<b>Klienti:</b> Dvořákovi (první bydlení)\n<b>Cíl:</b> byt do 5 000 000 Kč\n<b>Vlastní zdroje:</b> cca 800 000 Kč (16 %)\n<b>Příjmy:</b> oba zaměstnaní; ona od jara na rodičovské\n<b>Fixace:</b> 5 let",
        ukoly: "☐ Poslat seznam dokladů – <b>dnes</b>\n☐ Modelace od 2 bank – <b>do čtvrtka</b>\n☐ Ověřit, jak banky počítají rodičovskou do příjmu",
        interni: "<span class=\"interni\">● Riziko:</span> od jara výpadek příjmu (rodičovská) – může snížit bonitu.\nDoporučení: podat žádost <b>před</b> nástupem na rodičovskou." },
      { nazev: "Refinancování",
        poznamka: "Pan Horák, refinancování, fixace mu končí v březnu, zbývá dva miliony čtyři sta, současná banka mu nabízí pět celých devět procent. Chce nižší splátku, případně prodloužit splatnost. Je OSVČ, daňové přiznání má za loňský rok.",
        zprava: "Dobrý den, pane Horáku,\n\nděkuji za schůzku. K refinancování zůstatku 2 400 000 Kč (konec fixace v březnu) připravím porovnání nabídek včetně varianty s delší splatností.\n\nPošlete mi prosím daňové přiznání za loňský rok a poslední výpis z úvěru.\n\nS pozdravem\nVáš poradce",
        zapis: "<b>Klient:</b> p. Horák (OSVČ)\n<b>Typ:</b> refinancování, konec fixace březen\n<b>Zůstatek:</b> 2 400 000 Kč\n<b>Nabídka stávající banky:</b> 5,9 %\n<b>Cíl:</b> nižší splátka, případně delší splatnost",
        ukoly: "☐ Vyžádat daňové přiznání a výpis z úvěru – <b>dnes</b>\n☐ Porovnání nabídek – <b>do 14 dní</b>\n☐ Připomenout klientovi termín výpovědi u stávající banky",
        interni: "OSVČ – banky budou chtít <b>přiznání za 1–2 roky</b>. Pohlídat lhůtu, aby refinancování stihlo konec fixace." },
    ] },
    remeslo: { titul: "Poznámka z obhlídky zakázky", vzory: [
      { nazev: "Koupelna, Žabovřesky",
        poznamka: "Obhlídka koupelny u paní Malé na Žabovřeskách, panelák, cca šest metrů. Chce vanu pryč, sprchový kout, nové obklady do stropu a závěsné WC. Stoupačky jsou staré, doporučil jsem vyměnit, musí se domluvit s SVJ. Termín by chtěla v únoru. Pošlu nabídku do pátku.",
        zprava: "Dobrý den, paní Malá,\n\nděkuji za dnešní obhlídku. Shrnutí rekonstrukce koupelny (cca 6 m²): odstranění vany, sprchový kout, obklady do stropu, závěsné WC.\n\nDoporučuji zároveň výměnu stoupaček – to je potřeba odsouhlasit s SVJ.\n\nCenovou nabídku vám pošlu do pátku. Termín v únoru je reálný.\n\nS pozdravem\nVáš řemeslník",
        zapis: "<b>Zakázka:</b> koupelna, panelový byt, cca 6 m²\n<b>Klientka:</b> p. Malá, Brno-Žabovřesky\n<b>Rozsah:</b> vana pryč → sprchový kout, obklady do stropu, závěsné WC\n<b>Navíc:</b> výměna stoupaček (nutný souhlas SVJ)\n<b>Termín:</b> únor",
        ukoly: "☐ Cenová nabídka – <b>do pátku</b>\n☐ Ověřit u SVJ výměnu stoupaček\n☐ Rezervovat únorový termín v kalendáři",
        interni: "Stoupačky = <b>vícepráce</b>, pokud SVJ nesouhlasí, počítat s variantou bez nich. Zkontrolovat dostupnost obkladů do ledna." },
      { nazev: "Plot, Kuřim",
        poznamka: "Kuřim, pan Novotný, plot kolem zahrady, asi čtyřicet metrů, betonové sloupky, pletivo, jedna branka a vjezdová brána tři metry. Terén ve svahu na jedné straně. Chce hotovo do konce dubna.",
        zprava: "Dobrý den, pane Novotný,\n\nděkuji za obhlídku. Shrnutí: oplocení cca 40 m (betonové sloupky, pletivo), branka a vjezdová brána 3 m. Jednu stranu ve svahu vyřešíme odstupňováním.\n\nNabídku pošlu do středy, termín do konce dubna stihneme.\n\nS pozdravem\nVáš řemeslník",
        zapis: "<b>Zakázka:</b> oplocení zahrady, cca 40 m\n<b>Klient:</b> p. Novotný, Kuřim\n<b>Materiál:</b> betonové sloupky, pletivo\n<b>Navíc:</b> branka + vjezdová brána 3 m\n<b>Terén:</b> svah na jedné straně\n<b>Termín:</b> do konce dubna",
        ukoly: "☐ Nabídka – <b>do středy</b>\n☐ Spočítat materiál včetně odstupňování ve svahu\n☐ Ověřit vytyčení hranice pozemku",
        interni: "Svah = víc betonu a práce. Hranici pozemku <b>nechat potvrdit klientem</b> (ideálně geodet), ať není spor se sousedem." },
    ] },
  };
  const obory = document.getElementById("obory"), ind = document.getElementById("oborInd");
  const posunInd = b => { ind.style.width = b.offsetWidth + "px"; ind.style.transform = `translateX(${b.offsetLeft}px)`; };
  const prepni = klic => {
    const o = OBORY[klic]; VZORY.splice(0, VZORY.length, ...o.vzory);
    vybrany = 0; hotovo = null;
    document.getElementById("demoTitul").textContent = o.titul;
    const box = document.getElementById("vzory");
    box.innerHTML = VZORY.map((v, i) => `<button class="vzor ${i ? "" : "aktivni"}" data-i="${i}" type="button">${v.nazev}</button>`).join("");
    box.querySelectorAll(".vzor").forEach(b => b.onclick = () => {
      vybrany = +b.dataset.i; hotovo = null; box.querySelectorAll(".vzor").forEach(x => x.classList.toggle("aktivni", x === b));
      document.getElementById("poznamka").textContent = `„${VZORY[vybrany].poznamka}“`;
      document.getElementById("vystup").innerHTML = '<span class="prazdny">Klikněte na „Zpracovat poznámku“.</span>'; document.getElementById("vystupCas").textContent = "";
    });
    document.getElementById("poznamka").textContent = `„${VZORY[0].poznamka}“`;
    document.getElementById("vystup").innerHTML = '<span class="prazdny">Klikněte na „Zpracovat poznámku“.</span>'; document.getElementById("vystupCas").textContent = "";
    const demo = document.querySelector(".demo"); demo.classList.remove("prepina"); void demo.offsetWidth; demo.classList.add("prepina");
  };
  obory.querySelectorAll(".obor").forEach(b => b.onclick = () => {
    obory.querySelectorAll(".obor").forEach(x => x.classList.toggle("aktivni", x === b)); posunInd(b); prepni(b.dataset.obor);
  });
  const prvni = obory.querySelector(".obor.aktivni");
  requestAnimationFrame(() => posunInd(prvni)); addEventListener("resize", () => posunInd(obory.querySelector(".obor.aktivni")));
})();
