import type { Card, Lesson, QuizItem, Tone } from "./types";
import { AUTRES } from "../data/autres";
import { PIEGES, PROGRES } from "../data/reperes";
import { signPath, socialPath, trapPath } from "../lib/semaines";
import { schemaBySlug } from "../data/schemas";
import { baseById } from "../data/bases";
import { deepFr } from "../lib/typo";
import { adultQuiz, needQuiz, STEPS_QUIZ } from "./gen";

// Les trois pages de chaque schéma (diaporama, partie 7), découpées en cartes courtes.

export type SchemaPartId = "comprendre" | "moment" | "semaines";
export const SCHEMA_PARTS: { id: SchemaPartId; label: string; short: string; icon: "eye" | "bolt" | "calendar"; minutes: number }[] = [
  { id: "comprendre", label: "Comprendre", short: "Comment cette pensée a pu me protéger autrefois.", icon: "eye", minutes: 3 },
  { id: "moment", label: "Dans le moment", short: "Que faire quand cette pensée revient ?", icon: "bolt", minutes: 2 },
  { id: "semaines", label: "Au fil des semaines", short: "Choisir une action à essayer cette semaine.", icon: "calendar", minutes: 2 },
];

/** Première phrase, sans couper une citation telle que « tu m’aimes vraiment ? ». */
const firstSentence = (s: string) => {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "«") depth++;
    else if (c === "»") depth = Math.max(0, depth - 1);
    else if (depth === 0 && ".!?…".includes(c) && (i + 1 === s.length || /\s/.test(s[i + 1]))) return s.slice(0, i + 1).trim();
  }
  return s.trim();
};

export function schemaQuizzes(slug: string, part: SchemaPartId): QuizItem[] {
  if (part === "comprendre") return [needQuiz(slug)];
  if (part === "moment") return [adultQuiz(slug)];
  return [STEPS_QUIZ];
}

const cache = new Map<string, Lesson>();

