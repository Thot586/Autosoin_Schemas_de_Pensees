import { PaperButton } from "../components/PaperModel";
import { paperTools } from "../data/paperTools";
import { Page } from "../components/ui";
import { Icon } from "../components/Icon";
import { Link } from "../lib/router";
import { LIENS } from "../data/liens";
import { schemaBySlug } from "../data/schemas";
import { focusSchema, retained } from "../lib/state";
import { listOrder } from "../learn/liste";
import { Terms } from "../learn/Rich";
import { Cite } from "../components/Cite";

/**
 * « Faire le point avec un professionnel » : remplace la fiche à cocher.
 * Le questionnaire de Young est protégé : aucune de ses phrases n'est reproduite ici (docs/QUESTIONNAIRE.md).
 */
export default function FaireLePoint() {
  const names = listOrder(retained.use(), focusSchema.use()).map((x) => `« ${schemaBySlug(x)!.name} »`);
  return (
    <Page title="Faire le point avec un professionnel">
      <div className="wrap-narrow page-pad point">
        <h1>Faire le point avec un professionnel</h1>
        <Terms><p className="lead">Un professionnel peut vous aider à reconnaître vos schémas de pensées.</p></Terms>

        <section aria-labelledby="pt-q">
          <h2 id="pt-q" className="h-sec">Le questionnaire de Young</h2>
          <ul className="point-l">
            <li>Vous lisez des phrases sur vous et sur votre vie.</li>
            <li>Vous dites si chaque phrase vous ressemble.</li>
            <li>Le professionnel parle des réponses avec vous.</li>
            <li><Terms>Le résultat ne suffit pas pour poser un diagnostic.</Terms></li>
          </ul>
          <p className="point-why"><Icon name="lock" size={22} /><span>Ce questionnaire est protégé par le droit d’auteur. Ce site ne peut donc pas le montrer.</span></p>
          <details className="lc-more">
            <summary><Icon name="plus" size={18} /> Les versions du questionnaire</summary>
            <Terms><p>Son nom est le YSQ. Il existe plusieurs versions. La version française courte a été étudiée chez des patients <Cite ids={["mauchand2011"]} />.</p></Terms>
          </details>
        </section>

        <section aria-labelledby="pt-qui">
          <h2 id="pt-qui" className="h-sec">À qui demander</h2>
          <ul className="doors">
            <li className="lx-carte door"><h3>Vous avez déjà un suivi</h3><p>Parlez-en à votre psychiatre, à votre psychologue ou à votre équipe de soins.</p></li>
            <li className="lx-carte door"><h3>Vous n’avez pas de suivi</h3><p>Votre médecin traitant peut vous orienter. Un centre médico-psychologique peut aussi vous recevoir. Les consultations y sont gratuites.</p>
              <a href={LIENS.cmp.url} target="_blank" rel="noopener noreferrer" className="lx-touche btn btn-soft"><Icon name="external" size={18} /><span>{LIENS.cmp.label}<span className="sr-only"> (nouvel onglet)</span></span></a></li>
            <li className="lx-carte door"><h3>Vous cherchez un thérapeute des schémas</h3><p>Des instituts tiennent la liste des thérapeutes formés.</p>
              <a href={LIENS.annuaire.url} target="_blank" rel="noopener noreferrer" className="lx-touche btn btn-soft"><Icon name="external" size={18} /><span>{LIENS.annuaire.label}<span className="sr-only"> (nouvel onglet)</span></span></a></li>
          </ul>
          <p><Link to="/soutien" className="point-more">Les autres soutiens possibles</Link></p>
        </section>

        <section aria-labelledby="pt-dire">
          <h2 id="pt-dire" className="h-sec">Ce que vous pouvez dire</h2>
          <blockquote className="lc-quote"><p>« J’ai lu un support sur les schémas. {names.length ? `Je me reconnais dans ${names.join(", ")}.` : "Je me reconnais dans certaines phrases."} J’aimerais faire le point avec vous. Connaissez-vous le questionnaire de Young ? »</p></blockquote>
          <p>Vos notes peuvent aider le professionnel. Vous pouvez les imprimer.</p>
          <div className="paper-slot"><PaperButton model={paperTools.point} /></div>
          <div className="row">
            <Link to="/mon-espace" className="lx-touche btn btn-soft"><Icon name="user" size={20} /><span>Mes notes, dans Mon espace</span></Link>
          </div>
        </section>

        <p className="point-sos"><Icon name="heart" size={22} /><span>Vous allez très mal en ce moment ? <Link to="/aide">Les numéros d’aide</Link></span></p>
      </div>
    </Page>
  );
}
