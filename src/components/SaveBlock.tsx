import { useState } from "react";
import { Icon } from "./Icon";
import { Link } from "../lib/router";
import { askPersist, backupFileName, collectBackup, dayLabel, hasWork, markCopied, needsCopy, snoozeCopy } from "../lib/backup";
import { copieInfo } from "../lib/state";
import { downloadText } from "../lib/ics";

/** Crée la copie : sur téléphone, le partage du système (me l'envoyer, la ranger dans mes fichiers) ; sinon un téléchargement.
 *  Rien ne part sans mon geste : le fichier est créé sur l'appareil. Renvoie le message à afficher (vide si j'ai fermé le partage). */
export async function makeCopy(): Promise<string> {
  const name = backupFileName();
  const text = JSON.stringify(collectBackup(), null, 2);
  const file = typeof File === "function" ? new File([text], name, { type: "application/json" }) : null;
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  askPersist();
  if (file && nav.canShare?.({ files: [file] }) && nav.share) {
    try {
      await nav.share({ files: [file], title: "Ma copie" });
      markCopied();
      return "C’est fait. Sur l’autre appareil : « Reprendre mon travail », puis je choisis ce fichier.";
    } catch (e) {
      if ((e as DOMException)?.name === "AbortError") return "";
    }
  }
  downloadText(name, "application/json", text);
  markCopied();
  return `Le fichier « ${name} » est dans mes téléchargements.`;
}

/** Le bouton seul (page « Continuer sur un autre appareil »). */
export function SaveButton({ label = "Garder une copie", variant = "primary" }: { label?: string; variant?: "primary" | "soft" }) {
  const [msg, setMsg] = useState("");
  return (
    <div className="savebtn">
      <button type="button" className={`lx-touche ${variant === "primary" ? "lx-touche--pleine " : ""}btn btn-${variant}`} onClick={async () => setMsg(await makeCopy())}><Icon name="download" size={20} /><span>{label}</span></button>
      <p className="small saveblock-msg" role="status">{msg}</p>
    </div>
  );
}

/** L'invitation à garder une copie, aux moments-clés seulement (fin d'un schéma, bilan de la semaine) :
 *  elle ne s'affiche que s'il y a du nouveau depuis plus d'une semaine, et « Plus tard » la fait taire une semaine. */
export function SaveBlock({ className = "" }: { className?: string }) {
  copieInfo.use();
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  if (!done && !needsCopy()) return null;
  return (
    <div className={`lx-creux saveblock ${className}`}>
      <p className="saveblock-t"><Icon name="save" size={20} /> <b>Garder une copie de mon travail</b></p>
      {!done && <p className="small">Mes réponses restent sur cet appareil. Une copie évite de les perdre si je change d’appareil ou si le navigateur s’efface. Elle contient mes notes : je la garde pour moi.</p>}
      {!done && (
        <div className="row">
          <button type="button" className="lx-touche lx-touche--petite btn btn-soft btn-sm" onClick={async () => { const m = await makeCopy(); if (m) { setMsg(m); setDone(true); } }}><Icon name="download" size={18} /><span>Garder une copie</span></button>
          <button type="button" className="lx-touche lx-touche--petite btn btn-ghost btn-sm" onClick={() => snoozeCopy()}><span>Plus tard</span></button>
        </div>
      )}
      <p className="small saveblock-msg" role="status">{msg}</p>
      <Link to="/outils/continuer" className="lx-touche lx-touche--petite btn btn-ghost btn-sm"><Icon name="replay" size={18} /><span>Changer d’appareil : comment faire</span></Link>
    </div>
  );
}

/** Une ligne discrète : la date de ma dernière copie, et où en faire une. Rien s'il n'y a encore rien à garder. */
export function CopyStatus({ className = "" }: { className?: string }) {
  const info = copieInfo.use();
  if (!hasWork() && info.at == null) return null;
  return (
    <p className={`copystatus small muted ${className}`}>
      <Icon name="save" size={15} /> {info.at ? `Dernière copie de mon travail : ${dayLabel(info.at)}.` : "Pas encore de copie de mon travail."}{" "}
      <Link to="/outils/continuer">Garder une copie ou changer d’appareil</Link>
    </p>
  );
}
