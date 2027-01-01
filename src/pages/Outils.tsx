import { useState } from "react";
import { SCHEMAS } from "../data/schemas";
import { PaperActions } from "../components/PaperActions";
import { workbook } from "../lib/paper";
import { Page } from "../components/ui";
import { Icon, type IconName } from "../components/Icon";
import { Link } from "../lib/router";
import { Terms } from "../learn/Rich";

interface Tool { to: string; icon: IconName; title: string; when: string }

/** Les outils, rangés par moment : la question de la personne est « de quoi ai-je besoin, là ? ». */
const NOW: Tool[] = [
  { to: "/outils/pause", icon: "wind", title: "La pause en trois temps", when: "Une émotion monte. Vous prenez le temps de choisir votre réponse." },
  { to: "/outils/gestes", icon: "layers", title: "Un exercice par schéma", when: "Vous choisissez ce que vous voulez essayer aujourd’hui." },
  { to: "/outils/faits", icon: "search", title: "Les faits et mes pensées", when: "Vous distinguez ce que vous savez de ce que vous imaginez." },
];
const WEEK: Tool[] = [
  { to: "/outils/semaines", icon: "calendar", title: "Au fil des semaines", when: "Essayez un geste et suivez vos essais dans le carnet." },
  { to: "/outils/pieges", icon: "search", title: "Les pièges à éviter", when: "Repérez une habitude gênante et choisissez un autre geste." },
  { to: "/outils/progres", icon: "eye", title: "Les signes de progrès", when: "Gardez une trace de ce qui change, même un peu." },
  { to: "/outils/carte-memo", icon: "copy", title: "Ma carte-mémo", when: "L’essentiel d’un schéma, sur une carte." },
  { to: "/outils/plan", icon: "calendar", title: "Mon plan de la semaine", when: "Un schéma, un geste, un moment." },
  { to: "/outils/carnet", icon: "pencil", title: "Mon carnet", when: "Relisez vos notes et complétez votre bilan." },
  { to: "/mon-espace", icon: "user", title: "Mon espace", when: "Retrouvez vos brouillons et vos sauvegardes." },
];
const TALK: Tool[] = [
  { to: "/outils/avec-les-autres", icon: "users", title: "Avec les autres", when: "Préparez vos mots, puis notez ce qui s’est passé." },
  { to: "/outils/dire", icon: "chat", title: "Dire ce qui ne va pas", when: "Vous préparez une conversation difficile." },
];
const PRO: Tool[] = [
  { to: "/faire-le-point", icon: "users", title: "Faire le point", when: "Vous cherchez vos schémas avec un professionnel." },
  { to: "/outils/rendez-vous", icon: "pencil", title: "Préparer mon rendez-vous", when: "Choisissez ce que vous voulez aborder en consultation." },
  { to: "/soutien", icon: "heart", title: "Où trouver un soutien", when: "Vous cherchez une aide en attendant un rendez-vous." },
];
const EXERCICES: Tool[] = [
  { to: "/outils/imagerie", icon: "eye", title: "Imaginer autrement", when: "Une scène récente et légère, en 10 minutes." },
  { to: "/outils/chaises", icon: "users", title: "Deux places, deux voix", when: "L’adulte sain répond à la petite voix, en 10 minutes." },
];
const DOCS: { file: string; title: string; kind: string }[] = [
  { file: "quand-demander-de-l-aide.pdf", title: "Quand demander de l’aide", kind: "PDF, 1 page" },
  { file: "dire-ce-qui-ne-va-pas.pdf", title: "Dire ce qui ne va pas, à remplir", kind: "PDF, 1 page" },
  { file: "carnet-de-schemas.docx", title: "Mon carnet de schémas, à remplir", kind: "Word" },
  { file: "plan-de-la-semaine.docx", title: "Mon plan pour la semaine, à remplir", kind: "Word" },
];

function Group({ id, title, tools }: { id: string; title: string; tools: Tool[] }) {
  return (
    <section aria-labelledby={id}>
      <h2 className="h-sec" id={id}>{title}</h2>
      <ul className="tools">
        {tools.map((t) => (
          <li key={t.to}>
            <Link to={t.to} className="lx-carte lx-carte--touche act-card">
              <span className="act-ic"><Icon name={t.icon} size={26} /></span>
              <span className="act-t"><b>{t.title}</b><span>{t.when}</span></span>
              <Icon name="arrowRight" size={24} className="act-go" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Outils() {
  const [book, setBook] = useState("");
  return (
    <Page title="Mes outils">
      <div className="wrap page-pad">
        <h1>Mes outils</h1>
        <Group id="o-now" title="Maintenant" tools={NOW} />
        <Group id="o-talk" title="Parler à quelqu’un" tools={TALK} />
        <Group id="o-week" title="Suivre mes essais" tools={WEEK} />
        <Group id="o-pro" title="Avec un professionnel" tools={PRO} />

        <details className="lx-carte fold">
          <summary><span>Deux exercices tirés de la thérapie</span><Icon name="chevronRight" size={22} /></summary>
          <Terms><p className="lx-creux tools-warn"><Icon name="info" size={20} /><span>Ces versions simplifiées ne remplacent pas un suivi. Elles peuvent réveiller des émotions fortes. <Link to="/soutien">Où trouver un soutien</Link></span></p></Terms>
          <ul className="tools">
            {EXERCICES.map((t) => (
              <li key={t.to}>
                <Link to={t.to} className="lx-carte lx-carte--touche act-card">
                  <span className="act-ic"><Icon name={t.icon} size={26} /></span>
                  <span className="act-t"><b>{t.title}</b><span>{t.when}</span></span>
                  <Icon name="arrowRight" size={24} className="act-go" />
                </Link>
              </li>
            ))}
          </ul>
        </details>

        <details className="lx-carte fold" id="documents">
          <summary><span>Les versions à imprimer</span><Icon name="chevronRight" size={22} /></summary>
          <div className="paper-book">
            <b>Mon cahier d’exercices</b>
            <p>Le cahier contient l’exemple de Luma et cinq fiches par schéma. Mes notes personnelles restent à part. Je peux aussi imprimer une seule fiche depuis son exercice.</p>
            <label>À emporter · <b aria-live="polite">{book ? 5 : 76} pages</b>
              <select className="lx-champ" value={book} onChange={(e) => setBook(e.target.value)}>
                <option value="">Tout le cahier</option>
                {SCHEMAS.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
              </select>
            </label>
            <PaperActions name={book ? "fiches-" + book : "cahier-des-15-schemas"} source={() => ({ models: workbook(book) })} />
          </div>
          <ul className="docs">
            {DOCS.map((d) => (
              <li key={d.file}>
                <a href={`${__BASE__}documents/${d.file}`} download className="lx-carte lx-carte--touche doc">
                  <Icon name="download" size={22} />
                  <span><b>{d.title}</b><small>{d.kind}</small></span>
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </Page>
  );
}
