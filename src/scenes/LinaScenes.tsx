import type { ReactNode } from "react";
import { Player } from "../components/Player";
import { href } from "../lib/router";
import { deepFr } from "../lib/typo";

/* Les scènes peintes : une image de Lina par étape, l'une remplace l'autre en fondu.
   Images à la gouache, 1080 × 810, dans public/img ; Lina est une personne inventée. */

/** Les images d'une scène, superposées : celle de l'étape se montre. `noms` : le nom de l'étape, posé sur l'image. */
function Fondu({ step, images, noms }: { step: number; images: string[]; noms?: string[] }) {
  return (
    <div className="scn peint">
      <div className="peint-i" data-image>
        {images.map((im, s) => images.indexOf(im) === s && (
          <img key={im} src={href(`/img/${im}.webp`)} width={1080} height={810} alt="" decoding="async" loading="lazy" className={images[step] === im ? "is-on" : ""} />
        ))}
        {noms?.[step] && <p className="peint-nom" key={step}>{noms[step]}</p>}
      </div>
    </div>
  );
}

const texte = (caps: ReactNode[]) => <ol>{caps.map((c, i) => <li key={i}>{c}</li>)}</ol>;

/* ═════════ D'où vient un schéma : le parapluie ═════════ */
const PARAPLUIE: ReactNode[] = deepFr([
  "Enfant, Lina a besoin de savoir qui viendra la chercher.",
  "Elle attend souvent seule, sans savoir quand un adulte reviendra.",
  "Elle se prépare à rester seule pour éviter une nouvelle déception. Son parapluie représente cette façon de se protéger.",
  "Adulte, Lina pense encore « Personne ne viendra ». Elle remarque moins les amis qui tiennent leurs promesses.",
  "Ce schéma de pensées ressemble à un parapluie ouvert au soleil. Lina peut se rappeler qui est venu la dernière fois.",
]);
const PARAPLUIE_IMG = ["parapluie-1", "parapluie-2", "parapluie-3", "parapluie-4", "parapluie-5"];

export function ParapluieAnimation() {
  return <Player className="player-peint" label="D’où vient un schéma : le parapluie" captions={PARAPLUIE} render={(s) => <Fondu step={s} images={PARAPLUIE_IMG} />} transcript={texte(PARAPLUIE)} />;
}

/* ═════════ Le cercle qui entretient un schéma ═════════ */
const CERCLE: ReactNode[] = deepFr([
  "Lina craint que son amie l’abandonne. Comment cette peur peut-elle revenir chaque fois que Lina écrit un message ?",
  "Son amie tarde à répondre. Cela rappelle à Lina les moments où elle attendait seule, enfant.",
  "Lina pense « Elle va me laisser ». Elle sent son cœur battre plus vite. Elle a peur.",
  "Lina envoie dix messages sans attendre de réponse. C’est sa réaction automatique.",
  "Son amie s’agace de recevoir autant de messages. Lina pense « Je le savais, elle ne veut plus me parler ».",
  "La prochaine fois que son amie tarde à répondre, Lina risque de craindre encore plus un rejet.",
  "Lina peut reconnaître sa peur et se dire « J’ignore pourquoi elle tarde. Je vais attendre ce soir ».",
]);
// num : le côté où se pose le numéro ; celui de droite est dehors, pour laisser le centre au mot. Les lignes du mot sont
// choisies : la plus longue doit tenir entre les 2 ronds sur un petit téléphone.
const ETAPES = deepFr([
  { x: 180, y: 58, num: -34, mot: "Une\nsituation" },
  { x: 302, y: 180, num: 34, mot: "La peur\nrevient" },
  { x: 180, y: 302, num: -34, mot: "La\nréaction" },
  { x: 58, y: 180, num: -34, mot: "Le schéma\nse\nconfirme" },
]);
const AU_CENTRE = deepFr(["4 étapes", ...ETAPES.map((n) => n.mot), "Encore\nun tour", ""]);
const R = 122, RI = 44;
const point = (a: number) => [180 + R * Math.cos((a * Math.PI) / 180), 180 + R * Math.sin((a * Math.PI) / 180)];
function fleche(a0: number, a1: number) {
  const [x0, y0] = point(a0), [x1, y1] = point(a1), r = (a1 * Math.PI) / 180;
  const h = (k: number) => `${(x1 + 10 * Math.sin(r) + k * 6 * Math.cos(r)).toFixed(1)} ${(y1 - 10 * Math.cos(r) + k * 6 * Math.sin(r)).toFixed(1)}`;
  return { d: `M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`, tete: `M${h(1)} L${x1.toFixed(1)} ${y1.toFixed(1)} L${h(-1)}` };
}
// angles : 0° à droite, dans le sens des aiguilles d'une montre
const FLECHES = [fleche(-63, -28), fleche(27, 62), fleche(117, 152), fleche(207, 242)];

