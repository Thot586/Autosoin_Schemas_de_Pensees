import { schemaSheet, toolsBook } from "../data/paperTools";
import { PaperButton } from "../components/PaperModel";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { alignTool } from "../lib/anchors";
import { useReducedMotion } from "../lib/state";
import { SCHEMAS } from "../data/schemas";
import { PaperActions } from "../components/PaperActions";
import { openingPages, type Book } from "../lib/paperBook";
import { workbook } from "../lib/paper";
import { Page } from "../components/ui";
import { Icon, type IconName } from "../components/Icon";
import { Link, useLocation } from "../lib/router";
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

function sheetsFor(choice: string, models: ReturnType<typeof toolsBook>) {
  const series = (tool: "memo" | "plan") => SCHEMAS.map((schema) => schemaSheet(tool, schema));
  if (choice === "memos") return series("memo");
  if (choice === "plans") return series("plan");
  if (choice === "outils-complets" || choice === "outils-et-exercices") {
    const tools = [...models, ...series("memo"), ...series("plan")];
    return choice === "outils-complets" ? tools : [...tools, ...workbook()];
  }
  return choice ? models.filter((model) => model.tool === choice) : models;
}

type Edition = { id: string; title: string; pages?: number };

// Le navigateur garde son sélecteur natif. Le titre choisi peut occuper plusieurs lignes.
function BookChoice({ value, change, count, editions, individual, children }: {
  value: string; change: (id: string) => void; count: number;
  editions: Edition[]; individual?: Edition[]; children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const last = useRef(value);
  const calm = useReducedMotion();
  useLayoutEffect(() => {
    if (last.current === value) return;
    last.current = value;
    alignTool(box.current, calm);
  }, [value, calm]);
  const options = (list: Edition[]) => list.map(({ id, title, pages }) => <option key={id} value={id}>{title}{pages && " (" + pages + " p.)"}</option>);
  const current = editions.find((e) => e.id === value) ?? individual?.find((e) => e.id === value);
  return <div ref={box} className="book-choice">
    <label>Choix · <b aria-live="polite">{count} page{count > 1 ? "s" : ""}</b>
      <span className="lx-champ book-current">
        <span aria-hidden="true">{current?.title}</span>
        <Icon name="chevronDown" size={20} />
        <select value={value} onChange={(e) => change(e.target.value)}>
          {options(editions)}
          {individual && <optgroup label="Une seule fiche">{options(individual)}</optgroup>}
        </select>
      </span>
    </label>
    <div className="row">{children}</div>
  </div>;
}

function collection(book: Book, title: string, sheets: number) {
  return { id: book === "modeles" || book === "cahier" ? "" : book, book, title, pages: sheets + openingPages(book) };
}

const exerciseCount = 1 + 5 * SCHEMAS.length;
const allExercises = collection("cahier", "Tout le cahier", exerciseCount);
const basicCount = toolsBook().length;
const toolCount = basicCount + 2 * SCHEMAS.length;
const editions = [
  collection("modeles", "Les 14 modèles de base", basicCount),
  collection("outils-complets", "Tous les outils", toolCount),
  collection("outils-et-exercices", "Outils et exercices", toolCount + exerciseCount),
  collection("memos", "Les 15 cartes-mémo", SCHEMAS.length),
  collection("plans", "Les 15 plans de la semaine", SCHEMAS.length),
];

function OtherSheets() {
  const [choice, setChoice] = useState("");
  const models = toolsBook();
  const selected = sheetsFor(choice, models);
  const book = editions.find((e) => e.id === choice)?.book;
  const count = selected.length + (book ? openingPages(book) : 0);
  return <div className="tool-book">
    <b>Mes outils sur papier</b>
    <p>Les modèles utilisent des exemples fictifs. Mes réponses restent à part.</p>
    <BookChoice value={choice} change={setChoice} count={count} editions={editions}
      individual={models.map((m) => ({ id: m.tool!, title: m.title }))}>
      <PaperActions name={choice || "mes-outils"} source={() => ({ models: selected, book })} />
      {selected.length === 1 && <PaperButton model={selected[0]} />}
    </BookChoice>
    {book && <p>{selected.length} fiches, une couverture et un sommaire cliquable. Les fiches commencent page {openingPages(book) + 1}.</p>}
  </div>;
}

export default function Outils() {
  const { hash } = useLocation();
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

        <details className="lx-carte fold" id="documents" open={hash === "#documents" || undefined}>
          <summary><span>Les versions à imprimer</span><Icon name="chevronRight" size={22} /></summary>
          <OtherSheets />
          <div className="paper-book">
            <b>Mon cahier d’exercices</b>
            <p>Le cahier contient l’exemple de Luma et cinq fiches par schéma. Mes notes personnelles restent à part. Je peux aussi imprimer une seule fiche depuis son exercice.</p>
            <BookChoice value={book} change={setBook} count={book ? 5 : allExercises.pages}
              editions={[allExercises, ...SCHEMAS.map((s) => ({ id: s.slug, title: s.name }))]}>
              <PaperActions name={book ? "fiches-" + book : "cahier-des-15-schemas"} source={() => ({ models: workbook(book), book: book ? undefined : allExercises.book })} />
            </BookChoice>
            {!book && <p>{exerciseCount} fiches, une couverture et un sommaire cliquable. Les fiches commencent page 3.</p>}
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
