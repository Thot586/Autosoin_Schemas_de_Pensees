import { NO_SIGN, UNSURE } from "../data/reperes";
import { toDateInput } from "./ics";
import type { CarnetRow } from "./state";

export type MarkerMode = "piege" | "progres";
export const isMarker = (type?: unknown): type is MarkerMode => type === "piege" || type === "progres";
export const trapPath = (slug: string) => "/outils/pieges/" + slug;
export const signPath = (slug: string) => "/outils/progres/" + slug;
export const markerPath = (mode: MarkerMode, slug: string, id?: string) =>
  (mode === "piege" ? trapPath : signPath)(slug) + (id ? "#note-" + id : "");

export interface Suivi {
  slug: string;
  lundi: string;
  bilan: boolean;
  // Sans type, il s’agit d’un essai hebdomadaire ou de son bilan.
  type?: "moment" | "autres" | "retour" | "papier" | MarkerMode;
  origine?: string;
  valeurs: Record<string, string>;
}

export function noteType(s: Suivi) {
  if (s.bilan) return "Bilan";
  if (s.type === "papier") return "Sur papier";
  if (s.type === "moment") return "Dans le moment";
  if (s.type === "autres") return "Préparation";
  if (s.type === "retour") return "Suite";
  if (s.type === "piege") return s.valeurs.choix === UNSURE ? "Piège à préciser" : "Piège repéré";
  if (s.type === "progres") return s.valeurs.choix === NO_SIGN ? "Aucun signe clair" : "Signe de progrès";
  return "Essai";
}

// Midi local garde le jour choisi même aux changements d'heure.
export const today = () => toDateInput(new Date());
export const localDay = (day: string) => new Date(day + "T12:00:00");
export function validDay(day: string) {
  return /^[1-9]\d{3}-\d{2}-\d{2}$/.test(day) && day <= today() && toDateInput(localDay(day)) === day;
}
export function shiftDay(day: string, delta: number) {
  const d = localDay(day);
  d.setDate(d.getDate() + delta);
  return toDateInput(d);
}
export const monday = (day = today()) => shiftDay(day, -((localDay(day).getDay() + 6) % 7));
export const validWeek = (day: string) => validDay(day) && monday(day) === day;
export function weekLabel(day: string) {
  const start = localDay(day);
  const end = localDay(shiftDay(day, 6));
  const short = (d: Date, year: boolean) => d.toLocaleDateString("fr-FR", {
    day: "numeric", month: "short", year: year ? "numeric" : undefined,
  });
  return short(start, start.getFullYear() !== end.getFullYear()) + " au " + short(end, true);
}

export const socialPath = (slug: string) => "/outils/avec-les-autres/" + slug;
export const weeklyPath = (slug: string) => "/outils/semaines/" + slug;
export const reviewPath = (slug: string, week: string) => weeklyPath(slug) + "/bilan/" + week;
export const trackingPath = (slug: string, week: string) => "/outils/carnet?schema=" + slug + "&du=" + week + "#suivi";

export function weekRows(rows: CarnetRow[], slug: string, week: string) {
  return rows.filter((r) => r.suivi?.slug === slug && r.suivi.lundi === week);
}
