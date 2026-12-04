/* Bez papíru – verze 2: interakce navíc */
const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s);

// průběh čtení
const prubeh = $("#prubeh");
addEventListener("scroll", () => {
  const h = document.documentElement; prubeh.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`;
}, { passive: true });

// měnící se slovo v nadpisu
const slova = ["prohlídce", "schůzce", "nabrání", "focení", "telefonu"];
let si = 0;
if (!klid) setInterval(() => { si = (si + 1) % slova.length; $("#meni").innerHTML = `<span>${slova[si]}</span>`; }, 2600);

// světlo za myší na kartách
document.addEventListener("pointermove", e => {
  const el = e.target.closest?.(".svetlo-mys"); if (!el) return;
  const r = el.getBoundingClientRect(); el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`);
});

// 3D náklon telefonu v úvodu podle myši
const tel = document.querySelector(".uvod .telefon");
if (tel && !klid && matchMedia("(pointer: fine)").matches) {
  document.querySelector(".uvod").addEventListener("pointermove", e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    tel.style.transform = `rotate(-9deg) rotateY(${x * 18}deg) rotateX(${-y * 12}deg)`;
    document.querySelectorAll(".uvod .plovouci").forEach((k, i) => k.style.translate = `${x * (14 + i * 8)}px ${y * (10 + i * 6)}px`);
  });
}

// počítadla
const poc = new IntersectionObserver(z => z.forEach(v => {
  if (!v.isIntersecting) return; poc.unobserve(v.target);
  const cil = +v.target.dataset.pocitadlo, t0 = performance.now();
  const krok = t => { const x = Math.min(1, (t - t0) / 1400); v.target.textContent = Math.round(cil * (1 - Math.pow(1 - x, 4))); if (x < 1) requestAnimationFrame(krok); };
  requestAnimationFrame(krok);
}), { threshold: .6 });
document.querySelectorAll("[data-pocitadlo]").forEach(el => poc.observe(el));

// běžící pás
const polozky = ["Zápis z prohlídky", "Úkoly a termíny", "Zpráva pro zájemce", "Report majiteli", "Párování zájemců", "Ranní přehled", "Známé závady", "PENB v inzerci", "AML kontrola", "Výpis z katastru", "Historie zakázky", "Hledání větou"];
$("#pas").innerHTML = [...polozky, ...polozky].map(t => `<span class="pilulka sklo">${t}</span>`).join("");

// příběh při scrollu – přepínání obrazovek telefonu
const kroky = document.querySelectorAll(".pribeh-krok");
const pozor = new IntersectionObserver(z => z.forEach(v => {
  if (!v.isIntersecting) return;
  const n = v.target.dataset.krok;
  kroky.forEach(k => k.classList.toggle("aktivni", k === v.target));
  document.querySelectorAll(".obrazovka").forEach(o => o.classList.toggle("aktivni", o.dataset.obr === n));
}), { rootMargin: "-45% 0px -45% 0px" });
kroky.forEach(k => pozor.observe(k));

