import { useReadingAnchors } from "../lib/anchors";
import { useCallback, useEffect, useRef, useState } from "react";
import { navigate, useLocation } from "../lib/router";
import { pageDown, pageUp, readState } from "../lib/paging";
import { useReducedMotion } from "../lib/state";
import { Icon } from "./Icon";

/** L'accueil, l'aide urgente et les listes de consultation gardent le défilement natif. */
const WITHOUT = new Set(["/", "/aide", "/glossaire", "/references", "/outils/rendez-vous"]);
const typing = (t: Element | null) => !!t?.closest("input, textarea, select, [contenteditable], [role='tab'], [role='radio'], .player, video");

/**
 * Lecture écran par écran des pages longues : « Avancer » descend d'un écran et s'arrête au début d'un bloc.
 * En bas, il mène à la suite de la page, si elle en a une (lien marqué `data-next`). Les leçons ont déjà leur bouton « Suivant ».
 * Mêmes gestes au clavier : Entrée, Espace, → ou Page suivante ; ←, Maj + Espace ou Page précédente.
 */
export function Advance() {
  const { path } = useLocation();
  const calm = useReducedMotion();
  useReadingAnchors(path, calm);
  const [s, setS] = useState({ fits: true, inExercise: false, top: true, end: false, next: "", pleine: false });
  const bar = useRef<HTMLElement>(null);
  // Un exercice possède déjà ses propres touches de progression.
  const on = !WITHOUT.has(path) && !/^\/outils\/(gestes|semaines|avec-les-autres|pieges|progres)(\/|$)/.test(path);

  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = readState();
      if (bar.current) bar.current.style.transform = `scaleX(${r.ratio})`;
      const next = document.querySelector("#contenu [data-next]")?.getAttribute("data-next") ?? "";
      const pleine = !!document.querySelector("#contenu .lx-touche--pleine"); // la page a déjà sa touche pleine
      // Laisser les réponses et le calendrier dégagés même à l’arrivée par un lien direct.
      const bounds = document.querySelector(".week-history, [data-align-tool]")?.getBoundingClientRect();
      const inExercise = !!bounds && bounds.top < innerHeight && bounds.bottom > 0;
      setS((p) => (p.inExercise === inExercise && p.fits === r.fits && p.top === r.top && p.end === r.end && p.next === next && p.pleine === pleine ? p : { inExercise, fits: r.fits, top: r.top, end: r.end, next, pleine }));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    const ro = new ResizeObserver(ask);
    const m = document.getElementById("contenu");
    if (m) ro.observe(m);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); ro.disconnect(); };
  }, [path, on]);

  const forward = useCallback(() => {
    if (pageDown(calm)) return;
    const a = document.querySelector<HTMLAnchorElement>("#contenu a[data-next]");
    const to = a?.getAttribute("data-to");
    if (to) navigate(to);
  }, [calm]);

  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target instanceof Element ? e.target : null;
      if (typing(t) || document.documentElement.classList.contains("is-focus") || document.querySelector("dialog[open]")) return;
      const onControl = !!t?.closest("a, button, summary, [role='button'], [role='switch']");
      const press = e.key === "Enter" || e.key === " ";
      if (e.key === "ArrowRight" || e.key === "PageDown" || (press && !e.shiftKey && !onControl)) { e.preventDefault(); forward(); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp" || (e.key === " " && e.shiftKey && !onControl)) { e.preventDefault(); pageUp(calm); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [on, calm, forward]);

  if (!on) return null;
  const last = s.end && !s.next;
  const label = s.end ? s.next : "Avancer";
  return (
    <>
      <div className="read-line" aria-hidden="true" hidden={s.fits}><i ref={bar as React.RefObject<HTMLElement>} /></div>
      {!s.fits && !s.inExercise && (
        <div className="advance" role="group" aria-label="Lecture écran par écran">
          {!s.top && (
            <button type="button" className="lx-touche btn btn-raised advance-up" onClick={() => pageUp(calm)} aria-label="Reculer d’un écran" title="Reculer d’un écran"><Icon name="arrowLeft" size={22} /></button>
          )}
          {!last && (
            <button type="button" className={`lx-touche btn advance-go ${s.end ? `btn-primary is-next${s.pleine ? "" : " lx-touche--pleine"}` : "btn-raised"}`} onClick={forward} aria-label={label} title={label}>
              <span>{label}</span><Icon name="arrowRight" size={22} />
            </button>
          )}
        </div>
      )}
    </>
  );
}
