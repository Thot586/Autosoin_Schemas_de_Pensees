import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SchemaEmblem } from "../components/Emblem";
import { Icon } from "../components/Icon";
import { Button, Page, Term } from "../components/ui";
import { WeekNotes } from "../components/Suivi";
import { BILAN, SEMAINES } from "../data/semaines";
import { monday, reviewPath, today, trackingPath, validDay, validWeek, weeklyPath, weekLabel, weekRows } from "../lib/semaines";
import { BASES } from "../data/bases";
import { GESTES, type Step } from "../data/gestes";
import { schemaBySlug, schemasOfBase } from "../data/schemas";
import type { SchemaData } from "../data/types";
import { Terms } from "../learn/Rich";
import { alignTool, fitTool } from "../lib/anchors";
import { answerKey, cursors, forgetPractice, keepPractice, practicePath, scopeFor, type Clock } from "../lib/gestes";
import { Link, useLocation } from "../lib/router";
import { carnet, notes, useReducedMotion } from "../lib/state";
import NotFound from "./NotFound";

export default function Gestes({ slug, weekly = false, du }: { slug?: string; weekly?: boolean; du?: string }) {
  if (!slug) return <Directory weekly={weekly} />;
  const schema = schemaBySlug(slug);
  if (!schema || (du && !validWeek(du))) return <NotFound />;
  return <Activity key={scopeFor(slug, weekly, du)} schema={schema} weekly={weekly} du={du} />;
}

