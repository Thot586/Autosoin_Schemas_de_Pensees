import { useLayoutEffect } from "react";

// L'en-tête défile lui aussi en paysage. Les mesures du navigateur incluent déjà les zones sûres.
const tools = ".pz, .flip, .book-choice, .breath-alone, .player, .w-verre, .w-vague, .w-lens-body, .w-scale, .w-age";
const sections = ".section-head, .h-sec, .es, .es-suite, .page-pad > section, .page-pad > h2, .dire-step, .ics";
const fields = "input, textarea, select, [contenteditable], [role=slider]";
const editing = () => document.activeElement?.matches(fields) || document.querySelector("dialog[open]");
function area() {
  const view = window.visualViewport;
  const header = document.querySelector<HTMLElement>("html.is-focus .lesson-top, html:not(.is-focus) .header");
  const bar = document.querySelector<HTMLElement>("html.is-focus .lesson-nav, html:not(.is-focus) .tabbar");
  const top = header && getComputedStyle(header).position === "sticky" ? header.getBoundingClientRect().height : 0;
  const floor = Math.min(innerHeight, view?.height ?? innerHeight);
  const low = Math.min(floor, bar?.offsetHeight ? bar.getBoundingClientRect().top : floor);
  return { top: top + 10, space: Math.max(0, low - top - 20) };
}

// Ne pas remonter au début de la page lorsque le bloc est plus haut que l'écran.
function distance(el: Element, box: ReturnType<typeof area>) {
  const r = el.getBoundingClientRect();
  // Le texte de la scène, notamment la transcription ouverte, peut continuer plus bas.
  if (el.matches(".player") && r.height > box.space) {
    const rects = Array.from(el.querySelectorAll(".stage, .player-controls, .player-dots"), (e) => e.getBoundingClientRect()).filter((b) => b.height);
    if (rects.length) {
      const first = Math.min(...rects.map((b) => b.top));
      const last = Math.max(...rects.map((b) => b.bottom));
      return Math.min(first, Math.max(r.top, last - box.space)) - box.top;
    }
  }
  const gap = Math.max(0, box.space - r.height);
  // Depuis un lien direct, garder la consigne au-dessus des champs quand elle tient en entier.
  const hint = el.previousElementSibling;
  if (hint?.matches(".tool-hint")) {
    const height = r.top - hint.getBoundingClientRect().top;
    return r.top - box.top - (height <= gap ? height : 0);
  }
  return r.top - box.top - Math.min(42, gap / 2);
}

// Une rotation peut précéder l'événement de défilement qui confirme l'alignement.
// Retenir dès le changement d'étape l'outil calé dans la fenêtre.
let pinned: Element | undefined;
export function alignTool(el: Element | null, calm: boolean) {
  if (!el) return;
  if (el.matches(tools)) pinned = el;
  const delta = distance(el, area());
  if (Math.abs(delta) > 2) window.scrollBy({ top: delta, behavior: calm ? "instant" : "smooth" });
}

/** Au premier affichage, garder le titre si l’étape est déjà entièrement lisible. */
export function fitTool(el: Element | null) {
  if (!el || scrollY > 2 || editing() || (window.visualViewport?.scale ?? 1) !== 1) return;
  const box = area();
  if (el.getBoundingClientRect().bottom > box.top + box.space) alignTool(el, true);
}

