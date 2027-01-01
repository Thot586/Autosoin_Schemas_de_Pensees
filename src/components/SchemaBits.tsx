import { useLayoutEffect, useRef, useState } from "react";
import { alignTool } from "../lib/anchors";
import { useReducedMotion } from "../lib/state";
import { Icon } from "./Icon";
import { CONTENT } from "../data/content";
import type { Carte } from "../lib/state";
import type { SchemaData } from "../data/types";

const C = CONTENT.p6.carte;

export const FIELDS: { k: Exclude<keyof Carte, "schema">; rows: number }[] = [
  { k: "quand", rows: 2 }, { k: "voix", rows: 2 }, { k: "besoin", rows: 2 }, { k: "geste", rows: 2 }, { k: "phrase", rows: 2 },
];
const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const trimDot = (s: string) => s.replace(/[.\s]+$/, "");

/** Pré-remplissage avec les mots du support : à réécrire avec les siens. */
export function defaultCarte(s: SchemaData): Carte {
  return { schema: s.name, quand: s.recap.situations[0] || "", voix: s.moment.voice, besoin: cap(trimDot(s.besoin)), geste: s.moment.steps[0]?.title || "", phrase: s.moment.phrase };
}

/** La carte-mémo à retourner, comme une vraie carte : au recto, quand le schéma s'allume et ce que dit la petite voix ;
 *  au verso, la réponse (besoin, geste, phrase d'adulte sain). Écran seulement : l'impression garde la carte complète. */
export function CarteFlip({ c, tone }: { c: Carte; tone?: string }) {
  const [back, setBack] = useState(false);
  const [part, setPart] = useState(0);
  const [pages, setPages] = useState(1);
  const box = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  // Le navigateur répartit les phrases en colonnes de la largeur de la carte.
  // Une touche donne accès à la colonne suivante sans défilement dans la carte.
  useLayoutEffect(() => {
    const active = box.current!.querySelector<HTMLElement>('.flip-face[aria-hidden="false"] dl')!;
    const size = () => {
      if (!active.clientWidth) return;
      const count = Math.max(1, Math.round(active.scrollWidth / active.clientWidth));
      const i = Math.min(part, count - 1);
      setPages(count);
      if (i !== part) setPart(i);
      active.scrollLeft = count === 1 ? 0 : (active.scrollWidth - active.clientWidth) * i / (count - 1);
    };
    const observer = new ResizeObserver(size);
    observer.observe(active);
    size();
    return () => observer.disconnect();
  }, [back, part, c]);
  const turn = (n: number) => {
    setPart(n);
    alignTool(box.current, calm);
  };
  const face = (keys: typeof FIELDS, label: string, hidden: boolean, cls: string) => (
    <div className={`lx-carte carte flip-face ${cls} ${tone ? "tone-" + tone : ""}`} inert={hidden} aria-hidden={hidden}>
      <p className="carte-top"><Icon name="layers" size={16} /> Ma carte-mémo · {label}</p>
      <dl>
        <div><dt className="sr-only">Schéma</dt><dd className="carte-s">{c.schema || "…"}</dd></div>
        {keys.map((f) => <div key={f.k}><dt>{C.champs[f.k]}</dt><dd>{c[f.k] || <span className="muted">…</span>}</dd></div>)}
      </dl>
    </div>
  );
  return (
    <div className="flip" ref={box}>
      <div className={`flip-in ${back ? "is-back" : ""}`}>
        {face(FIELDS.slice(0, 2), "recto", back, "flip-front")}
        {face(FIELDS.slice(2), "verso", !back, "flip-back")}
      </div>
      <div className="flip-actions">
        {pages > 1 && <>
          <button type="button" aria-label="Partie précédente" className="flip-prev" disabled={!part} onClick={() => turn(part - 1)}><Icon name="arrowLeft" /></button>
          <span aria-live="polite">{part + 1} / {pages}</span>
          <button type="button" aria-label="Partie suivante" className="flip-next" disabled={part === pages - 1} onClick={() => turn(part + 1)}><Icon name="arrowRight" /></button>
        </>}
        <button type="button" className="lx-touche btn btn-soft flip-btn" aria-pressed={back}
          onClick={() => { setBack(!back); turn(0); }}>
          <Icon name="flip" size={20} /><span>{pages > 1 ? (back ? "Recto" : "Verso") : (back ? "Revoir le recto" : "Retourner la carte")}</span>
        </button>
      </div>
    </div>
  );
}

export function CarteView({ c, tone, id }: { c: Carte; tone?: string; id?: string }) {
  return (
    <div className={`lx-carte carte ${tone ? "tone-" + tone : ""}`} id={id}>
      <p className="carte-top"><Icon name="layers" size={16} /> Ma carte-mémo</p>
      <p className="carte-s">{c.schema || "…"}</p>
      <dl>
        {FIELDS.map((f) => (
          <div key={f.k}><dt>{C.champs[f.k]}</dt><dd>{c[f.k] || <span className="muted">…</span>}</dd></div>
        ))}
      </dl>
    </div>
  );
}


