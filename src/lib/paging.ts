/**
 * Lecture écran par écran, reprise du site « Dysrégulation émotionnelle » et adaptée à deux barres fixes
 * (l'en-tête en haut, le bouton « Avancer » et les onglets en bas).
 *
 * Avancer : le premier bloc qui n'était pas entièrement visible remonte juste sous l'en-tête. S'il commence déjà en haut
 * de l'écran, la recherche descend dans ses enfants. Aucun texte n'est donc ni sauté ni coupé.
 * Appuis rapides : le calcul part de la cible du saut en cours, pas de la position atteinte pendant le mouvement.
 */
const GAP = 14;       // espace entre l'en-tête et le haut du bloc
const MIN_STEP = 48;  // un saut plus petit ne vaut pas la peine
const OVERLAP = 64;   // recouvrement quand aucun bloc ne convient

interface Box { el: HTMLElement; top: number; bottom: number }
const main = () => document.getElementById("contenu") ?? document.body;
/**
 * Zone lisible : entre le bas de l'en-tête et le haut du bouton « Avancer ».
 * L'en-tête reste collé en haut, sauf dans une fenêtre basse, où il défile (layout.css). `apres` : la zone après un saut.
 */
function pageArea(apres = false) {
  const header = document.querySelector<HTMLElement>(".header");
  const r = header?.getBoundingClientRect();
  const colle = !!header && getComputedStyle(header).position === "sticky";
  const top = colle ? r!.height : apres ? 0 : Math.max(0, r?.bottom ?? 0);
  const tabs = document.querySelector(".tabbar")?.getBoundingClientRect();
  const end = tabs?.height ? tabs.top : window.innerHeight;
  const low = (document.querySelector(".advance")?.getBoundingClientRect().top ?? end + 6) - 6;
  return { top, low: low > top + 120 ? low : end };
}
/** Bas du contenu de la page, pied de page exclu. */
function contentBottom(root: HTMLElement): number {
  const wraps = kids(root);
  const last = wraps.length ? deepBottom(wraps[wraps.length - 1].el) : 0;
  return last || root.getBoundingClientRect().bottom + window.scrollY;
}
/** Bas du dernier bloc visible, sans les marges intérieures de ses parents. */
function deepBottom(el: HTMLElement, depth = 0): number {
  const ks = kids(el);
  if (!ks.length || depth > 4) return el.getBoundingClientRect().bottom + window.scrollY;
  return Math.max(...ks.map((k) => k.bottom), depth < 4 ? deepBottom(ks.reduce((a, b) => (b.bottom > a.bottom ? b : a)).el, depth + 1) : 0);
}
function kids(el: Element): Box[] {
  const out: Box[] = [];
  for (const c of Array.from(el.children)) {
    if (!(c instanceof HTMLElement) || c.offsetParent === null || c.classList.contains("sr-only")) continue;
    if (c.checkVisibility && !c.checkVisibility()) continue;       // contenu d'une rubrique repliée
    if (getComputedStyle(c).position === "fixed") continue;
    const r = c.getBoundingClientRect();
    if (r.height < 1) continue;
    out.push({ el: c, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY });
  }
  return out;
}

/** Premier bloc coupé par le bas de l'écran (`cut`) et qui commence assez loin sous le haut (`line`). */
function breakAfter(root: Element, line: number, cut: number, depth = 0): Box | null {
  if (depth > 9) return null;
  const far = line + Math.max(MIN_STEP, (cut - line) * 0.35);
  const cutItems = kids(root).filter((b) => b.bottom > cut - 4);
  if (!cutItems.length) return null;
  const first = cutItems.reduce((a, b) => (b.top < a.top ? b : a));
  if (first.top > far) return first;
  const inner = breakAfter(first.el, line, cut, depth + 1);
  if (inner) return inner;
  return cutItems.filter((b) => b !== first && b.top > far).sort((a, b) => a.top - b.top)[0] ?? null;
}