/** Uniquement après un geste de défilement. Les ancres, le clavier et la reprise de lecture restent autonomes. */
export function useReadingAnchors(path: string, calm: boolean) {
  useLayoutEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const html = document.documentElement;
    const view = window.visualViewport;
    const tabs = document.querySelector<HTMLElement>(".tabbar");
    let timer = 0, frame = 0, touch = false;
    let start: number | null = null, lastY = scrollY;
    let resized = false;
    const clear = () => { clearTimeout(timer); start = null; touch = false; };
    const measure = () => {
      const zoom = parseFloat(getComputedStyle(html).getPropertyValue("--zoom")) || 1;
      const h = Math.floor(area().space / zoom);
      if (h > 0) html.style.setProperty("--reading-h", h + "px");
      // La hauteur mesurée comprend la zone sûre du téléphone et les commandes de lecture.
      const fixed = tabs && getComputedStyle(tabs).position === "fixed";
      html.style.setProperty("--tabbar-h", (fixed ? tabs.offsetHeight : 0) + "px");
      html.dataset.space = h < 320 ? "short" : h < 460 ? "compact" : "normal";
    };
    const trackTool = () => {
      frame = 0;
      const targets = Array.from(main.querySelectorAll(tools));
      // Ne suivre la rotation que si l'outil était déjà calé à l'écran.
      if (resized && pinned?.isConnected && start === null && !editing() && (view?.scale ?? 1) === 1) alignTool(pinned, true);
      if (resized && !pinned && start === null) fitTool(main.querySelector(".practice"));
      resized = false;
      if (targets.length) {
        const box = area();
        pinned = targets.find((el) => {
          if (Math.abs(distance(el, box)) < 3) return true;
          // Une arrivée par #suivi aligne la carte sous l’en-tête avec la
          // marge du navigateur. La garder à l’écran aussi lors d’une rotation.
          if (!el.matches(".week-card")) return false;
          const top = el.getBoundingClientRect().top;
          return top >= box.top - 10 && top <= box.top + 44;
        });
      } else pinned = undefined;
    };
    const refresh = () => { if (!frame) frame = requestAnimationFrame(trackTool); };
    const resize = () => { measure(); refresh(); };
    const rotate = () => { resized = true; resize(); };
    const observer = new ResizeObserver(resize);
    observer.observe(main);
    for (const el of document.querySelectorAll(".header, .lesson-nav, .lesson-top, .tabbar")) observer.observe(el);
    resize();

    const settle = () => {
      if (touch || start === null) return;
      const moved = scrollY - start;
      clear();
      if (Math.abs(moved) < 22 || scrollY < 8 || editing() || (view?.scale ?? 1) !== 1) return;
      const box = area();
      if (box.space < 125 || scrollY + innerHeight >= html.scrollHeight - 4) return;
      let best = Infinity, score = Infinity;
      for (const el of main.querySelectorAll(tools + ", " + sections)) {
        const r = el.getBoundingClientRect();
        if (!r.height || r.top > box.top + box.space || r.bottom < box.top) continue;
        const tool = el.matches(tools);
        const delta = tool ? distance(el, box) : r.top - box.top;
        const radius = tool ? Math.min(175, box.space * .28) : Math.min(84, box.space * .14);
        // Une petite impulsion permet toujours de quitter un ancrage dans les deux sens.
        if (Math.abs(delta) > radius || Math.abs(delta) > Math.abs(moved) * .78) continue;
        const cost = Math.abs(delta) / radius;
        if (cost < score) { best = delta; score = cost; }
      }
      if (Number.isFinite(best) && Math.abs(best) > 3) window.scrollBy({ top: best, behavior: "smooth" });
    };
    const schedule = () => { clearTimeout(timer); timer = window.setTimeout(settle, 145); };
    const scroll = () => { lastY = scrollY; refresh(); if (start !== null && !touch) schedule(); };
    const begin = (e: WheelEvent | TouchEvent) => {
      if (calm || path === "/aide" || editing() || e.ctrlKey || (e.target as Element)?.closest?.(fields)) return;
      if ("touches" in e) {
        if (e.touches.length !== 1) { clear(); return; }
        touch = true;
      } else if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      // Avec une molette passive, scrollY peut déjà inclure le mouvement reçu.
      start ??= lastY;
      schedule();
    };
    const end = () => { touch = false; if (start !== null) schedule(); };
    const passive = { passive: true };
    window.addEventListener("scroll", scroll, passive);
    window.addEventListener("resize", rotate);
    view?.addEventListener("resize", rotate);
    window.addEventListener("wheel", begin, passive);
    window.addEventListener("touchstart", begin, passive);
    window.addEventListener("touchend", end, passive);
    window.addEventListener("touchcancel", clear);
    window.addEventListener("keydown", clear);
    window.addEventListener("click", clear, true);
    window.addEventListener("popstate", clear);
    return () => {
      clear(); cancelAnimationFrame(frame); observer.disconnect();
      pinned = undefined;
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", rotate);
      view?.removeEventListener("resize", rotate);
      window.removeEventListener("wheel", begin);
      window.removeEventListener("touchstart", begin);
      window.removeEventListener("touchend", end);
      window.removeEventListener("touchcancel", clear);
      window.removeEventListener("keydown", clear);
      window.removeEventListener("click", clear, true);
      window.removeEventListener("popstate", clear);
      delete html.dataset.space;
      html.style.removeProperty("--reading-h");
      html.style.removeProperty("--tabbar-h");
    };
  }, [path, calm]);
}
