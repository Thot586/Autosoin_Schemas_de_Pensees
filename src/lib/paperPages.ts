import { assembleBook, type Book } from "./paperBook";
import { BASES } from "../data/bases";
import { pen, sketch } from "../data/paperDrawings";
import type { PaperModel } from "./paper";
import { localDay } from "./semaines";
import type { CarnetRow } from "./state";

// Coordonnées en points sur A4. L'impression du navigateur et le fichier PDF
// emploient les mêmes tracés, retours à la ligne et sauts de page.
// Une feuille personnelle a sa propre source. Aucune valeur saisie ne peut
// se glisser dans un modèle destiné à être distribué.
export type PersonalSheet = {
  title: string; drawing: PaperModel["drawing"]; fields: [string, string][];
  format?: "memo" | "plan";
};
export type PaperSource = { models: PaperModel[]; book?: Book } | { rows: CarnetRow[] } | { personal: PersonalSheet };
type Words = { text: string; size: number; bold: boolean; color: string };
type Shape = { path: string; fill?: string; stroke?: string; width: number; scale: number };
export type Ink = { x: number; y: number } & (Words | Shape);
type PageLink = { x: number; y: number; width: number; height: number; to: number; label: string };
export type PageInk = Ink[] & { links?: PageLink[]; bookmark?: string; parent?: number };
export const paperFont = '"Atkinson Hyperlegible Next Variable", sans-serif';
const teal = "#0d5658", dark = "#213638", pale = "#e9f4f0", gold = "#dfae51", quiet = "#415957";
const left = 40, right = 555, width = right - left;

