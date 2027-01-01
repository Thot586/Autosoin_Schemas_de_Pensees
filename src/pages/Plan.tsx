import { ToolFields } from "../components/ToolFields";
import { PaperActions } from "../components/PaperActions";
import { paperTools, schemaSheet } from "../data/paperTools";
import { alignTool } from "../lib/anchors";
import { useState } from "react";
import { Page, Section, Callout, Invite, NextUp, Pro, Button } from "../components/ui";
import { Icon } from "../components/Icon";
import { ToolHead } from "../components/ToolBits";
import { CONTENT } from "../data/content";
import { SCHEMAS, schemaBySlug } from "../data/schemas";
import { monday, trackingPath, weeklyPath } from "../lib/semaines";
import { SEMAINES } from "../data/semaines";
import { carnet, plan, emptyPlan, retained, focusSchema, type Plan as PlanT } from "../lib/state";
import { buildIcs, downloadText, nextSunday, toDateInput } from "../lib/ics";
import { useLocation } from "../lib/router";
import { SaveBlock } from "../components/SaveBlock";

const C = CONTENT.p6.plan;
type LineId = "geste" | "quand" | "obstacle" | "soutien" | "recompense";

export default function PlanPage() {
  const p = plan.use();
  const kept = retained.use();
  const focus = focusSchema.use();
  // venue de la fin d'un schéma (?schema=…) : ce schéma est proposé tant que le plan n'a pas de geste
  const { search } = useLocation();
  const asked = new URLSearchParams(search).get("schema");
  const want = asked && schemaBySlug(asked) ? asked : null;
  const [picked, setPicked] = useState(false);
  const slug = (want && !picked && !p.geste ? want : p.slug) || focus || kept[0] || "";
  const s = slug ? schemaBySlug(slug) : undefined;
  const lastReview = carnet.use().filter((r) => r.suivi?.bilan && r.suivi.slug === slug)
    .sort((a, b) => b.suivi!.lundi.localeCompare(a.suivi!.lundi))[0]?.suivi;
  const suggestion = lastReview?.valeurs.suite;
  const other = want && !picked && p.geste && p.slug && p.slug !== want ? schemaBySlug(want) : undefined;
  const set = (k: keyof PlanT, v: string) => plan.set((x) => ({ ...x, [k]: v, slug: x.geste ? (x.slug || slug) : slug }));
  const sun = nextSunday();
  const [date, setDate] = useState(p.weekOf || toDateInput(sun));
  const [time, setTime] = useState("18:00");
  const [msg, setMsg] = useState("");
  const [confirm, setConfirm] = useState(false);

  const ics = () => {
    const [y, m, d] = date.split("-").map(Number);
    const [hh, mm] = time.split(":").map(Number);
    if (!y || !m || !d) { setMsg("Je choisis d’abord une date."); return; }
    const start = new Date(y, m - 1, d, hh || 18, mm || 0, 0);
    const desc = ["Bilan de ma semaine, cinq minutes.", ...C.bilan.questions, p.geste ? `Mon geste : ${p.geste}` : ""].filter(Boolean).join("\n");
    downloadText("bilan-de-ma-semaine.ics", "text/calendar", buildIcs({ title: "Bilan de ma semaine (5 minutes)", description: desc, start, minutes: 10 }));
    plan.set((x) => ({ ...x, weekOf: date }));
    setMsg("Fichier d’agenda téléchargé : je l’ouvre pour l’ajouter à mon agenda.");
  };

  return (
    <Page title="Mon plan pour la semaine" tone={s ? `b${s.base}` : undefined}>
      <ToolHead title="Mon plan pour la semaine" lead={C.chapeau} />

      <Section eyebrow="Le dimanche soir" title="Six lignes, un seul geste">
        {other && s && <Callout tone="care" title="Un seul schéma par semaine" icon="info"><p>Mon plan de cette semaine porte sur « {s.name} ». Pour travailler « {other.name} », je le choisis dans la première ligne : le geste actuel sera remplacé.</p></Callout>}
        <div className="plan" id="plan-print">
          <ToolFields model={schemaSheet("plan", s)} initial={!p.geste && suggestion ? 1 : 0}
            finish={<Button onClick={() => alignTool(document.querySelector('[data-tool="bilan"]'), true)}>Mon bilan</Button>}
            hint={(index) => <div className="noprint">
              <p className="hint">{C.lignes[index].aide}</p>
                {index === 1 && s && (
                  <div className="plan-sug">
                    <div className="row noprint">
                      <Button variant="soft" to={weeklyPath(slug)}>{SEMAINES[slug].title}</Button>
                      {!p.geste && suggestion && <Button variant="ghost" onClick={() => set("geste", suggestion)}>Reprendre le geste de mon dernier bilan</Button>}
                    </div>
                    <p className="small muted">Pistes de « {s.name} » (je peux en prendre une, puis la raccourcir) :</p>
                    <div className="plan-chips">{s.semaines.steps.map((st) => <button key={st.level} type="button" className="lx-touche lx-touche--petite choice-o" onClick={() => set("geste", st.text)}>{st.level}</button>)}</div>
                  </div>
                )}
            </div>}>
            <div className="field">
              <label htmlFor="pl-schema">{C.lignes[0].titre}</label>
              <select className="lx-champ" id="pl-schema" value={slug} onChange={(e) => {
                setPicked(true);
                plan.set((x) => ({ ...x, slug: e.target.value, geste: "" }));
              }}>
                <option value="">Je choisis…</option>
                {SCHEMAS.map((x) => <option key={x.slug} value={x.slug}>{x.name}{kept.includes(x.slug) ? " (gardé)" : ""}</option>)}
              </select>
            </div>
            {C.lignes.slice(1).map((l) => {
              const id = l.id as LineId;
              return (
                <div className="field" key={l.id}>
                  <label htmlFor={`pl-${l.id}`}>{l.titre}</label>
                  <textarea className="lx-champ" id={`pl-${l.id}`} rows={2} value={p[id]} onChange={(e) => set(id, e.target.value)} />
                </div>
              );
            })}
          </ToolFields>
          <div className="row noprint">
            <b>Mon plan rempli</b>
            <PaperActions personal name="mon-plan" source={() => ({ personal: {
              title: C.titre, format: "plan", drawing: "calendar",
              fields: C.lignes.map((l) => [l.titre, l.id === "schema" ? s?.name ?? "" : p[l.id as LineId]]),
            } })} />
          </div>
        </div>
      </Section>

      <Section className="alt" eyebrow={C.bilan.titre.split(" · ")[0]} title="Mon bilan, cinq minutes">
        {s && <div className="row noprint">
          <Button variant="soft" to={trackingPath(slug, monday())}>Relire mes essais et garder un bilan daté</Button>
        </div>}
        <div className="plan">
          <ToolFields model={{ ...paperTools.bilan, slug: s?.slug, section: s?.name ?? "Mes outils" }}
            finish={<PaperActions personal name="mon-bilan" compact source={() => ({ personal: {
              title: "Mon bilan de la semaine", drawing: "calendar",
              fields: [["Ce qui s’est passé", p.bilanQu], ["Ce que je garde ou change", p.bilanGarde]],
            } })} />}>
            <div className="field">
              <label htmlFor="pl-bq">{C.bilan.questions[0]} {C.bilan.questions[1]}</label>
              <textarea className="lx-champ" id="pl-bq" rows={3} value={p.bilanQu} onChange={(e) => set("bilanQu", e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="pl-bg">{C.bilan.questions[2]}</label>
              <textarea className="lx-champ" id="pl-bg" rows={3} value={p.bilanGarde} onChange={(e) => set("bilanGarde", e.target.value)} />
            </div>
          </ToolFields>
          <p className="small muted"><Icon name="info" size={14} /> {C.bilan.pied}</p>
        </div>

        <div className="lx-carte ics mt">
          <h3><Icon name="calendar" size={22} /> Un rappel pour mon bilan</h3>
          <p className="small muted">Je choisis le jour et l’heure : le fichier se crée sur mon appareil et s’ouvre dans mon agenda (Google, Apple, Outlook…). Rien n’est envoyé nulle part.</p>
          <div className="ics-f">
            <div className="field"><label htmlFor="pl-date">Jour du bilan</label><input className="lx-champ" id="pl-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="field"><label htmlFor="pl-time">Heure</label><input className="lx-champ" id="pl-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
          </div>
          <div className="row">
            <Button icon="download" onClick={ics}>Ajouter à mon agenda (.ics)</Button>
            {!confirm ? <Button variant="ghost" icon="trash" onClick={() => setConfirm(true)}>Nouvelle semaine</Button>
              : <><Button variant="danger" onClick={() => { plan.set({ ...emptyPlan }); setConfirm(false); setMsg("Plan effacé : je peux en écrire un nouveau."); }}>Oui, effacer ce plan</Button><Button variant="ghost" onClick={() => setConfirm(false)}>Annuler</Button></>}
          </div>
          <p className="small muted" role="status" aria-live="polite">{msg}</p>
        </div>
        {(p.bilanQu.trim() || p.bilanGarde.trim()) && <SaveBlock className="mt" />}

        <div className="mt stack" style={{ ["--gap" as string]: "1.2rem" }}>
          <Callout tone="care" title="Un écart n’efface rien" icon="heart">{C.bilan.pied}</Callout>
          <Invite id="p6-plan" prompt="Ce que je garde de cette semaine" hint="Le bilan se refait seul(e) le dimanche suivant, cinq minutes, puis je réécris le plan de la semaine." />
          <Pro>{C.pro}</Pro>
        </div>
      </Section>

      <Section>
        <NextUp to="/schemas" label="Mes schémas, un par un" hint="Pour chaque schéma : le comprendre, dans le moment, au fil des semaines." eyebrow="Pour choisir mon geste" />
      </Section>
    </Page>
  );
}
