import { ToolFields } from "../components/ToolFields";
import { PaperButton } from "../components/PaperModel";
import { paperTools } from "../data/paperTools";
import { isPaper } from "../lib/paper";
import { AppointmentPrint } from "../components/Appointment";
import { FOLLOWUP } from "../data/autres";
import { forgetPractice, practiceFor, scopeFor } from "../lib/gestes";
import { Suivi, FollowLink, MarkerLink } from "../components/Suivi";
import { schemaBySlug } from "../data/schemas";
import { isMarker, today, monday, noteType, validDay } from "../lib/semaines";
import { PaperActions } from "../components/PaperActions";
import { useState } from "react";
import { Page, Section, Callout, Invite, Pro, Button, Card } from "../components/ui";
import { Icon } from "../components/Icon";
import { ToolHead } from "../components/ToolBits";
import { Link } from "../lib/router";
import { CONTENT } from "../data/content";
import { BASES } from "../data/bases";
import { carnet, type CarnetRow } from "../lib/state";
import { downloadText } from "../lib/ics";

const C = CONTENT.p8.carnet;
const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
};
const baseLabel = (b: string) => { const x = BASES.find((k) => String(k.id) === b); return x ? `${x.id} · ${x.name}` : ""; };
const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

const blank = () => ({ date: today(), situation: "", emotionName: "", level: 5, touched: false, voix: "", base: "", fait: "", adulte: "" });

