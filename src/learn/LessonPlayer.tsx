import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Sheet } from "../components/Sheet";
import { Gestes } from "../components/Gestes";
import { Icon } from "../components/Icon";
import { fromPrevCard, historyCard, Link, pushCard, stampCard } from "../lib/router";
import { useDocTitle, useMedia } from "../lib/hooks";
import { astuces, last } from "../lib/state";
import { CardBody, CardExtras, SpeakButton, speechOf } from "./Cards";
import { Rich, TermScope } from "./Rich";
import { exoRatings, lessonState, markLessonDone, recordAnswer, setLessonPos } from "./progress";
import { stopSpeaking } from "./speech";
import type { Card, Ouverture, Tone } from "./types";

/**
 * Lecteur « une idée par écran » : une carte à la fois, les boutons en bas (zone du pouce).
 * « Précédent » et « Suivant » en bas. En haut, accueil et retour (la position est gardée). Flèches du clavier, voix haute.
 */
export function LessonPlayer({ storeKey, title, kicker, cards, tone = "brand", exitTo, path, ouverture, record = true, aside }: {
  storeKey: string; title: string; kicker?: string; cards: Card[]; tone?: Tone; exitTo: string; path: string;
  /** Un bouton en haut qui ouvre un panneau (ex. « Ma liste » pendant un temps d'un schéma). Le contenu reçoit de quoi refermer le panneau. */
  ouverture?: Ouverture;
  aside?: { label: string; dit: string; content: (close: () => void) => ReactNode };
  /** Faux pour les séances de rappel (pas de position à garder). */
  record?: boolean;
}) {
  const n = cards.length;
  const [i, setI] = useState(() => {
    const back = historyCard(storeKey); // retour depuis une autre page : la même carte
    if (back !== null) return Math.max(0, Math.min(n - 1, back));
    if (!record) return 0;
    const pos = lessonState.get()[storeKey]?.pos ?? 0;
    return Math.max(0, Math.min(n - 2, pos));
  });
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [asideOpen, setAsideOpen] = useState(false);
  // une seule astuce, une seule fois : où trouver « Ma liste » pendant la lecture
  const seen = astuces.use();
  const showHint = !!aside && !seen.liste;
  const hintSeen = () => astuces.set((x) => ({ ...x, liste: true }));
  const [gates, setGates] = useState<Record<string, boolean[]>>({});
  const ratings = exoRatings.use();
  const head = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const card = cards[Math.min(i, n - 1)];
  const isEnd = card.kind === "end";
  // la carte arrive du côté où l'on va
  const move = useRef({ i, dir: "fwd" });
  if (move.current.i !== i) move.current = { i, dir: i < move.current.i ? "back" : "fwd" };
  const dir = move.current.dir;
  useDocTitle(title);
  // au téléphone, la barre garde les touches : le titre passe en tête de la page
  const etroit = useMedia("(max-width: 519.98px)");
  const meta = (
    <div className="lesson-meta">
      {kicker && <span className="lesson-kicker">{kicker}</span>}
      <h1 className="lesson-title">{title}</h1>
    </div>
  );

  useEffect(() => { last.set({ path, title, at: Date.now() }); }, [path, title]);

  // Mode concentration : l'en-tête, la barre du bas et le pied de page disparaissent pendant la leçon.
  useEffect(() => {
    document.documentElement.classList.add("is-focus");
    return () => document.documentElement.classList.remove("is-focus");
  }, []);

  useEffect(() => {
    if (!record) return;
    if (isEnd) markLessonDone(storeKey);
    else setLessonPos(storeKey, i);
  }, [i, isEnd, storeKey, record]);

  // À chaque carte : on remonte en haut et on place le focus sur le titre (lecteurs d'écran).
  useLayoutEffect(() => {
    stopSpeaking();
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    head.current?.focus({ preventScroll: true });
  }, [i]);
  useEffect(() => () => stopSpeaking(), []);

  const isQuiz = card.kind === "quiz" || card.kind === "rappel";
  const intro = !isQuiz && (i === 0 || (i === 1 && cards[0].kind === "rappel")) ? ouverture : undefined;
  const texteLu = speechOf(card);
  if (intro) texteLu.splice(1, 0, intro.situation ?? "", intro.objectif);
  const unanswered = isQuiz && picked[card.id] === undefined;
  // Carte d'entrée d'un exercice : on n'avance qu'une fois toutes les cases cochées.
  const gateBlocked = card.kind === "gate" && !card.items.every((_, k) => gates[card.id]?.[k]);
  // Exercice guidé : si l'émotion est déjà à 7 sur 10 ou plus avant de commencer, on ne continue pas (la pause est proposée).
  const tooHigh = card.kind === "widget" && card.widget === "echelle" && !!card.param?.endsWith("-avant") && (ratings[card.param] ?? -1) >= 7;
  const blocked = gateBlocked || tooHigh;
  // Chaque carte est une étape de l'historique : la touche Retour du téléphone recule d'une carte, comme « Précédent ».
  const go = useCallback((d: number) => {
    const to = Math.max(0, Math.min(n - 1, i + d));
    if (to === i) return;
    if (d > 0) { pushCard(storeKey, to); setI(to); }
    else if (fromPrevCard()) history.back(); // l'étape d'avant existe : le navigateur y revient, et l'effet ci-dessous suit
    else { stampCard(storeKey, to); setI(to); }
  }, [i, n, storeKey]);
  useEffect(() => {
    if (historyCard(storeKey) === null) stampCard(storeKey, i);
    const onPop = () => { const c = historyCard(storeKey); if (c !== null) setI(Math.max(0, Math.min(n - 1, c))); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line
  }, [storeKey, n]);
  const toggleGate = (k: number) => setGates((g) => {
    const cur = (g[card.id] ?? []).slice();
    cur[k] = !cur[k];
    return { ...g, [card.id]: cur };
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable], dialog")) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      // Entrée et Espace avancent aussi, sauf sur un bouton ou un lien (il garde son action), devant une question sans réponse,
      // et pour Espace tant qu'il reste du texte plus bas (Espace fait alors défiler).
      const onControl = !!t.closest("a, button, summary, [role='button'], [role='radio']");
      const more = document.documentElement.scrollHeight - window.innerHeight - window.scrollY > 4;
      const key = !onControl && !unanswered && (e.key === "Enter" || (e.key === " " && !e.shiftKey && !more));
      if (e.key === "ArrowRight" || key) { e.preventDefault(); if (!blocked && !isEnd) go(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, blocked, unanswered, isEnd]);

  const pick = (k: number) => {
    if (card.kind !== "quiz" && card.kind !== "rappel") return;
    if (picked[card.id] !== undefined) return;
    setPicked((p) => ({ ...p, [card.id]: k }));
    recordAnswer(card.quiz.id, k === card.quiz.answer);
  };
  const cardTone = card.tone ?? tone;

  return (
    <div className={`lesson tone-${tone}`}>
      <header className="lx-bande lx-bande--haut lesson-top">
        <div className="lesson-left">
          <Gestes path={path} parent={exitTo} />
          {aside && (
            <button type="button" className="lx-touche lx-touche--sombre lesson-aside" onClick={() => { setAsideOpen(true); hintSeen(); }} aria-haspopup="dialog" aria-label={aside.label}>
              <Icon name="layers" size={22} /><span>{aside.label}</span>
            </button>
          )}
        </div>
        {!etroit && meta}
        <Link to="/aide" className="lx-touche lx-touche--petite help-pill help-pill-sm" aria-label="Aide : numéros d’urgence et soutien">
          <Icon name="heart" size={18} /><span>Aide</span>
        </Link>
      </header>
      {etroit && meta}
      {aside && <Sheet open={asideOpen} onClose={() => setAsideOpen(false)} label={aside.label} title={<h2>{aside.label}</h2>} dit={aside.dit} side="bottom">{aside.content(() => setAsideOpen(false))}</Sheet>}
      <div className="lesson-progress" role="progressbar" aria-label="Progression dans la leçon" aria-valuemin={1} aria-valuemax={n} aria-valuenow={i + 1} aria-valuetext={`Carte ${i + 1} sur ${n}`}>
        {cards.map((c, k) => <i key={c.id + k} className={k < i ? "is-done" : k === i ? "is-on" : ""} />)}
      </div>
      {showHint && (
        <p className="lesson-hint" role="note">
          <span className="lesson-hint-ic" aria-hidden="true"><Icon name="layers" size={18} /></span>
          <span>Le bouton <b>Ma liste</b>, en haut à gauche, montre mes trois temps et mes autres schémas, à tout moment.</span>
          <button type="button" className="lx-touche lx-touche--petite btn btn-ghost btn-sm" onClick={hintSeen}>Compris</button>
        </p>
      )}

      <div className="lesson-stage">
        <TermScope card={card}>
        <article className={`lx-carte lx-carte--grande lcard lcard-${card.kind} tone-${cardTone}`} key={card.id + i} data-dir={dir} aria-labelledby="lcard-h">
          <p className="lcard-count">{i + 1} sur {n}</p>
          {"icon" in card && card.icon && <span className="lcard-ic" aria-hidden="true"><Icon name={card.icon} size={28} /></span>}
          {card.kind === "end" && <span className="lcard-ic lcard-ic-end" aria-hidden="true"><Icon name="check" size={30} /></span>}
          {isQuiz && <p className="lcard-kicker">{card.title}</p>}
          <h2 id="lcard-h" ref={head} tabIndex={-1}>{isQuiz ? <Rich text={card.quiz.q} terms={false} /> : card.title}</h2>
          <div className="lcard-body">
            {intro && (
              <div className="lesson-ouverture">
                {intro.situation && <p>{intro.situation}</p>}
                <p><b>{intro.objectif}</b></p>
              </div>
            )}
            <CardBody card={card} picked={picked[card.id]} onPick={pick} gate={{ checked: gates[card.id] ?? [], toggle: toggleGate }} />
          </div>
          <div className="lcard-tools">
            {card.kind !== "end" && <SpeakButton k={`${storeKey}:${card.id}`} parts={texteLu} />}
          </div>
          <CardExtras card={card} />
        </article>
        </TermScope>
      </div>

      {!isEnd && (
        <nav className="lx-socle lesson-nav" aria-label="Navigation dans la leçon">
          <button type="button" className="lx-touche btn btn-ghost lesson-prev" onClick={() => go(-1)} disabled={i === 0}>
            <Icon name="arrowLeft" size={22} /><span>Précédent</span>
          </button>
          <button type="button" className={`lx-touche btn ${unanswered ? "btn-soft" : "lx-touche--pleine btn-primary"} lesson-next`} onClick={() => go(1)} disabled={blocked}>
            <span>{tooHigh ? "Aujourd’hui, je fais plutôt la pause" : gateBlocked ? "Je coche les cases pour commencer" : unanswered ? "Passer" : i === n - 2 ? "Terminer" : "Suivant"}</span>{!blocked && <Icon name="arrowRight" size={22} />}
          </button>
        </nav>
      )}
    </div>
  );
}
