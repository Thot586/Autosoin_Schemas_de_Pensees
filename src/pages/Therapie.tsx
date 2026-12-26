import { Page } from "../components/ui";
import { Icon } from "../components/Icon";
import { Link } from "../lib/router";
import { lessonById } from "../learn/lessons";
import { LessonFull } from "../learn/LessonFull";
import { LIENS } from "../data/liens";
import { Cite } from "../components/Cite";
import { Terms } from "../learn/Rich";

/** « La thérapie des schémas » : la leçon sur une page, l'annuaire, et le lien vers les références vérifiées. */
export default function Therapie() {
  const l = lessonById("therapie")!;
  return (
    <Page title="La thérapie des schémas">
      <div className="wrap-narrow page-pad">
        <Link to="/soutien" className="back"><Icon name="arrowLeft" size={18} /> Où trouver un soutien</Link>
        <h1>La thérapie des schémas</h1>
        <p className="lead">D’où vient cette approche, comment elle se pratique, ce qu’on en sait, et comment trouver un thérapeute formé.</p>
        <p><Link to="/apprendre/therapie" className="lx-touche lx-touche--pleine btn btn-primary"><Icon name="play" size={18} /><span>La découvrir carte par carte ({l.minutes} minutes)</span></Link></p>

        <LessonFull lesson={l} />

        <Terms><section className="lx-carte full-card" aria-labelledby="annuaire-h">
          <h2 className="full-h" id="annuaire-h"><Icon name="users" size={22} /> Trouver un thérapeute formé</h2>
          <p>L’annuaire de l’Institut Français de Thérapie des Schémas (IFTS) recense des thérapeutes formés à cette approche, en France et dans d’autres pays francophones ; certains sont aussi certifiés par la société internationale (ISST). Les informations sont données par les thérapeutes eux-mêmes. L’Institut est une association de formation : il ne soigne pas de patients <Cite ids={["ifts-annuaire", "isst-annuaire"]} />.</p>
          <div className="row">
            <a href={LIENS.annuaire.url} target="_blank" rel="noopener noreferrer" className="lx-touche btn btn-soft"><Icon name="external" size={20} /><span>{LIENS.annuaire.label}<span className="sr-only"> (nouvel onglet)</span></span></a>
            <a href={LIENS.annuaireIsst.url} target="_blank" rel="noopener noreferrer" className="lx-touche btn btn-ghost"><Icon name="external" size={20} /><span>{LIENS.annuaireIsst.label}<span className="sr-only"> (nouvel onglet)</span></span></a>
          </div>
          <p className="small muted mt">J’en parle d’abord avec mon équipe de soins ou mon médecin traitant. J’apporte ma carte-mémo et mon carnet : ils aident à démarrer.</p>
        </section></Terms>

        <section className="lx-carte full-card" aria-labelledby="refs-h">
          <h2 className="full-h" id="refs-h"><Icon name="book" size={22} /> Sources</h2>
          <p>Chaque source est citée dans le texte ; un clic ouvre sa fiche. Toutes les études sur la thérapie des schémas, avec leur fiabilité, sont réunies sur la page des références.</p>
          <p><Link to="/references#theme-therapie" className="lx-touche btn btn-soft"><Icon name="book" size={20} /><span>Les références</span></Link></p>
        </section>
      </div>
    </Page>
  );
}