function Cercle({ step }: { step: number }) {
  const sortie = step === 6;
  const on = (i: number) => step === i + 1 || step === 5 || (sortie && i < 3);
  return (
    <div className="scn cercle" data-image data-step={step}>
      <svg viewBox="0 0 360 360" className="sv" aria-hidden="true">
        <defs>{ETAPES.map((n, i) => <clipPath key={i} id={`rond-${i}`}><circle cx={n.x} cy={n.y} r={RI} /></clipPath>)}<clipPath id="rond-c"><circle cx="180" cy="180" r="52" /></clipPath></defs>
        {FLECHES.map((f, i) => (
          <g key={i} className={`ce-f ${step > i && !sortie ? "is-on" : ""}`}><path d={f.d} /><path d={f.tete} /></g>
        ))}
        {ETAPES.map((n, i) => (
          <g key={i} className={`ce-n ${on(i) ? "is-on" : ""} ${sortie && i < 3 ? "is-act" : ""}`}>
            <image href={href(`/img/rond-${i + 1}.webp`)} x={n.x - RI} y={n.y - RI} width={2 * RI} height={2 * RI} clipPath={`url(#rond-${i})`} />
            <circle cx={n.x} cy={n.y} r={RI} className="ce-bord" />
            <circle cx={n.x + n.num} cy={n.y - 34} r="16" className="ce-num" /><text x={n.x + n.num} y={n.y - 27.4} textAnchor="middle" className="ce-num-t">{i + 1}</text>
          </g>
        ))}
        <g className="ce-c" style={{ opacity: sortie ? 1 : 0 }}>
          <image href={href("/img/rond-5.webp")} x="128" y="128" width="104" height="104" clipPath="url(#rond-c)" /><circle cx="180" cy="180" r="52" className="ce-bord" />
        </g>
      </svg>
      {AU_CENTRE[step] && <p className="ce-mot" key={step}><span>{AU_CENTRE[step]}</span></p>}
    </div>
  );
}

export function CycleAnimation() {
  return <Player className="player-peint" label="Le cercle qui entretient un schéma" captions={CERCLE} render={(s) => <Cercle step={s} />} transcript={texte(CERCLE)} />;
}

/* ═════════ L'adulte sain : deux parts d'une même personne ═════════ */
const ADULTE: ReactNode[] = deepFr([
  "Enfant, je restais souvent à l’écart du groupe. Aujourd’hui encore, je voudrais me sentir à ma place.",
  "Je reçois une invitation. Ma première pensée est « Je ne suis pas comme eux ».",
  "Pour me protéger, je réagis sans réfléchir : je ne réponds pas. Et le besoin reste sans réponse.",
  "Je peux me rassurer et choisir ce que je veux faire. C’est ce que la thérapie appelle l’adulte sain.",
  "Quand je me sens aussi démuni qu’un enfant, je peux me demander « Que puis-je choisir aujourd’hui ? »",
  "Ce que l’adulte sain dit à l’enfant, je l’écris sur ma carte-mémo, ma fiche personnelle : « Je peux y aller, et repartir quand je veux. »",
]);
const ADULTE_IMG = ["adulte-1", "adulte-2", "adulte-3", "adulte-4", "lina-4", "adulte-6"];

export function AdulteAnimation() {
  return <Player className="player-peint" label="L’adulte sain" captions={ADULTE} render={(s) => <Fondu step={s} images={ADULTE_IMG} />} transcript={texte(ADULTE)} />;
}

/* ═════════ Trois façons de réagir ═════════ */
const REACTIONS: ReactNode[] = deepFr([
  "Une pensée revient souvent. « Si on me connaissait vraiment, on ne m’aimerait pas. »",
  "Si je crois cette pensée, je peux me rabaisser. La thérapie appelle cette réaction « capituler ».",
  "Je peux aussi refuser les invitations par peur du jugement. C’est l’évitement.",
  "Je peux aussi critiquer les autres pour cacher ma propre peur. C’est une façon de surcompenser.",
  "Sur le moment, chacune soulage un peu. Mais à chaque fois, la petite voix parle plus fort.",
  "Ce sont des réflexes : on les repère, on n’est pas obligé de les suivre. L’adulte sain peut choisir un autre geste.",
]);
const FACONS = deepFr([
  { im: "figure-capituler", mot: "capituler", geste: "se figer" },
  { im: "figure-eviter", mot: "éviter", geste: "fuir" },
  { im: "figure-surcompenser", mot: "surcompenser", geste: "combattre" },
  { im: "figure-choisir", mot: "choisir", geste: "s’arrêter" },
]);

