import { SCHEMAS } from "../data/schemas";
import { coverDrawing } from "../data/paperCover";
import { pen, sketch } from "../data/paperDrawings";
import type { PaperModel } from "./paper";
import type { PageInk } from "./paperPages";

export type Book = "modeles" | "memos" | "plans" | "cahier" | "outils-complets" | "outils-et-exercices";
export const openingPages = (book: Book) => book === "outils-et-exercices" ? 4 : 2;
const teal = "#0e5555", ink = "#203d40", quiet = "#435c5d", green = "#e7f4ee";
const ochre = "#e4ae48", rust = "#94432b", light = "#fdf1d9";

type Edition = {
  title: string; subtitle?: string; accent: string; binding: string; background: string;
  motif?: PaperModel["drawing"]; steps?: [string, string, string];
};

const editions: Record<Book, Edition> = {
  modeles: {
    title: "Les 14 modèles de base", accent: "#355f76", binding: "#4b809a", background: "#e6f1f8", motif: "breath",
  },
  memos: {
    title: "Mes cartes-mémo", accent: "#963d37", binding: "#ce6252", background: "#fcece5", motif: "memo",
    steps: ["Je choisis ma carte et je l’imprime sur un seul côté.",
      "Je complète les deux parties avec mes mots.",
      "Je découpe le contour et je plie la carte au milieu."],
  },
  plans: {
    title: "Mes plans de la semaine", accent: "#35604c", binding: "#458967", background: "#e5f4df", motif: "calendar",
    steps: ["Je choisis un geste que je veux essayer.",
      "Je note le moment et le lieu de mon premier essai.",
      "Je coche les jours où j’ai fait un essai."],
  },
  cahier: {
    title: "Mon cahier d’exercices", accent: "#674676", binding: "#87709c", background: "#f1ebf7", motif: "plant",
    steps: ["Je découvre un exemple avec Luma.",
      "Je choisis une question dans le sommaire.",
      "Je retrouve ma fiche à la ligne du schéma qui m’intéresse."],
  },
  "outils-complets": {
    title: "Tous les outils", subtitle: "Mes outils du quotidien", accent: teal, binding: "#408c7b", background: "#e5f4ed",
  },
  "outils-et-exercices": {
    title: "Outils et exercices", subtitle: "Mes outils et mes exercices", accent: rust, binding: "#cb6345", background: "#fdf2d9",
  },
};

