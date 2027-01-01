import { trackingPath } from "../lib/semaines";
import { practiceNote } from "../lib/gestes";
import { printPage } from "../lib/print";
import { useState } from "react";
import { Page, Section, Callout, Button, Card, Pill } from "../components/ui";
import { Icon } from "../components/Icon";
import { Link, navigate } from "../lib/router";
import { schemaBySlug } from "../data/schemas";
import { CarteView } from "../components/SchemaBits";
import { retained, focusSchema, situations, notes, cartes, plan, carnet, last, isResumable } from "../lib/state";
import { clearPersonalData } from "../lib/store";
import { collectBackup, backupFileName, markCopied, askPersist } from "../lib/backup";
import { downloadText } from "../lib/ics";
import { Resume } from "../components/Resume";
import { CopyStatus } from "../components/SaveBlock";
import { ESSENTIELLES, isEssential, LESSONS } from "../learn/lessons";
import { lessonState } from "../learn/progress";

type NoteMeta = { label: string; to?: string };
/** Les notes écrites dans les leçons (cartes « Et moi ? ») et dans les outils. */
const LESSON_NOTES: Record<string, NoteMeta> = Object.fromEntries(
  LESSONS.flatMap((l) => l.cards.filter((c) => c.kind === "reflect").map((c) => [(c as { noteId: string }).noteId, { label: l.title, to: `/apprendre/${l.id}` }])),
);
function noteMeta(key: string): NoteMeta | null {
  if (key.startsWith("geste/")) return practiceNote(key);
  if (LESSON_NOTES[key]) return LESSON_NOTES[key];
  if (key.startsWith("dire-suite-")) return { label: "Après la discussion", to: `/outils/dire?avec=${key.slice("dire-suite-".length)}` };
  if (key.startsWith("dire-")) return { label: "Dire ce qui ne va pas, avec mes mots", to: "/outils/dire" };
  const fixed: Record<string, NoteMeta> = {
    "faits-situation": { label: "Ce que je sais", to: "/outils/faits" },
    "faits-pensee": { label: "Ce que j’imagine", to: "/outils/faits" },
    "faits-suite": { label: "Ce qui s’est passé", to: "/outils/faits" },
    "p5-prio": { label: "Mes schémas", to: "/schemas" },
    "p6-carte": { label: "Ma carte-mémo", to: "/outils/carte-memo" },
    "p6-pause": { label: "La pause en trois temps", to: "/outils/pause" },
    "p6-plan": { label: "Mon plan pour la semaine", to: "/outils/plan" },
    "p8-carnet": { label: "Mon carnet", to: "/outils/carnet" },
  };
  return fixed[key] ?? { label: "Une note" };
}

