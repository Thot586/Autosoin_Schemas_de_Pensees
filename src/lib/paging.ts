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
let pending: { target: number; at: number } | null = null;

const main = () => document.getElementById("contenu") ?? document.body;
/** Marge du haut de l'écran (encoche), lue sur l'en-tête. */
const safeTop = () => parseFloat(getComputedStyle(document.querySelector(".header") ?? document.body).paddingTop) || 0;

/** Au-dessus de cette position, l'en-tête reste affiché (même seuil que dans Shell.tsx). */
const HEADER_KEEP = 120;

/**
 * Zone lisible : entre le bas de l'en-tête et le haut du bouton « Avancer ».
 * L'en-tête se retire quand on descend et revient quand on remonte : `sens` dit où il sera après le saut.
 */
function area(sens?: "bas" | "haut") {
  const header = document.querySelector<HTMLElement>(".header");
  const r = header?.getBoundingClientRect();
  const hides = sens === "bas" && !header?.contains(document.activeElement);
  // maintenant : le bas réel de l'en-tête ; retiré : la marge de l'encoche ; affiché : toute sa hauteur
  const top = sens === undefined ? Math.max(0, r?.bottom ?? 0) : hides ? safeTop() : r?.height ?? 0;
  const tabs = document.querySelector(".tabbar")?.getBoundingClientRect();
  const end = tabs?.height ? tabs.top : window.innerHeight;
  const low = (document.querySelector(".advance")?.getBoundingClientRect().top ?? end + 6) - 6;
  return { top, low: low > top + 120 ? low : end };
}
/** Bas du contenu de la page, pied de page exclu. */
function contentBottom(): number {
  const wraps = kids(main());
  const last = wraps.length ? deepBottom(wraps[wraps.length - 1].el) : 0;
  return last || main().getBoundingClientRect().bottom + window.scrollY;
}
/** Bas du dernier bloc visible, sans les marges intérieures de ses parents. */
function deepBottom(el: HTMLElement, depth = 0): number {
  const ks = kids(el);
  if (!ks.length || depth > 4) return el.getBoundingClientRect().bottom + window.scrollY;
  return Math.max(...ks.map((k) => k.bottom), depth < 4 ? deepBottom(ks.reduce((a, b) => (b.bottom > a.bottom ? b : a)).el, depth + 1) : 0);
}
const maxScroll = () => {
  const { low } = area();
  return Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight, contentBottom() + 8 - low));
};

function from(): number {
  if (pending && performance.now() - pending.at < 700 && Math.abs(window.scrollY - pending.target) > 2) return pending.target;
  pending = null;
  return window.scrollY;
}

/** Tient dans l'écran, déjà en haut, déjà en bas. */
export function readState() {
  const max = maxScroll(), y = from();
  return { fits: max < 24, top: y <= 4, end: y >= max - 6, ratio: max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1 };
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
function firstUnread(line: number, cut: number): number {
  let best = Infinity;
  const w = document.createTreeWalker(main(), NodeFilter.SHOW_TEXT), range = document.createRange();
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

function scrollTo(y: number, calm: boolean) {
  const target = Math.round(Math.max(0, Math.min(y, maxScroll())));
  pending = { target, at: performance.now() };
  window.scrollTo({ top: target, behavior: calm ? "instant" : "smooth" });
}

/** Descend d'un écran. Faux si la page est déjà en bas. `calm` : sans mouvement. */
export function pageDown(calm: boolean): boolean {
  if (readState().end) return false;
  const cur = from();
  // ce qui est lisible maintenant : sous l'en-tête tel qu'il est
  const now = area();
  const b = breakAfter(main(), cur + now.top, cur + now.low);
  // où poser le haut du bloc : l'en-tête sera retiré après le saut, sauf tout en haut de page
  const aim = (top: number) => {
    const ok = !!b && b.top - top - GAP > cur + MIN_STEP;
    const wanted = ok ? b!.top - top - GAP : cur + (now.low - now.top) - OVERLAP;
    const unread = firstUnread(cur + now.top, cur + now.low) - top - GAP;
    return { ok, y: unread > cur + MIN_STEP ? Math.min(wanted, unread) : wanted };
  };
  let t = aim(area("bas").top);
  if (t.y < HEADER_KEEP) t = aim(area("haut").top);
  const ok = t.ok;
  scrollTo(t.y, calm);
  // l'œil retrouve tout de suite où reprendre
  if (ok && !calm) b!.el.animate?.([{ opacity: 0.35 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
  return true;
}

/** Remonte d'un écran. Faux si la page est déjà en haut. */
export function pageUp(calm: boolean): boolean {
  if (readState().top) return false;
  const { low } = area();
  const { top } = area("haut");
  const cur = from(), line = cur + top, wanted = line - (low - top) + GAP;
  const tops = allTops(main()).filter((t) => t >= wanted && t < line - MIN_STEP).sort((a, b) => a - b);
  scrollTo(tops.length ? tops[0] - top - GAP : cur - (low - top) + OVERLAP, calm);
  return true;
}
