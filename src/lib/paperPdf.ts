import { PDFDocument, rgb, LineCapStyle } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { paperFont, type PageInk } from "./paperPages";

const color = (hex: string) => rgb(...[1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16) / 255) as [number, number, number]);

export async function downloadPdf(pages: PageInk[], filename: string) {
  const doc = await PDFDocument.create();
  doc.setTitle(filename.replaceAll("-", " "));
  doc.setLanguage("fr-FR");
  doc.registerFontkit(fontkit);
  const fonts = await Promise.all([400, 700].map(async (weight) => {
    const response = await fetch(__BASE__ + "polices/atkinson-" + weight + ".ttf");
    if (!response.ok) throw new Error("Police indisponible");
    const font = await doc.embedFont(await response.arrayBuffer());
    return { font, chars: new Set(font.getCharacterSet()) };
  }));
  for (const parts of pages) {
    const page = doc.addPage([595, 842]);
    for (const item of parts) {
      const x = item.x, y = 842 - item.y;
      if ("path" in item) {
        page.drawSvgPath(item.path, { x, y, scale: item.scale, borderLineCap: LineCapStyle.Round,
          borderColor: item.stroke ? color(item.stroke) : undefined, borderWidth: item.stroke ? item.width : 0,
          color: item.fill ? color(item.fill) : undefined });
        continue;
      }
      const { font, chars } = fonts[Number(item.bold)];
      const value = item.text.replace(/[  ]/g, " ");
      if (!value) continue;
      if (Array.from(value).every((c) => chars.has(c.codePointAt(0)!))) {
        page.drawText(value, { x, y, size: item.size, font, color: color(item.color) });
      } else {
        // Un prénom, un symbole ou un autre alphabet peut manquer à la police latine.
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d")!;
        const style = (item.bold ? "700 " : "400 ") + 4 * item.size + "px " + paperFont;
        ctx.font = style;
        canvas.width = Math.ceil(ctx.measureText(value).width + 12);
        canvas.height = Math.ceil(7 * item.size);
        ctx.font = style;
        ctx.fillStyle = item.color;
        ctx.fillText(value, 4, 5 * item.size);
        const image = await doc.embedPng(canvas.toDataURL());
        page.drawImage(image, { x: x - 1, y: y - canvas.height / 4 + 1.25 * item.size, width: canvas.width / 4, height: canvas.height / 4 });
      }
    }
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([new Uint8Array(await doc.save())], { type: "application/pdf" }));
  link.download = filename + ".pdf";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
