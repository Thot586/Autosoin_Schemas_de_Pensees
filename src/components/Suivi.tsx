import { useLayoutEffect, useRef } from "react";
import { Button, Section, Term } from "./ui";
import { Link, navigate, useLocation } from "../lib/router";
import { SCHEMAS, schemaBySlug } from "../data/schemas";
import { SEMAINES } from "../data/semaines";
import { alignTool } from "../lib/anchors";
import { localDay, monday, reviewPath, shiftDay, today, trackingPath, validWeek, weeklyPath, weekRows } from "../lib/semaines";
import type { CarnetRow } from "../lib/state";

const days = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const total = (n: number, unit: string) => n + " " + unit + (n > 1 ? "s" : "");
function count(slug: string, entries: CarnetRow[]) {
  if (slug === "manque-d-autocontrole") {
    const n = entries.filter((r) => r.suivi?.valeurs.etat === "Oui").length;
    return total(n, "période") + (n > 1 ? " terminées" : " terminée");
  }
  return total(entries.length, slug === "echec" ? "réussite" : slug === "relation-fusionnelle" ? "phrase" : "note");
}

export function WeekNotes({ entries }: { entries: CarnetRow[] }) {
  if (!entries.length) return <p>Aucune note cette semaine. Je peux commencer quand je veux.</p>;
  return (
    <dl className="week-entries">
      {entries.map((r) => <div key={r.id}>
        <dt>{r.suivi?.bilan ? "Mon bilan" : localDay(r.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</dt>
        <dd>{r.exercice}</dd>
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
    <Button to="/outils/semaines" variant="soft">Choisir un exercice</Button>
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
  const change = (s: string, du: string) => navigate(trackingPath(s, du), { replace: true });
  return (
    <Section title="Au fil des semaines" className="week-history pause-practice">
      <p><Term id={`s-${slug}`}>{name}</Term> · {SEMAINES[slug].title}</p>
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
            <Button to={weeklyPath(slug) + (week === current ? "" : "?jour=" + week)}>Noter</Button>
            <Button variant="soft" to={reviewPath(slug, week)}>{bilan ? "Revoir le bilan" : "Faire le bilan"}</Button>
          </div>
        </div>
      </div>
      <div className="practice-review">
        <WeekNotes entries={bilan ? [bilan, ...entries] : entries} />
      </div>
      <p><Link to={`/outils/plan?schema=${slug}`}>Préparer ma semaine</Link></p>
      <p><Link to="/outils/semaines">Les 15 exercices de la semaine</Link></p>
    </Section>
  );
}
