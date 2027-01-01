import { Children, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { alignTool } from "../lib/anchors";
import { useReducedMotion } from "../lib/state";
import type { PaperModel } from "../lib/paper";
import { PaperButton } from "./PaperModel";
import { Button } from "./ui";

// Conserver les champs montés pour la validation du formulaire et l’impression
// du navigateur. Les explications longues restent hors de l’étape à aligner.
export function ToolFields({ children, model, action, initial = 0, hint, finish, blocked }: {
  children: ReactNode; model: PaperModel; action?: ReactNode; initial?: number;
  hint?: (index: number) => ReactNode; finish?: ReactNode; blocked?: (index: number) => boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(initial);
  const calm = useReducedMotion();
  const steps = Children.toArray(children);
  const last = useRef(initial);
  useLayoutEffect(() => {
    if (last.current === index) return;
    last.current = index;
    box.current?.querySelector<HTMLElement>(".tool-current")?.focus({ preventScroll: true });
    alignTool(box.current, calm);
  }, [index, calm]);
  return <>
    <div ref={box} className="lx-carte pz tool-fields" data-tool={model.tool}>
      <div className="practice-count noprint">
        <span aria-live="polite">Étape {index + 1} sur {steps.length}</span>
        <PaperButton model={model} />
      </div>
      {steps.map((el, i) => <div key={i} className={index === i ? "tool-current" : "tool-other"}
        tabIndex={-1}>{el}</div>)}
      <div className="pz-nav noprint">
        <Button className="tool-prev" variant="ghost" aria-label="Étape précédente" disabled={!index} onClick={() => setIndex(index - 1)} icon="arrowLeft">Retour</Button>
        {action}
        {index + 1 < steps.length
          ? <Button className="tool-next" disabled={blocked?.(index)} onClick={() => setIndex(index + 1)}>Suite</Button>
          : finish}
      </div>
    </div>
    {hint?.(index)}
  </>;
}
