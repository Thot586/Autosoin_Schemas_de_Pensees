import { PaperButton } from "../components/PaperModel";
import { paperTools } from "../data/paperTools";
import { useCallback, useRef, useState } from "react";
import { Page, Section, Reveal, Callout, Invite, NextUp, Pro, Button, Quote } from "../components/ui";
import { Icon } from "../components/Icon";
import { ToolHead } from "../components/ToolBits";
import { Link } from "../lib/router";
import { CONTENT } from "../data/content";
import { alignTool } from "../lib/anchors";
import { cartes, carnet, useReducedMotion } from "../lib/state";
import { Breathing, BreathingNote } from "../components/Breathing";

const C = CONTENT.p6.pause;
export default function Pause() {
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState(5);
  const [touched, setTouched] = useState(false);
  const [voix, setVoix] = useState("");
  const [geste, setGeste] = useState("");
  const [saved, setSaved] = useState(false);
  const [breathDone, setBreathDone] = useState(false);
  const cs = cartes.use();
  const gestes = Object.values(cs).map((c) => c.geste).filter(Boolean);
  const onDone = useCallback(() => setBreathDone(true), []);
  const stepsRef = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const go = (n: number) => {
    setStep(n);
    requestAnimationFrame(() => alignTool(stepsRef.current, calm));
  };
  const addToCarnet = () => {
    const d = new Date();
    carnet.set((x) => [...x, { id: String(Date.now()), date: d.toISOString().slice(0, 10), situation: "", emotion: touched ? `${level}/10` : "", voix, base: "", fait: geste, adulte: "" }]);
    setSaved(true);
  };
  return (
    <Page title="La pause en trois temps">
      <ToolHead title={C.titre} lead={C.resume} />

      <Section className="pause-practice" eyebrow="Je m’exerce quand je suis calme" title={<span className="paper-heading">La pause en pratique<PaperButton model={paperTools.pause} /></span>} lead={C.etapes[step].texte}>
        <div ref={stepsRef} className="lx-carte pz" data-step={step}>
          <ol className="lx-plateau pz-steps" aria-label="Les trois temps">
            {C.etapes.map((e, i) => (
              <li key={e.mot}><button type="button" className={`lx-onglet ${i === step ? "is-on" : i < step ? "is-done" : ""}`} aria-current={i === step ? "step" : undefined} onClick={() => go(i)}><span>{i < step ? <Icon name="check" size={16} /> : i + 1}</span>{e.mot}</button></li>
            ))}
          </ol>
          <div className="pz-panel" key={step}>
            {step === 0 && <Breathing onDone={onDone} next={
              <Button variant={breathDone ? "primary" : "soft"} iconRight="arrowRight" onClick={() => go(1)}>Nommer</Button>
            } />}
            {step === 1 && (
              <div className="pz-form">
                <div className="field">
                  <label htmlFor="pz-level">Force de l’émotion <b className="pz-n">{touched ? level : "…"}</b></label>
                  <input id="pz-level" type="range" min={0} max={10} step={1} value={level} onChange={(e) => { setLevel(Number(e.target.value)); setTouched(true); setSaved(false); }} className="age-range" aria-valuetext={touched ? `${level} sur 10` : "pas encore choisi"} />
                  <div className="age-scale" aria-hidden="true"><span>0 · calme</span><span>10 · intense</span></div>
                </div>
                <div className="field">
                  <label htmlFor="pz-voix">Ma pensée</label>
                  <input className="lx-champ" id="pz-voix" type="text" value={voix} onChange={(e) => { setVoix(e.target.value); setSaved(false); }} placeholder="Je crains de décevoir." />
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="pz-form">
                <div className="field">
                  <label htmlFor="pz-geste">Que puis-je faire maintenant ?</label>
                  <input className="lx-champ" id="pz-geste" type="text" value={geste} onChange={(e) => { setGeste(e.target.value); setSaved(false); }} placeholder="Attendre avant de répondre" />
                </div>
              </div>
            )}
            {step > 0 && <div className="pz-nav">
              <Button variant="ghost" icon="arrowLeft" onClick={() => go(step - 1)}>Précédent</Button>
              {step === 1 && <Button iconRight="arrowRight" onClick={() => go(2)}>Choisir</Button>}
              {step === 2 && <Button onClick={addToCarnet} disabled={saved || !(geste || voix || touched)}>{saved ? "Noté" : "Noter au carnet"}</Button>}
            </div>}
          </div>
        </div>
        {step === 0 && <BreathingNote />}
        {step === 1 && <p className="small muted mt">Ce que je note reste sur cet appareil.</p>}
        {step === 2 && (
          <div className="pz-form mt">
            {gestes.length > 0 ? (
              <div><p className="small muted">Les gestes de mes cartes-mémo</p><div className="choice">{gestes.map((g, i) => <button key={i} type="button" className="lx-touche lx-touche--petite choice-o" onClick={() => { setGeste(g); setSaved(false); }}>{g}</button>)}</div></div>
            ) : <p className="small muted">Je peux <Link to="/outils/carte-memo">préparer une carte-mémo</Link> pour retrouver cette réponse.</p>}
            {(geste || voix || touched) && (
              <div className="pz-sum">
                <p className="eyebrow">Ma pause</p>
                {touched && <p>Intensité de mon émotion · {level}/10</p>}
                {voix && <p>Ma pensée · {voix}</p>}
                {geste && <p>Mon choix · {geste}</p>}
              </div>
            )}
          </div>
        )}
        <Reveal><Callout tone="care" className="mt" title="Si l’émotion déborde">Si une émotion déborde et ne redescend pas, je ne reste pas seul(e) : voir <Link to="/aide">« Quand demander de l’aide »</Link>.</Callout></Reveal>
      </Section>

      <Section className="alt" eyebrow="Un exemple" title="Au travail, devant l’équipe">
        <Reveal><Quote tone="brand">{C.exemple.replace(/^Exemple\s?:\s?/, "")}</Quote></Reveal>
        <div className="mt stack" style={{ ["--gap" as string]: "1.2rem" }}>
          <Invite id="p6-pause" prompt="Qu’ai-je remarqué pendant ma pause ?" hint={C.invite} placeholder="Ce que j’ai remarqué en m’exerçant…" />
          <Pro>{C.pro}</Pro>
        </div>
      </Section>

      <Section>
        <NextUp to="/outils/dire" label="Dire ce qui ne va pas, sans attaquer" hint="Même méthode, trois situations." eyebrow="Outil suivant" />
      </Section>
    </Page>
  );
}
