/* Bez papíru – web. Nastavení, které se mění, je tady nahoře. */
const NASTAVENI = {
  // TODO: odkaz na rezervační stránku v Kalendáři Google (Rozvrh schůzek). Prázdné = tlačítko vede na formulář.
  rezervaceUrl: "",
  // TODO: kam se odešle formulář (např. Formspree / vlastní endpoint). Prázdné = otevře se e-mail.
  formularUrl: "",
  email: "ahoj@bez-papiru.cz", // TODO: skutečný e-mail
  // TODO: ceny ještě ladíme (zatím Haukův návrh z docs/monetizace)
  ceny: {
    sablona: "10 000 Kč", "sablona-mesic": "+ provoz od 290 Kč měsíčně",
    zaklad: "15 000 Kč", "zaklad-mesic": "+ provoz od 290 Kč měsíčně",
    mira: "Podle rozsahu", "mira-mesic": "cenu řekneme předem",
  },
};

// ceny
document.querySelectorAll("[data-cena]").forEach(el => { el.textContent = NASTAVENI.ceny[el.dataset.cena] || "–"; });
document.getElementById("rok").textContent = new Date().getFullYear();

// rezervace: když je odkaz, tlačítka vedou rovnou do kalendáře
if (NASTAVENI.rezervaceUrl) {
  document.querySelectorAll(".js-rezervace").forEach(a => { a.href = NASTAVENI.rezervaceUrl; a.target = "_blank"; a.rel = "noopener"; });
}

// odkud člověk přišel: ?z=praha-1 (QR kód na dopise) – uloží se k formuláři
const parametry = new URLSearchParams(location.search);
const zdroj = parametry.get("z") || sessionStorage.getItem("zdroj") || "";
if (parametry.get("z")) sessionStorage.setItem("zdroj", parametry.get("z"));
document.getElementById("zdrojPole").value = zdroj;
const pruh = document.getElementById("dopisPruh");
if (zdroj && !sessionStorage.getItem("pruhZavren")) setTimeout(() => pruh.classList.add("videt"), 1500);
pruh.querySelector(".zavrit").onclick = () => { pruh.classList.remove("videt"); sessionStorage.setItem("pruhZavren", "1"); };

// objevování při scrollu
const pozorovatel = new IntersectionObserver(zaznamy => zaznamy.forEach(z => {
  if (z.isIntersecting) { z.target.classList.add("videt"); pozorovatel.unobserve(z.target); }
}), { threshold: .14, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".objev").forEach(el => pozorovatel.observe(el));

// kroužek s ušetřeným časem
setTimeout(() => document.querySelector(".krouzek .tah")?.classList.add("hotovo"), 900);

// „diktování“ v telefonu
const veta = "Byla jsem s paní Markovou na Žabovřeskách, zájem trvá, chce rozměry pozemku…";
const prepis = document.getElementById("prepis");
if (prepis && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let i = 0; const krok = () => { prepis.innerHTML = `<b>${veta.slice(0, i)}</b>`; if (i++ < veta.length) setTimeout(krok, 28); };
  setTimeout(krok, 600);
} else if (prepis) prepis.innerHTML = `<b>${veta}</b>`;

// formulář
document.getElementById("kontaktForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.currentTarget, zprava = document.getElementById("formZprava");
  const data = Object.fromEntries(new FormData(f));
  zprava.className = "form-zprava";
  if (!data.jmeno?.trim() || !/^\S+@\S+\.\S+$/.test(data.email || "")) { zprava.textContent = "Vyplňte prosím jméno a platný e-mail."; zprava.classList.add("chyba"); return; }
  if (!data.souhlas) { zprava.textContent = "Bez souhlasu vás nemůžeme kontaktovat – zaškrtněte ho prosím."; zprava.classList.add("chyba"); return; }
  if (NASTAVENI.formularUrl) {
    try {
      const r = await fetch(NASTAVENI.formularUrl, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...data, cas: new Date().toISOString() }) });
      if (!r.ok) throw new Error();
      f.reset(); zprava.textContent = "Děkujeme! Ozveme se vám do 24 hodin."; zprava.classList.add("ok");
    } catch { zprava.textContent = `Odeslání se nepovedlo. Napište nám prosím na ${NASTAVENI.email}.`; zprava.classList.add("chyba"); }
  } else {
    const text = `Jméno: ${data.jmeno}\nTelefon: ${data.telefon || "-"}\nE-mail: ${data.email}\nZpráva: ${data.zprava || "-"}\nZdroj: ${data.zdroj || "web"}\nSouhlas s kontaktováním: ano`;
    location.href = `mailto:${NASTAVENI.email}?subject=${encodeURIComponent("Ukázka – " + data.jmeno)}&body=${encodeURIComponent(text)}`;
    zprava.textContent = "Otevřel se vám e-mail – stačí ho odeslat."; zprava.classList.add("ok");
  }
});
