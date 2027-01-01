import { GESTES, type Step } from "../data/gestes";
import { BILAN, SEMAINES } from "../data/semaines";
import { schemaBySlug } from "../data/schemas";
import { carnet, notes, type CarnetRow } from "./state";
import { persisted } from "./store";
import { reviewPath, today, validWeek, weeklyPath, type Suivi } from "./semaines";

// Les réponses rejoignent les notes et la sauvegarde. La position et le minuteur
// sont propres à ce navigateur. Un compte à rebours ne redémarre pas à l'import.
export interface Clock { until: number; left: number }
type Cursor = { step: string; clock?: Clock };
export const cursors = persisted<Record<string, Cursor>>("gestes", {});
export const practicePath = (slug: string) => "/outils/gestes/" + slug;
export const scopeFor = (slug: string, weekly: boolean, du?: string) =>
  du ? "bilan/" + slug + "/" + du : weekly ? "semaine/" + slug : slug;
export const answerKey = (scope: string, id: string) => "geste/" + scope + "/" + id;
export function practiceNote(key: string) {
  const parts = key.split("/");
  const weekly = parts[1] === "semaine", bilan = parts[1] === "bilan";
  const slug = parts[weekly || bilan ? 2 : 1];
  const schema = schemaBySlug(slug);
  if (!schema || (bilan && !validWeek(parts[3]))) return null;
  const gesture = bilan ? BILAN : weekly ? SEMAINES[slug] : GESTES[slug];
  const step = gesture.steps.find((s) => s.id === parts[parts.length - 1]);
  const to = bilan ? reviewPath(slug, parts[3]) : weekly ? weeklyPath(slug) : practicePath(slug);
  const title = bilan ? gesture.title + " · " + schema.name + " · " + parts[3] : gesture.title;
  return step && step.kind !== "timer" ? { label: title + " · " + step.label, to } : null;
}

export function forgetPractice(scope: string, steps: Step[]) {
  notes.set((n) => {
    const rest = { ...n };
    for (const step of steps) delete rest[answerKey(scope, step.id)];
    return rest;
  });
  cursors.set((c) => {
    const rest = { ...c };
    delete rest[scope];
    return rest;
  });
}

export function keepPractice(situation: string, answers: { label: string; value: string }[], date = today(), suivi?: Suivi) {
  if (!answers.length) return;
  // Une phrase préparée n'est ni un acte ni une suite observée.
  const exercice = answers.map(({ label, value }) => label + " · " + value).join("\n");
  carnet.set((rows) => {
    if (suivi?.bilan) {
      const old = rows.find((r) => r.suivi?.bilan && r.suivi.slug === suivi.slug && r.suivi.lundi === suivi.lundi);
      if (old) return rows.map((r) => r === old ? { ...r, exercice, suivi } : r);
    }
    const row: CarnetRow = {
      id: String(Date.now()), date, situation, exercice, suivi,
      emotion: "", base: "", fait: "", adulte: "", voix: "",
    };
    return [...rows, row];
  });
}
