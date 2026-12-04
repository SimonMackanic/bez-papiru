/* Bez papíru – verze 5: planety se jemně posouvají při scrollu */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const prvky = [...document.querySelectorAll("[data-paralaxa]")];
  let ceka = false;
  const posun = () => {
    ceka = false;
    for (const el of prvky) {
      const r = el.parentElement.getBoundingClientRect();
      const stred = r.top + r.height / 2 - innerHeight / 2;
      el.style.transform = `${el.classList.contains("pl-jupiter") ? "translateX(-50%) " : ""}translateY(${(-stred * +el.dataset.paralaxa).toFixed(1)}px)`;
    }
  };
  addEventListener("scroll", () => { if (!ceka) { ceka = true; requestAnimationFrame(posun); } }, { passive: true });
  posun();
})();
