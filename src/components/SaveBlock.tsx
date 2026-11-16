import { useState } from "react";
import { Icon } from "./Icon";
import { Link } from "../lib/router";
import { backupFileName, collectBackup } from "../lib/backup";
import { downloadText } from "../lib/ics";

/** Garder une copie de mon travail, au bon moment (fin d'un schéma, plan de la semaine) : trois lignes, un bouton.
 *  Sur téléphone, le partage du système (m'envoyer le fichier, le ranger dans mes fichiers) ; sinon un téléchargement.
 *  Rien ne part sans mon geste : le fichier est créé sur l'appareil. */
export function SaveBlock({ className = "" }: { className?: string }) {
  const [msg, setMsg] = useState("");
  const save = async () => {
    const name = backupFileName();
    const text = JSON.stringify(collectBackup(), null, 2);
    const file = typeof File === "function" ? new File([text], name, { type: "application/json" }) : null;
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (file && nav.canShare?.({ files: [file] }) && nav.share) {
      try {
        await nav.share({ files: [file], title: "Ma sauvegarde" });
        setMsg("C’est fait. Pour reprendre ce fichier plus tard : Mon espace, « Restaurer une sauvegarde ».");
        return;
      } catch (e) {
        if ((e as DOMException)?.name === "AbortError") return; // j'ai fermé le partage : rien à dire
      }
    }
    downloadText(name, "application/json", text);
    setMsg(`Le fichier « ${name} » est dans mes téléchargements. Pour le reprendre plus tard : Mon espace, « Restaurer une sauvegarde ».`);
  };
  return (
    <div className={`saveblock ${className}`}>
      <p className="saveblock-t"><Icon name="save" size={20} /> <b>Garder une copie de mon travail</b></p>
      <p className="small">Mes réponses restent sur cet appareil. Une copie évite de les perdre si je change de téléphone ou si le navigateur s’efface. Elle contient mes notes : je la garde pour moi.</p>
      <button type="button" className="btn btn-soft btn-sm" onClick={save}><Icon name="download" size={18} /><span>Garder une copie</span></button>
      <p className="small saveblock-msg" role="status">{msg && <>{msg} <Link to="/mon-espace">Mon espace</Link></>}</p>
    </div>
  );
}
