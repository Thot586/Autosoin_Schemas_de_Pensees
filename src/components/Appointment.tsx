import { useState } from "react";
import { APPOINTMENT } from "../data/autres";
import { printPage } from "../lib/print";
import { localDay } from "../lib/semaines";
import type { CarnetRow } from "../lib/state";
import { Button } from "./ui";

// Le choix d'une note à consulter est temporaire. Son contenu ne rejoint jamais
// la fiche. Seuls les mots saisis pour le rendez-vous entrent dans l'impression.
export function NoteReader({ rows }: { rows: CarnetRow[] }) {
  const [id, setId] = useState("");
  const note = rows.find((r) => r.id === id);
  if (!rows.length) return null;
  return (
    <details className="lx-carte fold appointment-reader noprint">
      <summary>Relire une note en privé</summary>
      <p>Cette note reste hors de ma fiche.</p>
      <select className="lx-champ" aria-label="Note à relire" value={id} onChange={(e) => setId(e.target.value)}>
        <option value="">Choisir une note</option>
        {[...rows].reverse().map((r) => <option key={r.id} value={r.id}>
          {localDay(r.date).toLocaleDateString("fr-FR")} · {r.situation}
        </option>)}
      </select>
      {note && <div className="practice-entry">
        <b>{note.situation}</b>
        {[note.exercice, note.emotion, note.voix, note.fait, note.adulte, note.suite].filter(Boolean).map((text, i) => <p key={i}>{text}</p>)}
      </div>}
    </details>
  );
}

// Placer la feuille seule hors du tableau. Les autres notes restent masquées,
// y compris lorsque la demande d’impression vient de la liste du carnet.
export function AppointmentPrint({ text }: { text: string }) {
  const print = () => {
    const sheet = document.createElement("article");
    sheet.id = "appointment-sheet";
    const title = document.createElement("h1");
    title.textContent = APPOINTMENT.title;
    const words = document.createElement("p");
    words.textContent = text;
    sheet.append(title, words);
    document.body.append(sheet);
    window.addEventListener("afterprint", () => sheet.remove(), { once: true });
    printPage(sheet.id);
  };
  return <Button className="appointment-print noprint" icon="print" variant="soft" onClick={print}>Imprimer ma fiche</Button>;
}
