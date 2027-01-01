import { Page } from "../components/ui";
import { Icon } from "../components/Icon";
import { Introduction, PourContinuer, PremierEcran } from "../components/Essentiel";
import { Link, href } from "../lib/router";
import { AUTRES, dueToday, ESSENTIELLES, isEssential, LESSONS, nextToDo } from "../learn/lessons";
import { lessonStarted, lessonState, quizState } from "../learn/progress";
import { FAITS_CHAMPS, focusSchema, notes, retained } from "../lib/state";
import { continueTarget, listOrder, partLabel, partsRead } from "../learn/liste";
import { SCHEMA_PARTS } from "../learn/schemaLessons";
import { schemaBySlug } from "../data/schemas";

/**
 * Accueil : une seule prochaine étape, une autre porte, et l'aide. Cinq choix au plus (W3C, COGA 4.6.3).
 * Les outils, la sauvegarde et le reste ont leur onglet ou leur ligne dans le menu.
 */
export default function Home() {
  const st = lessonState.use();
  quizState.use();
  const kept = retained.use();
  const focus = focusSchema.use();
  const draft = notes.use();
  const next = nextToDo(st);
  const done = LESSONS.filter((l) => st[l.id]?.done).length;
  const due = done > 0 ? dueToday(3, st) : [];
  const order = listOrder(kept, focus);
  const cont = continueTarget(kept, focus, st);
  const contS = cont ? schemaBySlug(cont.slug) : undefined;
  const reprise = next && lessonStarted(st[next.id]);
  // Les comptes : sur l'essentiel tant qu'il n'est pas lu, sur la suite après.
  const lues = ESSENTIELLES.filter((l) => st[l.id]?.done).length;
  const essentielLu = lues === ESSENTIELLES.length;
  const enPlus = AUTRES.filter((l) => st[l.id]?.done).length;
  const compte = essentielLu ? `Pour aller plus loin : ${enPlus} sur ${AUTRES.length}` : `${lues} leçon${lues > 1 ? "s" : ""} sur ${ESSENTIELLES.length}`;
  // l'essentiel lu et rien en cours : la prochaine étape est un schéma
  const versSchemas = !cont && !!next && essentielLu && !reprise;

  // Première visite ou exercice libre. Les parcours en cours gardent la priorité.
  const libre = !cont && order.length === 0 && done === 0 && !reprise;
  const repriseFaits = libre && FAITS_CHAMPS.some((key) => draft[key]?.trim());
  if (libre && !repriseFaits) {
    return (
      <Page title="">
        <div className="wrap page-pad home home-neuf">
          <PremierEcran />
          <PourContinuer />
        </div>
      </Page>
    );
  }

  return (
    <Page title="">
      <div className="wrap page-pad home">
        <header className="home-hero">
          <img className="home-art" src={href("/img/lina-buste.webp")} width={312} height={312} alt="" decoding="async" />
          <div>
            <Introduction />
          </div>
        </header>

        <div className="home-cols">
          <div className="home-main">
            {repriseFaits ? (
              <section className="lx-carte lx-carte--grande next-lesson" aria-labelledby="nl-h">
                <p className="next-kicker">Mon exercice en cours</p>
                <h2 id="nl-h">Les faits et mes pensées</h2>
                <p>Votre brouillon est dans ce navigateur.</p>
                <Link to="/outils/faits#exercice" className="lx-touche lx-touche--pleine btn btn-primary btn-lg"><span>Reprendre mon exercice</span><Icon name="arrowRight" size={22} /></Link>
              </section>
            ) : cont && contS ? (
              <section className={`lx-carte lx-carte--grande next-lesson tone-b${contS.base}`} aria-labelledby="nl-h">
                <p className="next-kicker">Mon schéma en cours</p>
                <h2 id="nl-h">{contS.name}</h2>
                <p>{partLabel(cont.part)}. Environ {SCHEMA_PARTS.find((p) => p.id === cont.part)!.minutes} minutes.</p>
                <div className="lx-piste meter" role="img" aria-label={`${partsRead(cont.slug, st)} temps lus sur 3`}><i className="lx-plein" style={{ width: `${(partsRead(cont.slug, st) / 3) * 100}%` }} /></div>
                <Link to={`/schemas/${cont.slug}/${cont.part}`} className="lx-touche lx-touche--pleine btn btn-primary btn-lg"><span>Continuer</span><Icon name="arrowRight" size={22} /></Link>
              </section>
            ) : next && !versSchemas ? (
              <section className="lx-carte lx-carte--grande next-lesson" aria-labelledby="nl-h">
                <p className="next-kicker">{done === 0 && !reprise ? "Pour commencer" : reprise ? "Ma leçon en cours" : "Ma prochaine leçon"}</p>
                <h2 id="nl-h">{next.title}</h2>
                <p>{next.short}</p>
                <p className="next-meta"><Icon name="clock" size={18} />{next.minutes} minutes. {isEssential(next.id) ? `Leçon ${ESSENTIELLES.indexOf(next) + 1} sur ${ESSENTIELLES.length}.` : "Pour aller plus loin."}</p>
                {isEssential(next.id) && <div className="lx-piste meter" role="img" aria-label={`${lues} leçon${lues > 1 ? "s" : ""} terminée${lues > 1 ? "s" : ""} sur ${ESSENTIELLES.length}`}><i className="lx-plein" style={{ width: `${(lues / ESSENTIELLES.length) * 100}%` }} /></div>}
                <Link to={`/apprendre/${next.id}`} className="lx-touche lx-touche--pleine btn btn-primary btn-lg"><span>{reprise ? "Reprendre" : done === 0 ? "Commencer" : "Continuer"}</span><Icon name="arrowRight" size={22} /></Link>
              </section>
            ) : versSchemas ? (
              <section className="lx-carte lx-carte--grande next-lesson" aria-labelledby="nl-h">
                <p className="next-kicker">L’essentiel est lu</p>
                <h2 id="nl-h">{order.length ? "Mes schémas" : "Choisir un schéma"}</h2>
                <p>{order.length ? order.map((x) => schemaBySlug(x)!.name).join(", ") : "15 schémas de pensées, classés par besoin."}</p>
                <Link to="/schemas" className="lx-touche lx-touche--pleine btn btn-primary btn-lg"><span>{order.length ? "Voir mes schémas" : "Choisir mon schéma"}</span><Icon name="arrowRight" size={22} /></Link>
              </section>
            ) : (
              <section className="lx-carte lx-carte--grande next-lesson" aria-labelledby="nl-h">
                <p className="next-kicker">Parcours terminé</p>
                <h2 id="nl-h">Les {LESSONS.length} leçons sont lues</h2>
                <p>La suite se passe dans « Mes schémas », un schéma à la fois.</p>
                <Link to="/schemas" className="lx-touche lx-touche--pleine btn btn-primary btn-lg"><span>Mes schémas</span><Icon name="arrowRight" size={22} /></Link>
              </section>
            )}
          </div>

          <div className="home-side">
            {due.length === 0 && (cont || versSchemas ? (
              next && (
                <Link to="/apprendre" className="lx-carte lx-carte--touche act-card">
                  <span className="act-ic"><Icon name="route" size={26} /></span>
                  <span className="act-t"><b>Mon parcours</b><span>{compte}</span></span>
                  <Icon name="arrowRight" size={24} className="act-go" />
                </Link>
              )
            ) : next && (
              <Link to="/schemas" className="lx-carte lx-carte--touche act-card">
                <span className="act-ic"><Icon name="layers" size={26} /></span>
                <span className="act-t"><b>{order.length ? "Mes schémas" : "Choisir un schéma"}</b><span>{order.length ? order.map((x) => schemaBySlug(x)!.name).join(", ") : "15 schémas de pensées, classés par besoin."}</span></span>
                <Icon name="arrowRight" size={24} className="act-go" />
              </Link>
            ))}

            {due.length > 0 && (
              <Link to="/rappel" className="lx-carte lx-carte--touche act-card">
                <span className="act-ic"><Icon name="star" size={26} /></span>
                <span className="act-t"><b>Mon rappel du jour</b><span>{due.length} question{due.length > 1 ? "s" : ""}, 1 minute.</span></span>
                <Icon name="arrowRight" size={24} className="act-go" />
              </Link>
            )}

            <section className="lx-carte sos-card" aria-labelledby="sos-h">
              <h2 id="sos-h"><Icon name="heart" size={22} /> Ça ne va pas ?</h2>
              <div className="sos-2">
                <Link to="/outils/pause" className="lx-touche btn btn-soft"><Icon name="wind" size={20} /><span>Faire une pause</span></Link>
                <Link to="/aide" className="lx-touche btn btn-care"><Icon name="phone" size={20} /><span>Numéros d’aide</span></Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Page>
  );
}
