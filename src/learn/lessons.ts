import type { Chapter, ChapterId, Lesson, QuizItem } from "./types";
import { deepFr } from "../lib/typo";
import { AVANT } from "./content/avant";
import { COMPRENDRE } from "./content/comprendre";
import { BESOINS } from "./content/besoins";
import { CERCLE } from "./content/cercle";
import { AIDE } from "./content/aide";
import { ACTION } from "./content/action";
import { TECHNIQUES } from "./content/techniques";
import { lessonStarted, dayNumber, lessonState, quizState, shuffle, type LessonState, type QState } from "./progress";
import { SCHEMA_PARTS, schemaQuizzes } from "./schemaLessons";
import { SCHEMAS } from "../data/schemas";

export const CHAPTERS: Chapter[] = deepFr<Chapter[]>([
  { id: "avant", title: "Repères et limites", short: "Ce que je peux essayer seul et quand demander de l’aide.", icon: "flag" },
  { id: "comprendre", title: "Comprendre un schéma de pensées", short: "Pourquoi je donne souvent le même sens à des situations différentes.", icon: "eye" },
  { id: "besoins", title: "Les 5 besoins, un par un", short: "Ce que j’apprends quand je peux compter sur un adulte.", icon: "layers" },
  { id: "cercle", title: "Comment mes pensées influencent mes réactions", short: "Comment reconnaître la peur et choisir ma réponse.", icon: "replay" },
  { id: "aide", title: "Ce qui aide", short: "Comment me rassurer et trouver un soutien.", icon: "heart" },
  { id: "action", title: "Passer à l’action", short: "Faire une pause et formuler une demande précise.", icon: "sparkles" },
]);

/**
 * Les questions sont écrites avec la bonne réponse en premier : on mélange les réponses
 * (toujours dans le même ordre pour une question donnée), sauf « Vrai / Faux », toujours dans cet ordre.
 */
const turn: Record<number, number> = {};
function mixQuiz(q: QuizItem): QuizItem {
  const good = q.options[q.answer];
  const tf = q.options.length === 2 && q.options.every((o) => o === "Vrai" || o === "Faux");
  if (tf) { const options = ["Vrai", "Faux"]; return { ...q, options, answer: options.indexOf(good) }; }
  // La bonne réponse change de place à chaque question (A, B, C, A…) : pas de « c'est toujours la première ».
  const n = q.options.length;
  const at = (turn[n] = (turn[n] ?? 0) + 1) % n;
  const rest = shuffle(q.options.filter((_, i) => i !== q.answer), `mix-${q.id}`);
  const options = [...rest.slice(0, at), good, ...rest.slice(at)];
  return { ...q, options, answer: at };
}

const AIDE_ET_TECHNIQUES = [...AIDE.slice(0, 2), ...TECHNIQUES, ...AIDE.slice(2)]; // adulte sain, leviers, imagerie, chaises, demander de l’aide
export const LESSONS: Lesson[] = deepFr<Lesson[]>([...AVANT, ...COMPRENDRE, ...BESOINS, ...CERCLE, ...AIDE_ET_TECHNIQUES, ...ACTION])
  .map((l) => ({ ...l, cards: l.cards.map((c) => (c.kind === "quiz" ? { ...c, quiz: mixQuiz(c.quiz) } : c)) }));

export const lessonById = (id: string): Lesson | undefined => LESSONS.find((l) => l.id === id);
export const chapterOf = (l: Lesson): Chapter => CHAPTERS.find((c) => c.id === l.chapter)!;

// ───────────── Le parcours : l'essentiel d'abord, puis « Pour aller plus loin »

/** L'essentiel, dans son ordre. La seule liste à changer : le reste s'en déduit. */
const ESSENTIEL_IDS = ["schema", "origines", "cercle", "adulte-sain", "pause", "methode"];

export const ESSENTIELLES: Lesson[] = ESSENTIEL_IDS.map((id) => lessonById(id)!);
/** « Pour aller plus loin » : toutes les autres, dans l'ordre des chapitres. */
export const AUTRES: Lesson[] = LESSONS.filter((l) => !ESSENTIEL_IDS.includes(l.id));
const PARCOURS: Lesson[] = [...ESSENTIELLES, ...AUTRES];