export function schemaLesson(slug: string, part: SchemaPartId): Lesson | undefined {
  const key = `${slug}:${part}`;
  if (cache.has(key)) return cache.get(key);
  const s = schemaBySlug(slug);
  if (!s) return undefined;
  const tone = `b${s.base}` as Tone;
  const base = baseById(s.base);
  const meta = SCHEMA_PARTS.find((p) => p.id === part)!;
  let cards: Card[] = [];
  let retain: string[] = [];

  if (part === "comprendre") {
    cards = [
      { id: "phrase", kind: "text", tone, icon: "chat", title: s.name, quote: s.phrase, quoteLabel: "Ce que je me dis",
        body: [`Je reconnais ici le schéma de pensées « [[s-${slug}|${s.name}]] ». Il concerne le besoin suivant : ${base.name.toLowerCase()}.`, `Ce dont j’ai besoin pour me sentir mieux : ${s.besoin}`], pro: s.pro.comprendre.join(" ") },
      { id: "origine", kind: "text", tone, icon: "wind", title: "Quelles expériences ont pu compter ?", list: s.origine, after: s.sensible ? [s.sensible] : undefined },
      { id: "prudence", kind: "text", tone: "care", icon: "heart", title: "Pourquoi mon histoire peut être différente", body: [s.prudence] },
      { id: "servait", kind: "text", tone, icon: "shield", title: "Comment cette réaction a pu me protéger", body: [s.servait] },
      { id: "contextes", kind: "tiles", tone, title: "Quand cette pensée revient", body: ["Je peux retrouver cette pensée dans plusieurs situations."],
        tiles: s.contextes.map((c) => ({ title: c.label, text: c.text })) },
      { id: "facons", kind: "tiles", tone, title: "Comment je peux réagir",
        tiles: s.facons.map((f) => ({ title: f.title, text: f.text.charAt(0).toUpperCase() + f.text.slice(1) })) },
      { id: "reperer", kind: "text", tone: "care", icon: "eye", title: "Ce que je peux choisir",
        body: ["Ces réactions automatiques peuvent me soulager un instant. Si je réagis toujours ainsi, je risque de croire que ma peur était justifiée.", "Je peux essayer une autre réponse et observer ce qui se passe."] },
      ...schemaQuizzes(slug, part).map((quiz, i): Card => ({ id: `q${i}`, kind: "quiz", tone, title: "Une question", quiz })),
    ];
    // la phrase du schéma n'est jamais posée seule : c'est sa petite voix, pas une vérité à retenir
    retain = [`Je peux penser ${s.phrase} Cette pensée vient du schéma. Elle peut être fausse.`, `Ce dont j’ai besoin pour me sentir mieux : ${s.besoin}`, "Je peux remarquer mon premier réflexe et choisir une autre réponse."];
  }

  if (part === "moment") {
    const m = s.moment;
    cards = [
      { id: "scene", kind: "text", tone, icon: "eye", title: "Ce qui se passe", body: [m.scene], pro: s.pro.moment.join(" ") },
      { id: "voix", kind: "text", tone, icon: "chat", title: "La pensée qui me vient", quote: m.voice, body: ["Cette pensée me paraît vraie. Quels faits me permettent de la vérifier ?"] },
      { id: "reaction", kind: "text", tone, icon: "bolt", title: "La réaction habituelle", body: [m.reaction] },
      ...m.steps.map((st, i): Card => ({ id: `step${i}`, kind: "text", tone, icon: "flag", title: `${i + 1}. ${st.title}`, body: [st.text] })),
      { id: "phrase", kind: "links", tone, icon: "user", title: "Une réponse qui me soutient", body: [m.phrase, "Je peux garder cette phrase d’adulte sain sur ma carte-mémo."],
        links: [{ to: `/outils/carte-memo?schema=${slug}`, label: "Remplir ma carte-mémo", icon: "copy" }] },
      ...(s.autosoin.moment ? [{ id: "autosoin", kind: "text", tone, icon: "pencil", title: "Ce que je peux essayer seul", body: [s.autosoin.moment.charAt(0).toUpperCase() + s.autosoin.moment.slice(1)] } as Card] : []),
      ...schemaQuizzes(slug, part).map((quiz, i): Card => ({ id: `q${i}`, kind: "quiz", tone, title: "Une question", quiz })),
    ];
    retain = [`Quand cette pensée revient, je me dis ${m.voice} Ce n’est pas un fait.`, `${firstSentence(m.steps[0].text)}`, `Ma phrase d’adulte sain : ${m.phrase}`];
  }

  if (part === "semaines") {
    const w = s.semaines;
    const trap = PIEGES[slug], sign = PROGRES[slug];
    cards = [
      ...w.steps.map((st, i): Card => ({ id: `pas${i}`, kind: "text", tone, icon: "flag", title: st.level, body: [st.text],
        plan: { slug, geste: st.text }, pro: i === 0 ? s.pro.semaines.join(" ") : undefined })),
      { id: "autres", kind: "links", tone, icon: "users", title: "Avec les autres",
        body: [w.others],
        links: [{ to: socialPath(slug), label: AUTRES[slug].title, icon: "chat" }] },
      { id: "piege", kind: "links", tone: "care", icon: "info", title: "Le piège à éviter",
        body: [trap.lead, ...(trap.safety ? [trap.safety] : []),
          ...(slug === "mefiance-abus" ? ["En danger immédiat en France, j’appelle le 17 ou le 112."] : [])],
        links: [{ to: trapPath(slug), label: "Repérer ce qui me gêne", icon: "search" }] },
      { id: "signe", kind: "links", tone, icon: "check", title: "Comment reconnaître un progrès", body: [sign.lead],
        links: [{ to: signPath(slug), label: "Noter ce que je remarque", icon: "pencil" }] },
      ...(s.autosoin.semaines ? [{ id: "autosoin", kind: "text", tone, icon: "pencil", title: "Ce que je peux essayer seul", body: [s.autosoin.semaines.charAt(0).toUpperCase() + s.autosoin.semaines.slice(1)] } as Card] : []),
      ...schemaQuizzes(slug, part).map((quiz, i): Card => ({ id: `q${i}`, kind: "quiz", tone, title: "Une question", quiz })),
    ];
    retain = ["Pendant une semaine, j’essaie l’action qui me paraît la plus facile.", firstSentence(trap.lead), sign.lead];
  }

  const lesson: Lesson = deepFr({
    id: `schema:${slug}:${part}`, chapter: "action", minutes: meta.minutes, tone, icon: meta.icon,
    title: `${s.name} · ${meta.label}`, short: meta.short, cards, retain,
    ouverture: {
      comprendre: { situation: s.moment.scene, objectif: "Je repère la pensée qui revient et ce dont j’ai besoin." },
      moment: { objectif: "Je prépare une réponse à cette pensée." },
      semaines: { objectif: "Je choisis une des trois actions à essayer cette semaine." },
    }[part],
  });
  cache.set(key, lesson);
  return lesson;
}
