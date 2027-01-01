import { alignTool } from "../lib/anchors";
import { Icon } from "./Icon";
import { useEffect, useRef, useState, useId, type ReactNode } from "react";
import { Button, Choice } from "./ui";
import { respiration, useReducedMotion, type RespirationPrefs } from "../lib/state";
import { canVibrate, createBreathAudio, type BreathAudio } from "../lib/breathSound";

const IN_S = 4, OUT_S = 6;
type Phase = "idle" | "in" | "out" | "done";
const SONS: { id: RespirationPrefs["son"]; label: string }[] = [
  { id: "aucun", label: "Sans son" },
  { id: "souffle", label: "Souffle" },
  { id: "musique", label: "Musique douce" },
];

/**
 * Respirations guidées : 4 s pour inspirer, 6 s pour expirer (l'expiration est plus longue).
 * Le cercle se remplit à l'inspiration et se vide à l'expiration ; un décompte suit les secondes.
 * Son et vibration en option, coupés par défaut ; le son suit le même rythme.
 */
export function Breathing({ onDone, rounds = 3, discret, next }: { next?: ReactNode; onDone?: () => void; rounds?: number; /** Dans une leçon, la touche pleine reste « Suivant ». */ discret?: boolean }) {
  const vibId = useId();
  const box = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const opts = respiration.use();
  const [phase, setPhase] = useState<Phase>("idle");
  const [round, setRound] = useState(0);
  const [left, setLeft] = useState(IN_S);
  const timers = useRef<number[]>([]);
  const audio = useRef<BreathAudio | null>(null);
  const done = useRef(onDone);
  done.current = onDone;
  const clear = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };
  const stopAudio = () => { audio.current?.stop(); audio.current = null; };
  useEffect(() => () => { clear(); stopAudio(); }, []);

  useEffect(() => {
    if (phase !== "in" && phase !== "out") return;
    const dur = phase === "in" ? IN_S : OUT_S;
    setLeft(dur);
    if (phase === "in") audio.current?.inhale(IN_S); else audio.current?.exhale(OUT_S);
    if (opts.vibration && canVibrate()) navigator.vibrate(phase === "in" ? 40 : [30, 90, 30]);
    for (let s = 1; s < dur; s++) timers.current.push(window.setTimeout(() => setLeft(dur - s), s * 1000));
    timers.current.push(window.setTimeout(() => {
      if (phase === "in") setPhase("out");
      else if (round + 1 >= rounds) { setRound(rounds); setPhase("done"); stopAudio(); done.current?.(); }
      else { setRound((r) => r + 1); setPhase("in"); }
    }, dur * 1000));
    return clear;
    // (les options sont lues au début de chaque phase : on ne relance pas la phase quand elles changent)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round, rounds]);

  const start = () => {
    clear(); stopAudio();
    if (opts.son !== "aucun") audio.current = createBreathAudio(opts.son);  // dans le clic : le navigateur l'autorise
    setRound(0); setPhase("in");
    alignTool(box.current?.closest(".pz") ?? box.current, reduced);
  };
  const stop = () => { clear(); stopAudio(); setPhase("idle"); setRound(0); };

  const running = phase === "in" || phase === "out";
  // animations réduites : le niveau change seconde par seconde, sans glisser
  const level = phase === "in" ? (IN_S - left) / IN_S : phase === "out" ? left / OUT_S : 0;
  const label = phase === "idle" ? `${rounds} respirations · ${rounds * (IN_S + OUT_S)} s` : phase === "in" ? "J’inspire…" : phase === "out" ? "J’expire…" : "Pause terminée";
  return (
    <>
      <div ref={box} className={`breath is-${phase}${next ? "" : " breath-alone"}`} data-reduced={reduced}>
        <div className="breath-visual">
          <div className="breath-orb" aria-hidden="true">
            <div className="breath-fill" style={reduced && running ? { transform: `translateY(calc(${(1 - level).toFixed(3)} * (100% + 14px)))` } : undefined} />
            {running && <span className="breath-count">{left}</span>}
          </div>
          <p className="breath-l" role="status" aria-live="polite">{label}</p>
          <p className="breath-c" aria-hidden="true">{Array.from({ length: rounds }, (_, i) => <i key={i} className={i < round || phase === "done" ? "on" : ""} />)}</p>
        </div>
        <fieldset className="breath-opts" disabled={running}>
          <legend className="sr-only">Son et vibrations</legend>
          <Choice label="Son pendant l’exercice" options={SONS} value={opts.son} onChange={(son) => respiration.set((p) => ({ ...p, son }))} />
          <select className="breath-select" aria-label="Son pendant l’exercice" value={opts.son}
            onChange={(e) => respiration.set((p) => ({ ...p, son: e.target.value as RespirationPrefs["son"] }))}>
            {SONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          {canVibrate() && (
            <span className="case"><input id={vibId} type="checkbox" checked={opts.vibration} onChange={(e) => respiration.set((p) => ({ ...p, vibration: e.target.checked }))} /><label className="lx-choix check" htmlFor={vibId}><span className="case-box" aria-hidden="true"><Icon name="check" size={18} /></span>Vibrer</label></span>
          )}
        </fieldset>
        <div className="breath-actions">
          <Button variant={running ? "ghost" : phase === "done" || discret ? "soft" : "primary"} onClick={running ? stop : start}>
            {running ? "Arrêter" : phase === "done" ? "Reprendre" : "Commencer"}
          </Button>
          {next}
        </div>
      </div>
      {!next && <BreathingNote />}
    </>
  );
}

export function BreathingNote() {
  return <p className="small muted breath-note">Si je ressens une gêne, je respire normalement. Je peux aussi regarder autour de moi.</p>;
}