export const MINUTES_ESSENTIEL = ESSENTIELLES.reduce((s, l) => s + l.minutes, 0);
export const isEssential = (id: string): boolean => ESSENTIEL_IDS.includes(id);
/** Les leçons d'un chapitre, hors essentiel. */
export const lessonsOf = (c: ChapterId): Lesson[] => AUTRES.filter((l) => l.chapter === c);
/** La leçon suivante de la même partie : l'essentiel ne déborde pas sur la suite. */
export function nextLessonAfter(id: string): Lesson | undefined {
  const part = isEssential(id) ? ESSENTIELLES : AUTRES;
  const i = part.findIndex((l) => l.id === id);
  return i < 0 ? undefined : part[i + 1];
}

/** Prochaine leçon à faire : celle en cours, sinon la première non terminée de l'essentiel, puis des autres. */
export function nextToDo(st: Record<string, LessonState>): Lesson | undefined {
  const inProgress = PARCOURS.filter((l) => !st[l.id]?.done && lessonStarted(st[l.id])).sort((a, b) => (st[b.id]?.at ?? 0) - (st[a.id]?.at ?? 0))[0];
  return inProgress ?? PARCOURS.find((l) => !st[l.id]?.done);
}

// ───────────── Banque de questions (pour les rappels)

export interface Bank { quiz: QuizItem; source: string; label: string; to: string }

function lessonBank(l: Lesson): Bank[] {
  return l.cards.filter((c) => c.kind === "quiz").map((c) => ({ quiz: (c as { quiz: QuizItem }).quiz, source: l.id, label: l.title, to: `/apprendre/${l.id}` }));
}

/** Questions des leçons terminées et des pages de schémas déjà lues. */
export function unlockedBank(st = lessonState.get()): Bank[] {
  const out: Bank[] = [];
  for (const l of LESSONS) if (st[l.id]?.done) out.push(...lessonBank(l));
  for (const s of SCHEMAS) for (const p of SCHEMA_PARTS) {
    const key = `schema:${s.slug}:${p.id}`;
    if (st[key]?.done) out.push(...schemaQuizzes(s.slug, p.id).map((quiz) => ({ quiz, source: key, label: `${s.name} · ${p.label}`, to: `/schemas/${s.slug}/${p.id}` })));
  }
  const seen = new Set<string>();
  return out.filter((b) => (seen.has(b.quiz.id) ? false : (seen.add(b.quiz.id), true)));
}

const isDue = (q: QState | undefined, today: number) => !q || q.due <= today;

/** « Mon rappel du jour » : jusqu'à `n` questions dues, les moins bien retenues d'abord. */
export function dueToday(n = 3, st = lessonState.get(), qs = quizState.get()): Bank[] {
  const today = dayNumber();
  const due = unlockedBank(st).filter((b) => isDue(qs[b.quiz.id], today));
  const mixed = shuffle(due, `jour-${today}`);
  mixed.sort((a, b) => (qs[a.quiz.id]?.box ?? 0) - (qs[b.quiz.id]?.box ?? 0));
  return mixed.slice(0, n);
}

/** Petit rappel au début d'une leçon : une question d'une leçon déjà terminée (la précédente de préférence). */
export function openerFor(lessonId: string, st = lessonState.get(), qs = quizState.get()): Bank | undefined {
  const today = dayNumber();
  const idx = PARCOURS.findIndex((l) => l.id === lessonId);
  const before = PARCOURS.slice(0, Math.max(0, idx)).filter((l) => st[l.id]?.done && l.id !== lessonId);
  if (!before.length) return undefined;
  const pool = before.flatMap(lessonBank);
  const due = pool.filter((b) => isDue(qs[b.quiz.id], today) && qs[b.quiz.id]);
  if (due.length) return shuffle(due, `${lessonId}-${today}`)[0];
  const prev = before[before.length - 1];
  return shuffle(lessonBank(prev), `${lessonId}-${today}`)[0];
}
