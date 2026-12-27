import { useState } from "react";
import { Page, Section, Callout } from "../components/ui";
import { Icon } from "../components/Icon";
import { useLocation } from "../lib/router";
import { hasWork } from "../lib/backup";
import { Resume } from "../components/Resume";
import { CopyStatus, SaveButton } from "../components/SaveBlock";
import { ContinuerAnimation } from "../scenes/DeviceScenes";

/** Continuer sur un autre appareil (téléphone, ordinateur, tablette), dans un sens ou dans l'autre.
 *  Pas de compte ni de serveur : la personne fait passer elle-même une copie, en trois gestes. */
export default function Continuer() {
  const { search } = useLocation();
  // un appareil vide (ou le lien « J'ai déjà commencé ailleurs ») : « Reprendre » d'abord
  const resumeFirst = new URLSearchParams(search).has("reprendre") || !hasWork();
  const [show, setShow] = useState(false);

  const send = (
    <Section key="send" eyebrow="Depuis cet appareil" title="Je fais passer une copie">
      <ol className="steps3 steps3-s">
        <li className="lx-carte step3"><span className="lx-medaillon badge-n">1</span><h3>Je garde une copie</h3><p>Le bouton ci-dessous crée un petit fichier avec mon travail.</p></li>
        <li className="lx-carte step3"><span className="lx-medaillon badge-n">2</span><h3>Je me l’envoie</h3><p>Par mail ou par message à moi-même, ou dans mon espace de stockage (Drive, iCloud). Sur téléphone, le bouton propose directement ces choix.</p></li>
        <li className="lx-carte step3"><span className="lx-medaillon badge-n">3</span><h3>Je la reprends là-bas</h3><p>Sur l’autre appareil, j’ouvre ce site, puis « Reprendre mon travail », et je choisis le fichier.</p></li>
      </ol>
      <div className="mt"><SaveButton /></div>
      <CopyStatus className="mt" />
      <p className="small muted mt"><Icon name="lock" size={15} /> La copie contient mes notes : je l’envoie seulement à moi-même. Rien ne part sur internet sans mon geste.</p>
      <div className="mt">
        <button type="button" className="lx-touche btn btn-ghost" aria-expanded={show} onClick={() => setShow((v) => !v)}><Icon name="play" size={18} /><span>{show ? "Masquer l’animation" : "Voir comment faire"}</span></button>
        {show && <div className="mt"><ContinuerAnimation /></div>}
      </div>
    </Section>
  );
  const resume = (
    <Section key="resume" id="reprendre" className="alt" eyebrow="Sur cet appareil" title="Je reprends mon travail">
      <Resume />
    </Section>
  );

  return (
    <Page title="Continuer sur un autre appareil">
      <header className="page-head">
        <div className="wrap">
          <h1>Continuer sur un autre appareil</h1>
          <p className="lead">Mes réponses restent sur cet appareil : rien n’est envoyé sur internet. Pour continuer sur un téléphone, un ordinateur ou une tablette, je fais passer une copie moi-même.</p>
        </div>
      </header>
      {resumeFirst ? <>{resume}{send}</> : <>{send}{resume}</>}
      <Section>
        <Callout tone="info" title="Sur iPhone et iPad" icon="info">
          <p>Dans Safari, les données d’un site peuvent être effacées après sept jours d’utilisation de Safari sans l’ouvrir. Ajouté à l’écran d’accueil (bouton Partager, puis « Sur l’écran d’accueil »), il a son propre compteur et garde normalement ses données. Une copie reste la meilleure assurance.</p>
        </Callout>
      </Section>
    </Page>
  );
}
