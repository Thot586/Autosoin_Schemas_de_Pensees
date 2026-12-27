import type { ReactNode } from "react";
import { Cols, Hors, Player, useEtroit } from "../components/Player";
import { HOLD_HIP, LEG, Person, type BodyName } from "../components/Person";
import { CONTENT } from "../data/content";
import { deepFr } from "../lib/typo";

/* ═════════ L'adulte sain (partie 4) ═════════ */
const C4 = CONTENT.p4.adulte;
// Légendes écrites comme on raconte : reprennent la diapo 24, sans les titres d'étape lus à voix haute.
const ADULTE_CAPS: ReactNode[] = deepFr([
  "Petit(e), il m’a manqué quelque chose d’important : faire partie d’un groupe. Cette part de moi le ressent encore aujourd’hui.",
  "Une invitation à un anniversaire arrive, et le schéma s’allume. Sa petite voix répète, comme si c’était vrai : « Je ne suis pas comme eux. »",
  "Pour me protéger, je réagis sans réfléchir : je ne réponds pas. Et le besoin reste sans réponse.",
  "C’est là qu’intervient l’adulte sain, la part de moi qui a mon âge d’aujourd’hui. Avec douceur : « Je comprends que tu aies peur. » Et avec fermeté : « Et je fais quand même le pas. »",
  "Pour le retrouver, je me demande : « Quel âge ai-je l’impression d’avoir, là, maintenant ? » Si c’est l’âge de l’enfant, l’adulte prend le relais.",
  "Ce que l’adulte sain dit à l’enfant, je l’écris sur ma carte-mémo, ma fiche personnelle : « Je peux y aller, et repartir quand je veux. »",
]);
void C4;

function Pill({ x, y, w, children, cls = "" }: { x: number; y: number; w: number; children: ReactNode; cls?: string }) {
  return <g className={`sv-pop ${cls}`}><rect x={x} y={y} width={w} height="28" rx="14" className="ad-pill" /><text x={x + w / 2} y={y + 18.5} textAnchor="middle" className="ad-pill-t">{children}</text></g>;
}
const bw = (t: string, k = 6.7) => Math.round(t.length * k + 30);
function Bub({ cx, y, text, fill = false, tail = "down", tx }: { cx: number; y: number; text: string; fill?: boolean; tail?: "down" | "none"; tx?: number }) {
  const w = bw(text, fill ? 7.2 : 6.7);
  const x = Math.max(6, Math.min(354 - w, cx - w / 2));
  const t = tx ?? cx;
  return (
    <g className={`sv-bubble ${fill ? "sv-bubble-fill" : ""}`} style={{ transformOrigin: `${t}px ${y + 30}px` }}>
      <rect x={x} y={y} width={w} height="30" rx="15" />
      {tail === "down" && <path d={`M${t - 6} ${y + 29} l6 12 l7 -12z`} />}
      <text x={x + w / 2} y={y + 20} textAnchor="middle" className={fill ? "ad-firm" : "sv-italic"}>{text}</text>
    </g>
  );
}

// Mêmes personnages que l'imagerie et les chaises : l'adulte sain en couleur de marque, l'enfant en encre douce.
const AD_G = 270, AD_CS = 0.95, AD_AS = 1.45;
const AD_CX = 84, AD_AX = 255;           // étapes 0 à 4 : l'enfant à gauche, l'adulte à droite
const AD_HOLD_CX = 110, AD_HOLD_AX = 143; // étape 5 : main dans la main, en route vers la porte ouverte
const AD_DOOR = { x: 288, w: 44, top: 162 };

const AD_CARTE = { titre: "MA CARTE-MÉMO · MA PHRASE D’ADULTE SAIN", phrase: ["« Je peux y aller, et repartir", "quand je veux. »"] };

