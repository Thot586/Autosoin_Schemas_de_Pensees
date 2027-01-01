import { BASES } from "../data/bases";
import { pen, sketch } from "../data/paperDrawings";
import type { PaperModel } from "./paper";
import { localDay } from "./semaines";
import type { CarnetRow } from "./state";

// Coordonnées en points sur A4. L'impression du navigateur et le fichier PDF
// emploient les mêmes tracés, retours à la ligne et sauts de page.
export type PaperSource = { models: PaperModel[] } | { rows: CarnetRow[] };
type Words = { text: string; size: number; bold: boolean; color: string };
type Shape = { path: string; fill?: string; stroke?: string; width: number; scale: number };
export type Ink = { x: number; y: number } & (Words | Shape);
export type PageInk = Ink[];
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
  function wrap(value: string, size: number, max: number, bold = false) {
    measure.font = (bold ? "700 " : "400 ") + "100px " + paperFont;
    const fits = (s: string) => measure.measureText(s).width * size / 100 <= max - 3;
    const lines: string[] = [];
    for (const paragraph of value.split(/\r?\n/)) {
      let row = "";
      for (const word of paragraph.trim().split(/[ \t]+/)) {
        const joined = row ? row + " " + word : word;
        if (fits(joined)) { row = joined; continue; }
        if (row) lines.push(row);
        row = "";
        for (const ch of word) {
          if (!fits(row + ch)) { lines.push(row); row = ""; }
          row += ch;
        }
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
  if ("models" in source) {
    for (const model of source.models) {
      start(model.section);
      for (const [path, fill, stroke = pen] of sketch(model.drawing)) {
        page.push({ x: 461, y: 58, width: 2.7, scale: .78, path, fill, stroke: stroke === "none" ? undefined : stroke });
      }
      let y = 86;
      for (const s of wrap(model.title, 22, 407, true)) { text(left, y, s, 22, true); y += 25; }
      for (const s of wrap(model.lead, 12.5, 407)) { text(left, y, s, 12.5); y += 16; }
      y = Math.max(y + 5, 157);
      if (model.safety) {
        for (const s of wrap(model.safety, 12, width, true)) { text(left, y, s, 12, true, "#923f26"); y += 16; }
        y += 4;
      }
      for (const s of wrap(model.material, 12, width)) { text(left, y, s, 12, false, quiet); y += 16; }
      y += 10;
      const examples = model.lines.map((l) => wrap(l.label ? l.label + " · " + l.example : l.example, 12, width - 63));
      const height = 37 + examples.reduce((n, rows) => n + 21 + (rows.length - 1) * 15, 0);
      rect(left, y, width, height, pale);
      rect(left, y, 3, height, teal);
      text(55, y + 20, model.slug ? "Exemple rempli" : "L’exemple de Luma", 12, true, teal);
      y += 42;
      examples.forEach((lines, index) => {
        text(55, y, String(index + 1) + ".", 12, true, teal);
        for (const s of lines) { text(79, y, s, 12); y += 15; }
        y += 6;
      });
      y += 21;
      text(left, y, "À moi, avec mes mots", 16, true, teal);
      text(401, y, "Date", 11, true, quiet);
      line(432, y + 2, right);
      y += 26;
      const prompts = model.lines.map((l, i) => wrap((i + 1) + ". " + l.question + (l.optional ? " (facultatif)" : ""), 12.5, width, true));
      // Conserver les répétitions d’une même semaine sur la feuille.
      const repeat = model.mode === "semaine" && model.slug;
      if (repeat === "echec") {
        for (let i = 0; i < 3; i++) {
          text(left, y, "Réussite " + (i + 1), 12, true, teal);
          for (const prompt of prompts) {
            text(left + 86, y, prompt[0], 12, true);
            line(left + 86, y + 23, right);
            y += 50;
          }
        }
      } else if (repeat === "relation-fusionnelle" || repeat === "controle-emotionnel") {
        const evening = repeat === "controle-emotionnel";
        for (const prompt of prompts) {
          text(left, y, prompt[0], 12.5, true);
          y += 19;
        }
        const count = evening ? 7 : 10;
        const space = (722 - y) / count;
        for (let i = 1; i <= count; i++) {
          y += space;
          text(left, y - 2, (evening ? "Soir " : "") + i, 11, true, teal);
          line(left + (evening ? 48 : 25), y, right);
        }
      } else {
        const space = Math.min(115, (731 - y) / prompts.length);
        for (const lines of prompts) {
          lines.forEach((s, j) => text(left, y + 16 * j, s, 12.5, true));
          for (let d = (lines.length - 1) * 16 + 24; d <= space - 13; d += 23) line(left, y + d, right);
          y += space;
        }
      }
      wrap(model.after, 12, width).forEach((s, i) => text(left, 745 + 15 * i, s, 12, false, quiet));
    }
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
