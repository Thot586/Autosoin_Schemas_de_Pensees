import { useId, type CSSProperties, type ReactNode } from "react";
import { Cols, Hors, Player, unites, useEtroit } from "../components/Player";
import { MARCHES_CAPS, Marches } from "./LumaScenes";
import type { AnimId } from "../data/types";
import { deepFr } from "../lib/typo";

/* ═════════ 1. Lunettes teintées (base 1) ═════════ */
const LENS_CAPS = deepFr([
  "Un ami annule notre rendez-vous. Un autre m’appelle dans la soirée.",
  "J’ai souvent peur de perdre mes amis. Cette peur agit comme des lunettes teintées.",
  "Je retiens surtout le rendez-vous annulé. Je me dis que personne ne tient à moi.",
  "J’oublie presque l’ami qui m’a appelé pour prendre de mes nouvelles.",
  "Mon schéma de pensées influence ce que je remarque. Qui a pris le temps de m’écouter cette semaine ?",
]);

function Glasses() {
  return (
    <svg viewBox="0 0 220 90" className="lens-svg" aria-hidden="true">
      <defs><linearGradient id="lens-tint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity=".38" /><stop offset="1" stopColor="var(--accent)" stopOpacity=".18" /></linearGradient></defs>
      <path d="M8 34 L2 26 M212 34 L218 26" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
      <rect x="10" y="22" width="88" height="58" rx="26" fill="url(#lens-tint)" stroke="var(--ink)" strokeWidth="6" />
      <rect x="122" y="22" width="88" height="58" rx="26" fill="url(#lens-tint)" stroke="var(--ink)" strokeWidth="6" />
      <path d="M98 44 Q110 36 122 44" fill="none" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

function Lunettes({ step }: { step: number }) {
  return (
    <div className="lens" data-step={step}>
      <div className="lens-glasses"><Glasses /></div>
      <ul className="lens-words">
        <li className="lw lw-c">Un ami annule notre rendez-vous.</li>
        <li className="lw lw-x">Un autre ami m’appelle.</li>
      </ul>
    </div>
  );
}

/* ═════════ 3. Le verre qui déborde (base 3) ═════════ */
const VERRE_CAPS = deepFr([
  "Ce soir, je voudrais me reposer. J’accepte pourtant de rendre un service. L’eau dans le verre représente mon agacement.",
  "Chaque soir, je dis oui sans parler de ma fatigue. Mon agacement grandit.",
  "Je finis par crier « J’en ai assez ! » Je crains ensuite de provoquer une dispute en parlant.",
  "Je pourrais répondre dès la première demande. « Ce soir, je ne peux pas. »",
  "Je peux dire ce dont j’ai besoin avant de me fâcher. « Ce soir, j’ai besoin de repos. »",
]);
const GLASS = "M34 62 L126 62 L112 250 L48 250 Z";
function Verre({ step }: { step: number }) {
  const w = useEtroit();
  const cid = useId().replace(/:/g, "");
  const full = step >= 2;
  const lv = step === 0 ? 0.05 : step === 1 ? 0.7 : 1;
  const leftY = 250 - 188 * lv;
  const rightY = 250 - 188 * 0.3;
  const dessin = (
    <svg viewBox={w ? "0 6 360 250" : "0 0 360 300"} className="sv sv-verre" data-step={step}>
      <defs><clipPath id={cid}><path d={GLASS} /></clipPath></defs>
      <g className="glass-left" style={{ opacity: step >= 3 ? 0.5 : 1, transform: step <= 1 ? "translateX(100px)" : "none" }}>
        <g clipPath={`url(#${cid})`}><rect x="30" y="0" width="100" height="300" className="water" style={{ transform: `translateY(${leftY}px)` }} /></g>
        <path d={GLASS} className="glass-line" />
        {full && <ellipse cx="80" cy="60" rx="47" ry="7" className="water-bulge" />}
        {full && <path d="M121 64 C130 98 124 142 128 196" className="drip" />}
        {step === 1 && [0, 1, 2].map((i) => <circle key={i} cx={62 + i * 18} cy="14" r="4.5" className="drop" style={{ animationDelay: `${i * 0.5}s` }} />)}
        {!w && <text x="80" y="276" textAnchor="middle" className="sv-cap">JE ME TAIS</text>}
      </g>
      {!w && step === 2 && (
        <g className="sv-pop">
          <g className="sv-bubble-dark"><rect x="150" y="70" width="124" height="34" rx="17" /><path d="M158 100 l-16 14 l24 -6z" /><text x="212" y="92" textAnchor="middle">J’en ai assez !</text></g>
          <text x="150" y="146" className="sv-italic">« Et si on se</text>
          <text x="150" y="165" className="sv-italic">disputait ? »</text>
        </g>
      )}
      {step >= 3 && (
        <g className="glass-right" transform="translate(190 0)">
          <g clipPath={`url(#${cid})`}><rect x="30" y="0" width="100" height="300" className="water water-ok" style={{ transform: `translateY(${rightY}px)` }} /></g>
          <path d={GLASS} className="glass-line" />
          {!w && <text x="80" y="276" textAnchor="middle" className="sv-cap">JE RÉPONDS TÔT</text>}
        </g>
      )}
      {!w && step === 3 && (
        <g className="sv-bubble sv-pop"><rect x="168" y="14" width="168" height="32" rx="16" /><path d="M250 46 l-6 10 l14 -10z" /><text x="252" y="35" textAnchor="middle" className="sv-italic">Ce soir, je ne peux pas.</text></g>
      )}
      {!w && step === 4 && (
        <g className="sv-pop"><text x="270" y="40" textAnchor="middle" className="sv-label">Ce soir, j’ai besoin</text><text x="270" y="58" textAnchor="middle" className="sv-label">de repos.</text></g>
      )}
    </svg>
  );
  if (!w) return dessin;
  return (
    <div className="scn">
      <Hors step={step} n={VERRE_CAPS.length} className="sv-haut">{(s) => (<>
        {s === 2 && <><p className="sv-bulle sv-sombre">{deepFr("J’en ai assez !")}</p><p className="sv-mot sv-it">{deepFr("« Et si on se disputait ? »")}</p></>}
        {s === 3 && <p className="sv-bulle">Ce soir, je ne peux pas.</p>}
        {s === 4 && <p className="sv-mot sv-accent">Ce soir, j’ai besoin de repos.</p>}
      </>)}</Hors>
      {dessin}
      <Hors step={step} n={VERRE_CAPS.length}>{(s) => s <= 1 ? <p className="sv-capt">JE ME TAIS</p> : (
        <Cols>
          <p className="sv-capt">JE ME TAIS</p>
          {s >= 3 && <p className="sv-capt">JE RÉPONDS TÔT</p>}
        </Cols>
      )}</Hors>
    </div>
  );
}

/* ═════════ 4. Une même journée (base 4) ═════════ */
// [avant, après] : les cases qui changent sont remplacées en place
const CHIPS: [string, string][] = [["Tout vérifier", "Tout vérifier"], ["Tout relire", "Tout relire"], ["Cacher ma fatigue", "Parler à un ami"], ["Préparer demain", "Jouer aux cartes"]];
const JOURNEE_CAPS = deepFr([
  "Je relis chaque message plusieurs fois. Je cache ma fatigue.",
  "Je veux éviter la moindre erreur. Le soir, je me sens tendu et sans énergie.",
  "J’imagine la même journée avec une pause pour jouer aux cartes.",
  "Je dis à un ami ce qui me pèse. « J’ai peur de décevoir mes collègues. »",
  "Jouer et parler de ma journée peuvent m’aider à me détendre. Je peux jouer même s’il reste du travail.",
]);
function Bar({ label, v, ghost, kind }: { label: string; v: number; ghost?: number; kind: "e" | "t" }) {
  return (
    <div className="jbar"><span>{label}</span>
      <i><b className={`jb-${kind}`} style={{ width: `${v * 100}%` }} />{ghost !== undefined && <u className="jb-ghost" style={{ left: `${ghost * 100}%` }} />}</i>
    </div>
  );
}
function Journee({ step }: { step: number }) {
  const after = step >= 2;
  const e0 = step === 0 ? 0.86 : 0.1, t0 = step === 0 ? 0.14 : 0.88;      // journée habituelle
  const e1 = 0.84, t1 = step >= 3 ? 0.1 : 0.24;                              // avec du jeu
  return (
    <div className="jour" data-step={step}>
      <section className={`jblock ${after ? "is-after" : ""}`}>
        <h4 key={after ? "b" : "a"}>{after ? "Avec une pause" : "Une journée habituelle"}</h4>
        <ul className="jchips">
          {CHIPS.map(([a, b], i) => {
            const label = after ? b : a;
            const isNew = after && a !== b;
            return <li key={label} className={isNew ? "jc-new" : ""} data-hot={step === 3 && label === "Parler à un ami"} style={{ "--i": i } as CSSProperties}>{label}</li>;
          })}
        </ul>
        <Bar kind="e" label="Énergie" v={after ? e1 : e0} ghost={after ? e0 : undefined} />
        <Bar kind="t" label="Tension" v={after ? t1 : t0} ghost={after ? t0 : undefined} />
        <p className="jlegend" style={{ opacity: after ? 1 : 0 }}><u className="jb-ghost" /> Journée habituelle</p>
      </section>
    </div>
  );
}

/* ═════════ 5. La vague de l'envie (base 5) ═════════ */
const VAGUE_CAPS = deepFr([
  "Mon amie tarde à répondre. J’ai de plus en plus envie de lui écrire encore.",
  "Renvoyer un message me soulage aussitôt. Que deviendrait mon envie si j’attendais ?",
  "Je pose mon téléphone et je respire. Au début, mon envie peut encore grandir.",
  "Après quelques minutes, mon envie peut diminuer toute seule.",
  "Dans cet exemple, l’envie monte et redescend comme une vague. Je peux attendre avant de décider si je réécris.",
]);
export const WX0 = 44, WX1 = 360, WY0 = 214, WY1 = 52, TMAX = 14;
const wf = (t: number) => Math.exp(-Math.pow((t - 4.3) / 2.7, 2)) * (t < 0 ? 0 : 1);
export const wx = (t: number) => WX0 + (t / TMAX) * (WX1 - WX0);
export const wy = (t: number) => WY0 - wf(t) * (WY0 - WY1);
export const WAVE = Array.from({ length: 71 }, (_, i) => { const t = (i / 70) * TMAX; return `${i === 0 ? "M" : "L"}${wx(t).toFixed(1)} ${wy(t).toFixed(1)}`; }).join(" ");
function Vague({ step }: { step: number }) {
  const w = useEtroit();
  const fs = w ? unites(380, w) : 0;
  const cid = useId().replace(/:/g, "");
  const prog = [2.4, 2.4, 3.6, TMAX, TMAX][step];
  const frac = prog / TMAX;
  const dessin = (
    <svg viewBox={w ? `0 30 380 ${WY0 - 18 + fs}` : "0 0 380 270"} className="sv sv-vague" data-step={step}>
      <defs><clipPath id={cid}><rect x={WX0} y="0" width={WX1 - WX0 + 6} height="270" style={{ transformOrigin: `${WX0}px 0px`, transform: `scaleX(${frac})`, transition: "transform 1.6s var(--ease)" }} /></clipPath></defs>
      {!w && <text x="14" y="24" className="sv-cap">INTENSITÉ DE L’ENVIE</text>}
      <line x1={WX0} y1="36" x2={WX0} y2={WY0} className="sv-axis" /><line x1={WX0} y1={WY0} x2={WX1 + 6} y2={WY0} className="sv-axis" />
      {[0, 5, 10].map((m) => <g key={m}><line x1={wx(m)} y1={WY0} x2={wx(m)} y2={WY0 + 5} className="sv-axis" /><text x={wx(m)} y={WY0 + (w ? 6 + fs : 20)} textAnchor="middle" className="sv-tiny" style={w ? { fontSize: fs } : undefined}>{m === 0 ? "0" : `${m} min`}</text></g>)}
      <path d={WAVE} className="wave-ghost" style={{ opacity: step === 1 ? 1 : 0 }} />
      <g clipPath={`url(#${cid})`}><path d={`${WAVE} L${wx(TMAX)} ${WY0} L${WX0} ${WY0} Z`} className="wave-area" /><path d={WAVE} className="wave-line" /></g>
      {step === 1 && (
        <g className="wave-cut">
          <line x1={wx(2.4)} y1={wy(2.4)} x2={wx(2.4)} y2={WY0} className="sv-dash" />
          <circle cx={wx(2.4)} cy={wy(2.4)} r="7" className="wave-dot" />
          {!w && <>
            <text x={wx(2.4) + 12} y={WY0 - 14} className="sv-label">Soulagement</text>
            <text x={wx(7)} y={wy(7) - 10} textAnchor="middle" className="sv-ghost-t">Et si j’attends ?</text>
          </>}
        </g>
      )}
      {!w && step === 2 && <g className="sv-bubble"><rect x="150" y="34" width="150" height="30" rx="15" /><text x="225" y="54" textAnchor="middle" className="sv-italic">Je respire. J’attends.</text></g>}
      {step >= 3 && <g className="wave-end"><circle cx={wx(9.5)} cy={wy(9.5)} r="7" className="wave-dot" />{!w && <text x={wx(9.5) + 12} y={wy(9.5) - 10} className="sv-label">Elle redescend</text>}</g>}
    </svg>
  );
  if (!w) return dessin;
  return (
    <div className="scn">
      <p className="sv-capt">INTENSITÉ DE L’ENVIE</p>
      {dessin}
      <Hors step={step} n={VAGUE_CAPS.length}>{(s) => (<>
        {s === 1 && <><p className="sv-mot sv-accent">Soulagement</p><p className="sv-mot sv-it">Et si j’attends ?</p></>}
        {s === 2 && <p className="sv-bulle">{deepFr("Je respire. J’attends.")}</p>}
        {s >= 3 && <p className="sv-mot sv-accent">Elle redescend</p>}
      </>)}</Hors>
    </div>
  );
}

/* ═════════ Assemblage ═════════ */
const REG: Record<AnimId, { caps: ReactNode[]; render: (s: number) => ReactNode; aspect?: string; peint?: boolean }> = {
  lunettes: { caps: LENS_CAPS, render: (s) => <Lunettes step={s} /> },
  marches: { caps: MARCHES_CAPS, render: (s) => <Marches step={s} />, peint: true },
  verre: { caps: VERRE_CAPS, render: (s) => <Verre step={s} />, aspect: "360 / 300" },
  journee: { caps: JOURNEE_CAPS, render: (s) => <Journee step={s} /> },
  vague: { caps: VAGUE_CAPS, render: (s) => <Vague step={s} />, aspect: "380 / 270" },
};

export function BaseAnimation({ id, label }: { id: AnimId; label: string }) {
  const r = REG[id];
  return (
    <Player className={r.peint ? "player-peint" : ""} label={label} captions={r.caps} aspect={r.aspect} render={(s) => r.render(s)}
      transcript={<ol>{r.caps.map((c, i) => <li key={i}>{c}</li>)}</ol>} />
  );
}
