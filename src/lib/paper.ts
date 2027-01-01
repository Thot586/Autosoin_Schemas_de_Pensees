import { directories, type DirectoryMode } from "./gestes";
import { SCHEMAS } from "../data/schemas";
import type { SchemaData } from "../data/types";
import { carnet, type CarnetRow } from "./state";
import { monday, validDay } from "./semaines";

export interface PaperLine {
  question: string;
  label?: string;
  example: string;
  optional?: boolean;
}
export interface PaperModel {
  title: string;
  section: string;
  slug?: string;
  mode?: DirectoryMode;
  tool?: string;
  indexExample?: string;
  drawing: "book" | "watch" | "calendar" | "cards" | "lens" | "plant" | "memo" | "breath" | "contact" | "chairs" | "landscape";
  material: string;
  lead: string;
  safety?: string;
  lines: PaperLine[];
  after: string;
}

export const luma: PaperModel = {
  title: "Les faits et mes pensées", section: "Le carnet de Luma", drawing: "book",
  lead: "Une amie de Luma tarde à répondre. Que sait Luma au juste ?",
  material: "Je laisse trois lignes par réponse.",
  lines: [
    { question: "Qu’est-ce que je sais ?", example: "Mon amie n’a pas répondu." },
    { question: "Qu’est-ce que j’imagine ?", example: "Elle ne veut plus me voir." },
    { question: "Plus tard, que s’est-il passé ?", example: "Elle a répondu après sa réunion.", optional: true },
  ],
  after: "Je choisis une situation sans danger. Si j’ignore la suite, je laisse la dernière réponse en attente.",
};

const tools = {
  book: "Sur une feuille, je numérote mes réponses au crayon.",
  watch: "Une feuille suffit. La montre est facultative.",
  calendar: "Je date une page de mon carnet pour chaque essai.",
  cards: "Je prépare ma phrase sur une carte.",
  lens: "Je plie une feuille en trois. Une partie par question.",
  plant: "Je date chaque changement que je remarque.",
};

// Petits supports réutilisables, sans achat ni obligation de les conserver.
const materials: Record<string, string> = {
  "moment/carence-affective": "Je note ma demande sur une carte.",
  "moment/abandon": "Je note l’heure sur ma feuille.",
  "moment/mefiance-abus": "Sur une carte, je note ma limite.",
  "moment/isolement-social": "Je garde ma question sur un papier.",
  "moment/imperfection-honte": "Je date le compliment dans mon carnet.",
  "moment/echec": "Je garde une carte par réussite.",
  "moment/dependance-incompetence": "Je dessine trois cases à cocher.",
  "moment/vulnerabilite": "Je note les trois possibilités côte à côte.",
  "moment/relation-fusionnelle": "Je réserve un moment dans mon agenda.",
  "moment/assujettissement": "Je répète ma phrase devant un miroir.",
  "moment/sacrifice-de-soi": "Je trace une échelle de 0 à 10.",
  "moment/controle-emotionnel": "Je souligne le mot qui décrit mon émotion.",
  "moment/ideaux-exigeants": "Je note l’heure où je veux finir.",
  "moment/droits-exageres": "Je relis ma demande sur une carte.",
  "moment/manque-d-autocontrole": "Je trace deux cases, avant et après.",
  "semaine/echec": "Je garde mes réussites sur la même page.",
  "semaine/relation-fusionnelle": "Je laisse dix lignes dans mon carnet.",
  "semaine/controle-emotionnel": "Je laisse une ligne par soir.",
  "autres/mefiance-abus": "Sur une carte, je note ce que j’observe.",
};

