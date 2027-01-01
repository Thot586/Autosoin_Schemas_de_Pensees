import { pen, sketch } from "./paperDrawings";
import type { PaperModel } from "../lib/paper";
import type { PageInk } from "../lib/paperPages";

// Une seule illustration vectorielle, tracée de la même façon sur papier et dans le PDF.
// Les points restent dans le repère du dessin, de 0 à 515 sur 310.
export function coverDrawing(page: PageInk, palette: {
  binding: string; background: string; motif?: PaperModel["drawing"];
}) {
  const ink = "#18484a", jade = "#408c7b", sea = "#a9dece", ochre = "#f4c664";
  const cream = "#fffdf6", rust = "#cb6345", paper = "#ffffff", cool = "#d9eee8";
  const { binding, background, motif } = palette;
  function paint(path: string, fill?: string, stroke: string | undefined = ink, width = 2.2) {
    page.push({ x: 40, y: 242, path, fill, stroke: width ? stroke : undefined, width, scale: 1 });
  }
  const wash = (path: string, fill: string) => paint(path, fill, undefined, 0);
  wash("M45 189 Q13 117 101 81 C163 55 193 82 250 46 Q343 -5 419 55 C507 117 454 207 383 241 Q262 301 104 238Z", background);
  wash("M24 247 C27 226 261 219 400 230 Q491 230 488 249 C481 277 46 284 24 247", "#e7ebe4");
  // Branche derrière le livre.
  paint("M328 127 Q383 90 423 12 M373 80 L447 53 M387 62 L381 30");
  paint("M382 60 Q348 49 370 10 Q393 24 382 60Z", sea);
  paint("M406 45 Q397 14 436 5 Q442 32 406 45Z", jade);
  paint("M396 71 Q422 35 460 53 Q440 86 396 71Z", sea);
  paint("M358 94 Q329 82 340 48 Q368 56 358 94Z", jade);
  paint("M382 60 L374 31 M406 45 L424 22 M396 71 L437 58 M358 94 L346 67", undefined, ink, 1.4);
  // Reliure, tranches et pages légèrement bombées.
  paint("M67 97 Q175 74 239 105 Q313 72 399 91 L457 236 Q462 247 452 249 L262 270 Q245 281 225 270 L41 251 Q34 250 38 239Z", binding);
  paint("M70 94 L408 94 L445 237 L256 259 Q241 271 226 260 L48 240Z", cream);
  paint("M51 235 L212 252 M279 252 L442 231", undefined, "#9faea3", 1.4);
  paint("M50 228 L79 82 Q160 62 237 100 Q296 58 399 77 L444 224 Q329 214 245 258 Q160 213 50 228Z", paper);
  paint("M237 100 Q230 170 245 258 Q261 219 256 90 Q244 94 237 100Z", cool, ink, 1.2);
  paint("M237 100 Q240 171 245 258 M91 84 L64 225", undefined, ink, 1.8);
  // Marque-page.
  paint("M275 244 L299 236 L304 292 L291 282 L277 299Z", ochre);
  paint("M281 253 L283 280 M294 249 L296 269", undefined, rust, 1.4);
  // Fiche illustrée, avec ses deux bandes de ruban.
  paint("M102 95 L216 114 L204 191 L88 172Z", cream, ink, 1.7);
  if (motif) {
    wash("M104 101 L210 119 L199 184 L94 167Z", background);
    for (const [path, fill, stroke = pen] of sketch(motif)) {
      page.push({ x: 156, y: 355, scale: .6, width: 3, path, fill, stroke: stroke === "none" ? undefined : stroke });
    }
  } else {
    wash("M104 101 L210 119 L199 184 L94 167Z", "#fceaca");
    wash("M157 144 C158 119 189 121 191 143 Q187 162 169 158 Q156 156 157 144Z", ochre);
    paint("M96 155 Q116 127 141 146 Q171 163 204 148 L199 184 L94 167Z", sea, ink, 1.5);
    paint("M94 158 Q119 163 147 156 Q174 146 199 177 L199 184 L94 167Z", jade, ink, 1.5);
    paint("M160 177 Q168 171 149 166 Q141 162 157 155 Q148 165 174 167 Q187 171 177 180", cream, ink, 1);
  }
  wash("M87 108 L116 85 L125 97 L98 118Z M187 191 L212 168 L221 177 L197 200Z", ochre);
  paint("M91 190 Q125 186 172 202 M87 202 Q122 198 188 218", undefined, jade, 1.8);
  // Liste et crayon.
  for (let i = 0; i < 4; i++) {
    const x = 274 + i * 4, y = 110 + i * 27;
    paint(`M${x} ${y} l14 -3 l3 13 l-14 3Z`, i < 2 ? sea : paper, ink, 1.6);
    if (i < 2) paint(`M${x + 2} ${y + 3} l6 5 l9 -16`, undefined, ink, 2);
    paint(`M${x + 26} ${y + 1} q32 -10 ${i % 2 ? 55 : 75} -9`, undefined, "#6b9187", 2);
  }
  paint("M348 215 L350 183 L461 79 Q467 74 475 81 L483 90 Q488 97 482 103 L376 206Z", ochre);
  paint("M350 183 L376 206 L348 215Z", cream);
  paint("M349 202 L360 211 L348 215Z", ink);
  paint("M449 90 L473 113 L484 101 Q488 96 483 90 L475 81 Q467 74 461 79Z", "#f49072");
  paint("M442 97 L465 120 M359 187 L446 103 M372 196 L458 114 M340 216 L329 218 M340 225 L334 233", undefined, ink, 1.8);
  paint("M40 118 L15 109 M48 95 L28 74 M64 76 L57 53 M173 52 L176 29 M188 57 L203 42", undefined, rust, 3.2);
  paint("M252 26 Q254 44 269 44 Q255 47 253 62 Q251 47 235 46 Q250 42 252 26Z", ochre, ink, 1.6);
}