export default function MonEspace() {
  const st = lessonState.use();
  const doneLessons = LESSONS.filter((l) => st[l.id]?.done);
  const nPartsDone = doneLessons.length;
  const nEssentiel = doneLessons.filter((l) => isEssential(l.id)).length;
  const nEnPlus = nPartsDone - nEssentiel;
  const kept = retained.use();
  const focus = focusSchema.use();
  const sit = situations.use();
  const nts = notes.use();
  const crt = cartes.use();
  const pl = plan.use();
  const car = carnet.use();
  const lst = last.use();
  const noteList = Object.entries(nts).filter(([, v]) => v && v.trim()).map(([k, v]) => ({ k, v, m: noteMeta(k) })).filter((x): x is { k: string; v: string; m: NoteMeta } => !!x.m);
  const carteList = Object.entries(crt).filter(([, c]) => c.schema);
  const planFilled = !!(pl.geste || pl.quand || pl.obstacle || pl.soutien || pl.recompense);
  const planSchema = pl.slug ? schemaBySlug(pl.slug) : undefined;
  const empty = !nPartsDone && !kept.length && !carteList.length && !planFilled && !car.length && !noteList.length;

  const [msg, setMsg] = useState("");
  const [erase, setErase] = useState(false);

  const exportAll = () => { askPersist(); downloadText(backupFileName(), "application/json", JSON.stringify(collectBackup(), null, 2)); markCopied(); setMsg("Fichier téléchargé. Je le range à un endroit sûr : il contient mes notes."); };
  return (
    <Page title="Mon espace">
      <header className="page-head">
        <div className="wrap">
          <h1>Mon espace</h1>
          <p className="lead">Mes notes restent dans ce navigateur. Si je partage cet appareil, une autre personne pourrait les lire.</p>
        </div>
      </header>

      {empty && (
        <Section>
          <Callout tone="info" title="Rien ici pour l’instant" icon="sparkles">
            <p>Mon espace se remplit au fur et à mesure : les schémas que je garde, ma carte-mémo, mon plan, mon carnet, mes notes.</p>
            <p><Button to="/apprendre" icon="play">Commencer par le début</Button></p>
          </Callout>
        </Section>
      )}

      <div className="wrap noprint"><Link to="/outils#documents">Les modèles à remplir sur papier</Link></div>
      <Section title="Mon parcours">
        <div className="lx-piste meter" role="img" aria-label={`L’essentiel : ${nEssentiel} leçon${nEssentiel > 1 ? "s" : ""} terminée${nEssentiel > 1 ? "s" : ""} sur ${ESSENTIELLES.length}`}><i className="lx-plein" style={{ width: `${(nEssentiel / ESSENTIELLES.length) * 100}%` }} /></div>
        <p>{nPartsDone === 0 ? "Je n’ai pas encore terminé de leçon." : `L’essentiel : ${nEssentiel} leçon${nEssentiel > 1 ? "s" : ""} sur ${ESSENTIELLES.length}.`}</p>
        {nEnPlus > 0 && <p>Pour aller plus loin : {nEnPlus} leçon{nEnPlus > 1 ? "s" : ""}.</p>}
        <div className="row noprint">
          {lst && isResumable(lst.path) && <Button to={lst.path} variant={empty ? "soft" : "primary"} icon="play">Reprendre : {lst.title}</Button>}
          <Button to="/apprendre" variant="soft" icon="route">Mon parcours</Button>
        </div>
        {doneLessons.length > 0 && (
          <details className="me-retain">
            <summary><Icon name="star" size={18} /> Ce que j’ai retenu, leçon par leçon</summary>
            <ul>
              {doneLessons.map((l) => (
                <li key={l.id}><p className="me-retain-t"><Link to={`/apprendre/${l.id}`}>{l.title}</Link></p><ul>{l.retain.map((r, i) => <li key={i}>{r}</li>)}</ul></li>
              ))}
            </ul>
          </details>
        )}
      </Section>

      <Section className="alt" eyebrow="Mes schémas" title="Ceux que je garde">
        {kept.length === 0 ? (
          <p>Je n’ai pas encore gardé de schéma. Je peux en garder jusqu’à trois, depuis <Link to="/schemas">Mes schémas</Link>.</p>
        ) : (
          <ul className="schemacards me-kept">
            {kept.map((slug) => { const s = schemaBySlug(slug); if (!s) return null; return (
              <li key={slug}>
                <Link to={`/schemas/${slug}`} className={`lx-carte lx-carte--touche schemacard tone-b${s.base}`}>
                  <span className="schemacard-top"><b>{s.name}</b>{focus === slug && <Pill>Je commence par celui-ci</Pill>}</span>
                  <span className="quote schemacard-q">{s.phrase}</span>
                  <span className="schemacard-go">Ouvrir <Icon name="arrowRight" size={18} /></span>
                </Link>
              </li>
            ); })}
          </ul>
        )}
        <p className="mt noprint"><Button to="/faire-le-point" variant="soft" icon="chat">Faire le point avec un professionnel</Button></p>
        {Object.values(sit).some((v) => v && v.trim()) && (
          <div className="mt me-note"><p className="eyebrow">Les situations où je me reconnais</p>{Object.entries(sit).filter(([, v]) => v && v.trim()).map(([k, v]) => { const s = schemaBySlug(k); return <p key={k}><b>{s ? s.name : "Situation"}</b> · {v}</p>; })}</div>
        )}
      </Section>

      <Section eyebrow="Mes outils" title="Ma carte-mémo">
        {carteList.length === 0 ? (
          <p>Pas encore de carte. <Link to="/outils/carte-memo">Je crée ma carte-mémo</Link> : une carte par schéma, six lignes, un seul geste.</p>
        ) : (
          <>
            <div className="me-cartes">{carteList.map(([slug, c]) => { const sch = schemaBySlug(slug); return <CarteView key={slug} c={c} tone={sch ? `b${sch.base}` : undefined} />; })}</div>
            <div className="row mt noprint"><Button to="/outils/carte-memo" variant="soft" icon="pencil">Modifier mes cartes</Button></div>
          </>
        )}
      </Section>

      <Section className="alt" eyebrow="Cette semaine" title="Mon plan">
        {!planFilled ? (
          <p>Pas de plan pour l’instant. <Link to="/outils/plan">Je prépare mon plan de la semaine</Link> : un schéma, un geste, un moment.</p>
        ) : (
          <Card className="me-plan">
            <dl className="crow-dl">
              {planSchema && <div><dt>Mon schéma</dt><dd>{planSchema.name}</dd></div>}
              {pl.geste && <div><dt>Mon geste</dt><dd>{pl.geste}</dd></div>}
              {pl.quand && <div><dt>Quand</dt><dd>{pl.quand}</dd></div>}
              {pl.obstacle && <div><dt>Si l’obstacle arrive</dt><dd>{pl.obstacle}</dd></div>}
              {pl.soutien && <div><dt>Mon soutien</dt><dd>{pl.soutien}</dd></div>}
              {pl.recompense && <div><dt>Ma récompense</dt><dd>{pl.recompense}</dd></div>}
            </dl>
            <div className="row mt noprint"><Button to="/outils/plan" variant="soft" icon="pencil">Modifier mon plan</Button></div>
          </Card>
        )}
      </Section>

      <Section eyebrow="Au jour le jour" title="Mon carnet">
        {car.length === 0 ? (
          <p>Le carnet est vide. <Link to="/outils/carnet">Je note une première situation</Link> quand une émotion me paraît trop forte.</p>
        ) : (
          <>
            <p>{car.length} note{car.length > 1 ? "s" : ""} dans mon carnet. Les plus récentes apparaissent ici.</p>
            <ul className="me-carnet">
              {[...car].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id)).slice(0, 3).map((r) => <li key={r.id}><b>{r.date.split("-").reverse().join("/")}</b> · {r.situation}{r.emotion ? ` (${r.emotion})` : ""}{r.exercice && <div className="practice-entry">{r.exercice}</div>}{r.suite && <div><b>Et ensuite ?</b> {r.suite}</div>}
                {r.suivi && <Link className="noprint" to={trackingPath(r.suivi.slug, r.suivi.lundi)}>Relire cette semaine</Link>}</li>)}
            </ul>
            <div className="row noprint"><Button to="/outils/carnet" variant="soft" icon="pencil">Ouvrir mon carnet</Button></div>
          </>
        )}
      </Section>

      <Section className="alt" eyebrow="Mes mots" title="Mes notes">
        {noteList.length === 0 ? <p>Mes notes écrites dans les rubriques « À faire maintenant » apparaîtront ici.</p> : (
          <ul className="me-notes">
            {noteList.map(({ k, v, m }) => (
              <li key={k}>
                <p className="eyebrow">{m.to ? <Link to={m.to}>{m.label}</Link> : m.label}</p>
                <p>{v}</p>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section className="noprint" eyebrow="Mes données" title="Sauvegarder, restaurer, effacer">
        <div className="me-data">
          <Card>
            <h3><Icon name="download" size={22} /> Sauvegarder dans un fichier</h3>
            <p className="small muted">Pour garder mes notes en changeant de téléphone ou de navigateur, ou si je vide les données de mon navigateur. Le fichier se crée sur mon appareil, rien n’est envoyé nulle part.</p>
            <Button variant="soft" icon="download" onClick={exportAll}>Télécharger ma sauvegarde</Button>
            <CopyStatus className="mt" />
          </Card>
          <Card>
            <h3><Icon name="save" size={22} /> Reprendre mon travail</h3>
            <p className="small muted">Depuis une copie faite ici ou sur un autre appareil. Avant de remplacer quoi que ce soit, je vois ce que contient le fichier.</p>
            <Resume inputId="me-file" compact />
          </Card>
          <Card>
            <h3><Icon name="print" size={22} /> Imprimer mon espace</h3>
            <p className="small muted">Pour l’apporter en séance : seules mes données s’impriment, sans les menus.</p>
            <Button variant="soft" icon="print" onClick={() => printPage()}>Imprimer</Button>
          </Card>
          <Card>
            <h3><Icon name="trash" size={22} /> Tout effacer</h3>
            <p className="small muted">Supprime de cet appareil mes schémas gardés, cartes, plan, carnet et notes. Mes réglages d’affichage restent. Je télécharge d’abord une sauvegarde si je veux pouvoir revenir en arrière.</p>
            {!erase ? <Button variant="ghost" icon="trash" onClick={() => setErase(true)}>Effacer mes données</Button>
              : <div className="row"><Button variant="danger" onClick={() => { clearPersonalData(); setErase(false); setMsg("Données effacées de cet appareil."); navigate("/mon-espace"); }}>Oui, tout effacer</Button><Button variant="ghost" onClick={() => setErase(false)}>Annuler</Button></div>}
          </Card>
        </div>
        <p className="small mt" role="status" aria-live="polite">{msg}</p>
      </Section>
    </Page>
  );
}