// Quelques exemples dépendent du choix précédent. Ils ne lisent jamais les brouillons.
const selections: Record<string, Record<string, number>> = {
  "moment/isolement-social": { sujet: 1 },
  "moment/assujettissement": { situation: 1 },
  "moment/ideaux-exigeants": { effet: 1 },
  "semaine/mefiance-abus": { discretion: 2, respect: 1 },
  "semaine/isolement-social": { bonjour: 1 },
  "semaine/dependance-incompetence": { sujet: 1 },
  "semaine/manque-d-autocontrole": { etat: 1 },
  "autres/mefiance-abus": { discretion: 2 },
  "piege/mefiance-abus": { choix: 1 },
  "piege/imperfection-honte": { choix: 1 },
  "progres/carence-affective": { choix: 1 },
  "progres/imperfection-honte": { choix: 1 },
  "progres/echec": { choix: 1 },
  "progres/vulnerabilite": { choix: 1 },
  "progres/relation-fusionnelle": { choix: 1 },
  "progres/sacrifice-de-soi": { choix: 1 },
  "progres/manque-d-autocontrole": { choix: 1 },
};
const objects: Record<string, keyof typeof tools> = {
  "moment/carence-affective": "cards", "moment/mefiance-abus": "cards",
  "moment/echec": "cards", "moment/droits-exageres": "cards",
  "moment/relation-fusionnelle": "calendar", "moment/imperfection-honte": "book",
};
const drawings = { moment: "book", semaine: "calendar", autres: "cards", piege: "lens", progres: "plant" } as const;

export function paperModel({ slug, name }: SchemaData, mode: DirectoryMode): PaperModel {
  const { title, list } = directories[mode];
  const practice = list[slug];
  const key = mode + "/" + slug;
  const drawing = objects[key] ?? (practice.steps.some((step) => step.kind === "timer") ? "watch" : drawings[mode]);
  const picks = selections[key];
  let choice = "";
  const lines = practice.steps.map((step): PaperLine => {
    const { question } = step;
    if (step.kind === "timer") {
      const time = step.seconds < 60 ? step.seconds + " secondes" : step.seconds / 60 + " minutes";
      return { question, example: "Je prévois " + time + ".", optional: true };
    }
    let example: string;
    if (step.kind === "pick") {
      example = choice = step.options[picks?.[step.id] ?? 0];
    } else if (step.kind === "level") {
      example = (step.id === "apres" ? "5" : "7") + " sur 10 (0 = aucune, 10 = très forte).";
    } else {
      example = typeof step.example === "string" ? step.example : step.example[choice];
    }
    return { question, label: step.label.replace(/^\d+\. /, ""), example, optional: step.optional };
  });
  return {
    slug, mode, title: practice.title, section: name + " · " + (mode === "moment" ? "Dans le moment" : title), drawing, material: materials[key] ?? tools[drawing],
    lines, lead: practice.lead, safety: practice.safety,
    after: mode === "semaine" && slug === "manque-d-autocontrole"
      ? "Je peux reprendre plus tard. Je coche les périodes terminées sur ma feuille."
      : mode === "semaine" && slug === "vulnerabilite"
        ? "Je range ma feuille jusqu’à l’heure choisie."
        : practice.after,
  };
}

export function workbook(slug = "") {
  const sheets = SCHEMAS.filter((s) => !slug || s.slug === slug).flatMap((schema) =>
    (["moment", "semaine", "autres", "piege", "progres"] as const).map((mode) => paperModel(schema, mode)));
  return slug ? sheets : [luma, ...sheets];
}

const paperDone = "Fait sur papier";
export const isPaper = (row: CarnetRow) => row.exercice === paperDone;

// Un repère par exercice et par jour. Ni réponse inventée ni effet sur le brouillon numérique.
export function markPaper(model: PaperModel, date: string) {
  if (!validDay(date)) return;
  const { slug, title } = model;
  const situation = model.tool?.startsWith("dire-") ? "Préparer une discussion · " + title
    : slug ? model.section + " · " + title : title;
  carnet.set((rows) => rows.some((r) => r.date === date && r.situation === situation && isPaper(r))
    ? rows : [...rows, {
      id: String(Date.now()), date, situation, exercice: paperDone,
      suivi: slug ? { slug, lundi: monday(date), bilan: false, type: "papier", valeurs: {} } : undefined,
      emotion: "", base: "", fait: "", adulte: "", voix: "",
    }]);
}
