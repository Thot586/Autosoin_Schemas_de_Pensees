import type { QuizItem } from "./types";
import { schemaBySlug } from "../data/schemas";
import { BASES } from "../data/bases";
import { shuffle } from "./progress";

// Questions construites à partir des données du diaporama (schémas, bases).
// Elles portent sur le contenu, jamais sur la personne.
// Règle des mauvaises réponses : chacune est une idée plausible, qu'on pourrait vraiment choisir
// et que l'explication corrige ; jamais une réponse absurde qu'on écarte sans réfléchir.

/** Mélange stable des options ; renvoie la question avec l'index de la bonne réponse. */
function make(id: string, q: string, good: string, wrong: string[], explain: string): QuizItem {
  const opts = shuffle([good, ...wrong], id);
  return { id, q, options: opts, answer: opts.indexOf(good), explain };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** « être écouté(e), compris(e) et soutenu(e). » → « Être écouté(e), compris(e) et soutenu(e) » */
const asOption = (s: string) => cap(s.trim().replace(/\.$/, ""));

/**
 * Pour chaque schéma, deux « voisins » qui servent de mauvaises réponses : d'abord des schémas
 * de la même base (on doit vraiment les distinguer), complétés, pour les bases à deux schémas,
 * par un schéma d'une autre base. Choisis à la main pour éviter les paires trop proches
 * (ex. Carence affective / Imperfection, Méfiance / Vulnérabilité, Assujettissement / Contrôle émotionnel).
 */
const RIVALS: Record<string, [string, string]> = {
  "carence-affective": ["abandon", "isolement-social"],
  "abandon": ["carence-affective", "mefiance-abus"],
  "mefiance-abus": ["abandon", "imperfection-honte"],
  "isolement-social": ["mefiance-abus", "abandon"],
  "imperfection-honte": ["isolement-social", "mefiance-abus"],
  "echec": ["dependance-incompetence", "relation-fusionnelle"],
  "dependance-incompetence": ["echec", "vulnerabilite"],
  "vulnerabilite": ["dependance-incompetence", "relation-fusionnelle"],
  "relation-fusionnelle": ["vulnerabilite", "echec"],
  "assujettissement": ["sacrifice-de-soi", "ideaux-exigeants"],
  "sacrifice-de-soi": ["assujettissement", "manque-d-autocontrole"],
  "controle-emotionnel": ["ideaux-exigeants", "dependance-incompetence"],
  "ideaux-exigeants": ["controle-emotionnel", "droits-exageres"],
  "droits-exageres": ["manque-d-autocontrole", "imperfection-honte"],
  "manque-d-autocontrole": ["droits-exageres", "ideaux-exigeants"],
};
const rivals = (slug: string) => RIVALS[slug].map((r) => schemaBySlug(r)!);

/** Leçons des bases : « Quelle pensée correspond au schéma X ? » (phrases des schémas voisins). */
export function phraseQuiz(slug: string): QuizItem {
  const s = schemaBySlug(slug)!;
  return make(`phrase-${slug}`, `Quelle pensée correspond au schéma « ${s.name} » ?`, s.phrase, rivals(slug).map((o) => o.phrase),
    `Voici une pensée possible avec le schéma « ${s.name} ». ${s.phrase} Je peux vérifier si les faits confirment cette impression.`);
}

/** Page d'un schéma, « Comprendre » : le besoin resté sans réponse derrière ce schéma. */
export function needQuiz(slug: string): QuizItem {
  const s = schemaBySlug(slug)!;
  return make(`besoin-${slug}`, `Quel besoin peut être lié au schéma « ${s.name} » ?`,
    asOption(s.besoin), rivals(slug).map((o) => asOption(o.besoin)),
    `Avec le schéma « ${s.name} », je peux chercher à satisfaire ce besoin. ${cap(s.besoin)}`);
}

/** Page d'un schéma, « Dans le moment » : l'adulte sain, face à la petite voix et à une fausse force (surcompensation). */
export function adultQuiz(slug: string): QuizItem {
  const s = schemaBySlug(slug)!;
  return make(`adulte-${slug}`, "Laquelle de ces phrases vient de l’adulte sain ?", s.moment.phrase, [s.moment.voice, s.moment.force],
    `L’adulte sain tient compte de mon besoin. Je peux me dire ${s.moment.phrase} Je risque aussi de réagir de façon excessive en pensant ${s.moment.force} C’est une façon de surcompenser.`);
}

/** Même question pour tous les schémas : elle n'apparaît qu'une fois dans les rappels. */
export const STEPS_QUIZ: QuizItem = {
  id: "semaines-facile",
  q: "Pour avancer sur plusieurs semaines, je commence par…",
  options: ["Le pas le moins difficile", "Le pas le plus difficile, pour aller plus vite", "Les trois pas à la fois, un peu chaque jour"],
  answer: 0,
  explain: "Un seul pas à la fois, pendant une semaine, en commençant par le moins difficile. Un écart n’efface rien : je reprends au pas suivant.",
};

/**
 * Leçons des bases : une situation d'enfance, et le besoin qui y manque.
 * Les réponses sont des besoins des listes « Ce dont l'enfant a besoin » : [base, rang dans la liste].
 * La bonne réponse n'est jamais le premier besoin, qui reprend le nom de la base.
 */
const NEED_SCENES: Record<number, { scene: string; good: [number, number]; wrong: [number, number][] }> = {
  1: { scene: "Un parent est tantôt très tendre, tantôt froid, sans qu’on sache pourquoi.", good: [1, 1], wrong: [[2, 0], [5, 0]] },
  2: { scene: "Un parent fait tout à la place de l’enfant, même ce qu’il sait déjà faire.", good: [2, 0], wrong: [[1, 1], [4, 0]] },
  3: { scene: "Un enfant console souvent son parent, et garde ses propres soucis pour lui.", good: [3, 2], wrong: [[4, 1], [2, 0]] },
  4: { scene: "À la maison, chaque erreur est relevée, et il reste peu de temps pour jouer.", good: [4, 1], wrong: [[2, 0], [5, 2]] },
  5: { scene: "Un enfant obtient tout, tout de suite, et n’entend jamais « non ».", good: [5, 1], wrong: [[1, 1], [4, 1]] },
};
const need = ([base, i]: [number, number]) => BASES[base - 1].besoins[i];

export const baseNeedScene = (id: number) => NEED_SCENES[id].scene;

export function baseNeedQuiz(id: number): QuizItem {
  const raison: Record<number, string> = {
    1: "L’enfant ignore comment son parent va l’accueillir. Il a besoin de pouvoir compter sur son affection.",
    2: "L’enfant a besoin d’essayer lui-même. Son parent peut rester près de lui et l’encourager.",
    3: "L’enfant se tait pour protéger son parent. Il a aussi besoin qu’un adulte l’écoute et le console.",
    4: "L’enfant a besoin de pouvoir se tromper sans craindre les reproches.",
    5: "L’enfant peut apprendre à attendre si l’adulte pose une limite. Par exemple, chacun joue à son tour.",
  };
  const sc = NEED_SCENES[id];
  return make(`base-${id}-besoin`, `${sc.scene} Quel besoin de l’enfant reste sans réponse ?`, need(sc.good), sc.wrong.map(need),
    raison[id]);
}
