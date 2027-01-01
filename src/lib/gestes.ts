import { GESTES, type Practice, type Step } from "../data/gestes";
import { PIEGES, PROGRES } from "../data/reperes";
import { BILAN, SEMAINES } from "../data/semaines";
import { APPOINTMENT, AUTRES, FOLLOWUP } from "../data/autres";
import { schemaBySlug } from "../data/schemas";
import { carnet, notes, type CarnetRow } from "./state";
import { persisted } from "./store";
import { isMarker, markerPath, reviewPath, signPath, socialPath, trapPath, validWeek, weeklyPath, type Suivi } from "./semaines";

// Les réponses rejoignent les notes et la sauvegarde. La position et le minuteur
// sont propres à ce navigateur. Un compte à rebours ne redémarre pas à l'import.
export interface Clock { until: number; left: number }
type Cursor = { step: string; clock?: Clock };
export const cursors = persisted<Record<string, Cursor>>("gestes", {});
export const practicePath = (slug: string) => "/outils/gestes/" + slug;
export const appointmentPath = "/outils/rendez-vous";
// Le lien vers une préparation précise reste local, après le dièse.
export const followPath = (slug: string, id: string) => socialPath(slug) + "#suite-" + id;
export const directories = {
  moment: { title: "Un exercice par schéma", list: GESTES, path: practicePath },
  semaine: { title: "Au fil des semaines", list: SEMAINES, path: weeklyPath },
  piege: { title: "Les pièges à éviter", list: PIEGES, path: trapPath },
  progres: { title: "Les signes de progrès", list: PROGRES, path: signPath },
  autres: { title: "Avec les autres", list: AUTRES, path: socialPath },
};
export type DirectoryMode = keyof typeof directories;
export type Mode = DirectoryMode | "bilan" | "retour" | "rdv";
export function practiceFor(mode: Mode, slug: string): Practice {
  if (mode === "rdv") return APPOINTMENT;
  if (mode === "bilan") return BILAN;
  if (mode === "retour") return FOLLOWUP;
  return directories[mode].list[slug];
}

// Conserver les clés historiques des exercices immédiats et hebdomadaires.
export function scopeFor(mode: Mode, slug: string, ref?: string) {
  if (mode === "moment") return slug;
  if (mode === "rdv") return "rdv";
  return mode + "/" + slug + (ref ? "/" + ref : "");
}
export const answerKey = (scope: string, id: string) => "geste/" + scope + "/" + id;
export function practiceNote(key: string) {
  const parts = key.split("/");
  const [, group, schemaKey, ref] = parts;
  const mode = isMarker(group) || group === "rdv" || group === "semaine" || group === "bilan" || group === "autres" || group === "retour"
    ? group : "moment";
  const slug = mode === "moment" ? group : schemaKey;
  const schema = schemaBySlug(slug);
  if (mode !== "rdv" && !schema) return null;
  if (mode === "bilan" && !validWeek(ref)) return null;
  if (mode === "retour" && !/^\d+$/.test(ref)) return null;
  const editId = isMarker(mode) && parts.length === 5 ? ref : undefined;
  if (editId && !/^\d+$/.test(editId)) return null;
  const gesture = practiceFor(mode, slug);
  const step = gesture.steps.find((s) => key === answerKey(scopeFor(mode, slug, mode === "retour" || mode === "bilan" ? ref : editId), s.id));
  if (!step || step.kind === "timer") return null;
  const to = mode === "rdv" ? appointmentPath : mode === "bilan" ? reviewPath(slug, ref)
    : mode === "retour" ? followPath(slug, ref) : isMarker(mode) ? markerPath(mode, slug, editId) : directories[mode].path(slug);
  const suffix = mode === "bilan" ? " · " + schema?.name + " · " + ref : mode === "retour" ? " · " + schema?.name : "";
  return { label: gesture.title + suffix + " · " + step.label, to };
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

export function keepPractice(situation: string, answers: { label: string; value: string }[], date: string, detail: Suivi | "rdv", editId?: string) {
  const suivi = detail === "rdv" ? undefined : detail;
  const exercice = answers.map(({ label, value }) => label + " · " + value).join("\n");
  const id = editId ?? String(Date.now());
  carnet.set((rows) => {
    if (editId && suivi && isMarker(suivi.type)) {
      return rows.map((r) => r.id === editId && r.suivi?.slug === suivi.slug && r.suivi.type === suivi.type
        ? { ...r, date, exercice, situation, suivi } : r);
    }
    // Une suite par préparation, même si l'échange a eu lieu une autre semaine.
    if (suivi?.bilan || suivi?.type === "retour") {
      const old = rows.find((r) => r.suivi?.slug === suivi.slug && (suivi.bilan
        ? r.suivi.bilan && r.suivi.lundi === suivi.lundi
        : r.suivi.type === "retour" && r.suivi.origine === suivi.origine));
      if (old) return rows.map((r) => r === old ? { ...r, date: suivi.bilan ? r.date : date, exercice, suivi } : r);
    }
    const row: CarnetRow = {
      id, date, situation, exercice, suivi, rendezVous: detail === "rdv" || undefined,
      emotion: "", base: "", fait: "", adulte: "", voix: "",
    };
    return [...rows, row];
  });
  return id;
}
