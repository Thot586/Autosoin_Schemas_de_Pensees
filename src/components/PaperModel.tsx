import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { pen, sketch } from "../data/paperDrawings";
import { markPaper, type PaperModel } from "../lib/paper";
import { monday, today, trackingPath, validDay } from "../lib/semaines";
import { Button } from "./ui";
import { Icon } from "./Icon";
import { PaperActions } from "./PaperActions";

function Drawing({ model }: { model: PaperModel }) {
  return <svg viewBox="0 0 120 100" aria-hidden="true" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round">
    {sketch(model.drawing).map(([d, fill, stroke = pen], i) => <path key={i} d={d} fill={fill ?? "none"} stroke={stroke} />)}
  </svg>;
}

function ModelDialog({ model, close, day }: { model: PaperModel; close: () => void; day: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(-1);
  const [pages, setPages] = useState(() => model.lines.map((_, i) => i));
  const [date, setDate] = useState(day);
  const [stage, setStage] = useState<"read" | "date" | "saved">("read");
  const part = Math.max(0, pages.filter((n) => n <= index).length - 1);
  const start = pages[part], end = pages[part + 1] ?? model.lines.length;
  const last = end === model.lines.length;
  useLayoutEffect(() => {
    const d = dialog.current!;
    d.showModal();
    d.focus({ preventScroll: true });
    document.documentElement.classList.add("is-locked");
    return () => { document.documentElement.classList.remove("is-locked"); d.close(); };
  }, []);
  // Conserver la ligne en cours à la rotation. Les exemples complets tiennent
  // ensemble dès que possible, sans réduire les caractères pour gagner de la place.
  useLayoutEffect(() => {
    const el = body.current;
    if (!el || stage !== "read") return;
    const frame = el.parentElement!;
    const intro = frame.querySelector<HTMLElement>(".paper-intro")!;
    const items = Array.from(el.querySelectorAll<HTMLElement>(".paper-line"));
    const measure = () => {
      // En portrait très court, le matériel a sa propre étape. On calcule la
      // place disponible indépendamment de la page visible, y compris au retour.
      const narrow = getComputedStyle(frame).gridTemplateColumns.split(" ").length === 1;
      const gap = parseFloat(getComputedStyle(frame).rowGap);
      const full = frame.lastElementChild!.getBoundingClientRect().top - frame.firstElementChild!.getBoundingClientRect().bottom - gap * 2;
      const available = narrow ? full - intro.offsetHeight - gap : el.clientHeight;
      const separate = narrow && items.some((line) => line.offsetHeight > available - 2);
      const starts = separate ? [-1, 0] : [0];
      let h = 0;
      items.forEach((item, i) => {
        if (h && h + item.offsetHeight > (separate ? full : available) - 2) { starts.push(i); h = 0; }
        h += item.offsetHeight;
      });
      setPages((p) => p.join() === starts.join() ? p : starts);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(intro);
    items.forEach((item) => observer.observe(item));
    measure();
    return () => observer.disconnect();
  }, [stage]);
  const save = () => {
    if (!validDay(date)) return;
    markPaper(model, date);
    setStage("saved");
  };
  const back = () => {
    if (stage === "date") setStage("read");
    else if (part > 0) setIndex(pages[part - 1]);
    else close();
  };
  return createPortal(
    <dialog ref={dialog} className="paper-modal" onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === dialog.current) close(); }} aria-label={"Sur papier · " + model.title}>
      <div className="paper-frame" data-split={stage === "read" && pages[0] === -1}>
        <div className="paper-toolbar">
          <strong>Sur papier</strong>
          <PaperActions compact source={() => ({ models: [model] })} name={model.slug ? "fiche-" + model.slug + "-" + model.mode : "carnet-de-luma"} />
          <button type="button" aria-label="Fermer et revenir à l’exercice" title="Fermer" onClick={close}><Icon name="close" /></button>
        </div>
        {stage === "read" ? <>
          <div className="paper-intro" aria-hidden={pages[0] === -1 && start !== -1}>
            <Drawing model={model} />
            <div><h2>{model.title}</h2><p>{model.material}</p></div>
          </div>
          <div ref={body} className="paper-leaf" aria-live="polite" aria-hidden={start === -1}>
            {model.lines.map((line, i) => <div key={i} className="paper-line" aria-hidden={i < start || i >= end}>
              <b><span>{i + 1}</span> {line.question}</b>
              <p><small>{model.slug ? "Exemple" : "Luma"}</small> {line.example}</p>
            </div>)}
          </div>
          <div className="paper-nav">
            <button type="button" onClick={back} aria-label={part ? "Exemple précédent" : "Revenir à l’exercice"}><Icon name="arrowLeft" /></button>
            <span>{pages.length > 1 ? (part + 1) + " / " + pages.length : "À moi d’essayer"}</span>
            <Button className="paper-next" onClick={() => last ? setStage("date") : setIndex(end)}>{last ? "J’ai fini" : "Suite"}</Button>
          </div>
        </> : stage === "date" ? <>
          <div className="paper-summary">
            <h2>Exercice fait sur papier</h2>
            {validDay(date)
              ? <p>Je peux garder la date et le titre. Mes réponses restent sur papier.</p>
              : <p role="alert">Je choisis aujourd’hui ou un jour passé.</p>}
            <label>Jour de l’exercice<input className="lx-champ" type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} /></label>
          </div>
          <div className="paper-nav">
            <button type="button" onClick={back} aria-label="Revoir le modèle"><Icon name="arrowLeft" /></button>
            <Button className="paper-save" disabled={!validDay(date)} onClick={save}>Garder la date</Button>
          </div>
        </> : <div className="paper-summary">
          <Drawing model={model} />
          <h2 role="status">Date gardée au carnet</h2>
          <p>Je range ma feuille dans un endroit privé.</p>
          <Button to={model.slug ? trackingPath(model.slug, monday(date)) : "/outils/carnet#carnet-liste"}>Mon carnet</Button>
        </div>}
      </div>
    </dialog>, document.body);
}

export function PaperButton({ model, day = today() }: { model: PaperModel; day?: string }) {
  const [open, setOpen] = useState(false);
  return <>
    <button className="paper-trigger" type="button" aria-haspopup="dialog" aria-label="Voir le modèle sur papier" onClick={() => setOpen(true)}>
      <Icon name="pencil" size={18} />Sur papier
    </button>
    {open && <ModelDialog model={model} day={day} close={() => setOpen(false)} />}
  </>;
}