export default function CarnetPage() {
  const rows = carnet.use();
  const [f, setF] = useState(blank);
  const [open, setOpen] = useState(rows.length === 0);
  const [del, setDel] = useState("");
  const [msg, setMsg] = useState("");
  const [exported, setExported] = useState(false);
  const set = <K extends keyof ReturnType<typeof blank>>(k: K, v: ReturnType<typeof blank>[K]) => setF((x) => ({ ...x, [k]: v }));
  const sorted = [...rows].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));
  const situations = rows.filter((r) => !r.exercice);
  const start = monday();
  const thisWeek = situations.filter((r) => r.date >= start && r.date <= today()).length;
  const canSave = f.situation.trim().length > 0;

  const save = () => {
    if (!canSave || !validDay(f.date)) return;
    const name = f.emotionName.trim();
    const emotion = f.touched ? (name ? `${name} : ${f.level}` : `${f.level}/10`) : name;
    const row: CarnetRow = { id: String(Date.now()), date: f.date || today(), situation: f.situation.trim(), emotion, voix: f.voix.trim(), base: f.base, fait: f.fait.trim(), adulte: f.adulte.trim() };
    carnet.set((x) => [...x, row]);
    setF(blank());
    setOpen(false);
    setExported(false);
    setMsg("Situation notée. Je peux la relire dimanche.");
  };
  const csv = () => {
    const withOutcome = sorted.some((r) => r.suite);
    const withExercise = sorted.some((r) => r.exercice);
    const weekly = sorted.some((r) => r.suivi);
    const head = ["Date", ...C.colonnes, ...(withExercise ? ["Mes réponses à l’exercice"] : []), ...(withOutcome ? ["Ce qui s’est passé ensuite"] : []),
      ...(weekly ? ["Schéma de pensées", "Semaine du", "Type de note"] : [])];
    const lines = [head, ...sorted.map((r) => [r.date, r.situation, r.emotion, r.voix, baseLabel(r.base), r.fait, r.adulte, ...(withExercise ? [r.exercice || ""] : []), ...(withOutcome ? [r.suite || ""] : []),
      ...(weekly ? [schemaBySlug(r.suivi?.slug || "")?.name || "", r.suivi?.lundi || "", r.suivi ? noteType(r.suivi) : ""] : [])])].map((l) => l.map(csvCell).join(";"));
    downloadText("mon-carnet-de-schemas.csv", "text/csv;charset=utf-8", "﻿" + lines.join("\r\n"));
    setExported(true);
  };
  const remove = (id: string) => {
    const s = rows.find((r) => r.id === id)?.suivi;
    if (s && isMarker(s.type)) forgetPractice(scopeFor(s.type, s.slug, id), practiceFor(s.type, s.slug).steps);
    if (s?.type === "autres") forgetPractice(scopeFor("retour", s.slug, id), FOLLOWUP.steps);
    carnet.set((x) => x.filter((r) => r.id !== id));
    setDel("");
    setExported(false);
    setMsg("Ligne supprimée.");
  };
  const edit = (id: string, k: keyof CarnetRow, v: string) => carnet.set((x) => x.map((r) => (r.id === id ? { ...r, [k]: v } : r)));
  const ex = C.exemple;

  return (
    <Page title="Mon carnet de schémas">
      <ToolHead title="Mon carnet de schémas" lead={C.chapeau} />

      <Suivi rows={sorted} />

      <Section eyebrow="Un exemple" title="À quoi ressemble une ligne">
        <Card className="crow-ex">
          <p className="eyebrow">Exemple</p>
          <dl className="crow-dl">
            <div><dt>{C.colonnes[0]}</dt><dd>{ex.situation}</dd></div>
            <div><dt>{C.colonnes[1]}</dt><dd>{ex.emotion}</dd></div>
            <div><dt>{C.colonnes[2]}</dt><dd>{ex.voix}</dd></div>
            <div><dt>{C.colonnes[3]}</dt><dd>{ex.base}</dd></div>
            <div><dt>{C.colonnes[4]}</dt><dd>{ex.fait}</dd></div>
            <div><dt>{C.colonnes[5]}</dt><dd>{ex.adulte}</dd></div>
          </dl>
        </Card>
        <p className="small muted mt">Le carnet sert à repérer, pas à se juger. La dernière colonne peut rester vide au début.</p>
      </Section>

      <Section className="alt" eyebrow={situations.length ? `${situations.length} situation${situations.length > 1 ? "s" : ""} notée${situations.length > 1 ? "s" : ""}${thisWeek ? ` · ${thisWeek} cette semaine` : ""}` : "Aujourd’hui"} title="Noter une situation">
        {!open ? (
          <div className="row">
            <Button icon="plus" onClick={() => setOpen(true)}>Noter une situation</Button>
            <PaperButton model={paperTools.carnet} />
          </div>
        ) : (
          <form className="plan carnet-form" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <ToolFields model={paperTools.carnet}
              blocked={(i) => (i === 0 && !validDay(f.date)) || (i === 1 && !canSave)}
              action={
                <Button variant="soft" type="submit" disabled={!canSave || !validDay(f.date)}>Noter</Button>
              }>
              <div className="field">
                <label htmlFor="cn-date">Jour</label>
                <input className="lx-champ" id="cn-date" type="date" value={f.date} max={today()} onChange={(e) => set("date", e.target.value)} />
                {!validDay(f.date) && <span role="alert">Je choisis aujourd’hui ou un jour passé.</span>}
              </div>
              <div className="field">
                <label htmlFor="cn-sit">{C.colonnes[0]}</label>
                <textarea className="lx-champ" id="cn-sit" rows={2} value={f.situation} onChange={(e) => set("situation", e.target.value)} placeholder="Ce qui s’est passé, en une ou deux phrases" required />
              </div>
              <div className="field">
                <label htmlFor="cn-emo">Émotion ressentie</label>
                <input className="lx-champ" id="cn-emo" type="text" value={f.emotionName} onChange={(e) => set("emotionName", e.target.value)} placeholder="Le mot : tristesse, colère, honte…" autoComplete="off" />
              </div>
              <div className="field">
                <label htmlFor="cn-lvl">Intensité, de 0 à 10 : <b className="pz-n">{f.touched ? f.level : "…"}</b></label>
                <input id="cn-lvl" type="range" min={0} max={10} step={1} value={f.level} className="age-range" aria-valuetext={f.touched ? `${f.level} sur 10` : "pas encore choisie"} onChange={(e) => { set("level", Number(e.target.value)); set("touched", true); }} />
                <div className="age-scale" aria-hidden="true"><span>0 · aucune</span><span>10 · maximale</span></div>
              </div>
              <div className="field"><label htmlFor="cn-voix">{C.colonnes[2]}</label><textarea className="lx-champ" id="cn-voix" rows={2} value={f.voix} onChange={(e) => set("voix", e.target.value)} placeholder="« Je compte peu pour lui. »" /></div>
              <div className="field">
                <label htmlFor="cn-base">{C.colonnes[3]}</label>
                <select className="lx-champ" id="cn-base" value={f.base} onChange={(e) => set("base", e.target.value)}>
                  <option value="">Je ne sais pas encore</option>
                  {BASES.map((b) => <option key={b.id} value={String(b.id)}>{b.id} · {b.name}</option>)}
                </select>
              </div>
              <div className="field"><label htmlFor="cn-fait">{C.colonnes[4]}</label><textarea className="lx-champ" id="cn-fait" rows={2} value={f.fait} onChange={(e) => set("fait", e.target.value)} /></div>
              <div className="field"><label htmlFor="cn-ad">{C.colonnes[5]} <span className="muted">(facultatif)</span></label><textarea className="lx-champ" id="cn-ad" rows={2} value={f.adulte} onChange={(e) => set("adulte", e.target.value)} placeholder="Peut rester vide au début" /></div>
            </ToolFields>
            <p className="hint">Une situation suffit. Les autres réponses sont facultatives.</p>
            {rows.length > 0 && <Button variant="ghost" onClick={() => { setOpen(false); setF(blank()); }}>Annuler</Button>}
          </form>
        )}
        <p className="small muted mt" role="status" aria-live="polite">{msg}</p>

        <Callout tone="care" title="Si une situation est trop lourde" icon="heart" className="mt">
          Je n’ai pas à la noter en détail. Si l’émotion est très intense, je n’en reste pas seul(e) : j’en parle à mon thérapeute ou à mon médecin. <Link to="/aide">Quand demander de l’aide</Link>.
        </Callout>
      </Section>

      {rows.length > 0 && (
        <Section id="carnet-liste" eyebrow="Mon carnet" title="Toutes mes notes, de la plus récente à la plus ancienne">
          <div className="row noprint carnet-files">
            <button type="button" className="paper-csv" onClick={csv}><Icon name="download" size={18} />Exporter (.csv)</button>
            <PaperActions personal name="mon-carnet" source={() => ({ rows: sorted })} />
          </div>
          <div className="small muted noprint" role="status">
            {exported && <p className="mt">Fichier téléchargé. Je peux l’ouvrir dans un tableur ou l’apporter en séance.</p>}
          </div>
          <div className="carnet-wrap mt">
            <table className="carnet-t">
              <thead><tr><th scope="col">Jour</th>{C.colonnes.map((c) => <th scope="col" key={c}>{c}</th>)}<th scope="col"><span className="sr-only">Action</span></th></tr></thead>
              <tbody>
                {sorted.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Jour">{fmtDate(r.date)}</td>
                    <td data-label={isPaper(r) ? "Sur papier" : C.colonnes[0]} colSpan={isPaper(r) ? C.colonnes.length : 1}>{r.situation}
                      {r.exercice && !isPaper(r) && <div className="practice-entry">{r.exercice}</div>}
                      <FollowLink row={r} rows={rows} />
                      <MarkerLink row={r} />
                      {r.rendezVous && r.exercice && <AppointmentPrint text={r.exercice} />}
                      {r.suite && <div className="mt"><b>Et ensuite ?</b> {r.suite}</div>}
                    </td>
                    {!isPaper(r) && <>
                      <td data-label={C.colonnes[1]}>{r.emotion || "–"}</td>
                      <td data-label={C.colonnes[2]}>{r.voix || "–"}</td>
                      <td data-label={C.colonnes[3]}>{baseLabel(r.base) || "–"}</td>
                      <td data-label={C.colonnes[4]}>{r.fait || "–"}</td>
                      <td data-label={C.colonnes[5]} className="carnet-ad">
                        <textarea className="lx-champ" rows={2} aria-label={`${C.colonnes[5]}, ligne du ${fmtDate(r.date)}`} value={r.adulte} onChange={(e) => edit(r.id, "adulte", e.target.value)} placeholder="À compléter plus tard" />
                        <span className="print-only">{r.adulte || "–"}</span>
                      </td>
                    </>}
                    <td className="carnet-act noprint">
                      {del === r.id
                        ? <>{isMarker(r.suivi?.type) && <p>La correction en cours sera aussi effacée.</p>}
                          {r.suivi?.type === "autres" && <p>Le brouillon de la suite sera aussi effacé. Une suite déjà enregistrée restera dans le carnet.</p>}
                          <Button variant="danger" onClick={() => remove(r.id)}>Oui, supprimer</Button><Button variant="ghost" onClick={() => setDel("")}>Non</Button></>
                        : <Button variant="ghost" icon="trash" aria-label={`Supprimer la ligne du ${fmtDate(r.date)}`} onClick={() => setDel(r.id)}>Supprimer</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small muted mt"><Icon name="lock" size={14} /> Mon carnet reste dans ce navigateur. Je garde mes fichiers et mes feuilles dans un endroit privé.</p>
        </Section>
      )}

      <Section className={rows.length ? "alt" : ""}>
        <div className="stack" style={{ ["--gap" as string]: "1.2rem" }}>
          <Invite id="p8-carnet" prompt="Ce que j’ai remarqué en relisant mon carnet dimanche" hint={C.invite} placeholder="Ce qui revient, ce qui m’étonne…" />
          <Pro>{C.pro}</Pro>
        </div>
      </Section>
    </Page>
  );
}
