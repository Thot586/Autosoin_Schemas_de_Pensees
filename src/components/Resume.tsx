import { useId, useRef, useState } from "react";
import { Icon } from "./Icon";
import { Link } from "../lib/router";
import { applyBackup, currentData, dayLabel, hasWork, parseBackup, summarize, summaryParts, type BackupData } from "../lib/backup";

type Picked = { data: BackupData; exportedAt: number | null };

/** « Reprendre mon travail » : je choisis le fichier de ma copie ; avant de remplacer quoi que ce soit,
 *  je vois ce qu'il contient et ce qu'il y a déjà sur cet appareil (et lequel est le plus récent). */
export function Resume({ inputId, compact = false }: { inputId?: string; compact?: boolean }) {
  const autoId = useId();
  const id = inputId ?? `resume-${autoId.replace(/:/g, "")}`;
  const fileRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState<string[] | null>(null);

  const clear = () => { setPicked(null); if (fileRef.current) fileRef.current.value = ""; };
  const pick = async (f: File | undefined) => {
    setError(""); setDone(null); setPicked(null);
    if (!f) return;
    if (f.size > 2_000_000) { setError("Ce fichier est trop volumineux pour être une copie de ce site."); return; }
    const r = parseBackup(await f.text());
    if (!r.ok) { setError(r.error); if (fileRef.current) fileRef.current.value = ""; return; }
    setPicked({ data: r.data, exportedAt: r.exportedAt });
  };
  const apply = () => {
    if (!picked) return;
    applyBackup(picked.data, picked.exportedAt);
    setDone(summaryParts(summarize(picked.data)));
    clear();
  };

  const here = currentData();
  const hereHas = hasWork(here) || summarize(here).lessons > 0;
  const fileS = picked ? summarize(picked.data) : null;
  const hereS = summarize(here);
  const newerHere = !!(fileS && hereHas && hereS.lastActivity && fileS.lastActivity != null && hereS.lastActivity > fileS.lastActivity);

  return (
    <div className="resume">
      {!compact && <p className="small muted">Le fichier s’appelle « mes-schemas-sauvegarde-… ». Je le cherche dans mes téléchargements, ou là où je l’ai rangé. Sur iPhone, si le fichier s’ouvre en aperçu dans Mail, je l’enregistre d’abord dans Fichiers.</p>}
      <input ref={fileRef} id={id} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
      <label htmlFor={id} className="lx-touche btn btn-soft"><Icon name="plus" size={20} /><span>Choisir le fichier de ma copie</span></label>
      <p className="small resume-err" role="alert">{error}</p>

      {picked && fileS && (
        <div className="lx-creux resume-cmp">
          <div className="resume-col">
            <p className="resume-h"><Icon name="save" size={18} /> Dans ce fichier{picked.exportedAt ? ` (copie du ${dayLabel(picked.exportedAt).slice(3)})` : ""}</p>
            <p>{summaryParts(fileS).join(" · ") || "Rien pour l’instant."}</p>
          </div>
          <div className="resume-col">
            <p className="resume-h"><Icon name="home" size={18} /> Sur cet appareil</p>
            <p>{hereHas ? summaryParts(hereS).join(" · ") || "Quelques pages lues." : "Rien pour l’instant."}{hereS.lastActivity && hereHas ? ` Dernière activité : ${dayLabel(hereS.lastActivity)}.` : ""}</p>
          </div>
          {newerHere
            ? <p className="resume-warn"><Icon name="info" size={18} /> Cet appareil a des réponses plus récentes que ce fichier. Si je reprends le fichier, elles seront remplacées.</p>
            : hereHas && <p className="resume-warn"><Icon name="info" size={18} /> Ce qui est sur cet appareil sera remplacé par le contenu du fichier.</p>}
          <div className="row">
            <button type="button" className="lx-touche lx-touche--pleine btn btn-primary" onClick={apply}><Icon name="check" size={20} /><span>Oui, reprendre ce fichier</span></button>
            <button type="button" className="lx-touche btn btn-ghost" onClick={clear}><span>Annuler</span></button>
          </div>
        </div>
      )}

      {done && (
        <div className="resume-ok" role="status">
          <p><Icon name="check" size={18} /> <b>C’est fait.</b> {done.length ? `J’ai retrouvé : ${done.join(" · ")}.` : ""}</p>
          <div className="row">
            <Link to="/schemas" className="lx-touche lx-touche--pleine lx-touche--petite btn btn-primary btn-sm"><span>Ma liste</span><Icon name="arrowRight" size={18} /></Link>
            <Link to="/" className="lx-touche lx-touche--petite btn btn-ghost btn-sm"><span>Accueil</span></Link>
          </div>
        </div>
      )}
    </div>
  );
}
