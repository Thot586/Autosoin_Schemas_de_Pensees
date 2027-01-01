import { useLayoutEffect, useRef } from "react";
import { Button, Section, Term } from "./ui";
import { Link, navigate, useLocation } from "../lib/router";
import { SCHEMAS, schemaBySlug } from "../data/schemas";
import { SPOKEN } from "../data/autres";
import { appointmentPath, followPath } from "../lib/gestes";
import { SEMAINES } from "../data/semaines";
import { alignTool } from "../lib/anchors";
import { isMarker, localDay, markerPath, monday, noteType, reviewPath, signPath, trapPath, shiftDay, socialPath, today, trackingPath, validWeek, weeklyPath, weekRows } from "../lib/semaines";
import type { CarnetRow } from "../lib/state";

const days = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const total = (n: number, unit: string) => n + " " + unit + (n > 1 ? "s" : "");
function count(slug: string, entries: CarnetRow[]) {
  if (entries.some((r) => r.suivi?.type)) {
    const spoken = entries.filter((r) => r.suivi?.type === "retour" && r.suivi.valeurs.choix === SPOKEN).length;
    return total(entries.length, "note") + (spoken ? " · " + total(spoken, "échange") : "");
  }
  if (slug === "manque-d-autocontrole") {
    const n = entries.filter((r) => r.suivi?.valeurs.etat === "Oui").length;
    return total(n, "période") + (n > 1 ? " terminées" : " terminée");
  }
  return total(entries.length, slug === "echec" ? "réussite" : slug === "relation-fusionnelle" ? "phrase" : "note");
}

export function MarkerLink({ row }: { row: CarnetRow }) {
  const s = row.suivi;
  if (!s || !isMarker(s.type)) return null;
  return <Link className="social-follow marker-edit noprint" to={markerPath(s.type, s.slug, row.id)}>Modifier ma note</Link>;
}

export function FollowLink({ row, rows }: { row: CarnetRow; rows: CarnetRow[] }) {
  const s = row.suivi;
  if (!s || (s.type !== "autres" && s.type !== "retour")) return null;
  const source = s.type === "autres" ? row : rows.find((r) => r.id === s.origine && r.suivi?.type === "autres" && r.suivi.slug === s.slug);
  if (!source) return null;
  const outcome = rows.find((r) => r.suivi?.type === "retour" && r.suivi.slug === s.slug && r.suivi.origine === source.id);
  const related = s.type === "autres" ? outcome : source;
  const date = related && localDay(related.date).toLocaleDateString("fr-FR");
  const label = s.type === "retour" ? "Revoir avec ma préparation du " + date
    : outcome ? "Revoir la suite du " + date : "Noter la suite";
  return <Link className="social-follow noprint" to={followPath(s.slug, source.id)}>{label}</Link>;
}

