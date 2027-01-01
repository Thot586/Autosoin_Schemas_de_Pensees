import { useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { makePages, paperFont, type PageInk, type PaperSource } from "../lib/paperPages";
import { printPage } from "../lib/print";
import { Icon } from "./Icon";

// Garder la feuille hors du dialogue et de la table. Aucune autre note ne doit
// pouvoir rejoindre une fiche vierge, même en imprimant depuis le carnet.
function PrintPages({ pages, id }: { pages: PageInk[]; id: string }) {
  return createPortal(<div id={id} className="paper-output">
    {pages.map((page, i) => <div key={i} className="paper-page">
      {/* Une destination sur le SVG entier amène certains lecteurs au milieu de la page. */}
      {page.bookmark && <span className="paper-destination" id={id + "-" + (i + 1)} />}
      <svg viewBox="0 0 595 842" fontFamily={paperFont} style={{ fontKerning: "none" }}>
        {page.map((p, j) => "text" in p
          ? <text key={j} x={p.x} y={p.y} fontSize={p.size} fontWeight={p.bold ? 700 : 400} fill={p.color}>{p.text}</text>
          : <path key={j} d={p.path} transform={`translate(${p.x} ${p.y}) scale(${p.scale})`} stroke={p.stroke}
              strokeWidth={p.width} strokeLinecap="round" strokeLinejoin="round" fill={p.fill ?? "none"} />)}
        {page.links?.map(({ x, y, width, height, to, label }, j) =>
          <a key={"l" + j} href={"#" + id + "-" + to} aria-label={label}>
            <rect x={x} y={y} width={width} height={height} fill="transparent" />
          </a>)}
      </svg>
    </div>)}
  </div>, document.body);
}

export function PaperActions({ source, name, compact = false, personal = false, printClass = "" }: {
  source: () => PaperSource; name: string; compact?: boolean; personal?: boolean; printClass?: string;
}) {
  const downloadLabel = personal ? "Télécharger mes réponses en PDF" : "Télécharger le PDF";
  const printLabel = personal ? "Imprimer mes réponses" : "Imprimer";
  const [busy, setBusy] = useState(false);
  const [printing, setPrinting] = useState<PageInk[]>();
  const [error, setError] = useState(false);
  const id = name === "mon-carnet" ? "carnet-print" : "modele-print";
  const run = async (pdf: boolean) => {
    setBusy(true);
    setError(false);
    try {
      await document.fonts.ready;
      const pages = makePages(source());
      if (pdf) {
        const { downloadPdf } = await import("../lib/paperPdf");
        await downloadPdf(pages, name);
      } else {
        flushSync(() => setPrinting(pages));
        window.addEventListener("afterprint", () => setPrinting(undefined), { once: true });
        printPage(id);
      }
    } catch {
      setError(true);
    } finally { setBusy(false); }
  };
  return <>
    <span className="paper-actions noprint" aria-busy={busy}>
      <button type="button" className="paper-pdf" title={downloadLabel} aria-label={downloadLabel} disabled={busy} onClick={() => run(true)}>
        <Icon name="download" size={19} />{busy ? "…" : "PDF"}
      </button>
      <button type="button" title={printLabel} aria-label={printLabel} className={"paper-print " + printClass} disabled={busy} onClick={() => run(false)}>
        <Icon name="print" size={19} />{!compact && "Imprimer"}
      </button>
    </span>
    {error && <span role="alert">Fichier indisponible. Je peux réessayer ou imprimer.</span>}
    {printing && <PrintPages pages={printing} id={id} />}
  </>;
}
