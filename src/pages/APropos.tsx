import { useEffect, useState } from "react";
import { Page, Section, Callout, Button, Card } from "../components/ui";
import { Icon } from "../components/Icon";
import { Link } from "../lib/router";
import { META } from "../data/meta";
import { Terms } from "../learn/Rich";

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

export default function APropos() {
  const [ev, setEv] = useState<InstallEvent | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    const on = (e: Event) => { e.preventDefault(); setEv(e as InstallEvent); };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  const install = async () => { if (!ev) return; await ev.prompt(); const r = await ev.userChoice; setEv(null); setMsg(r.outcome === "accepted" ? "Installé : je le retrouve sur mon écran d’accueil." : ""); };
  const share = async () => {
    const url = location.origin + location.pathname.replace(/a-propos\/?$/, "");
    const data = { title: META.nom, text: "Des exemples pour comprendre ses schémas de pensées.", url };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(url); setMsg("Lien copié.");
    } catch { setMsg(""); }
  };
  const ts = Number(__BUILD_ID__);
  const built = ts > 1e12 ? new Date(ts).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
  const hasLegal = !!(META.editeur || META.directeur || META.hebergeur || META.contact);

  return (
    <Page title="À propos et mentions">
      <header className="page-head">
        <div className="wrap">
          <h1>À propos de ce site</h1>
          <p className="lead">À quoi sert ce guide ? Où sont conservées mes notes ?</p>
          {META.statut && <p><span className="lx-plaque status-tag">{META.statut}</span></p>}
        </div>
      </header>

      <Section eyebrow="Le guide" title="Les pensées qui reviennent souvent">
        <Terms><div className="prose">
          <p>Une amie tarde à répondre. Un proche annule un rendez-vous. Chaque fois, je pense que la personne veut me quitter. J’interprète ces deux situations comme un abandon. Cette habitude est un <b>schéma de pensées</b>.</p>
          <p>Je peux noter dans mon carnet ce qui s’est passé. Je peux ensuite écrire ce que j’ai pensé et ressenti. Je peux aussi prévoir une autre réponse pour la prochaine fois.</p>
          <p>Ces exercices d’autosoin s’inspirent de la thérapie des schémas de Jeffrey Young. Ils peuvent préparer ou compléter une thérapie. Ils ne la remplacent pas.</p>
        </div></Terms>
      </Section>

      <Section className="alt" title="Ses limites" id="limites">
        <Terms><ul className="a-list">
          <li><Icon name="shield" size={20} /><span><b>Ce n’est pas un diagnostic.</b> Je peux me reconnaître dans une phrase sans avoir de trouble. Un professionnel formé peut m’aider à <Link to="/faire-le-point">faire le point</Link>. Je peux remplir le questionnaire abrégé de Young avec lui. Il m’aide ensuite à comprendre mes réponses.</span></li>
          <li><Icon name="heart" size={20} /><span><b>Ce n’est pas un soin.</b> Ni un dispositif médical, ni un suivi, ni un traitement. Je ne change pas mon traitement sans en parler à mon médecin.</span></li>
          <li><Icon name="phone" size={20} /><span><b>Ce n’est pas un service d’urgence.</b> Quand je vais très mal, je demande de l’aide d’abord : <Link to="/aide">numéros d’aide</Link> (3114, 15, 112).</span></li>
          <li><Icon name="eye" size={20} /><span><b>Il peut réveiller des souvenirs.</b> Si c’est trop lourd, je m’arrête et j’en parle à un soignant. Un souvenir très douloureux se travaille avec un professionnel.</span></li>
          <li><Icon name="info" size={20} /><span><b>Il n’a pas été évalué.</b> Ce support n’a pas fait l’objet d’une étude scientifique. Les 5 familles aident à comprendre les 15 schémas. Cette classification reste à confirmer.</span></li>
          <li><Icon name="lock" size={20} /><span><b>Sur un appareil partagé,</b> quelqu’un d’autre pourrait lire mes notes. Je peux tout effacer depuis <Link to="/mon-espace">Mon espace</Link>.</span></li>
        </ul></Terms>
        <p className="mt"><Link to="/apprendre/limites" className="lx-touche btn btn-soft"><Icon name="play" size={18} /><span>La leçon « Ce que ce support ne fait pas »</span></Link></p>
      </Section>

      <Section eyebrow="Mes données" title="Ce qui reste sur mon appareil">
        <div className="prose">
          <p>Mes schémas, mes cartes, mon plan et mes notes restent <b>uniquement dans mon navigateur</b>, sur cet appareil. Le site n’envoie rien : pas de compte, pas de cookie de suivi, pas de statistiques. Les polices et les images viennent du site lui-même.</p>
          <p>Conséquence : si je vide les données de mon navigateur ou si je change d’appareil, je perds mes notes. Je peux les <Link to="/mon-espace">sauvegarder dans un fichier</Link> et les restaurer ailleurs, ou tout effacer depuis <Link to="/mon-espace">Mon espace</Link>.</p>
          <p>Les liens vers d’autres sites (Mon soutien psy, annuaire de thérapeutes) s’ouvrent dans un nouvel onglet, seulement si je clique.</p>
        </div>
      </Section>

      <Section className="alt" eyebrow="Sur mon téléphone" title="L’installer comme une application">
        <div className="a-install">
          <Card>
            <h3><Icon name="phone" size={22} /> Téléphone ou tablette</h3>
            <ul className="a-steps">
              <li><b>Android (Chrome)</b> : menu ⋮, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».</li>
              <li><b>iPhone et iPad (Safari)</b> : bouton Partager, puis « Sur l’écran d’accueil ».</li>
            </ul>
          </Card>
          <Card>
            <h3><Icon name="sun" size={22} /> Ordinateur</h3>
            <p>Chrome et Edge : icône d’installation à droite de la barre d’adresse, ou menu, « Installer ».</p>
            {ev && <Button icon="download" onClick={install}>Installer maintenant</Button>}
          </Card>
        </div>
        <p className="small muted mt">Une fois ouvert une première fois avec internet, le site fonctionne aussi sans connexion.</p>
        <div className="row mt"><Button variant="soft" icon="share" onClick={share}>Partager ce site</Button></div>
        <p className="small mt" role="status" aria-live="polite">{msg}</p>
      </Section>

      <Section eyebrow="Auteurs et sources" title="Qui a fait quoi">
        <div className="a-credits">
          <img className="a-logo" src={`${__BASE__}img/crr-logo.png`} alt="Centre Ressource de Réhabilitation psychosociale (CRR)" width="171" height="98" loading="lazy" />
          <div className="prose">
            <p>{META.creditLong}.</p>
            <p>D’après J. Young, J. Klosko et M. Weishaar (<i>La thérapie des schémas</i>, De Boeck Supérieur). Les références complètes sont dans <Link to="/soutien#lectures">Pour aller plus loin</Link>.</p>
          </div>
        </div>
      </Section>

      <Section className="alt" eyebrow="Pour tous" title="Accessibilité">
        <div className="prose">
          <p>Le site vise le niveau AA des recommandations d’accessibilité (WCAG) : contrastes suffisants, navigation au clavier, lecteur d’écran pris en compte, texte agrandissable, thème clair ou sombre, animations désactivables. Aucun audit externe n’a encore été réalisé. Dans les réglages d’affichage (l’engrenage en haut sur ordinateur, le menu sur téléphone), je peux changer le thème, la taille du texte et réduire les animations.</p>
          {META.contact ? <p>Si quelque chose me bloque : <a href={`mailto:${META.contact}`}>{META.contact}</a>.</p> : null}
        </div>
      </Section>

      {hasLegal && (
        <Section eyebrow="Mentions" title="Mentions légales">
          <dl className="crow-dl">
            {META.editeur && <div><dt>Éditeur</dt><dd>{META.editeur}</dd></div>}
            {META.directeur && <div><dt>Directeur de la publication</dt><dd>{META.directeur}</dd></div>}
            {META.hebergeur && <div><dt>Hébergeur</dt><dd>{META.hebergeur}</dd></div>}
            {META.contact && <div><dt>Contact</dt><dd>{META.contact}</dd></div>}
          </dl>
        </Section>
      )}

      <Section>
        <Callout tone="info" title="Version du site" icon="info">
          <p className="small">{built ? `Mise à jour du ${built}. ` : ""}{META.statut && `${META.statut}.`}</p>
        </Callout>
      </Section>
    </Page>
  );
}
