import {
  createContext, useCallback, useLayoutEffect, useRef, useSyncExternalStore,
  type AnchorHTMLAttributes, type MouseEvent, type ReactElement, type ReactNode,
} from "react";
import { alignTool } from "./anchors";

export const BASE: string = __BASE__;

export interface Loc { path: string; search: string; hash: string }

function stripBase(pathname: string): string {
  let p = pathname;
  if (BASE !== "/" && p.startsWith(BASE)) p = "/" + p.slice(BASE.length);
  else if (BASE !== "/" && p + "/" === BASE) p = "/";
  p = p.replace(/\/+$/, "");
  return p === "" ? "/" : p;
}
function read(): Loc {
  return { path: stripBase(window.location.pathname), search: window.location.search, hash: window.location.hash };
}
export function href(to: string): string {
  if (/^(https?:|mailto:|tel:|#)/.test(to)) return to;
  return BASE + to.replace(/^\//, "");
}

let current: Loc = read();
const depth = () => (history.state && typeof history.state.idx === "number" ? history.state.idx : 0);
const subs = new Set<() => void>();
let lastNav: "push" | "pop" | "init" = "init";
let navCount = 0;
function emit() { navCount++; subs.forEach((f) => f()); }
function subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; }

window.addEventListener("popstate", () => {
  lastNav = "pop";
  current = read();
  emit();
});
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  const url = new URL(href(to), window.location.href);
  if (url.origin !== window.location.origin) { window.location.href = url.href; return; }
  const idx = depth();
  if (typeof history.state?.lesson === "string") cardScroll.set(idx, window.scrollY);
  try { history.replaceState({ ...history.state, y: window.scrollY, idx }, ""); } catch { /* ignore */ }
  // Pas 2 fois la même adresse dans l'historique : « Retour » resterait sur place.
  if (opts.replace || url.href === window.location.href) {
    cardAnswers.delete(idx);
    history.replaceState({ y: 0, idx }, "", url);
  } else {
    for (const entry of cardAnswers.keys()) if (entry > idx) cardAnswers.delete(entry);
    history.pushState({ y: 0, idx: idx + 1 }, "", url);
  }
  lastNav = "push";
  current = read();
  emit();
}

/* Cartes d'une leçon : chacune est une étape de l'historique, à la même adresse. */
const cardScroll = new Map<number, number>();
// Le choix affiché n'est gardé que dans cette page, le temps d'un aller-retour.
type CardAnswer = { id: string; picked: number };
const cardAnswers = new Map<number, CardAnswer>();
const onCard = (key: string) => history.state?.lesson === key && typeof history.state?.card === "number";
/** La carte et la hauteur enregistrées dans l'étape courante de cette leçon. */
export const historyCard = (key: string): number | null => onCard(key) ? history.state.card : null;
export const historyCardScroll = (key: string): number => onCard(key) ? cardScroll.get(depth()) ?? history.state.y ?? 0 : 0;
export const historyCardDetails = (key: string): number[] | undefined => onCard(key) ? history.state.details : undefined;
export const historyCardAnswer = (key: string): CardAnswer | undefined => onCard(key) ? cardAnswers.get(depth()) : undefined;
export function rememberCardAnswer(key: string, answer: CardAnswer) {
  if (onCard(key)) cardAnswers.set(depth(), answer);
}
/** Les volets ouverts appartiennent à cette étape du navigateur. */
export function rememberCardDetails(key: string, details: number[]) {
  if (!onCard(key)) return;
  try { history.replaceState({ ...history.state, details }, ""); } catch { /* ignore */ }
}
/** Le défilement natif peut être suivi sans écrire dans l'historique à chaque image. */
export function rememberCardScroll(key: string, card: number, save = false) {
  if (historyCard(key) !== card) return;
  const y = window.scrollY;
  cardScroll.set(depth(), y);
  if (save && history.state.y !== y) {
    try { history.replaceState({ ...history.state, y }, ""); } catch { /* ignore */ }
  }
}
/** Note la carte affichée dans l'étape courante, sans en créer une. */
export function stampCard(key: string, card: number, y = 0, details?: number[]) {
  cardScroll.set(depth(), y);
  cardAnswers.delete(depth());
  try { history.replaceState({ ...history.state, idx: depth(), lesson: key, card, y, details }, ""); } catch { /* ignore */ }
}
/** Vrai si l'étape précédente de l'historique est une carte de la même leçon. */
export const fromPrevCard = () => history.state?.fromCard === true;
/** Crée une étape pour la carte suivante. */
export function pushCard(key: string, card: number) {
  const idx = depth() + 1;
  for (const entry of cardScroll.keys()) if (entry >= idx) cardScroll.delete(entry);
  for (const entry of cardAnswers.keys()) if (entry >= idx) cardAnswers.delete(entry);
  try { history.pushState({ y: 0, idx, lesson: key, card, fromCard: true }, ""); } catch { /* ignore */ }
}

export function useLocation(): Loc {
  return useSyncExternalStore(subscribe, () => current, () => current);
}

export interface RouteDef { path: string; element: (p: Record<string, string>) => ReactElement; title?: string }

export function matchPath(pattern: string, path: string): Record<string, string> | null {
  const ps = pattern.split("/").filter(Boolean);
  const xs = path.split("/").filter(Boolean);
  const params: Record<string, string> = {};
  for (let i = 0; i < ps.length; i++) {
    const seg = ps[i];
    if (seg === "*") { params["*"] = xs.slice(i).join("/"); return params; }
    const optional = seg.endsWith("?");
    const name = seg.replace(/^:/, "").replace(/\?$/, "");
    if (xs[i] === undefined) { if (optional) continue; return null; }
    if (seg.startsWith(":")) params[name] = decodeURIComponent(xs[i]);
    else if (seg !== xs[i]) return null;
  }
  if (xs.length > ps.length) return null;
  return params;
}

const ScrollCtx = createContext(0);

/** Rend la route courante ; gère le défilement et le focus à chaque navigation. */
export function Routes({ routes, notFound }: { routes: RouteDef[]; notFound: ReactElement }): ReactElement {
  const loc = useLocation();
  let el: ReactElement = notFound;
  let matched: RouteDef | null = null;
  for (const r of routes) {
    const m = matchPath(r.path, loc.path);
    if (m) { el = r.element(m); matched = r; break; }
  }
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      if (loc.hash) return scrollToHash(loc.hash);
      return;
    }
    if (lastNav === "pop") {
      const y = (history.state && typeof history.state.y === "number") ? history.state.y : 0;
      window.scrollTo(0, y);
      const index = history.state?.termIndex;
      if (typeof index === "number") {
        const frame = requestAnimationFrame(() => {
          document.querySelectorAll<HTMLElement>("a.term")[index]?.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
      }
    } else if (loc.hash) {
      return scrollToHash(loc.hash);
    } else {
      // Ne pas animer la remontée depuis la page précédente pendant que
      // le nouvel exercice mesure la place entre les deux barres.
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      const main = document.getElementById("contenu");
      if (main) main.focus({ preventScroll: true });
    }
  }, [loc.path, loc.hash]);
  void matched;
  return <ScrollCtx.Provider value={navCount}><div key={loc.path} className="page-enter" data-avec-ancre={loc.hash ? "" : undefined}>{el}</div></ScrollCtx.Provider>;
}

