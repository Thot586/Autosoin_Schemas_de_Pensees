import { PaperButton } from "../components/PaperModel";
import { luma } from "../lib/paper";
import { useRef, useState } from "react";
import { ToolHead } from "../components/ToolBits";
import { Button, Page, Section, Tabs, Term, tabPanelProps } from "../components/ui";
import { alignTool } from "../lib/anchors";
import { Link } from "../lib/router";
import { FAITS_CHAMPS as keys, noterSuite, notes, useReducedMotion } from "../lib/state";

type Moment = "avant" | "apres";
const tabs: { id: Moment; label: string }[] = [{ id: "avant", label: "Au début" }, { id: "apres", label: "Plus tard" }];

export default function Faits() {
  const draft = notes.use();
  const [situation, pensee, suite] = keys.map((k) => draft[k] || "");
  const [step, setStep] = useState<Moment>(suite ? "apres" : "avant");
  const [saved, setSaved] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const before = step === "avant";
  const ready = !!(situation.trim() && pensee.trim());
  const go = (next: Moment) => {
    setStep(next);
    setConfirm(false);
    requestAnimationFrame(() => {
      const current = box.current;
      current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"], [role="status"]')?.focus({ preventScroll: true });
      alignTool(current, calm);
    });
  };
  const clearDraft = () => {
    notes.set((n) => {
      const rest = { ...n };
      for (const key of keys) delete rest[key];
      return rest;
    });
    setConfirm(false);
  };
  const save = () => {
    if (!ready || !suite.trim()) return;
    noterSuite(situation, suite, pensee);
    clearDraft();
    setSaved(true);
    go("avant");
  };
  const field = (index: 0 | 1 | 2, label: string, example: string, readOnly = false) => {
    const key = keys[index];
    return (
      <div className="field" key={key}>
        <label htmlFor={key}>{label}</label>
        <textarea id={key} className="lx-champ" rows={2} placeholder={example} value={draft[key] || ""} readOnly={readOnly}
          onChange={(e) => {
            const value = e.target.value;
            notes.set((n) => ({ ...n, [key]: value }));
            setConfirm(false);
          }} />
      </div>
    );
  };
  return (
    <Page title="Les faits et mes pensées">
      <ToolHead title="Les faits et mes pensées">
        <p>Mon amie tarde à répondre. C’est un fait.</p>
        <p>Je me dis « Elle ne veut plus me voir ». C’est mon <Term id="interpretation">interprétation</Term>.</p>
      </ToolHead>
      <Section className="pause-practice" title="Qu’est-ce que je sais vraiment ?"
        lead="Je note ce que j’observe et ce que j’imagine. Plus tard, je compare avec la suite.">
        <p className="tool-hint" id="faits-consigne">Je choisis une situation du quotidien, sans danger.</p>
        <div id="exercice" data-align-tool="" aria-describedby="faits-consigne" role="group" aria-label="Les faits et mes pensées" className="lx-carte pz facts" ref={box}>
          {saved ? (
            <div className="stack">
              <p role="status" tabIndex={-1}>J’ai gardé ma comparaison dans <Link to="/outils/carnet#carnet-liste">mon carnet</Link>.</p>
              <Button variant="soft" onClick={() => { setSaved(false); go("avant"); }}>Autre situation</Button>
            </div>
          ) : (
            <>
              <Tabs<Moment> idBase="faits" label="Le moment" tabs={tabs} value={step} onChange={go} />
              <div {...tabPanelProps("faits", step)} className="pz-panel">
                {!before && !ready ? (
                  <><p>Je commence par le fait et la pensée qui me vient.</p>
                    <Button variant="soft" onClick={() => go("avant")}>Remplir « Au début »</Button></>
                ) : (
                  <>
                    <div className="pz-form">
                      {before ? field(0, "Ce que je sais", "Mon amie n’a pas répondu.") : field(1, "Ce que j’imaginais", "", true)}
                      {before ? field(1, "Ce que j’imagine", "Elle ne veut plus me voir.") : field(2, "Ce qui s’est passé", "Elle a répondu après sa réunion.")}
                    </div>
                    <div className="facts-actions">
                      <PaperButton model={luma} />
                      <div className="pz-nav">
                        {before
                          ? <Button disabled={!ready} onClick={() => go("apres")}>Je compare</Button>
                          : <Button disabled={!suite.trim()} onClick={save}>Garder au carnet</Button>}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>
        {!saved && <p className="small muted mt">Mon brouillon reste dans ce navigateur. Je peux revenir plus tard.</p>}
        {(situation || pensee || suite) && (confirm
          ? <div className="row"><Button variant="danger" onClick={() => { clearDraft(); go("avant"); }}>Oui, effacer le brouillon</Button>
              <Button variant="ghost" onClick={() => setConfirm(false)}>Annuler</Button></div>
          : <Button variant="ghost" onClick={() => setConfirm(true)}>Effacer le brouillon</Button>)}
      </Section>
      <Section className="alt" title="Et si je ne sais toujours pas ?">
        <p>Je peux laisser la suite en attente. Mon amie travaille peut-être. Je ne connais pas encore la raison de son silence.</p>
        <p>Si ma crainte se confirme, je peux en parler à une personne de confiance. Si je me sens en danger, <Link to="/aide">je cherche de l’aide</Link>.</p>
        <p>Si l’émotion monte, <Link to="/outils/pause">je fais une pause</Link>.</p>
      </Section>
    </Page>
  );
}
