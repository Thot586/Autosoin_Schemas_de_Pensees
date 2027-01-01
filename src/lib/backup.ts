import { ressources, type Ressource, ticks, retained, focusSchema, situations, visited, notes, stepsDone, onboarded, last, cartes, plan, emptyPlan, carnet, copieInfo, type Carte, type CarnetRow, type Plan, type Tick } from "./state";
import { isMarker, monday, validWeek, validDay, type Suivi } from "./semaines";
import { cursors, practiceFor } from "./gestes";
import { SCHEMAS, schemaBySlug } from "../data/schemas";
import { exoRatings, lessonState, quizState, type LessonState, type QState } from "../learn/progress";

export const BACKUP_APP = "autosoin-schemas";
export const BACKUP_VERSION = 1;
const MAX_BYTES = 2_000_000;
const MAX_STR = 8000;
const DAY = 24 * 60 * 60 * 1000;
/** Une copie de plus d'une semaine, avec des changements depuis, mérite d'être refaite. */
export const COPY_EVERY = 7 * DAY;

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const str = (x: unknown): string => (typeof x === "string" ? x.slice(0, MAX_STR) : "");
const SAFE_KEY = (k: string) => k !== "__proto__" && k !== "constructor" && k !== "prototype" && k.length <= 120;
const SLUGS = new Set(SCHEMAS.map((s) => s.slug));

// Garder la ligne lisible même si le suivi provient d'une version inconnue.
function readSuivi(data: unknown, date: string): Suivi | undefined {
  if (!isObj(data) || !isObj(data.valeurs) || typeof data.bilan !== "boolean") return;
  const slug = str(data.slug), lundi = str(data.lundi), bilan = data.bilan;
  if (!SLUGS.has(slug) || !validWeek(lundi) || !validDay(date)) return;
  if (bilan ? date < lundi : monday(date) !== lundi) return;
  const type = data.type;
  if (type === "papier" && !bilan) return { slug, lundi, bilan, type, valeurs: {} };
  if (type !== undefined && (bilan || (!isMarker(type) && type !== "autres" && type !== "retour" && type !== "moment"))) return;
  const origine = type === "retour" ? str(data.origine) : undefined;
  if (type === "retour" && !/^\d{1,20}$/.test(origine || "")) return;
  const valeurs: Record<string, string> = {};
  for (const step of practiceFor(bilan ? "bilan" : type ?? "semaine", slug).steps) {
    if (step.kind === "timer") continue;
    const value = str(data.valeurs[step.id]).trim().slice(0, 240);
    if (!value && step.optional) continue;
    if (!value || (step.kind === "pick" && !step.options.includes(value))) return;
    if (step.kind === "level" && !/^(10|[0-9])$/.test(value)) return;
    valeurs[step.id] = value;
  }
  return { slug, lundi, bilan, valeurs, type, origine };
}

/** Tout ce qui part dans une copie (et en revient). */
export interface BackupData {
  ticks: Record<string, Tick>; retained: string[]; focus: string | null; situations: Record<string, string>; visited: Record<string, number>;
  notes: Record<string, string>; steps: Record<string, boolean[]>; onboarded: boolean; last: { path: string; title: string; at: number } | null;
  cartes: Record<string, Carte>; plan: Plan; carnet: CarnetRow[]; lecons: Record<string, LessonState>; rappels: Record<string, QState>;
  ressources: Record<string, Ressource>; exercices: Record<string, number | null>;
}

/** Les données de cet appareil. */
export function currentData(): BackupData {
  return {
    ticks: ticks.get(), retained: retained.get(), focus: focusSchema.get(), situations: situations.get(), visited: visited.get(),
    notes: notes.get(), steps: stepsDone.get(), onboarded: onboarded.get(), last: last.get(), cartes: cartes.get(), plan: plan.get(), carnet: carnet.get(),
    lecons: lessonState.get(), rappels: quizState.get(), ressources: ressources.get(), exercices: exoRatings.get(),
  };
}

export function collectBackup() {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data: currentData() };
}