// interaktivní ukázka (předpřipravené výsledky – smyšlené prohlídky)
const VZORY = [
  { nazev: "Byt 3+1, Lesná",
    poznamka: "Tak byl jsem s panem Novákem a manželkou na Lesné, ten trojpokoj za pět devět padesát. Líbilo se jim to, hlavně balkon, ehm, ale řešili výtah, že tam není, a manželka se ptala na PENB. Chtějí se rozhodnout do pátku, jinak se dívají ještě na Žabovřesky. Majitel mi mimochodem říkal, že by šel i o sto tisíc dolů, ale to zatím nechci říkat.",
    zprava: "Dobrý den, pane Nováku,\n\nděkuji za dnešní prohlídku bytu 3+1 na Lesné. Těší mě, že se vám s manželkou líbil, hlavně balkon.\n\nK vašim otázkám:\n• Výtah dům nemá – byt je ve 2. patře.\n• Průkaz energetické náročnosti (PENB) vám pošlu do zítřka.\n\nPokud se budete chtít podívat ještě jednou, rád domluvím termín. Ozvete se mi prosím do pátku, jak jste se rozhodli?\n\nS pozdravem\nLukáš Horák",
    zapis: "<b>Byt 3+1, Lesná</b> · 5 950 000 Kč\n<b>Zájemci:</b> p. Novák s manželkou\n<b>Dojem:</b> pozitivní, líbil se balkon\n<b>Námitky:</b> chybí výtah\n<b>Dotazy:</b> PENB\n<b>Rozhodnutí:</b> do pátku; alternativa Žabovřesky",
    ukoly: "☐ Poslat PENB p. Novákovi – <b>zítra</b>\n☐ Zavolat p. Novákovi, jak se rozhodli – <b>pátek</b>\n☐ Ověřit, zda je PENB uvedený v inzerci (povinnost § 7a)",
    interni: "<span class=\"interni\">● Majitel je ochotný jít o 100 000 Kč dolů.</span>\nDo zprávy pro zájemce <b>nedáno</b>. Zvažte, kdy a jestli to použít při vyjednávání." },
  { nazev: "Dům 4+1, Rájec",
    poznamka: "Rájec, ten dům čtyři plus jedna. Paní Zemanová, sama, docela zkušená. Střecha je po rekonstrukci, to ocenila. Chce přesné rozměry pozemku a ptala se na revizi komína, tu nemám. Prý má schválenou hypotéku do pěti a půl, takže cena sedí. Ještě chce přijet s otcem v sobotu.",
    zprava: "Dobrý den, paní Zemanová,\n\nděkuji za dnešní návštěvu domu 4+1 v Rájci-Jestřebí. Jsem rád, že jste ocenila zrekonstruovanou střechu.\n\nPřesné rozměry pozemku vám pošlu e-mailem a zjistím i stav revize komína.\n\nProhlídku s vaším otcem můžeme udělat v sobotu – vyhovuje vám 10:00?\n\nS pozdravem\nLukáš Horák",
    zapis: "<b>Dům 4+1, Rájec-Jestřebí</b> · 5 490 000 Kč\n<b>Zájemce:</b> p. Zemanová (zkušená kupující)\n<b>Dojem:</b> pozitivní, ocenila střechu po rekonstrukci\n<b>Financování:</b> schválená hypotéka do 5,5 mil. Kč\n<b>Další krok:</b> druhá prohlídka s otcem v sobotu",
    ukoly: "☐ Poslat rozměry pozemku p. Zemanové – <b>dnes</b>\n☐ Zjistit u majitele revizi komína – <b>do pátku</b>\n☐ Potvrdit sobotní prohlídku 10:00\n☐ Zapsat závadu: chybí revize komína",
    interni: "Zájemkyně má <b>hypotéku do 5,5 mil.</b> – cena 5,49 mil. je na hraně, prostor pro slevu malý.\nNeuvedená revize komína = <b>známá závada</b>, zájemce musí být informován (§ 12 zák. 39/2020 Sb.)." },
  { nazev: "Pozemek, Lipůvka",
    poznamka: "Lipůvka pozemek, byl tam pan Kolář s nějakým stavitelem. Řešili sítě, voda a elektrika na hranici, plyn ne. Stavitel říkal, že svah je v pohodě. Chtěli by to levněji, nabídli dva osm, majitel chce tři dva. Kolář je ale fakt vážný zájemce, už druhá prohlídka.",
    zprava: "Dobrý den, pane Koláři,\n\nděkuji za dnešní prohlídku pozemku v Lipůvce i s panem stavitelem.\n\nShrnutí: voda a elektřina jsou na hranici pozemku, plyn zaveden není. Váš návrh ceny 2 800 000 Kč předám majiteli a do středy se vám ozvu s jeho odpovědí.\n\nS pozdravem\nLukáš Horák",
    zapis: "<b>Pozemek, Lipůvka</b> · 3 200 000 Kč\n<b>Zájemce:</b> p. Kolář + stavitel (2. prohlídka)\n<b>Sítě:</b> voda, elektřina na hranici; plyn ne\n<b>Svah:</b> podle stavitele bez problému\n<b>Nabídka:</b> 2 800 000 Kč",
    ukoly: "☐ Předat nabídku 2,8 mil. majiteli – <b>dnes</b>\n☐ Odpovědět p. Kolářovi – <b>do středy</b>\n☐ Doplnit do inzerce informaci o plynu",
    interni: "Rozdíl nabídky a ceny je <b>400 000 Kč</b>. Zájemce je vážný (2. prohlídka, přivedl stavitele).\nDoporučení: zjistit u majitele minimální cenu před odpovědí." },
];
let vybrany = 0, hotovo = null, zal = "zprava", psani = null;
$("#vzory").innerHTML = VZORY.map((v, i) => `<button class="vzor ${i ? "" : "aktivni"}" data-i="${i}" type="button">${v.nazev}</button>`).join("");
const ukazPoznamku = () => { $("#poznamka").textContent = `„${VZORY[vybrany].poznamka}“`; };
ukazPoznamku();
document.querySelectorAll(".vzor").forEach(b => b.onclick = () => {
  vybrany = +b.dataset.i; hotovo = null; document.querySelectorAll(".vzor").forEach(x => x.classList.toggle("aktivni", x === b));
  ukazPoznamku(); $("#vystup").innerHTML = '<span class="prazdny">Klikněte na „Zpracovat poznámku“.</span>'; $("#vystupCas").textContent = "";
});
function vypis() {
  clearTimeout(psani);
  const html = VZORY[hotovo][zal], vystup = $("#vystup");
  if (klid) { vystup.innerHTML = html; return; }
  // píše po znacích, HTML značky vkládá celé
  const casti = html.match(/<[^>]+>|[^<]/g) || []; let i = 0, buf = "";
  const krok = () => { for (let n = 0; n < 3 && i < casti.length; n++) buf += casti[i++]; vystup.innerHTML = buf + (i < casti.length ? '<span class="kurzor"></span>' : ""); if (i < casti.length) psani = setTimeout(krok, 12); };
  krok();
}
$("#zpracovat").onclick = () => {
  const b = $("#zpracovat"); b.disabled = true; const puv = b.innerHTML;
  b.innerHTML = '<span class="kolecko" style="width:20px;height:20px;-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 0);mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 0)"></span>Zpracovávám…';
  $("#vystup").innerHTML = '<div class="radky"><i style="width:90%"></i><i style="width:70%"></i><i style="width:80%"></i><i style="width:55%"></i></div>';
  setTimeout(() => { hotovo = vybrany; b.disabled = false; b.innerHTML = puv; $("#vystupCas").textContent = "Zpracováno za 31 s (v aplikaci)"; vypis(); }, klid ? 0 : 1300);
};
document.querySelectorAll(".zalozka").forEach(t => t.onclick = () => {
  zal = t.dataset.z; document.querySelectorAll(".zalozka").forEach(x => x.classList.toggle("aktivni", x === t)); if (hotovo !== null) vypis();
});

