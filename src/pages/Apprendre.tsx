import { Page } from "../components/ui";
import { Icon } from "../components/Icon";
import { Link } from "../lib/router";
import { AUTRES, CHAPTERS, ESSENTIELLES, lessonsOf, MINUTES_ESSENTIEL, nextToDo } from "../learn/lessons";
import { lessonState } from "../learn/progress";

/** « Mon parcours » : l'essentiel en six étapes, puis « Pour aller plus loin » par chapitres. */
export default function Apprendre() {
  const st = lessonState.use();
  const done = ESSENTIELLES.filter((l) => st[l.id]?.done).length;
  const essentielLu = done === ESSENTIELLES.length;
  const next = nextToDo(st);
  // « vous êtes ici » : la leçon de l'essentiel en cours, sinon la première non lue
  const ici = next && ESSENTIELLES.includes(next) ? next : ESSENTIELLES.find((l) => !st[l.id]?.done);
  const rang = ici ? ESSENTIELLES.indexOf(ici) + 1 : 0;
  // aucun chapitre ouvert d'office tant que l'essentiel n'est pas lu
  const cur = essentielLu ? next?.chapter : undefined;
  const chapitres = CHAPTERS.filter((c) => lessonsOf(c.id).length > 0);
  const debut = done === 0 && !(next && (st[next.id]?.pos ?? 0) > 0);
  return (
    <Page title="Mon parcours">
      <div className="wrap page-pad">
        <h1>Mon parcours</h1>
        <p className="lead">{ESSENTIELLES.length} leçons courtes, environ {MINUTES_ESSENTIEL} minutes en tout.</p>
        <p>Ce parcours ne remplace pas un soignant. <Link to="/aide">Ça ne va pas maintenant ?</Link></p>
        <div className="lx-carte course-sum">
          <p className="steps-here">{ici ? <>Vous êtes ici : étape {rang} sur {ESSENTIELLES.length}.</> : <><b>L’essentiel est lu.</b> Les {ESSENTIELLES.length} étapes sont terminées.</>}</p>
          {essentielLu
            ? <Link to="/schemas" className="lx-touche lx-touche--pleine btn btn-primary" data-next="Mes schémas" data-to="/schemas"><span>Choisir mon schéma</span><Icon name="arrowRight" size={20} /></Link>
            : next && <Link to={`/apprendre/${next.id}`} className="lx-touche lx-touche--pleine btn btn-primary" data-next={debut ? "Commencer" : "Continuer"} data-to={`/apprendre/${next.id}`}><span>{(st[next.id]?.pos ?? 0) > 0 ? "Reprendre" : debut ? "Commencer" : "Continuer"} : {next.title}</span><Icon name="arrowRight" size={20} /></Link>}
          <nav className="steps-map" aria-label={`Les ${ESSENTIELLES.length} étapes de l’essentiel`}>
            <ol>
              {ESSENTIELLES.map((l, i) => {
                const state = st[l.id]?.done ? "done" : ici?.id === l.id ? "here" : "todo";
                return (
                  <li key={l.id} className={`step is-${state}`}>
                    <Link to={`/apprendre/${l.id}`} className="step-b" aria-current={state === "here" ? "step" : undefined}>
                      <span className="step-n" aria-hidden="true">{state === "done" ? <Icon name="check" size={20} /> : i + 1}</span>
                      <span className="step-t"><span className="sr-only">Étape {i + 1} : </span><b>{l.title}</b><small>{state === "done" ? "Terminée" : state === "here" ? "Vous êtes ici" : `À lire, ${l.minutes} min`}</small></span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>
          <p className="steps-done"><b>{done}</b> leçon{done > 1 ? "s" : ""} terminée{done > 1 ? "s" : ""} sur {ESSENTIELLES.length}</p>
        </div>

        <h2 className="h-sec">Pour aller plus loin</h2>
        <p>{AUTRES.length} leçons de plus, à lire quand vous voulez.</p>
        <ol className="chapters">
          {chapitres.map((c, ci) => {
            const ls = lessonsOf(c.id);
            const cd = ls.filter((l) => st[l.id]?.done).length;
            return (
              <li key={c.id} className="chapter" id={`chapitre-${c.id}`}>
                <details className="lx-carte" name="chapitre" open={c.id === cur}>
                <summary className="chapter-h">
                  <span className="chapter-n" aria-hidden="true">{ci + 1}</span>
                  <span><h3 className="chapter-t">{c.title}</h3><small>{cd === ls.length ? "Terminé" : `${cd} sur ${ls.length}`}</small></span>
                  <Icon name="chevronRight" size={22} />
                </summary>
                <ol className="lessons">
                  {ls.map((l) => {
                    const s = st[l.id];
                    const state = s?.done ? "done" : (s?.pos ?? 0) > 0 ? "doing" : next?.id === l.id ? "next" : "todo";
                    return (
                      <li key={l.id}>
                        <Link to={`/apprendre/${l.id}`} className={`lx-carte lx-carte--touche lrow is-${state} ${l.tone ? "tone-" + l.tone : ""}`}>
                          <span className="lrow-s" aria-hidden="true">{state === "done" ? <Icon name="check" size={18} /> : state === "doing" ? <Icon name="play" size={14} /> : <Icon name={l.icon ?? "book"} size={18} />}</span>
                          <span className="lrow-t">
                            <b>{l.title}</b>
                            <span>{l.short}</span>
                          </span>
                          <span className="lrow-m">
                            <small>{state === "done" ? "Terminée" : state === "doing" ? "En cours" : `${l.minutes} min`}</small>
                            <Icon name="chevronRight" size={20} />
                          </span>
                          <span className="sr-only">{state === "done" ? " (terminée)" : state === "doing" ? " (en cours)" : ` (${l.minutes} minutes)`}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
                </details>
              </li>
            );
          })}
        </ol>
      </div>
    </Page>
  );
}
