import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Sheet } from "../components/Sheet";
import { Gestes } from "../components/Gestes";
import { Icon } from "../components/Icon";
import { fromPrevCard, historyCard, historyCardAnswer, historyCardDetails, historyCardScroll, Link, pushCard, rememberCardAnswer, rememberCardDetails, rememberCardScroll, stampCard } from "../lib/router";
import { useDocTitle, useMedia } from "../lib/hooks";
import { createPaging } from "../lib/paging";
import { astuces, last, useReducedMotion } from "../lib/state";
import { CardBody, CardExtras, SpeakButton, speechOf } from "./Cards";
import { Rich, TermScope } from "./Rich";
import { exoRatings, lessonState, markLessonDone, recordAnswer, saveLessonScroll, setLessonPos } from "./progress";
import { stopSpeaking } from "./speech";
import type { Card, Ouverture, Tone } from "./types";

/**
 * Lecteur « une idée par écran » : une carte à la fois, les boutons en bas (zone du pouce).
 * « Précédent » et « Suivant » en bas. En haut, accueil et retour (la position est gardée). Flèches du clavier, voix haute.
 */
export function LessonPlayer({ storeKey, title, kicker, cards, tone = "brand", exitTo, path, ouverture, record = true, aside, endExtra }: {
  endExtra?: ReactNode;
  storeKey: string; title: string; kicker?: string; cards: Card[]; tone?: Tone; exitTo: string; path: string;
  /** Un bouton en haut qui ouvre un panneau (ex. « Ma liste » pendant un temps d'un schéma). Le contenu reçoit de quoi refermer le panneau. */
  ouverture?: Ouverture;
  aside?: { label: string; dit: string; content: (close: () => void) => ReactNode };
  /** Faux pour les séances de rappel (pas de position à garder). */
  record?: boolean;
}) {
  const n = cards.length;
  const clampCard = useCallback((index: number) => Math.max(0, Math.min(n - 1, index)), [n]);
  const [place, setPlace] = useState<{ index: number; y: number | "end"; details?: number[] }>(() => {
    const back = historyCard(storeKey);
    if (back !== null) return { index: clampCard(back), y: historyCardScroll(storeKey) };
    const saved = record ? lessonState.get()[storeKey] : undefined;
    const pos = Math.min(n - 2, saved?.pos ?? 0);
    return saved?.pos === pos
      ? { index: clampCard(pos), y: saved.y ?? 0, details: saved.details }
      : { index: clampCard(pos), y: 0 };
  });
  const i = place.index;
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
  const stage = useRef<HTMLDivElement>(null);
  const article = useRef<HTMLElement>(null);
  const top = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [reading, setReading] = useState({ top: true, end: true });
  const calm = useReducedMotion();
  const paging = useMemo(() => createPaging(() => stage.current ?? document.body, (after) => {
    const header = top.current;
    const rect = header?.getBoundingClientRect();
    const sticky = header && getComputedStyle(header).position === "sticky";
    const low = nav.current?.getBoundingClientRect().top ?? window.innerHeight;
    return { top: sticky ? rect!.height : after ? 0 : Math.max(0, rect?.bottom ?? 0), low };
  }, true), []);
  const card = cards[Math.min(i, n - 1)];
  const isEnd = card.kind === "end";
  const isQuiz = card.kind === "quiz" || card.kind === "rappel";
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

  // La leçon a ses propres barres. Les installer avant de mesurer la place de lecture.
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.classList.add("is-focus");
    return () => {
      html.classList.remove("is-focus");
      html.style.removeProperty("--lesson-nav-height");
    };
  }, []);
  useLayoutEffect(() => {
    paging.reset();
    stopSpeaking();
    const sameEntry = historyCard(storeKey) === i;
    const target = place.y === "end" || !sameEntry ? place.y : historyCardScroll(storeKey);
    const answer = sameEntry ? historyCardAnswer(storeKey) : undefined;
    if (isQuiz && answer?.id === card.quiz.id) {
      setPicked((current) => current[card.id] === answer.picked ? current : { ...current, [card.id]: answer.picked });
    }
    let details = (sameEntry ? historyCardDetails(storeKey) : place.details) ?? [];
    if (!sameEntry) stampCard(storeKey, i, typeof target === "number" ? target : 0, details);
    if (!first.current) head.current?.focus({ preventScroll: true });
    first.current = false;

    let frame = 0, saveTimer = 0, restoreFrame = 0;
    let ready = false, disposed = false, y = 0;
    const read = () => {
      frame = 0;
      if (nav.current) document.documentElement.style.setProperty("--lesson-nav-height", `${nav.current.offsetHeight}px`);
      const { top, end } = paging.readState();
      setReading((s) => s.top === top && s.end === end ? s : { top, end });
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(read); };
    const save = () => { if (ready && record && !isEnd) saveLessonScroll(storeKey, i, y, details); };
    const cardElement = article.current;
    const onToggle = (event: Event) => {
      if (!ready || historyCard(storeKey) !== i || !(event.target instanceof HTMLDetailsElement)) return;
      details = Array.from(cardElement?.querySelectorAll("details") ?? []).flatMap((detail, index) => detail.open ? [index] : []);
      if ((historyCardDetails(storeKey) ?? []).join() !== details.join()) rememberCardDetails(storeKey, details);
      save();
      ask();
    };
    const onScroll = () => {
      if (ready && historyCard(storeKey) === i) {
        y = window.scrollY;
        rememberCardScroll(storeKey, i);
        clearTimeout(saveTimer);
        saveTimer = window.setTimeout(save, 180);
      }
      ask();
    };
    const onHide = () => {
      if (!ready) return;
      rememberCardScroll(storeKey, i, true);
      save();
    };
    const restore = () => {
      cardElement?.querySelectorAll("details").forEach((detail, index) => { if (details.includes(index)) detail.open = true; });
      read();
      window.scrollTo({ top: target === "end" ? paging.bottom() : target, behavior: "instant" });
      y = window.scrollY;
      ready = true;
      if (record) {
        if (isEnd) markLessonDone(storeKey);
        else setLessonPos(storeKey, i, y, details);
      }
      rememberCardScroll(storeKey, i);
      read();
    };
    if (target === 0) restore();
    else void document.fonts.ready.then(() => { if (!disposed) restoreFrame = requestAnimationFrame(restore); });

    const observer = new ResizeObserver(ask);
    for (const element of [article.current, stage.current, top.current, nav.current]) if (element) observer.observe(element);
    cardElement?.addEventListener("toggle", onToggle, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("pagehide", onHide);
    return () => {
      disposed = true;
      save();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(restoreFrame);
      clearTimeout(saveTimer);
      observer.disconnect();
      cardElement?.removeEventListener("toggle", onToggle, true);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", ask);
      window.removeEventListener("pagehide", onHide);
    };
  }, [card, i, isEnd, isQuiz, paging, place, record, storeKey]);
  useEffect(() => () => stopSpeaking(), []);

  const intro = !isQuiz && (i === 0 || (i === 1 && cards[0].kind === "rappel")) ? ouverture : undefined;
  const texteLu = speechOf(card);
  if (intro) texteLu.splice(1, 0, intro.situation ?? "", intro.objectif);
  const unanswered = isQuiz && picked[card.id] === undefined;
  // Carte d'entrée d'un exercice : on n'avance qu'une fois toutes les cases cochées.
  const gateBlocked = card.kind === "gate" && !card.items.every((_, k) => gates[card.id]?.[k]);
  // Exercice guidé : si l'émotion est déjà à 7 sur 10 ou plus avant de commencer, on ne continue pas (la pause est proposée).
  const tooHigh = card.kind === "widget" && card.widget === "echelle" && !!card.param?.endsWith("-avant") && (ratings[card.param] ?? -1) >= 7;
  const blocked = gateBlocked || tooHigh;
  const forward = useCallback((allowSkip: boolean, repeat = false) => {
    if (paging.pageDown(calm) || blocked || isEnd || repeat || (unanswered && !allowSkip) || i === n - 1) return;
    rememberCardScroll(storeKey, i, true);
    pushCard(storeKey, i + 1);
    setPlace({ index: i + 1, y: 0 });
  }, [paging, calm, blocked, isEnd, unanswered, i, n, storeKey]);
  const backward = useCallback((repeat = false) => {
    if (paging.pageUp(calm) || i === 0 || repeat) return;
    rememberCardScroll(storeKey, i, true);
    if (fromPrevCard()) history.back();
    else {
      stampCard(storeKey, i - 1);
      setPlace({ index: i - 1, y: "end" });
    }
  }, [paging, calm, i, storeKey]);
  useEffect(() => {
    const onPop = () => {
      const index = historyCard(storeKey);
      if (index === null) return;
      if (index > i && blocked) { history.back(); return; }
      setPlace({ index: clampCard(index), y: historyCardScroll(storeKey) });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [blocked, clampCard, i, storeKey]);
  const toggleGate = (k: number) => setGates((g) => {
    const cur = (g[card.id] ?? []).slice();
    cur[k] = !cur[k];
    return { ...g, [card.id]: cur };
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.fullscreenElement || document.querySelector("dialog[open]")) return;
      const t = e.target instanceof Element ? e.target : null;
      if (t?.closest("input, textarea, select, [contenteditable], [role='tab'], [role='radio'], [role='slider'], [role='menu'], video, audio, .player")) return;
      const onControl = !!t?.closest("a, button, summary, [role='button'], [role='switch'], [tabindex]:not([tabindex='-1'])");
      const press = !onControl && (e.key === "Enter" || e.key === " ");
      const next = e.key === "ArrowRight" || e.key === "PageDown" || (press && !e.shiftKey);
      const prev = e.key === "ArrowLeft" || e.key === "PageUp" || (press && e.key === " " && e.shiftKey);
      if (!next && !prev) return;
      e.preventDefault();
      if (next) forward(false, e.repeat);
      else backward(e.repeat);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [forward, backward]);

  const pick = (k: number) => {
    if (card.kind !== "quiz" && card.kind !== "rappel") return;
    if (picked[card.id] !== undefined) return;
    setPicked((p) => ({ ...p, [card.id]: k }));
    rememberCardAnswer(storeKey, { id: card.quiz.id, picked: k });
    recordAnswer(card.quiz.id, k === card.quiz.answer);
  };
  const nextLabel = tooHigh ? "Aujourd’hui, je fais plutôt la pause"
    : gateBlocked ? "Je coche les cases pour commencer"
      : unanswered ? "Passer" : i === n - 2 ? "Terminer" : "Suivant";
  const cardTone = card.tone ?? tone;

  return (
    <div className={`lesson tone-${tone}`}>
      <header ref={top} className="lx-bande lx-bande--haut lesson-top">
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

      <div ref={stage} className="lesson-stage">
        <TermScope card={card}>
        <article ref={article} className={`lx-carte lx-carte--grande lcard lcard-${card.kind} tone-${cardTone}`} key={card.id + i} data-dir={dir} aria-labelledby="lcard-h">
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
            {isEnd && endExtra}
            <CardBody card={card} picked={picked[card.id]} onPick={pick} gate={{ checked: gates[card.id] ?? [], toggle: toggleGate }} />
          </div>
          <div className="lcard-tools">
            {card.kind !== "end" && <SpeakButton k={`${storeKey}:${card.id}`} parts={texteLu} />}
          </div>
          <CardExtras card={card} />
        </article>
        </TermScope>
      </div>

      <nav ref={nav} className="lx-socle lesson-nav" aria-label="Navigation dans la leçon">
        <button type="button" className="lx-touche btn btn-ghost lesson-prev" onClick={() => backward()} disabled={i === 0 && reading.top}>
          <Icon name="arrowLeft" size={22} />
          <span className="lesson-nav-label">
            <span aria-hidden={!reading.top}>Précédent</span><span aria-hidden={reading.top}>Remonter</span>
          </span>
        </button>
        {(!isEnd || !reading.end) && (
          <button type="button" className={`lx-touche btn ${unanswered ? "btn-soft" : "lx-touche--pleine btn-primary"} lesson-next`} onClick={() => forward(true)} disabled={reading.end && blocked}>
            <span className="lesson-nav-label">
              <span aria-hidden={reading.end}>Lire la suite</span><span aria-hidden={!reading.end}>{nextLabel}</span>
            </span>
            <span aria-hidden="true" className={reading.end && blocked ? "lesson-next-no-icon" : undefined}><Icon name="arrowRight" size={22} /></span>
          </button>
        )}
      </nav>
    </div>
  );
}
