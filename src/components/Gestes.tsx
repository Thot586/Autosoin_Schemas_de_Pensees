import { Link, href } from "../lib/router";

/**
 * Accueil, puis retour : les 2 premières pièces des 2 barres du haut (naviguer.css du socle). Le retour est fait par
 * naviguer.js : son lien reste un <a> simple, sinon le routeur du site prendrait l'appui avant le module.
 */
export function Gestes({ path, parent }: { path: string; parent: string | null }) {
  return (
    <>
      <Link to="/" className="lx-touche lx-touche--sombre barre-accueil" aria-current={path === "/" ? "page" : undefined}><span>Accueil</span></Link>
      {parent && <a href={href(parent)} className="lx-touche lx-touche--sombre barre-retour"><span>Retour</span></a>}
    </>
  );
}