export const backupFileName = () => `mes-schemas-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;

function recordOf<T>(x: unknown, pick: (v: unknown) => T | null): Record<string, T> {
  const out: Record<string, T> = Object.create(null);
  if (!isObj(x)) return {};
  for (const [k, v] of Object.entries(x)) {
    if (!SAFE_KEY(k)) continue;
    const r = pick(v);
    if (r !== null) out[k] = r;
  }
  return { ...out };
}

export type ParseResult = { ok: true; data: BackupData; exportedAt: number | null } | { ok: false; error: string };

/** Lit un fichier de copie et vérifie sa forme. N'écrit rien. */
export function parseBackup(text: string): ParseResult {
  if (text.length > MAX_BYTES) return { ok: false, error: "Ce fichier est trop volumineux pour être une sauvegarde de ce site." };
  let j: unknown;
  try { j = JSON.parse(text); } catch { return { ok: false, error: "Ce fichier n’est pas lisible. Je choisis la copie créée par ce site (son nom commence par « mes-schemas-sauvegarde »)." }; }
  if (!isObj(j) || j.app !== BACKUP_APP) return { ok: false, error: "Ce fichier ne vient pas de ce site : je ne l’ai pas utilisé." };
  if (typeof j.version !== "number" || j.version > BACKUP_VERSION) return { ok: false, error: "Cette sauvegarde vient d’une version plus récente du site. Je mets d’abord le site à jour." };
  const d = j.data;
  if (!isObj(d)) return { ok: false, error: "La sauvegarde est vide ou abîmée." };

  const num = (x: unknown) => (typeof x === "number" && isFinite(x) ? x : undefined);
  const data: BackupData = {
    ticks: recordOf<Tick>(d.ticks, (v) => (isObj(v) ? { vrai: v.vrai === true, souvent: v.souvent === true, cout: v.cout === true } : null)),
    retained: Array.isArray(d.retained) ? d.retained.filter((s): s is string => typeof s === "string" && SLUGS.has(s)).slice(0, 3) : [],
    focus: typeof d.focus === "string" && SLUGS.has(d.focus) ? d.focus : null,
    situations: recordOf<string>(d.situations, (v) => (typeof v === "string" ? v.slice(0, MAX_STR) : null)),
    visited: recordOf<number>(d.visited, (v) => (typeof v === "number" && isFinite(v) ? v : null)),
    notes: recordOf<string>(d.notes, (v) => (typeof v === "string" ? v.slice(0, MAX_STR) : null)),
    steps: recordOf<boolean[]>(d.steps, (v) => (Array.isArray(v) ? v.slice(0, 20).map((b) => b === true) : null)),
    onboarded: d.onboarded === true,
    last: isObj(d.last) && typeof d.last.path === "string" && d.last.path.startsWith("/") ? { path: d.last.path.slice(0, 200), title: str(d.last.title).slice(0, 200), at: typeof d.last.at === "number" ? d.last.at : Date.now() } : null,
    cartes: recordOf<Carte>(d.cartes, (v) => (isObj(v) ? { schema: str(v.schema), quand: str(v.quand), voix: str(v.voix), besoin: str(v.besoin), geste: str(v.geste), phrase: str(v.phrase) } : null)),
    plan: isObj(d.plan)
      ? { slug: str(d.plan.slug), geste: str(d.plan.geste), quand: str(d.plan.quand), obstacle: str(d.plan.obstacle), soutien: str(d.plan.soutien), recompense: str(d.plan.recompense), bilanQu: str(d.plan.bilanQu), bilanGarde: str(d.plan.bilanGarde), weekOf: str(d.plan.weekOf) }
      : { ...emptyPlan },
    carnet: Array.isArray(d.carnet)
      ? d.carnet.filter(isObj).slice(0, 2000).map((r, i) => ({ id: str(r.id) || String(Date.now() + i), date: str(r.date).slice(0, 10), situation: str(r.situation), emotion: str(r.emotion), voix: str(r.voix), base: str(r.base).slice(0, 1), fait: str(r.fait), adulte: str(r.adulte), suite: str(r.suite) || undefined, exercice: str(r.exercice) || undefined, rendezVous: r.rendezVous === true || undefined, suivi: readSuivi(r.suivi, str(r.date)) }))
      : [],
    lecons: recordOf<LessonState>(d.lecons, (v) => (isObj(v) ? { pos: Math.max(0, Math.min(200, num(v.pos) ?? 0)), y: num(v.y), details: Array.isArray(v.details) ? v.details.filter((n) => Number.isInteger(n) && n >= 0 && n < 20).slice(0, 20) : undefined, done: num(v.done), at: num(v.at) } : null)),
    rappels: recordOf<QState>(d.rappels, (v) => (isObj(v) && num(v.box) !== undefined && num(v.due) !== undefined
      ? { box: Math.max(0, Math.min(5, num(v.box)!)), due: num(v.due)!, seen: num(v.seen) ?? 0, ok: num(v.ok) ?? 0 } : null)),
    ressources: recordOf<Ressource>(d.ressources, (v) => (isObj(v) ? { nom: str(v.nom).slice(0, 200), tel: str(v.tel).slice(0, 40) } : null)),
    exercices: recordOf<number | null>(d.exercices, (v) => (v === null ? null : typeof v === "number" && isFinite(v) ? Math.max(0, Math.min(10, Math.round(v))) : null)),
  };
  const at = typeof j.exportedAt === "string" ? Date.parse(j.exportedAt) : NaN;
  return { ok: true, data, exportedAt: isFinite(at) ? at : null };
}

/** Remplace les données de cet appareil par celles d'une copie déjà vérifiée. */
export function applyBackup(data: BackupData, exportedAt: number | null = null) {
  cursors.reset();
  ticks.set(data.ticks); retained.set(data.retained); focusSchema.set(data.focus); situations.set(data.situations); visited.set(data.visited); notes.set(data.notes);
  stepsDone.set(data.steps); onboarded.set(data.onboarded); last.set(data.last); cartes.set(data.cartes); plan.set(data.plan); carnet.set(data.carnet);
  lessonState.set(data.lecons); quizState.set(data.rappels); ressources.set(data.ressources); exoRatings.set(data.exercices);
  // ces données viennent d'une copie : pas besoin de m'en reproposer une tout de suite
  markCopied(exportedAt ?? Date.now());
}

export type RestoreResult = { ok: true; restored: string[] } | { ok: false; error: string };

/** Lit, vérifie, puis remplace. Rien n'est écrit si le fichier n'est pas valide. */
export function restoreBackup(text: string): RestoreResult {
  const r = parseBackup(text);
  if (!r.ok) return r;
  applyBackup(r.data, r.exportedAt);
  return { ok: true, restored: summaryParts(summarize(r.data)) };
}

/* ───────── Résumé d'une copie ou de l'appareil (même calcul des deux côtés) ───────── */

export interface Summary { list: string[]; lessons: number; parts: number; cartes: number; carnet: number; notes: number; plan: boolean; lastActivity: number | null }

export function summarize(d: BackupData): Summary {
  const entries = Object.entries(d.lecons);
  const doneKeys = entries.filter(([, v]) => v.done).map(([k]) => k);
  const stamps = [...entries.flatMap(([, v]) => [v.at, v.done]), d.last?.at].filter((x): x is number => typeof x === "number");
  return {
    list: d.retained.map((s) => schemaBySlug(s)?.name ?? s),
    lessons: doneKeys.filter((k) => !k.startsWith("schema:") && k !== "fiche").length,
    parts: doneKeys.filter((k) => k.startsWith("schema:")).length,
    cartes: Object.values(d.cartes).filter((c) => c.schema).length,
    carnet: d.carnet.length,
    notes: Object.values(d.notes).filter((v) => v && v.trim()).length,
    plan: !!d.plan.geste,
    lastActivity: stamps.length ? Math.max(...stamps) : null,
  };
}

const pl = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;
/** Le résumé en morceaux de phrase : « Ma liste : Échec, Abandon », « 12 leçons lues »… */
export function summaryParts(s: Summary): string[] {
  return [
    s.list.length ? `Ma liste : ${s.list.join(", ")}` : "",
    s.lessons ? pl(s.lessons, "leçon lue", "leçons lues") : "",
    s.parts ? pl(s.parts, "temps de schéma lu", "temps de schémas lus") : "",
    s.cartes ? pl(s.cartes, "carte-mémo", "cartes-mémo") : "",
    s.plan ? "mon plan de la semaine" : "",
    s.carnet ? pl(s.carnet, "ligne de carnet", "lignes de carnet") : "",
    s.notes ? pl(s.notes, "note", "notes") : "",
  ].filter(Boolean);
}

/** Le jour, en toutes lettres : « le 14 novembre » (avec l'année si ce n'est pas celle-ci). */
export function dayLabel(t: number) {
  const d = new Date(t);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return `le ${d.toLocaleDateString("fr-FR", sameYear ? { day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" })}`;
}

/* ───────── Quand proposer une copie ───────── */

/** Empreinte de ce qui compte (sans la dernière page vue ni les pages visitées) : sert à savoir si quelque chose a changé depuis la copie. */
export function fingerprint(d: BackupData = currentData()): string {
  const { last: _l, visited: _v, onboarded: _o, ...rest } = d;
  void _l; void _v; void _o;
  const s = JSON.stringify(rest);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `${s.length}-${(h >>> 0).toString(36)}`;
}

/** Y a-t-il ici quelque chose qu'on regretterait de perdre ? */
export function hasWork(d: BackupData = currentData()): boolean {
  const s = summarize(d);
  return s.list.length > 0 || s.cartes > 0 || s.plan || s.carnet > 0 || s.notes > 0 || s.parts > 0 || s.lessons >= 3
    || Object.values(d.ticks).some((t) => t.vrai || t.souvent || t.cout) || Object.values(d.situations).some((v) => v && v.trim());
}

/** Proposer une copie seulement si : il y a du travail, il a changé depuis la dernière copie, celle-ci a plus d'une semaine, et je n'ai pas dit « plus tard ». */
export function needsCopy(now = Date.now()): boolean {
  const info = copieInfo.get();
  if (now < info.snoozeUntil) return false;
  const d = currentData();
  if (!hasWork(d) || fingerprint(d) === info.hash) return false;
  return info.at == null || now - info.at > COPY_EVERY;
}

export function markCopied(at = Date.now()) { copieInfo.set({ at, hash: fingerprint(), snoozeUntil: 0 }); }
export function snoozeCopy(days = 7) { copieInfo.set((x) => ({ ...x, snoozeUntil: Date.now() + days * DAY })); }

/** Demande au navigateur de ne pas effacer les données de ce site (à n'appeler qu'après un geste de la personne : Firefox pose la question). */
export function askPersist() {
  try { void navigator.storage?.persist?.().catch(() => undefined); } catch { /* non disponible */ }
}