export function makePages(source: PaperSource) {
  const pages: PageInk[] = [];
  let page: PageInk = [];
  const text = (x: number, y: number, value: string, size = 13, bold = false, color = dark) =>
    page.push({ x, y, text: value, size, bold, color });
  const line = (x: number, y: number, end: number, color = "#8baba7", weight = .7) =>
    page.push({ x, y, path: "M0 0 L" + (end - x) + " 0", stroke: color, width: weight, scale: 1 });
  const rect = (x: number, y: number, w: number, h: number, fill: string) =>
    page.push({ x, y, path: "M0 0 h" + w + " v" + h + " h-" + w + "Z", fill, width: 0, scale: 1 });
  const measure = document.createElement("canvas").getContext("2d")!;
  measure.fontKerning = "none";
  function wrap(value: string, size: number, max: number, bold = false, balance = false) {
    measure.font = (bold ? "700 " : "400 ") + "100px " + paperFont;
    const fits = (s: string) => measure.measureText(s).width * size / 100 <= max - 3;
    const lines: string[] = [];
    for (const paragraph of value.split(/\r?\n/)) {
      let row = "";
      const french = "models" in source;
      const words = (french ? paragraph.replace(/ +([?!:;»])/g, " $1").replace(/« +/g, "« ") : paragraph)
        .trim().split(/[ \t]+/);
      const start = lines.length;
      for (const word of words) {
        const joined = row ? row + " " + word : word;
        if (fits(joined)) { row = joined; continue; }
        if (row) lines.push(row);
        row = "";
        for (const ch of word) {
          if (!fits(row + ch)) { lines.push(row); row = ""; }
          row += ch;
        }
      }
      // Équilibrer les titres. Dans le corps, éviter une dernière ligne d’un seul mot.
      if (french && lines.length > start) {
        const previous = lines.at(-1)!.split(" ");
        const target = balance ? .75 : .38;
        while (previous.length > 1 && measure.measureText(row).width < measure.measureText(previous.join(" ")).width * target) {
          if (!balance && /[.!?]$/.test(previous.at(-1)!)) break;
          const next = previous.at(-1) + " " + row;
          if (!fits(next)) break;
          previous.pop();
          row = next;
        }
        lines[lines.length - 1] = previous.join(" ");
      }
      lines.push(row);
    }
    return lines;
  }
  function start(label: string) {
    page = [];
    pages.push(page);
    rect(left, 36, 5, 15, gold);
    text(left + 13, 48, label, 11, true, teal);
  }
  function illustrate(kind: PaperModel["drawing"]) {
    for (const [path, fill, stroke = pen] of sketch(kind)) {
      page.push({ x: 461, y: 58, width: 2.7, scale: .78, path, fill, stroke: stroke === "none" ? undefined : stroke });
    }
  }
  // Deux faces à replier dos à dos, ou trois volets en accordéon.
  function panels(y: number, n: number, h: number, label: string) {
    const w = n === 2 ? 243 : 170;
    const x = (595 - n * w) / 2;
    text(x, y - 14, label, 11, true, teal);
    page.push({ x, y, path: "M0 0 h" + (n * w) + " v" + h + " h-" + (n * w) + "Z", stroke: teal, width: 1.1, scale: 1 });
    for (let i = 1; i < n; i++) {
      const dash = Array.from({ length: Math.floor(h / 7) }, (_, j) => "M0 " + (j * 7) + " v4").join(" ");
      page.push({ x: x + i * w, y, path: dash, stroke: quiet, width: .9, scale: 1 });
    }
    return { x, w };
  }
  function card(y: number, fields: [string, string][]) {
    const { x, w } = panels(y, 2, 168, "Découper le contour, puis plier sur les pointillés");
    for (const [i, title] of ["Recto   /   Ma pensée", "Verso   /   Ma réponse"].entries()) {
      const a = x + w * i + 10;
      rect(a - 5, y + 5, w - 10, 22, pale);
      text(a, y + 20, title, 12, true, teal);
      fields.slice(i * 3, i * 3 + 3).forEach(([label, value], j) => {
        const b = y + 41 + j * 43;
        text(a, b, label, 10.5, true, quiet);
        if (!value) {
          line(a, b + 22, a + w - 20);
        } else {
          wrap(value, 11, w - 20).forEach((s, k) => text(a, b + 13 + k * 12, s, 11));
        }
      });
    }
  }
  function week(y: number) {
    text(left, y, "Les jours où j’ai essayé", 12, true, teal);
    ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].forEach((d, i) => {
      const x = left + 74 * i;
      page.push({ x, y: y + 12, path: "M0 0 h13 v13 h-13Z", stroke: quiet, width: 1, scale: 1 });
      text(x + 19, y + 23, d, 11, true, quiet);
    });
  }
  if ("personal" in source) {
    const { title, drawing, fields, format } = source.personal;
    const first = () => {
      start("Mes outils   /   Notes personnelles");
      illustrate(drawing);
      text(left, 87, title, 21, true, teal);
    };
    first();
    if (format === "memo" && fields.every(([, v]) => wrap(v, 11, 223).length <= 2)) {
      card(177, fields);
      text(left, 387, "Je garde ma carte à l’abri des regards.", 12, false, quiet);
    } else {
      // La place sur la carte ne limite jamais le texte saisi.
      let y = 157;
      const continuation = () => { first(); y = 157; };
      for (const [label, value] of fields) {
        if (y + 40 > 765) continuation();
        text(left, y, label, 12, true, teal);
        y += 21;
        if (!value.trim()) { line(left, y + 5, right); y += 18; }
        else for (const s of wrap(value.normalize("NFC"), 13, width)) {
          if (y > 765) continuation();
          text(left, y, s);
          y += 18;
        }
        y += 17;
      }
      if (format === "plan") { if (y > 730) continuation(); week(y); }
    }
  } else if ("models" in source) {
    for (const model of source.models) {
      start(model.section);
      illustrate(model.drawing);
      let y = 86;
      for (const s of wrap(model.title, 22, 407, true, true)) { text(left, y, s, 22, true); y += 33; }
      for (const s of wrap(model.lead, 12.5, 407)) { text(left, y, s, 12.5); y += 18.75; }
      y = Math.max(y + 3, 153);
      if (model.safety) {
        for (const s of wrap(model.safety, 12, width, true)) { text(left, y, s, 12, true, "#923f26"); y += 18; }
        y += 4;
      }
      for (const s of wrap(model.material, 12, width)) { text(left, y, s, 12, false, quiet); y += 18; }
      y += 10;
      const examples = model.lines.map((l) => {
        const label = l.label ?? (model.tool ? l.question : "");
        return wrap(label ? label + " · " + l.example : l.example, 12, width - 63);
      });
      const height = 37 + examples.reduce((n, rows) => n + 21 + (rows.length - 1) * 18, 0);
      rect(left, y, width, height, pale);
      rect(left, y, 3, height, teal);
      text(55, y + 20, model.slug || model.tool ? "Exemple rempli" : "L’exemple de Luma", 12, true, teal);
      y += 42;
      examples.forEach((lines, index) => {
        text(55, y, String(index + 1) + ".", 12, true, teal);
        for (const s of lines) { text(79, y, s, 12); y += 18; }
        y += 3;
      });
      y += 21;
      text(left, y, "À moi, avec mes mots", 16, true, teal);
      text(401, y, "Date", 11, true, quiet);
      line(432, y + 2, right);
      y += 26;
      const prompts = model.lines.map((l, i) => wrap((i + 1) + ". " + l.question + (l.optional ? " (facultatif)" : ""), 12.5, width, true));
      // Conserver les répétitions d’une même semaine sur la feuille.
      const repeat = model.mode === "semaine" && model.slug;
      if (model.tool === "memo") {
        text(left, y, "Je prépare ma phrase avant de remplir ma carte.", 12, true, quiet);
        line(left, y + 24, right);
        line(left, y + 47, right);
        card(y + 99, model.lines.map((l) => [l.question, ""]));
      } else if (model.tool === "pause") {
        const { x, w } = panels(y + 44, 3, 244, "Découper le contour et plier en accordéon sur les pointillés");
        const cues = ["Pieds au sol, je respire à mon rythme.", "Quelle émotion ? Quelle force, de 0 à 10 ?", "Quel geste puis-je faire maintenant ?"];
        ["Stop", "Nommer", "Choisir"].forEach((label, i) => {
          const a = x + i * w + 10;
          rect(a - 4, y + 50, w - 12, 31, pale);
          text(a, y + 71, (i + 1) + ". " + label, 15, true, teal);
          wrap(cues[i], 12, w - 20).forEach((s, j) => text(a, y + 102 + j * 18, s, 12));
          for (let j = 0; j < 5; j++) line(a, y + 163 + j * 26, a + w - 20);
        });
      } else if (repeat === "echec") {
        for (let i = 0; i < 3; i++) {
          text(left, y, "Réussite " + (i + 1), 12, true, teal);
          for (const prompt of prompts) {
            prompt.forEach((s, j) => text(left + 86, y + j * 18, s, 12, true));
            y += (prompt.length - 1) * 18;
            line(left + 86, y + 23, right);
            y += 50;
          }
        }
      } else if (repeat === "relation-fusionnelle" || repeat === "controle-emotionnel") {
        const evening = repeat === "controle-emotionnel";
        for (const prompt of prompts) {
          for (const s of prompt) { text(left, y, s, 12.5, true); y += 18.75; }
        }
        const count = evening ? 7 : 10;
        const space = (722 - y) / count;
        for (let i = 1; i <= count; i++) {
          y += space;
          text(left, y - 2, (evening ? "Soir " : "") + i, 11, true, teal);
          line(left + (evening ? 48 : 25), y, right);
        }
      } else {
        // Les questions sur plusieurs lignes conservent le même espace de réponse.
        const leading = 12.5 * 1.5;
        const extra = prompts.reduce((n, rows) => n + (rows.length - 1) * leading, 0);
        const space = Math.min(115, ((model.tool === "plan" ? 675 : 731) - y - extra) / prompts.length);
        for (const lines of prompts) {
          lines.forEach((s, j) => text(left, y + leading * j, s, 12.5, true));
          y += (lines.length - 1) * leading;
          for (let d = 24; d <= space - 13; d += 23) line(left, y + d, right);
          y += space;
        }
      }
      if (model.tool === "plan") week(690);
      wrap(model.after, 12, width).forEach((s, i) => text(left, 744 + 18 * i, s, 12, false, quiet));
    }
    if (source.book) return assembleBook(source.book, source.models, pages);
  } else {
    let y = 999;
    const newPage = () => {
      start("Mon carnet   /   Notes personnelles");
      text(left, 82, "Mes notes", 23, true, teal);
      y = 108;
    };
    for (const row of source.rows) {
      const base = BASES.find((b) => String(b.id) === row.base);
      const fields = [
        ["Situation", row.situation], ["Exercice", row.exercice], ["Émotion", row.emotion],
        ["Petite voix", row.voix], ["Besoin", base?.name ?? row.base], ["Ce que j’ai fait", row.fait],
        ["Ce que dirait l’adulte sain", row.adulte], ["Ce qui s’est passé ensuite", row.suite],
      ].flatMap(([key, value]) => value?.trim() ? [{ label: key!, lines: wrap(value.normalize("NFC"), 12.5, width - 10) }] : []);
      const date = localDay(row.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
      const heading = (continued: boolean) => {
        rect(left, y, width, 25, pale);
        text(left + 9, y + 17, date + (continued ? " · suite" : ""), 12, true, teal);
        y += 45;
      };
      const needed = 50 + fields.reduce((n, f) => n + 22 + f.lines.length * 17, 0);
      if (y + Math.min(needed, 655) > 773) newPage();
      heading(false);
      for (const f of fields) {
        if (y + 22 > 772) { newPage(); heading(true); }
        text(left + 4, y, f.label, 11, true, quiet);
        y += 16;
        for (const s of f.lines) {
          if (y > 773) { newPage(); heading(true); }
          text(left + 4, y, s, 12.5);
          y += 17;
        }
        y += 6;
      }
      y += 10;
    }
  }
  pages.forEach((p, index) => {
    page = p;
    line(left, 788, right, gold, 1.2);
    text(left, 805, "Comprendre ses schémas de pensées", 10.5, true, teal);
    text(491, 805, (index + 1) + " / " + pages.length, 10.5, true, quiet);
  });
  return pages;
}
