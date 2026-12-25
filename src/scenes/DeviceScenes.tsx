import type { ReactNode } from "react";
import { Cols, Player, useEtroit } from "../components/Player";
import { deepFr } from "../lib/typo";

/* ═════════ Continuer sur un autre appareil : une copie qui passe de l'un à l'autre ═════════
   Trois étapes, à lancer si on veut (page « Continuer sur un autre appareil »). Aucune marque dessinée. */
export const CONTINUER_CAPS: ReactNode[] = deepFr([
  "Sur cet appareil, « Garder une copie » crée un petit fichier avec mon travail.",
  "Je me l’envoie : par mail ou par message à moi-même, ou dans mon espace de stockage.",
  "Sur l’autre appareil, « Reprendre mon travail », puis je choisis le fichier : je retrouve tout là où j’en étais. Et dans l’autre sens, c’est pareil.",
]);

// téléphone à gauche, ordinateur à droite ; le fichier part du téléphone et arrive sur l'écran de l'ordinateur
const PH = { x: 34, y: 58, w: 76, h: 136 };
const LP = { x: 206, y: 74, w: 128, h: 84 };
const FILE_AT = [{ x: 56, y: 92 }, { x: 156, y: 28 }, { x: 252, y: 92 }];

function Screen({ x, y, w, lit }: { x: number; y: number; w: number; lit: boolean }) {
  // trois lignes de « ma liste », avec une coche quand le travail est là
  return (
    <g className={`dv-list ${lit ? "is-lit" : ""}`}>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx={x + 8} cy={y + 10 + i * 18} r="4.5" className="dv-dot" />
          <line x1={x + 18} y1={y + 10 + i * 18} x2={x + w - 6 - (i % 2) * 14} y2={y + 10 + i * 18} className="dv-line" />
        </g>
      ))}
    </g>
  );
}

function Continuer({ step }: { step: number }) {
  const w = useEtroit();
  const f = FILE_AT[step];
  const there = step === 2;
  const dessin = (
    <svg viewBox={w ? "0 0 360 208" : "0 0 360 230"} className="sv dv-scene" data-step={step}>
      {/* le trajet de la copie */}
      <path d="M86 84 Q170 -6 262 84" className="dv-path" style={{ opacity: step >= 1 ? 1 : 0 }} />
      {/* le téléphone */}
      <rect x={PH.x} y={PH.y} width={PH.w} height={PH.h} rx="14" className="dv-device" />
      <rect x={PH.x + 7} y={PH.y + 16} width={PH.w - 14} height={PH.h - 34} rx="4" className="dv-screen" />
      <Screen x={PH.x + 10} y={PH.y + 30} w={PH.w - 20} lit />
      <line x1={PH.x + PH.w / 2 - 10} y1={PH.y + PH.h - 9} x2={PH.x + PH.w / 2 + 10} y2={PH.y + PH.h - 9} className="dv-line dv-home" />
      {/* l'ordinateur */}
      <rect x={LP.x} y={LP.y} width={LP.w} height={LP.h} rx="8" className="dv-device" />
      <rect x={LP.x + 7} y={LP.y + 7} width={LP.w - 14} height={LP.h - 14} rx="3" className="dv-screen" />
      <Screen x={LP.x + 16} y={LP.y + 16} w={LP.w - 36} lit={there} />
      <path d={`M${LP.x - 14} ${LP.y + LP.h + 2} H${LP.x + LP.w + 14} l-10 12 H${LP.x - 4} Z`} className="dv-device" />
      {there && <g className="sv-pop"><circle cx={LP.x + LP.w - 4} cy={LP.y + 4} r="13" className="dv-ok" /><path d={`M${LP.x + LP.w - 10} ${LP.y + 4} l4 4 l8 -9`} className="dv-ok-t" /></g>}
      {/* la copie : un petit fichier */}
      <g className="dv-file" style={{ transform: `translate(${f.x}px, ${f.y}px)`, opacity: there ? 0 : 1 }}>
        <path d="M0 0 H22 L32 10 V40 H0 Z" className="dv-file-b" />
        <path d="M22 0 V10 H32" className="dv-file-f" />
        <path d="M7 20 H25 M7 27 H25 M7 34 H18" className="dv-file-l" />
      </g>
      {!w && <>
      <text x={PH.x + PH.w / 2} y="218" textAnchor="middle" className="sv-cap">CET APPAREIL</text>
      <text x={LP.x + LP.w / 2} y="218" textAnchor="middle" className="sv-cap">L’AUTRE APPAREIL</text>
      </>}
    </svg>
  );
  if (!w) return dessin;
  return (
    <div className="scn">
      {dessin}
      <Cols><p className="sv-capt">CET APPAREIL</p><p className="sv-capt">L’AUTRE APPAREIL</p></Cols>
    </div>
  );
}

export function ContinuerAnimation() {
  return <Player label="Continuer sur un autre appareil" captions={CONTINUER_CAPS} aspect="360 / 230" render={(s) => <Continuer step={s} />}
    transcript={<ol>{CONTINUER_CAPS.map((c, i) => <li key={i}>{c}</li>)}</ol>} />;
}
