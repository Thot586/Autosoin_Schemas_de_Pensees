import { GESTES } from "../data/gestes";
import { schemaBySlug } from "../data/schemas";
import { carnet, notes } from "./state";
import { persisted } from "./store";

// Les réponses rejoignent les notes et la sauvegarde. La position et le minuteur
// sont propres à ce navigateur. Un compte à rebours ne redémarre pas à l'import.
export interface Clock { until: number; left: number }
type Cursor = { step: string; clock?: Clock };
export const cursors = persisted<Record<string, Cursor>>("gestes", {});
export const practicePath = (slug: string) => "/outils/gestes/" + slug;
export const answerKey = (slug: string, id: string) => "geste/" + slug + "/" + id;
export function practiceNote(key: string) {
  const [, slug, id] = key.split("/");
  const gesture = schemaBySlug(slug) && GESTES[slug];
  const step = gesture?.steps.find((s) => s.id === id);
  return gesture && step && step.kind !== "timer"
    ? { label: gesture.title + " · " + step.label, to: practicePath(slug) }
    : null;
}

export function forgetPractice(slug: string) {
  notes.set((n) => {
    const rest = { ...n };
    for (const step of GESTES[slug].steps) delete rest[answerKey(slug, step.id)];
    return rest;
  });
  cursors.set((c) => {
    const rest = { ...c };
    delete rest[slug];
    return rest;
  });
}

export function keepPractice(slug: string, answers: { label: string; value: string }[]) {
  if (!answers.length) return;
  const d = new Date();
  const date = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  // Une phrase préparée n'est ni un acte ni une suite observée.
  const exercice = answers.map(({ label, value }) => label + " · " + value).join("\n");
  carnet.set((rows) => [...rows, {
    id: String(d.getTime()), date, situation: GESTES[slug].title, exercice,
    emotion: "", base: "", fait: "", adulte: "", voix: "",
  }]);
  forgetPractice(slug);
}