// Les numéros partent de 1. L'index et le pied de chaque fiche sont calculés
// à partir de la même liste, sans recopier l'ordre ou les noms des schémas.
export function assembleBook(book: Book, models: PaperModel[], sheets: PageInk[]): PageInk[] {
  const full = book === "outils-et-exercices";
  const opening = openingPages(book);
  const pages = [...Array.from({ length: opening }, (): PageInk => []), ...sheets];
  const items = models.map((model, i) => ({ ...model, number: opening + i + 1 }));
  const basics = items.filter((m) => !m.slug && m.tool);
  const memos = items.filter((m) => m.slug && m.tool === "memo");
  const plans = items.filter((m) => m.slug && m.tool === "plan");
  const exercises = items.filter((m) => m.mode);
  const luma = items.find((m) => !m.tool && !m.mode);
  const edition = editions[book];
  const { accent, title, steps } = edition;
  let page = pages[0];
  const text = (x: number, y: number, value: string, size: number, bold = false, color = ink) =>
    page.push({ x, y, text: value, size, bold, color });
  const line = (x: number, y: number, w: number, color = "#b7cac4", width = .7) =>
    page.push({ x, y, path: "M0 0 h" + w, stroke: color, width, scale: 1 });
  const band = (x: number, y: number, w: number, h: number, fill: string) =>
    page.push({ x, y, path: "M0 0 h" + w + " v" + h + " h-" + w + "Z", fill, width: 0, scale: 1 });
  const link = (x: number, y: number, width: number, height: number, to: number, label: string) =>
    (page.links ??= []).push({ x, y, width, height, to, label });
  const drawing = (kind: PaperModel["drawing"], x: number, y: number, scale: number) => {
    for (const [path, fill, stroke = pen] of sketch(kind)) {
      page.push({ x, y, width: 2.7, scale, path, fill, stroke: stroke === "none" ? undefined : stroke });
    }
  };

  page.bookmark = title;
  line(40, 45, 515, teal, 1.3);
  text(40, 72, "CAHIER PRATIQUE", 12, true, accent);
  text(461, 72, models.length + " FICHES", 12, true, accent);
  text(39, 130, "Comprendre mes", 38, true, teal);
  text(39, 187, "schémas de pensées", 38, true, teal);
  page.push({ x: 41, y: 198, path: "M0 0 Q103 -6 187 -1 Q83 2 0 6Z", fill: ochre, width: 0, scale: 1 });
  text(40, 232, edition.subtitle ?? title, 21, true, accent);
  coverDrawing(page, edition);
  if (steps) {
    text(40, 590, "Pour commencer", 19, true, teal);
    text(401, 590, "Sommaire   /   p. 2", 14, true, teal);
    link(390, 563, 165, 38, 2, "Sommaire");
    steps.forEach((step, i) => {
      const y = 629 + 37 * i;
      line(40, y - 23, 515);
      text(40, y, (i + 1) + ".", 14, true, accent);
      text(66, y, step, 13);
      if (luma && i === 0) {
        text(486, y, "p. " + luma.number, 14, true, teal);
        link(40, y - 23, 515, 36, luma.number, luma.title);
      }
    });
  } else {
    text(40, 590, "Sommaire", 19, true, teal);
    if (!full) text(486, 590, "p. 2", 15, true, teal);
    link(40, 563, 515, 38, 2, "Sommaire");
    const routes: [string, number][] = full
      ? [["Les outils du quotidien", 2], ["Les cartes-mémo et les plans", 3], ["Les exercices par schéma", 4]]
      : book === "modeles"
        ? [["Faire une pause ou m’organiser", basics[0].number], ["Préparer une discussion", basics[5].number],
          ["Demander du soutien", basics[9].number], ["Après un exercice guidé", basics[12].number]]
        : [["Les outils du quotidien", basics[0].number], ["Les cartes-mémo", memos[0].number], ["Les plans de la semaine", plans[0].number]];
    const gap = routes.length === 4 ? 28 : 37;
    routes.forEach(([label, number], i) => {
      const top = 606 + gap * i;
      const y = top + (gap === 28 ? 19 : 23);
      line(40, top, 515);
      text(40, y, label, 14, true);
      text(486, y, "p. " + number, 14, true, teal);
      link(40, top, 515, gap - 1, number, label);
    });
  }
  line(40, 717, 515);
  text(40, 751, "Je peux commencer par une seule fiche, à mon rythme.", 13, false, quiet);

  function contents(n: number, title: string, drawingKind: PaperModel["drawing"]) {
    page = pages[n - 1];
    page.bookmark = "Sommaire · " + title;
    text(40, 53, "SOMMAIRE", 12, true, accent);
    if (full) {
      ["Outils", "Cartes et plans", "Exercices"].forEach((label, i) => {
        const x = [175, 280, 428][i], pos = i + 2;
        text(x, 53, label + "   " + pos, 11.5, true, n === pos ? rust : teal);
        if (n === pos) line(x, 61, [52, 99, 74][i], ochre, 2.5);
        else link(x - 5, 33, [90, 130, 110][i], 31, pos, label);
      });
    }
    text(40, 102, title, 26, true, teal);
    drawing(drawingKind, 482, 69, .58);
  }

  function toolIndex(compact: boolean) {
    contents(2, compact ? "Mes outils" : "Les outils du quotidien", "book");
    text(40, 129, "Dans le PDF, je clique sur un titre ou un numéro de page.", 12.5, false, quiet);
    const groups = new Map([[0, "Quand j’ai besoin de faire une pause ou de m’organiser"],
      [5, "Pour préparer une discussion et y revenir"], [9, "Pour demander du soutien"], [12, "Après un exercice guidé"]]);
    let pos = 148;
    basics.forEach((m, i) => {
      const heading = groups.get(i);
      if (!compact && heading) {
        band(40, pos + 7, 515, 27, green);
        text(49, pos + 26, heading, 13, true, teal);
        pos += 41;
      }
      const x = !compact || i < 7 ? 40 : 306;
      const y = !compact ? pos + 16 : 164 + i % 7 * 24;
      const w = !compact ? 515 : 249;
      const name = m.tool?.startsWith("dire-") && compact ? "Parler " + m.title.toLowerCase() : m.title;
      text(x + 4, y, name, !compact ? 13 : 11.75);
      text(x + w - 24, y, String(m.number), !compact ? 13 : 12, true, teal);
      line(x, y + 7, w);
      link(x, y - 16, w, !compact ? 26 : 23, m.number, m.title);
      if (!compact) pos += 27;
    });
    if (!compact) {
      text(40, 735, "Je peux imprimer la page qui m’intéresse ou la recopier.", 12.5, false, quiet);
      text(40, 754, "Je peux apporter une fiche en consultation pour en parler.", 12.5, false, quiet);
    }
  }

  function seriesIndex(cards: boolean) {
    const list = cards ? memos : plans;
    contents(2, title, cards ? "memo" : "calendar");
    text(40, 138, "Je peux choisir une fiche à partir de son exemple.", 12.5, false, quiet);
    text(40, 157, "Dans le PDF, je clique sur la ligne qui m’intéresse.", 12.5, false, quiet);
    band(40, 178, 515, 26, green);
    text(49, 196, "Schéma de pensées", 12, true, teal);
    text(246, 196, cards ? "Exemple de pensée" : "Exemple de geste", 12, true, teal);
    text(513, 196, "Page", 12, true, teal);
    list.forEach((m, i) => {
      const y = 196 + (i + 1) * 31;
      if (i % 2) band(40, y - 23, 515, 31, "#f5f8f6");
      text(49, y, m.section, 12.5, true);
      text(246, y, m.indexExample!, 12.5);
      text(522, y, String(m.number), 13, true, teal);
      line(522, y + 2.7, String(m.number).length * 7.5, "#6a9889");
      line(40, y + 8, 515, "#cedad5", .45);
      link(40, y - 23, 515, 31, m.number, m.section);
    });
    text(40, 718, cards ? "Au moment de remplir ma carte" : "Pour préparer ma semaine", 14, true, teal);
    text(40, 742, cards ? "Au recto, je note la situation et la pensée qui revient."
      : "Si mon geste me semble difficile, je peux le simplifier.", 12.5);
    text(40, 761, cards ? "Au verso, je note mon besoin et une réponse possible."
      : "Par exemple, je peux écrire une phrase avant de passer un appel.", 12.5);
  }

  // Chaque numéro de la grille renvoie directement à la fiche correspondante.
  function table(y: number, step: number, questions: boolean) {
    const columns = questions ? ["Moment", "Semaine", "Autres", "Pièges", "Progrès"] : ["Carte-mémo", "Plan de la semaine"];
    const w = questions ? 64 : 135;
    const left = 555 - columns.length * w;
    const font = questions ? 11 : 12;
    band(40, y - 18, 515, 26, green);
    text(49, y, "Schéma de pensées", 12, true, teal);
    columns.forEach((label, col) => text(left + w * col + 6, y, label, font, true, teal));
    const entries = questions ? exercises : [...memos, ...plans];
    SCHEMAS.forEach(({ slug, name }, i) => {
      const row = y + step * (i + 1);
      const targets = entries.filter((m) => m.slug === slug);
      if (i % 2) band(40, row - step + 8, 515, step, "#f5f8f6");
      text(49, row, name, questions ? 11.75 : 12.5);
      targets.forEach((m, j) => {
        const cell = left + w * j;
        const num = String(m.number);
        const x = cell + (questions ? 26 : j ? 59 : 42) - num.length * 3;
        text(x, row, num, book === "outils-complets" ? 12.5 : 13, true, teal);
        line(x, row + 2.7, num.length * 7.5, "#6a9889");
        link(cell, row - step + 8, w, step, m.number, name + " · " + m.title);
      });
      line(40, row + 8, 515, "#cedad5", .45);
    });
  }
  if (basics.length) toolIndex(book === "outils-complets");
  if (book === "memos" || book === "plans") seriesIndex(book === "memos");
  if (book === "outils-complets") {
    text(40, 359, "Les cartes-mémo et les plans", 18, true, teal);
    table(395, 23.5, false);
  }
  if (full) {
    contents(3, "Les cartes-mémo et les plans", "memo");
    text(40, 138, "La carte tient dans ma poche. Le plan me sert pendant la semaine.", 12.5, false, quiet);
    text(40, 157, "Je choisis le numéro dans la colonne qui m’intéresse.", 12.5, false, quiet);
    table(196, 31, false);
    text(40, 718, "Pour remplir ma première fiche", 14, true, teal);
    text(40, 742, "Je lis l’exemple, puis j’écris avec mes mots dans la partie libre.", 12.5);
    text(40, 761, "Je peux laisser une question de côté et y revenir plus tard.", 12.5);
  }
  if (luma) {
    contents(full ? 4 : 2, "Les exercices par schéma", "plant");
    band(40, 137, 515, 42, light);
    text(51, 163, "Avec Luma · " + luma.title, 14, true, ink);
    text(501, 163, "p. " + luma.number, 13, true, teal);
    link(40, 137, 515, 42, luma.number, "Le carnet de Luma");
    const keys = [
      ["Moment", "Que puis-je faire quand cette pensée revient ?"],
      ["Semaine", "Quel geste puis-je essayer plusieurs fois ?"],
      ["Autres", "Que puis-je dire à une autre personne ?"],
      ["Pièges", "Quelle habitude risque de me gêner ?"],
      ["Progrès", "Comment reconnaître ce qui change ?"],
    ];
    keys.forEach(([key, prompt], i) => {
      text(40, 207 + 21 * i, key, 12, true, teal);
      text(121, 207 + 21 * i, prompt, 12);
    });
    table(332, 27.5, true);
  }

  items.forEach((m, i) => {
    page = sheets[i];
    page.bookmark = (m.slug ? m.section + " · " : "") + m.title;
    const toc = !full || (m.tool && !m.slug) ? 2 : m.tool ? 3 : 4;
    page.parent = toc;
    text(40, 805, "Sommaire   /   p. " + toc, 11, true, teal);
    link(36, 790, 110, 31, toc, "Retour au sommaire");
  });
  pages.forEach((p, index) => {
    page = p;
    line(40, 785, 515, ochre, 1.3);
    if (index < opening) text(40, 805, title, 11, true, accent);
    text(489, 805, (index + 1) + " / " + pages.length, 11, true, quiet);
  });
  return pages;
}