function Directory({ weekly }: { weekly: boolean }) {
  const title = weekly ? "Au fil des semaines" : "Un exercice par schéma";
  const list = weekly ? SEMAINES : GESTES;
  const draft = notes.use();
  const [open, setOpen] = useState<number>();
  return (
    <Page title={title}>
      <div className="wrap-narrow page-pad practice-directory">
        <h1>{title}</h1>
        {weekly ? <>
          <p>Choisissez un geste pour la semaine. Chaque essai peut rejoindre votre carnet.</p>
          <p><Link to="/outils/carnet#suivi">Retrouver mes notes et mes bilans</Link></p>
        </> : <p>Choisissez une situation du quotidien. Vous pouvez vous arrêter à chaque étape.</p>}
        {BASES.map((base) => (
          <details key={base.id} open={open === base.id} className={`lx-carte fold tone-b${base.id}`}>
            <summary onClick={(e) => { e.preventDefault(); setOpen(open === base.id ? undefined : base.id); }}>
              <span>{base.name}<small>{schemasOfBase(base.id).map((s) => s.name).join(" · ")}</small></span><Icon name="chevronRight" size={22} />
            </summary>
            <ul className="tools">
              {schemasOfBase(base.id).map(({ slug, name }) => (
                <li key={slug}>
                  <Link to={weekly ? weeklyPath(slug) : practicePath(slug)} className="lx-carte lx-carte--touche act-card">
                    <span className="act-ic"><SchemaEmblem slug={slug} size={36} /></span>
                    <span className="act-t">
                      <b>{list[slug].title}</b><span>{name}</span>
                      {list[slug].steps.some((s) => draft[answerKey(scopeFor(slug, weekly), s.id)]?.trim()) && <small>Brouillon en cours</small>}
                    </span>
                    <Icon name="arrowRight" size={22} className="act-go" />
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </Page>
  );
}

function Countdown({ slug, stepId, seconds }: { slug: string; stepId: string; seconds: number }) {
  const duration = seconds * 1000;
  const clock = cursors.use()[slug]?.clock;
  const [now, setNow] = useState(Date.now);
  const until = clock?.until || 0;
  const left = until ? Math.max(0, Math.min(duration, until - now)) : clock?.left ?? duration;
  const running = !!until && left > 0;
  const remaining = Math.ceil(left / 1000);
  const display = [Math.floor(remaining / 60), remaining % 60].map((n) => String(n).padStart(2, "0")).join(":");
  // L'horloge réelle évite la dérive lorsque le téléphone se verrouille.
  useEffect(() => {
    if (!running) return;
    const update = () => setNow(Date.now());
    const id = window.setInterval(update, 250);
    document.addEventListener("visibilitychange", update);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", update); };
  }, [running]);
  const change = (next?: Clock) => {
    setNow(Date.now());
    cursors.set((c) => ({ ...c, [slug]: { step: stepId, clock: next } }));
  };
  return (
    <div className="practice-clock">
      <div className="practice-dial">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="45" fill="none" stroke="var(--mist)" strokeWidth="6" />
          <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"
            pathLength="100" strokeDasharray="100" strokeDashoffset={100 * (1 - left / duration)} transform="rotate(-90 50 50)" />
        </svg>
        <span role="timer" aria-label="Temps restant">{display}</span>
      </div>
      <span className="sr-only" role="status">{!remaining ? "Temps écoulé" : running ? "En cours" : "À l’arrêt"}</span>
      <div className="practice-clock-actions">
        <Button className="timer-switch" variant="soft" onClick={() => change(running
          ? { left: Math.max(0, until - Date.now()), until: 0 }
          : { until: Date.now() + (left || duration), left: 0 })}>
          {running ? "Pause" : !left ? "Refaire" : clock ? "Reprendre" : "Démarrer"}
        </Button>
        <button type="button" className="lx-touche icon-btn btn timer-reset" aria-label="Remettre le minuteur à zéro"
          onClick={() => change()}><Icon name="replay" size={21} /></button>
      </div>
    </div>
  );
}

function Prompt({ slug, step, first, value, set }: {
  slug: string; step: Step; first: string; value: string; set: (answer: string) => void;
}) {
  if (step.kind === "timer") return <Countdown stepId={step.id} seconds={step.seconds} slug={slug} />;
  if (step.kind === "write") {
    const example = typeof step.example === "string" ? step.example : step.example[first];
    return (
      <div className="practice-write">
        <textarea className="lx-champ" aria-labelledby="practice-question" aria-describedby="practice-example" rows={3}
          placeholder={example} value={value} maxLength={240} onChange={(e) => set(e.target.value)} />
        {typeof step.example !== "string" && !value && example &&
          <Button variant="ghost" className="use-example" onClick={() => set(example)}>Utiliser cet exemple</Button>}
      </div>
    );
  }
  const scale = step.kind === "level";
  const options = scale ? Array.from({ length: 11 }, (_, i) => String(i)) : step.options;
  return (
    <div role="group" aria-labelledby="practice-question" className={scale ? "practice-scale" : "practice-options"}>
      {scale && <div className="practice-legend"><span>0 · aucune</span><span>10 · très forte</span></div>}
      {options.map((option) => (
        <Button key={option} variant={value === option ? "primary" : "soft"} aria-pressed={value === option}
          onClick={() => set(option)}>{option}</Button>
      ))}
    </div>
  );
}

function Activity({ schema, weekly, du }: { schema: SchemaData; weekly: boolean; du?: string }) {
  const { slug, base, name } = schema;
  const { title, lead, steps, safety, after } = du ? BILAN : weekly ? SEMAINES[slug] : GESTES[slug];
  const scope = scopeFor(slug, weekly, du);
  const { search } = useLocation();
  const requested = new URLSearchParams(search).get("jour") || "";
  const [day, setDay] = useState(() => weekly && validDay(requested) ? requested : today());
  const week = du || (validDay(day) ? monday(day) : monday());
  const rows = carnet.use();
  const entries = du ? weekRows(rows, slug, du) : [];
  const previous = entries.find((r) => r.suivi?.bilan)?.suivi;
  const draft = notes.use();
  const cursor = cursors.use()[scope];
  const answer = (id: string) => draft[answerKey(scope, id)] ?? previous?.valeurs[id] ?? "";
  const first = answer(steps[0].id);
  const missing = steps.findIndex((s) => s.kind !== "timer" && !s.optional && !answer(s.id).trim());
  const current = steps.findIndex((s) => s.id === cursor?.step);
  const index = current >= 0 && (missing < 0 || current <= missing) ? current : 0;
  const step = steps[index];
  const value = answer(step.id);
  const [safe, setSafe] = useState(!safety);
  const [review, setReview] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const answers = steps.flatMap((s) => {
    const text = answer(s.id).trim();
    return s.kind !== "timer" && text ? [{ label: s.label, value: s.kind === "level" ? text + "/10" : text }] : [];
  });
  const canGo = step.kind === "timer" || step.optional || !!value.trim();
  const example = step.kind === "write" && (typeof step.example === "string" ? step.example : step.example[first]);
  const respond = (text: string) => {
    setConfirm(false);
    notes.set((n) => ({ ...n, [answerKey(scope, step.id)]: text }));
  };

  // Recentrer uniquement l'étape active. Les réponses longues se relisent dans la page.
  const focusStep = () => requestAnimationFrame(() => {
    const el = box.current;
    el?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    alignTool(el, calm);
  });
  useLayoutEffect(() => {
    // Le premier rendu peut encore utiliser la hauteur de la page de chargement.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => fitTool(box.current));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const go = (n: number) => {
    setConfirm(false);
    setReview(n === steps.length);
    if (steps[n]) cursors.set((c) => ({ ...c, [scope]: { step: steps[n].id } }));
    focusStep();
  };
  const clear = () => {
    forgetPractice(scope, steps);
    setDay(today());
    setConfirm(false);
    setReview(false);
    setSaved(false);
    setSafe(!safety);
    focusStep();
  };
  const canSave = missing === -1 && answers.length > 0 && (!weekly || !!du || validDay(day));
  const save = () => {
    if (!canSave) return;
    if (weekly) {
      const valeurs: Record<string, string> = {};
      for (const s of steps) if (s.kind !== "timer" && answer(s.id).trim()) valeurs[s.id] = answer(s.id).trim();
      const label = du ? "Bilan du " + weekLabel(du) : title;
      keepPractice(name + " · " + label, answers, du ? today() : day, { slug, lundi: week, bilan: !!du, valeurs });
    } else keepPractice(title, answers);
    forgetPractice(scope, steps);
    setSaved(true);
    setReview(false);
    setConfirm(false);
    focusStep();
  };
  const comparing = weekly ? slug === "abandon" && !du : slug === "manque-d-autocontrole";
  const feeling = weekly ? "Mon inquiétude" : "Mon envie";
  const savedLabel = du ? "Bilan gardé au carnet" : weekly ? "Note gardée au carnet" : "Exercice gardé au carnet";
  const question = !safe ? "Avant de commencer" : saved ? savedLabel : review ? (du ? "Mon bilan" : "Mes réponses")
    : slug === "abandon" && step.kind === "timer" ? first + " pendant que j’attends." : step.question;
  return (
    <Page title={title} tone={`b${base}`}>
      <div className="wrap-narrow page-pad pause-practice practice-page">
        <header className="practice-title">
          <span className="act-ic"><SchemaEmblem slug={slug} size={38} /></span>
          <h1>{title}</h1>
        </header>
        {du && <p><Term id={`s-${slug}`}>{name}</Term> · Du {weekLabel(du)}</p>}
        <Terms><p className="practice-lead">{lead}</p></Terms>
        <div ref={box} className="lx-carte pz practice" data-kind={!safe ? "guard" : saved ? "saved" : review ? "review" : step.kind}>
          <div className="practice-panel">
            <div className="practice-info">
              {safe && !saved && !review &&
                <div className="practice-count">
                  <span>Étape {index + 1} sur {steps.length}</span>
                  <span className="practice-track" aria-hidden="true">
                    {steps.map((s, i) => <i key={s.id} data-active={i <= index || undefined} />)}
                  </span>
                </div>}
              <h2 tabIndex={-1} id="practice-question">{question}</h2>
            </div>
            {!safe ? (
              <>
                <p className="practice-warning">{safety}</p>
                <div className="pz-nav">
                  <Button variant="soft" to="/aide">Aide</Button>
                  <Button onClick={() => { setSafe(true); focusStep(); }}>Je suis en sécurité</Button>
                </div>
              </>
            ) : saved ? (
              <div className="pz-nav">
                {du ? <Button variant="soft" to={`/outils/plan?schema=${slug}`}>Mon plan</Button>
                  : <Button variant="soft" onClick={clear}>{weekly ? "Autre note" : "Refaire"}</Button>}
                <Button to={weekly ? trackingPath(slug, week) : "/outils/carnet#carnet-liste"}>{weekly ? "Mon suivi" : "Mon carnet"}</Button>
              </div>
            ) : review ? (
              <>
                {weekly && !du ? (
                  <label className="week-date">Jour de la note
                    <input type="date" className="lx-champ" max={today()} value={day} onChange={(e) => setDay(e.target.value)} />
                    {!validDay(day) && <small role="alert">Choisir aujourd’hui ou un jour passé.</small>}
                  </label>
                ) : du ? <p>Du {weekLabel(du)}</p> : <p>Je peux relire mes réponses ci-dessous avant de les garder.</p>}
                <div className="pz-nav">
                  <Button variant="soft" onClick={() => go(0)}>Modifier</Button>
                  <Button className="practice-save" disabled={!canSave} onClick={save}>{previous ? "Mettre à jour" : "Garder au carnet"}</Button>
                </div>
              </>
            ) : (
              <>
                <Prompt key={step.id} step={step} first={first} value={value} set={respond} slug={scope} />
                <div className="pz-nav">
                  {index > 0 && <button type="button" className="lx-touche icon-btn btn practice-prev"
                    aria-label="Étape précédente" onClick={() => go(index - 1)}><Icon name="arrowLeft" size={22} /></button>}
                  <Button className="practice-next" disabled={!canGo} onClick={() => go(index + 1)}>
                    {index === steps.length - 1 ? "Relire" : step.kind !== "timer" && step.optional && !value.trim() ? "Passer" : "Suite"}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
        {safe && !saved && (
          <>
            {review ? (
              <section className="practice-review" aria-label="Récapitulatif">
                {comparing && <p><b>{answer("avant") === answer("apres")
                  ? `${feeling} reste à ${answer("apres")}/10.`
                  : `${feeling} passe de ${answer("avant")}/10 à ${answer("apres")}/10.`}</b></p>}
                <dl>{answers.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                <Terms><p>{after}</p></Terms>
              </section>
            ) : (
              <div className="practice-help">
                {example && <p id="practice-example"><b>Exemple</b> · {example}</p>}
                {step.kind === "timer" && <p>Le minuteur est facultatif. Je peux passer à la suite à tout moment.</p>}
                {step.kind !== "timer" && step.optional && <p>Je peux laisser cette réponse vide et revenir plus tard.</p>}
                <Terms><p>{after}</p></Terms>
              </div>
            )}
            <p className="small muted">Mon brouillon reste dans ce navigateur.</p>
            {(steps.some((s) => draft[answerKey(scope, s.id)] !== undefined) || cursor) && (confirm
              ? <div className="row"><Button variant="danger" onClick={clear}>Oui, effacer le brouillon</Button>
                  <Button variant="ghost" onClick={() => setConfirm(false)}>Annuler</Button></div>
              : <Button variant="ghost" onClick={() => setConfirm(true)}>Effacer le brouillon</Button>)}
          </>
        )}
        {du && !saved && <section className="practice-review">
          <h2>Mes notes du {weekLabel(du)}</h2>
          <WeekNotes entries={entries.filter((r) => !r.suivi?.bilan).reverse()} />
        </section>}
        <section className="practice-more">
          {weekly && <>
            <p><Link to={trackingPath(slug, week)}>Mon suivi du {weekLabel(week)}</Link></p>
            {!du && <p><Link to={reviewPath(slug, week)}>Mon bilan de la semaine</Link></p>}
            <p><Link to={`/outils/plan?schema=${slug}`}>Préparer ma semaine</Link></p>
          </>}
          <p>Schéma de pensées · <Term id={`s-${slug}`}>{name}</Term></p>
          <p><Link to={`/schemas/${slug}`}>Revenir à la fiche</Link></p>
          {weekly ? <p><Link to="/outils/semaines">Au fil des semaines</Link></p>
            : <p><Link to="/outils/gestes">Un exercice par schéma</Link></p>}
        </section>
      </div>
    </Page>
  );
}