// kalkulačka
const kc = n => Math.round(n).toLocaleString("cs-CZ") + " Kč";
function prepocti() {
  const pr = +$("#kProhlidky").value, mi = +$("#kMinuty").value, sa = +$("#kSazba").value;
  [["kProhlidky", "oProhlidky", pr], ["kMinuty", "oMinuty", mi + " min"], ["kSazba", "oSazba", kc(sa)]].forEach(([id, o, t]) => {
    const r = $("#" + id); r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min) * 100) + "%"); $("#" + o).textContent = t; });
  const hodiny = pr * mi * 0.8 * 4.33 / 60, hodnota = hodiny * sa;
  $("#kHodiny").textContent = (hodiny < 10 ? hodiny.toFixed(1).replace(".", ",") : Math.round(hodiny)) + " h";
  $("#kKoruny").textContent = kc(hodnota);
  // návratnost vůči balíčku „Základ“ (ceny z NASTAVENI v main.js)
  const cislo = t => +String(t || "").replace(/\D/g, "") || 0;
  const jednorazove = cislo(NASTAVENI.ceny.zaklad), mesicne = cislo(NASTAVENI.ceny["zaklad-mesic"]);
  const cisty = hodnota - mesicne;
  $("#kNavratnost").textContent = !jednorazove ? "–" : cisty <= 0 ? "zatím se nevyplatí" : (jednorazove / cisty < 1 ? `${Math.max(1, Math.round(jednorazove / cisty * 30))} dní` : `${(jednorazove / cisty).toFixed(1).replace(".", ",")} měsíce`);
}
["kProhlidky", "kMinuty", "kSazba"].forEach(id => $("#" + id).addEventListener("input", prepocti));
prepocti();
