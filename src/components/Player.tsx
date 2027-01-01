import { Children, createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Terms } from "../learn/Rich";
import { Icon } from "./Icon";
import { useInView } from "../lib/hooks";
import { useReducedMotion } from "../lib/state";

export function readingMs(caption: ReactNode, min = 5000): number {
  const len = typeof caption === "string" ? caption.length : 90;
  return Math.max(min, 2600 + len * 68);
}

/* Scène étroite (téléphone) : le texte d'un dessin SVG rétrécit avec lui. Sous cette largeur, les scènes sortent
   leurs mots du dessin, en HTML. La valeur est la largeur du dessin en px, 0 quand il est assez large. */
const ETROIT = 560;
const Etroit = createContext(0);
export const useEtroit = () => useContext(Etroit);
/** Taille, en unités du dessin, qui s'affiche à `px` quand un dessin large de `vb` unités en mesure `w` à l'écran. */
export const unites = (vb: number, w: number, px = 16) => Math.ceil((px * vb * 10) / w) / 10;

function useLargeurEtroite() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mesure = () => {
      const s = getComputedStyle(el);
      const l = Math.round(el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight));
      setW(l > 0 && l < ETROIT ? l : 0);
    };
    mesure();
    const ro = new ResizeObserver(mesure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** Mots sortis du dessin, un bloc par étape, tous superposés : la hauteur ne change pas d'une étape à l'autre. */
export function Hors({ step, n, className = "", children }: { step: number; n: number; className?: string; children: (s: number) => ReactNode }) {
  return (
    <div className={`sv-hors ${className}`}>
      {Array.from({ length: n }, (_, s) => <div key={s} className={s === step ? "is-on sv-pop" : ""}>{children(s)}</div>)}
    </div>
  );
}

/** Deux mots sous le dessin, à gauche et à droite ; ils passent l'un sous l'autre quand la place manque. */
export function Cols({ inegal = false, children }: { inegal?: boolean; children: ReactNode }) {
  return <div className={`sv-cols ${inegal ? "sv-inegal" : ""}`}>{Children.map(children, (c) => c && <div>{c}</div>)}</div>;
}

/** Lecteur d'animation « par étapes » : lecture automatique douce, pause, précédent/suivant, texte complet. */
export function Player({ label, captions, render, transcript, delays, className = "", autoplay = false, aspect }: {
  label: string; captions: ReactNode[]; render: (step: number, playing: boolean) => ReactNode; transcript?: ReactNode; delays?: number[];
  className?: string; autoplay?: boolean; aspect?: string;
}) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState<number>(() => {
    const saved = history.state?.caption;
    return saved?.label === label && Number.isInteger(saved.step) && saved.step < captions.length ? saved.step : 0;
  });
  const rememberCaption = () => {
    try { history.replaceState({ ...history.state, caption: { label, step } }, ""); } catch { /* historique indisponible */ }
  };
  const [playing, setPlaying] = useState(false);
  const [ref, seen] = useInView<HTMLDivElement>({ once: true, threshold: 0.5 });
  const started = useRef(false);
  const [stage, etroit] = useLargeurEtroite();
  const n = captions.length;

  useEffect(() => {
    if (seen && autoplay && !reduced && !started.current) { started.current = true; setPlaying(true); }
  }, [seen, autoplay, reduced]);

  useEffect(() => {
    if (!playing) return;
    if (step >= n - 1) { const t = window.setTimeout(() => setPlaying(false), 600); return () => window.clearTimeout(t); }
    const ms = delays?.[step] ?? readingMs(captions[step]);
    const t = window.setTimeout(() => setStep((s) => Math.min(n - 1, s + 1)), ms);
    return () => window.clearTimeout(t);
  }, [playing, step, n, delays, captions]);

  const go = (s: number) => { setPlaying(false); setStep(Math.max(0, Math.min(n - 1, s))); };
  const atEnd = step >= n - 1;
  const toggle = () => {
    if (playing) { setPlaying(false); return; }
    if (atEnd) { setStep(0); }
    started.current = true;
    setPlaying(true);
  };

  return (
    <figure className={`player ${className}`} ref={ref} aria-label={label}>
      <div className="stage" ref={stage} style={aspect && !etroit ? { aspectRatio: aspect } : undefined} aria-hidden="true">
        <Etroit.Provider value={etroit}>{render(step, playing)}</Etroit.Provider>
      </div>
      <figcaption>
        <p className="player-caption" onClickCapture={rememberCaption} onFocus={() => setPlaying(false)} aria-live={playing ? "off" : "polite"} key={step}><Terms>{captions[step]}</Terms></p>
        <div className="player-controls">
          <button type="button" className="lx-touche lx-touche--petite pc-btn" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Étape précédente"><Icon name="arrowLeft" size={20} /></button>
          <button type="button" className="lx-touche lx-touche--petite pc-btn pc-main" onClick={toggle} aria-label={playing ? "Mettre en pause" : atEnd ? "Revoir depuis le début" : "Lire l’animation"}>
            <Icon name={playing ? "pause" : atEnd ? "replay" : "play"} size={22} />
            <span>{playing ? "Pause" : atEnd ? "Revoir" : "Lire"}</span>
          </button>
          <button type="button" className="lx-touche lx-touche--petite pc-btn" onClick={() => go(step + 1)} disabled={atEnd} aria-label="Étape suivante"><Icon name="arrowRight" size={20} /></button>
        </div>
        <ol className="player-dots" aria-label="Étapes">
          {captions.map((_, i) => (
            <li key={i}><button type="button" onClick={() => go(i)} aria-label={`Étape ${i + 1} sur ${n}`} aria-current={i === step ? "step" : undefined} className={i === step ? "is-on" : i < step ? "is-past" : ""} /></li>
          ))}
        </ol>
        {transcript && (
          <details className="player-transcript">
            <summary>Lire le texte de l’animation</summary>
            <div>{transcript}</div>
          </details>
        )}
      </figcaption>
    </figure>
  );
}
