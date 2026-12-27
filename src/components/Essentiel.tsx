import { Icon } from "./Icon";
import { Link, href } from "../lib/router";
import { deepFr } from "../lib/typo";
import { ESSENTIELLES, MINUTES_ESSENTIEL } from "../learn/lessons";

/* L'accueil d'une première visite : l'idée centrale en une image, puis en 4 temps, avant toute leçon.
   Lina est une personne inventée ; elle revient dans toutes les images du site. */

const TEMPS = deepFr<{ titre: string; texte: string[]; img: string; alt: string }[]>([
  { titre: "Une petite chose arrive", texte: ["Lina écrit à une amie.", "Pas de réponse."],
    img: "lina-0", alt: "Lina, assise, regarde son téléphone d’un air inquiet." },
  { titre: "Une vieille peur revient", texte: ["« Elle va me laisser. »", "Enfant, Lina attendait seule."],
    img: "lina-2", alt: "Lina pose une main sur sa poitrine. Derrière elle, un souvenir : enfant, elle attend seule et serre son lapin en tissu." },
  { titre: "Lina fait comme avant", texte: ["Dix messages partent.", "Son amie s’éloigne. La peur grandit."],
    img: "lina-3", alt: "Lina, penchée sur son téléphone, envoie une longue file de messages. Plus loin, son amie s’en va." },
  { titre: "Lina fait autrement", texte: ["Elle s’arrête : « J’ai\u00a0peur. »", "Puis elle choisit un petit geste."],
    img: "lina-4", alt: "Le téléphone est posé sur une table. Lina, une main sur la poitrine, regarde avec douceur l’enfant de son souvenir." },
]);

export function PremierEcran() {
  const voir = () => {
    const h = document.getElementById("essentiel-h");
    h?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    h?.focus({ preventScroll: true });
  };
  return (
    <header className="pe">
      <div className="pe-t">
        <h1>Comprendre ses schémas</h1>
        <p className="lead">Un message reste sans réponse. Une vieille peur revient.</p>
        <p className="lead">C’est peut-être un <b>schéma</b> : une façon de voir et de réagir, apprise tôt.</p>
      </div>
      <img className="pe-img" src={href("/img/lina-1.webp")} width={1800} height={1500} fetchPriority="high"
        alt="Lina, adulte, attend une réponse sur son téléphone, l’air inquiet. Derrière elle, un souvenir : enfant, elle attendait seule près d’une fenêtre, dans la même position." />
      <div className="pe-a">
        <button type="button" className="lx-touche lx-touche--pleine btn btn-primary btn-lg" onClick={voir}><span>Voir l’essentiel, en 1 minute</span><Icon name="arrowDown" size={22} /></button>
        <Link to="/aide" className="lx-touche btn btn-care"><Icon name="heart" size={20} /><span>Ça ne va pas maintenant</span></Link>
      </div>
    </header>
  );
}

export function Essentiel() {
  return (
    <>
      <section className="es" aria-labelledby="essentiel-h">
        <h2 id="essentiel-h" tabIndex={-1}>L’essentiel en 4 temps</h2>
        <ol className="es-l">
          {TEMPS.map((t, i) => (
            <li key={t.titre} className={i === 3 ? "lx-carte es-c es-aide" : "lx-carte es-c"}>
              <div className="es-i" data-image>
                <img src={href(`/img/${t.img}.webp`)} width={1080} height={810} loading="lazy" decoding="async" alt={t.alt} />
                <span className="badge-n" aria-hidden="true">{i + 1}</span>
              </div>
              <h3>{t.titre}</h3>
              <div>{t.texte.map((x) => <p key={x}>{x}</p>)}</div>
            </li>
          ))}
        </ol>
        <p className="es-fin">Un schéma n’est ni un diagnostic, ni un défaut. <b>On peut apprendre à y répondre.</b></p>
      </section>

      <section className="es-suite" aria-labelledby="suite-h">
        <h2 id="suite-h">Et vous ?</h2>
        <Link to="/schemas" className="lx-touche lx-touche--pleine btn btn-primary btn-lg"><span>Trouver la phrase qui me parle</span><Icon name="arrowRight" size={22} /></Link>
        <p><Link to="/apprendre">Suivre plutôt le parcours : {ESSENTIELLES.length} leçons, {MINUTES_ESSENTIEL} minutes</Link></p>
        <p className="es-note">Ce site aide à comprendre. Il ne remplace pas un soignant. Lina est une personne inventée.</p>
      </section>
    </>
  );
}