export function WeekNotes({ entries, rows }: { entries: CarnetRow[]; rows?: CarnetRow[] }) {
  if (!entries.length) return <p>Aucune note cette semaine. Je peux commencer quand je veux.</p>;
  return (
    <dl className="week-entries">
      {entries.map((r) => <div key={r.id}>
        <dt>{r.suivi?.bilan ? "Mon bilan" : localDay(r.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
          {r.suivi?.type && " · " + noteType(r.suivi)}
        </dt>
        <dd>{r.suivi?.type === "papier" ? r.situation : r.exercice}{rows && <><FollowLink row={r} rows={rows} /><MarkerLink row={r} /></>}</dd>
      </div>)}
    </dl>
  );
}

export function Suivi({ rows }: { rows: CarnetRow[] }) {
  const { search, hash } = useLocation();
  const params = new URLSearchParams(search);
  const recent = rows.find((r) => r.suivi)?.suivi;
  const schema = schemaBySlug(params.get("schema") || "") || schemaBySlug(recent?.slug || "");
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (hash !== "#suivi") return;
    const frame = requestAnimationFrame(() => alignTool(box.current, true));
    return () => cancelAnimationFrame(frame);
  }, [hash, search]);
  if (!schema) return <Section id="suivi" title="Au fil des semaines">
    <p>Pour suivre vos essais, choisissez un exercice. Vos notes apparaîtront ici.</p>
    <div className="row">
      <Button to="/outils/semaines" variant="soft">Au fil des semaines</Button>
      <Button to="/outils/avec-les-autres" variant="soft">Avec les autres</Button>
      <Button to="/outils/pieges" variant="soft">Les pièges à éviter</Button>
      <Button to="/outils/progres" variant="soft">Les signes de progrès</Button>
    </div>
  </Section>;
  const { slug, name } = schema;
  const requested = params.get("du") || "";
  const current = monday();
  const week = validWeek(requested) ? requested : !params.has("schema") && recent ? recent.lundi : current;
  const weeks = new Set([week, current]);
  for (const r of rows) if (r.suivi?.slug === slug) weeks.add(r.suivi.lundi);
  const selected = weekRows(rows, slug, week);
  const bilan = selected.find((r) => r.suivi?.bilan);
  const entries = selected.filter((r) => !r.suivi?.bilan).reverse();
  const weekly = entries.filter((r) => !r.suivi?.type);
  const mixed = entries.length !== weekly.length;
  const earlier = rows.filter((r) => r.suivi?.slug === slug && isMarker(r.suivi.type) && r.date < week);
  const change = (s: string, du: string) => navigate(trackingPath(s, du), { replace: true });
  return (
    <Section title="Au fil des semaines" className="week-history pause-practice">
      <p><Term id={`s-${slug}`}>{name}</Term> · {mixed ? "Mes notes de la semaine" : SEMAINES[slug].title}</p>
      <div id="suivi" ref={box} className={`lx-carte pz week-card tone-b${schema.base}`}>
        <div className="week-panel">
          <div className="week-fields">
            <select className="lx-champ" aria-label="Schéma de pensées" value={slug} onChange={(e) => change(e.target.value, week)}>
              {SCHEMAS.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
            <select className="lx-champ" aria-label="Semaine du lundi au dimanche" value={week} onChange={(e) => change(slug, e.target.value)}>
              {Array.from(weeks).sort().reverse().map((du) => <option key={du} value={du}>Semaine du {du.slice(2).split("-").reverse().join("/")}</option>)}
            </select>
          </div>
          <div className="week-count" role="status">
            <ol aria-label="Jours avec une note">
              {days.map((label, i) => {
                const day = shiftDay(week, i);
                const n = entries.filter((r) => r.date === day).length;
                return <li key={day} data-filled={n > 0 || undefined} aria-current={day === today() ? "date" : undefined}>
                  <span>{label}</span><b>{Number(day.slice(-2))}</b>
                  <span className="sr-only"> · {total(n, "note")}</span>
                </li>;
              })}
            </ol>
            <b>{count(slug, entries)}</b>
          </div>
          <div className="pz-nav">
            <Button to={weeklyPath(slug) + (week === current ? "" : "?jour=" + week)}>{mixed ? "Exercice" : "Noter"}</Button>
            <Button variant="soft" to={reviewPath(slug, week)}>{bilan ? "Revoir le bilan" : "Faire le bilan"}</Button>
          </div>
        </div>
      </div>
      <div className="practice-review">
        {mixed && weekly.length > 0 && <p>{SEMAINES[slug].title} · {count(slug, weekly)}</p>}
        <WeekNotes rows={rows} entries={bilan ? [bilan, ...entries] : entries} />
      </div>
      {earlier.length > 0 && <details key={slug + week} className="lx-carte fold appointment-reader marker-history noprint">
        <summary>Comparer avec mes observations précédentes</summary>
        <p>Je peux relire ce qui a changé ou reste difficile.</p>
        <div className="practice-review">
          <dl>{earlier.map((r) => <div key={r.id}>
            <dt>{localDay(r.date).toLocaleDateString("fr-FR")} · {noteType(r.suivi!)}</dt>
            <dd>{r.exercice}<Link className="social-follow" to={trackingPath(slug, r.suivi!.lundi)}>Revoir cette semaine</Link></dd>
          </div>)}</dl>
        </div>
      </details>}
      <p><Link to={trapPath(slug)}>Repérer un piège à éviter</Link></p>
      <p><Link to={signPath(slug)}>Noter un signe de progrès</Link></p>
      <p><Link to={socialPath(slug)}>Avec les autres · Préparer un échange</Link></p>
      <p><Link to={appointmentPath}>Préparer mon rendez-vous</Link></p>
      <p><Link to={`/outils/plan?schema=${slug}`}>Préparer ma semaine</Link></p>
      <p><Link to="/outils/semaines">Les 15 exercices de la semaine</Link></p>
    </Section>
  );
}
