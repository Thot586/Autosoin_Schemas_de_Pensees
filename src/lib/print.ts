/** Imprime la page entière, ou seulement l'élément d'identifiant `only` (carte-mémo, plan, carnet…). */
export function printPage(only?: string) {
  const root = document.documentElement;
  const el = only ? document.getElementById(only) : null;
  if (el) { el.setAttribute("data-print-target", ""); root.setAttribute("data-print", only!); }
  // À la deuxième impression, Chromium décale les destinations du PDF selon
  // le défilement de la fenêtre. Restaurer la lecture dès la fin de l’aperçu.
  let reading: number | undefined;
  const before = () => {
    reading = window.scrollY;
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  if (el?.querySelector(".paper-destination")) window.addEventListener("beforeprint", before, { once: true });
  const clean = () => {
    window.removeEventListener("beforeprint", before);
    el?.removeAttribute("data-print-target");
    root.removeAttribute("data-print");
    window.removeEventListener("afterprint", clean);
    if (reading !== undefined) window.scrollTo({ top: reading, behavior: "instant" });
  };
  window.addEventListener("afterprint", clean);
  // laisse le navigateur appliquer les attributs avant d'ouvrir la boîte d'impression
  requestAnimationFrame(() => setTimeout(() => window.print(), 30));
}