function scrollToHash(hash: string) {
  let id: string;
  try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
  // Les pages se chargent à la demande : on attend que l’élément existe (3 secondes au plus).
  let tries = 0;
  let timer: ReturnType<typeof setTimeout>;
  const go = () => {
    const el = document.getElementById(id);
    if (el) {
      for (let parent = el.parentElement; parent; parent = parent.parentElement) {
        if (parent instanceof HTMLDetailsElement) parent.open = true;
      }
      if (el.hasAttribute("data-align-tool")) alignTool(el, true);
      else el.scrollIntoView({ block: "start", behavior: "instant" });
      if (!el.matches("a[href], button, summary, [tabindex]")) el.tabIndex = -1;
      el.focus({ preventScroll: true });
      return;
    }
    if (tries++ < 60) timer = setTimeout(go, 50);
  };
  const frame = requestAnimationFrame(go);
  return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> { to: string; replace?: boolean; children?: ReactNode }

export function Link({ to, replace, onClick, children, ...rest }: LinkProps) {
  const external = /^(https?:|mailto:|tel:)/.test(to);
  const handle = useCallback((e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || external) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (rest.target && rest.target !== "_self") return;
    e.preventDefault();
    navigate(to, { replace });
  }, [to, replace, onClick, external, rest.target]);
  const ext = external && /^https?:/.test(to) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return <a href={href(to)} onClick={handle} {...ext} {...rest}>{children}</a>;
}

/** Lien de navigation : marque `aria-current` quand la route correspond. */
export function NavLink({ to, end, className, children, ...rest }: Omit<LinkProps, "className"> & { end?: boolean; className?: string | ((a: { active: boolean }) => string) }) {
  const { path } = useLocation();
  const active = end ? path === to : path === to || path.startsWith(to + "/");
  const cn = typeof className === "function" ? className({ active }) : className;
  return <Link to={to} className={cn} aria-current={active ? "page" : undefined} {...rest}>{children}</Link>;
}