function Adulte({ step }: { step: number }) {
  const w = useEtroit();
  const adult = step >= 3;
  const turned = step === 2;
  const together = step === 5;
  const childBody: BodyName = together ? "holdChild" : step === 1 ? "shrug" : turned ? "bow" : "calm";
  const adultBody: BodyName = together ? "holdAdult" : "calm";
  const childHy = AD_G - (together ? HOLD_HIP.child : 2 * LEG) * AD_CS;
  const adultHy = AD_G - (together ? HOLD_HIP.adult : 2 * LEG) * AD_AS;
  const childDx = together ? AD_HOLD_CX - AD_CX : turned ? -10 : 0;
  const adultDx = together ? AD_HOLD_AX - AD_AX : adult ? 0 : 30;
  const dessin = (
    <svg viewBox={w ? "0 128 360 148" : "0 0 360 300"} className="sv sv-adulte" data-step={step}>
      <g className="ad-door" style={{ opacity: together ? 1 : 0 }}>
        <path d={`M${AD_DOOR.x} ${AD_DOOR.top + 10} L${AD_DOOR.x - 84} ${AD_G} H${AD_DOOR.x} Z`} className="ad-door-glow" />
        <rect x={AD_DOOR.x} y={AD_DOOR.top} width={AD_DOOR.w} height={AD_G - AD_DOOR.top} rx="3" className="ad-door-in" />
        <path d={`M${AD_DOOR.x + AD_DOOR.w} ${AD_DOOR.top} L${AD_DOOR.x + AD_DOOR.w + 20} ${AD_DOOR.top + 12} V${AD_G - 6} L${AD_DOOR.x + AD_DOOR.w} ${AD_G}`} className="ad-door-leaf" />
        <circle cx={AD_DOOR.x + AD_DOOR.w + 14} cy={(AD_DOOR.top + AD_G) / 2 + 8} r="2.6" className="ad-door-knob" />
      </g>
      <line x1="12" y1={AD_G} x2="348" y2={AD_G} className="sv-ground" />
      <g className="ad-child" style={{ transform: `translateX(${childDx}px)` }}>
        <Person hx={AD_CX} hy={childHy} s={AD_CS} body={childBody} color="var(--ink-2)" flip={turned} eyes="open" />
      </g>
      <g className="ad-adult" style={{ opacity: adult ? 1 : 0.07, transform: `translateX(${adultDx}px)` }}>
        <Person hx={AD_AX} hy={adultHy} s={AD_AS} body={adultBody} color="var(--brand)" flip={!together} eyes="open" />
      </g>
      {w ? step === 1 && <g transform="translate(0 92)"><g className="sv-pop"><rect x="226" y="44" width="104" height="64" rx="10" className="ad-env" /><path d="M226 50 L278 84 L330 50" className="ad-env-l" /></g></g> : <>
      {together ? <>
        <text x={AD_HOLD_CX} y="292" textAnchor="middle" className="sv-cap">L’ENFANT</text>
        <text x={AD_HOLD_AX + 4} y="292" className="sv-cap">L’ADULTE D’AUJOURD’HUI</text>
      </> : <>
        <text x={AD_CX + childDx} y="292" textAnchor="middle" className="sv-cap">L’ENFANT</text>
        <text x={AD_AX - 9} y="292" textAnchor="middle" className="sv-cap" style={{ opacity: adult ? 1 : 0.07 }}>L’ADULTE D’AUJOURD’HUI</text>
      </>}
      {step === 0 && <Pill x={30} y={120} w={176} cls="ad-need">Faire partie d’un groupe</Pill>}
      {step === 1 && <>
        <g className="sv-pop"><rect x="226" y="44" width="104" height="64" rx="10" className="ad-env" /><path d="M226 50 L278 84 L330 50" className="ad-env-l" /><text x="278" y="128" textAnchor="middle" className="sv-tiny">Invitation à un anniversaire</text></g>
        <Bub cx={120} y={130} text="Je ne suis pas comme eux." tx={84} />
      </>}
      {step === 2 && <>
        <Pill x={14} y={70} w={96}>j’évite</Pill><Pill x={116} y={70} w={96}>je capitule</Pill><Pill x={218} y={70} w={128}>je surcompense</Pill>
        <g className="sv-pop"><text x="180" y="146" textAnchor="middle" className="sv-label">Le besoin reste sans réponse.</text></g>
      </>}
      {step === 3 && <>
        <text x="200" y="28" className="sv-cap">BIENVEILLANCE</text>
        <Bub cx={218} y={34} text="Je comprends que tu aies peur." tail="none" />
        <text x="200" y="92" className="sv-cap">FERMETÉ</text>
        <Bub cx={226} y={98} text="Et je fais quand même le pas." fill tx={246} />
      </>}
      {step === 4 && <g className="sv-pop"><rect x="26" y="30" width="308" height="66" rx="18" className="ad-ask" /><text x="180" y="59" textAnchor="middle" className="sv-italic"><tspan x="180">Quel âge ai-je l’impression</tspan><tspan x="180" dy="19">d’avoir, là, maintenant ?</tspan></text></g>}
      {step === 5 && <g className="sv-pop"><rect x="22" y="22" width="316" height="82" rx="12" className="ad-card" /><text x="180" y="44" textAnchor="middle" className="sv-cap">MA CARTE-MÉMO · MA PHRASE D’ADULTE SAIN</text><text x="180" y="72" textAnchor="middle" className="ad-card-t"><tspan x="180">« Je peux y aller, et repartir</tspan><tspan x="180" dy="20">quand je veux. »</tspan></text></g>}
      </>}
    </svg>
  );
  if (!w) return dessin;
  return (
    <div className="scn">
      <Hors step={step} n={ADULTE_CAPS.length} className="sv-haut">{(s) => (<>
        {s === 0 && <p className="sv-pastille">Faire partie d’un groupe</p>}
        {s === 1 && <><p className="sv-mot">Invitation à un anniversaire</p><p className="sv-bulle">Je ne suis pas comme eux.</p></>}
        {s === 2 && <><div className="sv-rang"><p className="sv-pastille">j’évite</p><p className="sv-pastille">je capitule</p><p className="sv-pastille">je surcompense</p></div><p className="sv-mot sv-accent">Le besoin reste sans réponse.</p></>}
        {s === 3 && <><p className="sv-capt">BIENVEILLANCE</p><p className="sv-bulle">{deepFr("Je comprends que tu aies peur.")}</p><p className="sv-capt">FERMETÉ</p><p className="sv-bulle sv-pleine">Et je fais quand même le pas.</p></>}
        {s === 4 && <p className="sv-bulle">{deepFr("Quel âge ai-je l’impression d’avoir, là, maintenant ?")}</p>}
        {s === 5 && <div className="sv-carte"><p className="sv-capt">{AD_CARTE.titre}</p><p className="sv-mot sv-it">{deepFr(AD_CARTE.phrase.join(" "))}</p></div>}
      </>)}</Hors>
      {dessin}
      <Cols inegal>
        <p className="sv-capt">L’ENFANT</p>
        <p className="sv-capt" style={{ visibility: adult ? "visible" : "hidden" }}>L’ADULTE D’AUJOURD’HUI</p>
      </Cols>
    </div>
  );
}

export function AdulteAnimation() {
  return <Player label="L’adulte sain" captions={ADULTE_CAPS} aspect="360 / 300" render={(s) => <Adulte step={s} />}
    transcript={<ol>{ADULTE_CAPS.map((c, i) => <li key={i}>{c}</li>)}</ol>} />;
}
