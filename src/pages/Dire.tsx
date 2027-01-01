import { ToolFields } from "../components/ToolFields";
import { PaperActions } from "../components/PaperActions";
import { conversationSheet } from "../data/paperTools";
import { useState } from "react";
import { Button, Page, Section, Reveal, Callout, Invite, NextUp, Pro, Tabs, tabPanelProps, Term } from "../components/ui";
import { Icon } from "../components/Icon";
import { ToolHead } from "../components/ToolBits";
import { CONTENT } from "../data/content";
import { Link, useLocation } from "../lib/router";
import { noterSuite, notes } from "../lib/state";

const C = CONTENT.p6.dire;
type Sid = "chef" | "partenaire" | "proche";
const TABL: Record<Sid, string> = { chef: "Mon chef", partenaire: "Mon (ma) partenaire", proche: "Un ami, un proche" };
const LABELS = ["Je demande un moment", "Je décris le fait et mon ressenti", "Je fais ma demande", "Je conclus ensemble"];

export default function Dire() {
  const { search } = useLocation();
  const initial = new URLSearchParams(search).get("avec");
  const [sid, setSid] = useState<Sid>(initial === "proche" || initial === "partenaire" ? initial : "chef");
  const [saved, setSaved] = useState<Sid>();
  const sit = C.situations.find((s) => s.id === sid)!;
  const n = notes.use();
  const outcomeKey = `dire-suite-${sid}`;
  const outcome = n[outcomeKey] || "";
  const save = () => {
    if (!outcome.trim()) return;
    noterSuite(`Discussion ${sit.titre.toLowerCase()}`, outcome);
    notes.set((all) => {
      const remaining = { ...all };
      delete remaining[outcomeKey];
      return remaining;
    });
    setSaved(sid);
  };
  const key = (i: number) => `dire-${sid}-${i}`;
  const [spoken, setSpoken] = useState<Record<string, boolean>>({});
  return (
    <Page title="Dire ce qui ne va pas">
      <ToolHead title="Dire ce qui ne va pas, sans attaquer" lead={C.chapeau} />

      <Section eyebrow="Quatre temps" title="La méthode, en bref" lead={<>Inspirée de la méthode <Term id="desc">DESC</Term> : décrire, exprimer, spécifier, conclure.</>}>
        <ol className="desc">
          {C.temps.map((t, i) => (
            <Reveal as="li" key={t.titre} delay={i * 90} className="lx-carte desc-i">
              <span className="lx-medaillon badge-n">{i + 1}</span>
              <div><h3>{t.titre}</h3><p>{t.texte}</p></div>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section className="alt" eyebrow="Trois situations" title="Je choisis la mienne" lead="Les phrases sont des exemples : je les réécris avec mes mots, je les lis à voix haute, puis je choisis un moment calme.">
        <Tabs<Sid> idBase="dire" label="Situations" value={sid} onChange={setSid} tabs={C.situations.map((s) => ({ id: s.id as Sid, label: TABL[s.id as Sid] }))} />
        <div {...tabPanelProps("dire", sid)} key={sid} className="dire-panel">
          <p className="lead dire-ctx">{sit.contexte}</p>
          <Callout tone="alert" title="Si je me sens en danger" icon="phone">
            J’ai peur de l’autre ou je suis sous son <Term id="emprise">emprise</Term> ? Je ne mène pas cette discussion seul(e). <Link to="/aide">Je demande de l’aide</Link>.
          </Callout>
          <ToolFields model={conversationSheet(sid)} hint={(i) => (
            <p className="quote dire-q">« {sit.phrases[i]} »</p>
          )} finish={<PaperActions personal name="mes-phrases" compact source={() => ({ personal: {
            title: sit.titre, drawing: "cards",
            fields: LABELS.map((label, i) => [label, n[key(i)] || ""]),
          } })} />}>
            {sit.phrases.map((_, i) => {
              const k = key(i);
              const mine = n[k] || "";
              return (
                <div key={k} className="dire-write">
                  <div className="field">
                    <label htmlFor={`m-${k}`}>{LABELS[i]}</label>
                    <textarea className="lx-champ" id={`m-${k}`} rows={2} value={mine} placeholder="Ma version…" onChange={(e) => notes.set((x) => ({ ...x, [k]: e.target.value }))} />
                  </div>
                  <span className="case"><input id={`lu-${k}`} type="checkbox" checked={!!spoken[k]} onChange={(e) => setSpoken((x) => ({ ...x, [k]: e.target.checked }))} /><label className="lx-choix check" htmlFor={`lu-${k}`}><span className="case-box" aria-hidden="true"><Icon name="check" size={18} /></span>Lu à voix haute</label></span>
                </div>
              );
            })}
          </ToolFields>
          <div className="lx-carte pz mt dire-outcome">
            <h3>Après la discussion</h3>
            <div className="field">
              <label htmlFor="dire-suite">Que s’est-il passé {sit.titre.toLowerCase()} ?</label>
              <textarea className="lx-champ" id="dire-suite" rows={2} placeholder="Nous avons fixé un autre rendez-vous."
                value={outcome} onChange={(e) => {
                  const value = e.target.value;
                  notes.set((all) => ({ ...all, [outcomeKey]: value }));
                  setSaved(undefined);
                }} />
            </div>
            <div className="pz-nav mt">
              <Button variant="soft" disabled={!outcome.trim()} onClick={save}>Garder au carnet</Button>
            </div>
          </div>
          <p className="small muted mt" role="status">{saved === sid
            ? <>Discussion notée dans <Link to="/outils/carnet#carnet-liste">mon carnet</Link>.</>
            : "Mon brouillon reste dans ce navigateur."}</p>
        </div>
        <div className="mt stack" style={{ ["--gap" as string]: "1.2rem" }}>
          <Reveal>
            <div className="card">
              <h3>{C.repetition.titre}</h3>
              <p>{C.repetition.texte}</p>
              <p className="mb0"><Icon name="pencil" size={16} /> <b>À faire :</b> {C.repetition.faire}</p>
            </div>
          </Reveal>
          <Invite id="p6-dire" prompt="Choisir une seule situation, puis un moment calme" hint={C.invite} placeholder="J’en parlerai à… le…" />
          <Pro>{C.pro}</Pro>
        </div>
      </Section>

      <Section>
        <NextUp to="/outils/plan" label="Mon plan pour la semaine" hint="Un schéma, un geste, un moment. Bilan le dimanche." eyebrow="Outil suivant" />
      </Section>
    </Page>
  );
}
