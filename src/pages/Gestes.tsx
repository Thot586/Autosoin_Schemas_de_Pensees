import { paperTools } from "../data/paperTools";
import { PaperButton } from "../components/PaperModel";
import { paperModel } from "../lib/paper";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SchemaEmblem } from "../components/Emblem";
import { Icon } from "../components/Icon";
import { Button, Page, Term } from "../components/ui";
import { FollowLink, WeekNotes } from "../components/Suivi";
import { AppointmentPrint, NoteReader } from "../components/Appointment";
import { AUTRES, SPOKEN, WAITED } from "../data/autres";
import { NO_SIGN, UNSURE } from "../data/reperes";
import { isMarker, localDay, markerPath, monday, reviewPath, signPath, trapPath, today, trackingPath, validDay, validWeek, weekLabel, weekRows } from "../lib/semaines";
import { BASES } from "../data/bases";
import { type Step } from "../data/gestes";
import { schemaBySlug, schemasOfBase } from "../data/schemas";
import type { BaseId, SchemaData } from "../data/types";
import { Terms } from "../learn/Rich";
import { alignTool, fitTool } from "../lib/anchors";
import { answerKey, appointmentPath, cursors, directories, followPath, forgetPractice, keepPractice, practiceFor, scopeFor, type Clock, type DirectoryMode, type Mode } from "../lib/gestes";
import { Link, useLocation } from "../lib/router";
import { carnet, notes, useReducedMotion, type CarnetRow } from "../lib/state";
import NotFound from "./NotFound";

export default function Gestes({ slug, mode = "moment", du }: { slug?: string; mode?: Exclude<Mode, "retour">; du?: string }) {
  const { hash } = useLocation();
  const rows = carnet.use();
  if (mode === "rdv") return <Activity mode="rdv" />;
  if (!slug && mode !== "bilan") return <Directory mode={mode} />;
  const schema = schemaBySlug(slug || "");
  if (!schema || (mode === "bilan" && !validWeek(du || ""))) return <NotFound />;
  if (isMarker(mode) && hash.startsWith("#note-")) {
    const edit = rows.find((r) => r.id === hash.slice(6) && r.suivi?.type === mode && r.suivi.slug === slug);
    if (!edit) return <Page title="Retrouver ma note">
      <div className="wrap-narrow page-pad">
        <h1>Retrouver ma note</h1>
        <p>Cette note ne figure plus dans ce navigateur.</p>
        <Button to="/outils/carnet">Ouvrir mon carnet</Button>
      </div>
    </Page>;
    return <Activity key={hash} schema={schema} mode={mode} edit={edit} />;
  }
  if (mode === "autres" && hash.startsWith("#suite-")) {
    const source = rows.find((r) => r.id === hash.slice(7) && r.suivi?.type === "autres" && r.suivi.slug === slug);
    if (!source) return <Page title="Retrouver ma préparation">
      <div className="wrap-narrow page-pad">
        <h1>Retrouver ma préparation</h1>
        <p>Cette note ne figure plus dans ce navigateur.</p>
        <Button to="/outils/carnet">Ouvrir mon carnet</Button>
      </div>
    </Page>;
    return <Activity key={hash} schema={schema} mode="retour" source={source} />;
  }
  return <Activity key={scopeFor(mode, schema.slug, du)} schema={schema} mode={mode} du={du} />;
}

const needs: Record<BaseId, string> = {
  1: "Trouver du soutien et me sentir en sécurité",
  2: "Demander de l’aide et garder mes choix",
  3: "Dire ce que je préfère ou accepter un geste",
  4: "Exprimer une émotion ou demander une pause",
  5: "Respecter un refus ou tenir un engagement",
};

// Les préparations peuvent dater d'une autre semaine que le dernier exercice.
// La liste reste fermée et ne montre jamais les réponses personnelles.
function Preparations() {
  const rows = carnet.use();
  const saved = rows.filter((r) => r.suivi?.type === "autres")
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (!saved.length) return <p>Vous pourrez retrouver vos préparations dans le <Link to="/outils/carnet#suivi">carnet</Link>.</p>;
  return (
    <details className="lx-carte fold appointment-reader preparations">
      <summary>Retrouver mes préparations</summary>
      <ul>
        {saved.map((r) => <li key={r.id}>
          {localDay(r.date).toLocaleDateString("fr-FR")} · {r.situation}
          <FollowLink row={r} rows={rows} />
        </li>)}
      </ul>
      <Link to="/outils/carnet#suivi">Ouvrir mon carnet</Link>
    </details>
  );
}

