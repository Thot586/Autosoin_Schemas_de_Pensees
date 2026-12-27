import { useEffect, useId, useRef, type ReactNode } from "react";

/** Volet modal basé sur <dialog> : focus piégé, Échap, geste « retour » du téléphone, arrière-plan inerte, sans
 *  bibliothèque. Sa tête (naviguer.css du socle) reste en haut : le titre, « i » s'il y a quelque chose à dire, « Fermer ». */
export function Sheet({ open, onClose, label, title, dit, children, side = "bottom", className = "" }: {
  open: boolean; onClose: () => void; label: string; title: ReactNode; dit?: string; children: ReactNode; side?: "bottom" | "right" | "center"; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const ditId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); document.documentElement.classList.add("is-locked"); }
    if (!open && d.open) { d.close(); }
    if (!open) document.documentElement.classList.remove("is-locked");
    return () => { document.documentElement.classList.remove("is-locked"); };
  }, [open]);
  return (
    <dialog ref={ref} className={`sheet sheet-${side} ${className}`} aria-label={label}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet-body">
        {open ? (
          <>
            <div className="fenetre-tete">
              <div className="sheet-titre">{title}</div>
              {dit && <button type="button" className="lx-touche lx-touche--petite fenetre-info" aria-expanded={false} aria-controls={ditId}><span>Qu’est-ce que c’est ?</span></button>}
              <button type="button" className="lx-touche lx-touche--petite fenetre-fermer" onClick={onClose}>Fermer</button>
            </div>
            {dit && <p id={ditId} className="fenetre-dit" hidden>{dit}</p>}
            {children}
          </>
        ) : null}
      </div>
    </dialog>
  );
}