/** Une figure en grand par façon de réagir, puis les 3 côte à côte, puis l'adulte sain à côté d'elles. */
function Reactions({ step }: { step: number }) {
  const on = (i: number) => (i === 3 ? step === 5 : step === i + 1 || step === 4 || step === 0);
  const vu = (i: number) => (i === 3 ? step === 5 : step === i + 1 || step >= 4 || step === 0);
  return (
    <div className="scn facons" data-step={step}>
      <p className="fa-voix">{deepFr("« On ne m’aimerait pas. »")}</p>
      <ol className="fa-rang">
        {FACONS.map((f, i) => (
          <li key={f.im} hidden={!vu(i)} className={`${on(i) ? "is-on" : ""} ${i === 3 ? "is-act" : ""}`}>
            <img src={href(`/img/${f.im}.webp`)} width={400} height={1000} alt="" decoding="async" loading="lazy" />
            <b>{f.mot}</b><i>{f.geste}</i>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ReactionsAnimation() {
  return <Player className="player-peint" label="Trois façons de réagir" captions={REACTIONS} render={(s) => <Reactions step={s} />} transcript={texte(REACTIONS)} />;
}

/* ═════════ La confiance se construit marche après marche (besoin 2) ═════════ */
export const MARCHES_CAPS: ReactNode[] = deepFr([
  "Je voudrais choisir sans demander l’avis de mes proches. J’hésite par peur de me tromper.",
  "Chaque marche représente une décision que je prends moi-même.",
  "Au restaurant, je choisis mon repas. Cette décision me donne un peu confiance.",
  "Je rends mon travail après une seule relecture. Je vois que je peux me fier à mon jugement.",
  "Je me trompe de date en prenant un rendez-vous. Je doute de nouveau de moi.",
  "Je rappelle pour changer la date. J’ai pu corriger mon erreur.",
  "Je choisis mon trajet sans demander à un proche de vérifier.",
  "Je peux commencer par une décision simple, même si j’hésite encore.",
]);
// par étape : la marche où elle se tient, sa figure, le niveau de confiance, le mot écrit à côté d'elle
const PAS = deepFr([
  { m: 0, fig: "choisir", niveau: 0.06, mot: "« Quand je serai prêt(e)… »" },
  { m: 0, fig: "monter", niveau: 0.06, mot: "« Et si j’essayais un petit pas ? »" },
  { m: 1, fig: "choisir", niveau: 0.27, mot: "Choisir mon repas" },
  { m: 2, fig: "monter", niveau: 0.44, mot: "Un travail « assez bien »" },
  { m: 3, fig: "capituler", niveau: 0.35, mot: "Prendre un rendez-vous" },
  { m: 3, fig: "monter", niveau: 0.58, mot: "« J’essaie encore. »" },
  { m: 4, fig: "choisir", niveau: 0.93, mot: "Faire un trajet sans vérifier" },
  { m: 4, fig: "choisir", niveau: 0.93, mot: "" },
]);
const MA_X = 48, MA_L = 78, MA_H = 20, MA_SOL = 212, MA_LINA = 124;   // début, largeur et hauteur d'une marche, sol, taille de Lina

export function Marches({ step }: { step: number }) {
  const { m, fig, niveau, mot } = PAS[step];
  const x = m === 0 ? 24 : MA_X + (m - 0.5) * MA_L, y = MA_SOL - m * MA_H;
  return (
    <div className="scn marches">
      <div className="ma-jauge">
        <p><span>Ma confiance</span></p>
        <i><b style={{ transform: `scaleX(${niveau})` }} /></i>
      </div>
      <div className="ma-scene" data-image>
        <svg viewBox="0 0 360 220" className="sv">
          <path d={`M0 ${MA_SOL} H${MA_X}`} className="ma-sol" />
          {[1, 2, 3, 4].map((k) => (
            <g key={k} className={m >= k ? "is-on" : ""}>
              <rect x={MA_X + (k - 1) * MA_L} y={MA_SOL - k * MA_H} width={MA_L} height={k * MA_H} className="ma-m" />
              <path d={`M${MA_X + (k - 1) * MA_L} ${MA_SOL - k * MA_H} h${MA_L}`} className="ma-sol" />
            </g>
          ))}
          <g className="ma-lina" style={{ transform: `translate(${x}px, ${y}px)` }}>
            <image key={fig} href={href(`/img/figure-${fig}.webp`)} x={-MA_LINA * 0.2} y={-MA_LINA * 0.977} width={MA_LINA * 0.4} height={MA_LINA} className="ma-fig" />
          </g>
        </svg>
        {mot && <p className={`ma-mot ${m >= 3 ? "a-gauche" : m === 2 ? "a-droite" : m === 0 ? "au-debut" : ""}`} key={step}>{mot}</p>}
      </div>
    </div>
  );
}

/* ═════════ Le chemin d'une thérapie des schémas ═════════ */
// le mot de chaque étape est en gras dans la phrase : posé sur l’image, il cachait une tête
const THERAPIE: ReactNode[] = deepFr([
  "Une thérapie des schémas, c’est d’abord une rencontre régulière avec un thérapeute formé.",
  <>Ensemble, on commence par <b>comprendre</b> : quels sont mes schémas, et d’où ils viennent.</>,
  <>Puis on s’autorise à <b>ressentir</b> : on revient aux émotions anciennes, à l’abri, avec le thérapeute.</>,
  <>On s’entraîne à <b>agir autrement</b> : un petit pas, à la place de la réaction automatique.</>,
  <><b>La relation</b> compte aussi : le thérapeute offre un lien fiable, dans le cadre des séances. Ensuite, on en construit d’autres, avec des proches sûrs.</>,
  <>Pas à pas, <b>l’adulte sain</b> grandit : cette part de moi qui sait prendre soin de mes besoins.</>,
]);
const THERAPIE_IMG = ["seance-1", "lina-1", "seance-2", "lina-4", "seance-1", "adulte-6"];

export function TherapieAnimation() {
  return <Player className="player-peint" label="Le chemin d’une thérapie des schémas" captions={THERAPIE} render={(s) => <Fondu step={s} images={THERAPIE_IMG} />} transcript={texte(THERAPIE)} />;
}

/* ═════════ La réécriture en imagination ═════════ */
const IMAGERIE: ReactNode[] = deepFr([
  "En séance, je ferme les yeux et je laisse revenir une scène ancienne, comme un film.",
  "Je regarde ce qui se passe, et ce que ressent l’enfant que j’étais. Le thérapeute est là, il me parle.",
  "Puis quelqu’un entre dans la scène : le thérapeute, ou l’adulte que je suis devenu(e).",
  "Il se met à côté de l’enfant. Il le protège, l’écoute, et lui donne enfin ce qui lui manquait.",
  "Ensuite, on revient doucement au présent, et on parle de ce qui a changé.",
  "C’est un travail qui se fait avec un thérapeute formé : un souvenir très douloureux, on ne le revit pas seul(e).",
]);
const IMAGERIE_IMG = ["seance-2", "imagerie-2", "imagerie-3", "adulte-4", "seance-1", "seance-1"];

export function ImagerieAnimation() {
  return <Player className="player-peint" label="La réécriture en imagination, en séance" captions={IMAGERIE} render={(s) => <Fondu step={s} images={IMAGERIE_IMG} />} transcript={texte(IMAGERIE)} />;
}

/* ═════════ Le dialogue des chaises ═════════ */
const CHAISES: ReactNode[] = deepFr([
  "Sur une chaise, je dis ce que je me reproche. Sur l’autre, je dis ce que je ressens.",
  "Assis(e) sur la première, je laisse parler la petite voix : « Tu vas encore tout rater. »",
  "Je passe sur l’autre chaise. De là, je dis ce que ça me fait : « Ça me fait mal. J’ai peur. »",
  "Puis je me lève. C’est l’adulte sain qui parle, et il dit stop : « Tu me parles trop durement. »",
  "Il se tourne vers l’enfant, avec douceur : « Tu as le droit d’essayer. Je suis là. »",
  "On finit toujours avec l’adulte sain. Le thérapeute guide, et dit quand changer de place.",
]);
const CHAISES_IMG = ["chaises-1", "chaises-2", "chaises-3", "chaises-4", "chaises-5", "chaises-5"];
const CHAISES_NOMS = deepFr(["", "La petite voix", "Ce que je ressens", "L’adulte sain", "L’adulte sain", "L’adulte sain"]);

export function ChaisesAnimation() {
  return <Player className="player-peint" label="Le dialogue des chaises, en séance" captions={CHAISES} render={(s) => <Fondu step={s} images={CHAISES_IMG} noms={CHAISES_NOMS} />} transcript={texte(CHAISES)} />;
}