function Directory({ mode }: { mode: DirectoryMode }) {
  const { title, list, path } = directories[mode];
  const weekly = mode === "semaine";
  const social = mode === "autres";
  const draft = notes.use();
  const [open, setOpen] = useState<number>();
  return (
    <Page title={title}>
      <div className="wrap-narrow page-pad practice-directory">
        <h1>{title}</h1>
        {isMarker(mode) ? <>
          <p>{mode === "piege"
            ? "Un piège est une habitude qui peut compliquer une situation."
            : "Un petit changement peut compter, même si certaines journées restent difficiles."}</p>
          <p>Choisissez une situation. Vous pouvez aussi noter vos doutes.</p>
          <p><Link to="/outils/carnet#suivi">Relire mes observations</Link></p>
        </> : social ? <>
          <p>Choisissez ce que vous voulez essayer avec une autre personne. Vous pouvez aussi vous entraîner en privé.</p>
          <Preparations />
        </> : weekly ? <>
          <p>Choisissez un geste pour la semaine. Chaque essai peut rejoindre votre carnet.</p>
          <p><Link to="/outils/carnet#suivi">Retrouver mes notes et mes bilans</Link></p>
        </> : <p>Choisissez une situation du quotidien. Vous pouvez vous arrêter à chaque étape.</p>}
        {BASES.map((base) => (
          <details key={base.id} open={open === base.id} className={`lx-carte fold tone-b${base.id}`}>
            <summary onClick={(e) => { e.preventDefault(); setOpen(open === base.id ? undefined : base.id); }}>
              <span>{social || isMarker(mode) ? needs[base.id] : base.name}<small>{schemasOfBase(base.id).map((s) => s.name).join(" · ")}</small></span><Icon name="chevronRight" size={22} />
            </summary>
            <ul className="tools">
              {schemasOfBase(base.id).map(({ slug, name }) => (
                <li key={slug}>
                  <Link to={path(slug)} className="lx-carte lx-carte--touche act-card">
                    <span className="act-ic"><SchemaEmblem slug={slug} size={36} /></span>
                    <span className="act-t">
                      <b>{list[slug].title}</b><span>{name}</span>
                      {list[slug].steps.some((s) => draft[answerKey(scopeFor(mode, slug), s.id)]?.trim()) && <small>Brouillon en cours</small>}
                    </span>
                    <Icon name="arrowRight" size={22} className="act-go" />
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
        {social && <section className="practice-more">
          <h2>Si parler vous semble difficile</h2>
          <p>Vous pouvez attendre ou en parler à un professionnel.</p>
          <p><Link to={appointmentPath}>Préparer mon rendez-vous</Link></p>
          <p><Link to="/soutien">Où trouver un soutien</Link></p>
        </section>}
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

function Activity({ schema, mode, du, source, edit }: {
  schema?: SchemaData; mode: Mode; du?: string; source?: CarnetRow; edit?: CarnetRow;
}) {
  const { slug, base, name } = schema ?? { slug: "", base: undefined, name: "" };
  const { title, lead, steps, safety, after } = practiceFor(mode, slug);
  const scope = scopeFor(mode, slug, du || source?.id || edit?.id);
  const marker = isMarker(mode);
  const social = mode === "autres";
  const follow = mode === "retour";
  const appointment = mode === "rdv";
  const dated = mode === "semaine" || social || follow || marker;
  const rows = carnet.use();
  const entries = du ? weekRows(rows, slug, du) : [];
  const previous = edit ?? (source
    ? rows.find((r) => r.suivi?.type === "retour" && r.suivi.origine === source.id && r.suivi.slug === slug)
    : entries.find((r) => r.suivi?.bilan));
  const { search } = useLocation();
  const requested = new URLSearchParams(search).get("jour") || "";
  const [day, setDay] = useState(() => previous?.date ?? (dated && validDay(requested) ? requested : today()));
  const week = du || (validDay(day) ? monday(day) : monday());
  const correctDay = validDay(day) && (!source || day >= source.date);
  const draft = notes.use();
  const cursor = cursors.use()[scope];
  const answer = (id: string) => draft[answerKey(scope, id)] ?? previous?.suivi?.valeurs[id] ?? "";
  const first = answer(steps[0].id);
  const missing = steps.findIndex((s) => s.kind !== "timer" && !s.optional && !answer(s.id).trim());
  const current = steps.findIndex((s) => s.id === cursor?.step);
  const index = current >= 0 && (missing < 0 || current <= missing) ? current : 0;
  let step = steps[index];
  if (follow && step.id === "faits" && step.kind === "write") {
    const { observe, example } = AUTRES[slug];
    if (first === SPOKEN) step = { ...step, question: observe, example };
    else if (first === WAITED) step = { ...step, question: "Qu’est-ce qui m’a fait préférer attendre ?", example: "Je voulais un moment calme." };
    else step = { ...step, example: "La personne a changé de sujet." };
  }
  const unsure = marker && (first === UNSURE || first === NO_SIGN);
  if (unsure && step.kind === "write") {
    if (step.id === "fait") step = { ...step, question: "Que s’est-il passé cette fois ?", example: "J’ai eu une journée difficile." };
    if (step.id === "appui") step = { ...step, question: "De quoi aurais-je besoin ?", example: "Un peu de temps pour moi." };
    if (step.id === "essai") step = { ...step, question: "Que pourrais-je observer la prochaine fois ?", example: "Ce que je me dis sur le moment." };
  }
  const value = answer(step.id);
  const [safe, setSafe] = useState(!safety);
  const [review, setReview] = useState(false);
  const [saved, setSaved] = useState("");
  const [confirm, setConfirm] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const answers = steps.flatMap((s) => {
    const text = answer(s.id).trim();
    if (s.kind === "timer" || !text) return [];
    const label = unsure && s.id === "essai" ? "Ce que je pourrais observer"
      : unsure && s.id === "appui" ? "Ce dont j’aurais besoin" : s.label;
    return [{ label, value: s.kind === "level" ? text + "/10" : text }];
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
    setDay(previous?.date ?? today());
    setConfirm(false);
    setReview(false);
    setSaved("");
    setSafe(!safety);
    focusStep();
  };
  const canSave = missing === -1 && answers.length > 0 && (!dated || correctDay);
  const save = () => {
    if (!canSave) return;
    const valeurs: Record<string, string> = {};
    for (const s of steps) if (s.kind !== "timer" && answer(s.id).trim()) valeurs[s.id] = answer(s.id).trim();
    const label = du ? "Bilan du " + weekLabel(du) : social ? "Préparation · " + title
      : follow ? "Suite · " + AUTRES[slug].title
      : marker ? directories[mode].title : title;
    const situation = dated || du ? name + " · " + label : title;
    const id = keepPractice(situation, answers, dated ? day : today(), appointment ? "rdv" : {
      slug, lundi: week, bilan: !!du, valeurs, origine: source?.id,
      type: mode === "moment" || social || follow || marker ? mode : undefined,
    }, edit?.id);
    forgetPractice(scope, steps);
    setSaved(previous?.id || id);
    setReview(false);
    setConfirm(false);
    focusStep();
  };
  const comparing = (mode === "semaine" && slug === "abandon") || (mode === "moment" && slug === "manque-d-autocontrole");
  const feeling = mode === "semaine" ? "Mon inquiétude" : "Mon envie";
  const savedLabel = du ? "Bilan gardé au carnet" : social ? "Préparation gardée" : appointment ? "Fiche gardée au carnet"
    : dated ? "Note gardée au carnet" : "Exercice gardé au carnet";
  const tracked = dated || !!du;
  const sheet = mode === "rdv" ? paperTools.rdv : mode === "retour" || mode === "bilan"
    ? { ...paperTools[mode], slug, section: name }
    : schema && paperModel(schema, mode);
  const question = !safe ? "Avant de commencer" : saved ? savedLabel : review ? (du ? "Mon bilan" : "Mes réponses")
    : slug === "abandon" && step.kind === "timer" ? first + " pendant que j’attends." : step.question;
  return (
    <Page title={title} tone={base ? `b${base}` : undefined}>
      <div className="wrap-narrow page-pad pause-practice practice-page">
        <header className="practice-title">
          <span className="act-ic">{schema ? <SchemaEmblem slug={slug} size={38} /> : <Icon name="pencil" size={28} />}</span>
          <h1>{title}</h1>
        </header>
        {marker && <p className="eyebrow">{directories[mode].title}{edit && " · Modifier ma note"}</p>}
        {du && <p><Term id={`s-${slug}`}>{name}</Term> · Du {weekLabel(du)}</p>}
        <Terms><p className="practice-lead">{lead}</p></Terms>
        <div ref={box} id={edit ? "note-" + edit.id : source ? "suite-" + source.id : undefined} className="lx-carte pz practice" data-kind={!safe ? "guard" : saved ? "saved" : review ? "review" : step.kind}>
          <div className="practice-panel">
            <div className="practice-info">
              {safe && !saved && !review &&
                <div className="practice-count">
                  <span>Étape {index + 1} sur {steps.length}</span>
                  <span className="practice-track" aria-hidden="true">
                    {steps.map((s, i) => <i key={s.id} data-active={i <= index || undefined} />)}
                  </span>
                  {sheet && !edit && <PaperButton model={sheet} day={day} minDay={source?.date} />}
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
                {edit && marker ? <Button variant="soft" to={markerPath(mode, slug)}>Autre note</Button>
                  : social ? <Button variant="soft" to={followPath(slug, saved)}>Noter la suite</Button>
                  : follow ? <Button variant="soft" to={appointmentPath}>Mon rendez-vous</Button>
                  : du ? <Button variant="soft" to={`/outils/plan?schema=${slug}`}>Mon plan</Button>
                  : <Button variant="soft" onClick={clear}>{mode === "semaine" || marker ? "Autre note" : "Refaire"}</Button>}
                <Button to={tracked ? trackingPath(slug, week) : "/outils/carnet#carnet-liste"}>{tracked ? "Mon suivi" : "Mon carnet"}</Button>
              </div>
            ) : review ? (
              <>
                {dated ? (
                  <label className="week-date">Jour de la note
                    <input type="date" className="lx-champ" min={source?.date} max={today()} value={day} onChange={(e) => setDay(e.target.value)} />
                    {!correctDay && <small role="alert">{source ? "Entre la préparation et aujourd’hui." : "Choisir aujourd’hui ou un jour passé."}</small>}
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
                {appointment && <AppointmentPrint text={answers.map((a) => a.label + " · " + a.value).join("\n")} />}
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
            {unsure && <p>Je peux garder cette note telle quelle. Je pourrai comparer mes observations plus tard.</p>}
            {social && <p>Je peux répéter ces mots en privé. Je décide ensuite si je veux parler.</p>}
            {appointment && !review && <NoteReader rows={rows} />}
            <p className="small muted">Mon brouillon reste dans ce navigateur. Sur un appareil partagé, quelqu’un pourrait le lire. Je peux éviter les noms.</p>
            {(steps.some((s) => draft[answerKey(scope, s.id)] !== undefined) || cursor) && (confirm
              ? <div className="row"><Button variant="danger" onClick={clear}>Oui, effacer le brouillon</Button>
                  <Button variant="ghost" onClick={() => setConfirm(false)}>Annuler</Button></div>
              : <Button variant="ghost" onClick={() => setConfirm(true)}>Effacer le brouillon</Button>)}
          </>
        )}
        {source && !saved && <section className="practice-review">
          <h2>Ma préparation</h2>
          <WeekNotes entries={[source]} />
        </section>}
        {appointment && saved && <div className="mt"><AppointmentPrint text={rows.find((r) => r.id === saved)?.exercice || ""} /></div>}
        {social && saved && <p className="mt">Je peux noter la suite plus tard, depuis mon carnet.</p>}
        {du && !saved && <section className="practice-review">
          <h2>Mes notes du {weekLabel(du)}</h2>
          <WeekNotes entries={entries.filter((r) => !r.suivi?.bilan).reverse()} />
        </section>}
        <section className="practice-more">
          {schema && <>
            <p>Schéma de pensées · <Term id={`s-${slug}`}>{name}</Term></p>
            <p><Link to={trackingPath(slug, week)}>Mon suivi du {weekLabel(week)}</Link></p>
            {tracked && !du && <p><Link to={reviewPath(slug, week)}>Mon bilan de la semaine</Link></p>}
            {(du || mode === "semaine") && <p><Link to={`/outils/plan?schema=${slug}`}>Préparer ma semaine</Link></p>}
            <p><Link to={`/schemas/${slug}`}>Revenir à la fiche</Link></p>
            {mode !== "piege" && <p><Link to={trapPath(slug)}>Le piège à éviter</Link></p>}
            {mode !== "progres" && <p><Link to={signPath(slug)}>Les signes de progrès</Link></p>}
            {marker ? <p><Link to={mode === "piege" ? "/outils/pieges" : "/outils/progres"}>{directories[mode].title}</Link></p>
              : mode === "moment" ? <p><Link to="/outils/gestes">Un exercice par schéma</Link></p>
              : social || follow ? <p><Link to="/outils/avec-les-autres">Avec les autres</Link></p>
              : <p><Link to="/outils/semaines">Au fil des semaines</Link></p>}
          </>}
          {(social || follow || appointment || marker) && <>
            <p>Je peux faire une pause à tout moment. Ces exercices ne remplacent pas une consultation.</p>
            <p><Link to="/outils/pause">Faire une pause</Link></p>
            <p><Link to="/soutien">Où trouver un soutien</Link></p>
            <p><Link to="/aide">Besoin d’aide maintenant</Link></p>
          </>}
        </section>
      </div>
    </Page>
  );
}