/** Haut de la première ligne de texte qui n'était pas entièrement lisible : le saut ne la dépasse jamais. */
function firstUnread(root: HTMLElement, line: number, cut: number): number {
  let best = Infinity;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), range = document.createRange();
  while (w.nextNode()) {
    const el = w.currentNode.parentElement;
    if (!w.currentNode.textContent?.trim() || !el || el.closest(".sr-only, svg") || (el.checkVisibility && !el.checkVisibility())) continue;
    const box = el.getBoundingClientRect();
    if (box.bottom + window.scrollY <= cut || box.top + window.scrollY >= best) continue;
    range.selectNodeContents(w.currentNode);
    for (const r of Array.from(range.getClientRects())) {
      const t = r.top + window.scrollY;
      if (r.height >= 4 && r.bottom + window.scrollY > cut && t > line) best = Math.min(best, t);
    }
  }
  return best;
}

function allTops(root: Element, depth = 0, out: number[] = []): number[] {
  if (depth > 9) return out;
  for (const b of kids(root)) { out.push(b.top); if (b.bottom - b.top > 80) allTops(b.el, depth + 1, out); }
  return out;
}

/** Les pages et les leçons ont leur propre zone lisible et leur propre saut en cours. */
export function createPaging(root = main, area = pageArea, waitForScroll = false) {
  let pending: { target: number; at: number } | null = null;

  const maxScroll = () => {
    const { low } = area();
    return Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight, contentBottom(root()) + 8 - low));
  };

  function from(): number {
    if (pending && performance.now() - pending.at < 700 && Math.abs(window.scrollY - pending.target) > 2) return pending.target;
    pending = null;
    return window.scrollY;
  }

  /** Tient dans l'écran, déjà en haut, déjà en bas. */
  function readState() {
    const max = maxScroll(), y = waitForScroll ? window.scrollY : from();
    return { fits: max < 24, top: y <= 4, end: y >= max - 6, ratio: max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1 };
  }

  function scrollTo(y: number, calm: boolean) {
    const target = Math.round(Math.max(0, Math.min(y, maxScroll())));
    pending = { target, at: performance.now() };
    window.scrollTo({ top: target, behavior: calm ? "instant" : "smooth" });
  }

  /** Descend d'un écran. Faux si la page est déjà en bas. `calm` : sans mouvement. */
  function pageDown(calm: boolean): boolean {
    const state = readState();
    if (state.end) return false;
    const cur = from();
    if (waitForScroll && cur >= maxScroll() - 6) return true;
    const now = area();
    const b = breakAfter(root(), cur + now.top, cur + now.low);
    // où poser le haut du bloc
    const { top } = area(true);
    const ok = !!b && b.top - top - GAP > cur + MIN_STEP;
    const wanted = ok ? b!.top - top - GAP : cur + (now.low - now.top) - Math.min(OVERLAP, (now.low - now.top) / 2);
    const unread = firstUnread(root(), cur + now.top, cur + now.low) - top - GAP;
    const next = unread > cur + MIN_STEP ? Math.min(wanted, unread) : wanted;
    scrollTo(next, calm);
    // l'œil retrouve tout de suite où reprendre
    if (ok && next === wanted && !calm) b!.el.animate?.([{ opacity: 0.35 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
    return true;
  }

  /** Remonte d'un écran. Faux si la page est déjà en haut. */
  function pageUp(calm: boolean): boolean {
    if (readState().top) return false;
    const cur = from();
    if (waitForScroll && cur <= 4) return true;
    const { low } = area();
    const { top } = area(true);
    const line = cur + top, wanted = line - (low - top) + GAP;
    const tops = allTops(root()).filter((t) => t >= wanted && t < line - MIN_STEP).sort((a, b) => a - b);
    scrollTo(tops.length ? tops[0] - top - GAP : cur - (low - top) + Math.min(OVERLAP, (low - top) / 2), calm);
    return true;
  }

  return { readState, pageDown, pageUp, bottom: maxScroll, reset: () => { pending = null; } };
}

export const { readState, pageDown, pageUp } = createPaging();
