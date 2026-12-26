import { Page } from "../components/ui";
import { Icon } from "../components/Icon";
import { Link } from "../lib/router";
import { CHAPTERS, LESSONS, lessonsOf, nextToDo, TOTAL_MINUTES } from "../learn/lessons";
import { lessonState } from "../learn/progress";
import { useReducedMotion } from "../lib/state";

/** « Mon parcours » : six étapes, des leçons de 2 à 5 minutes. */
export default function Apprendre() {
  const st = lessonState.use();
  const done = LESSONS.filter((l) => st[l.id]?.done).length;
  const next = nextToDo(st);
  const cur = next?.chapter;
  const calm = useReducedMotion();
  const here = CHAPTERS.findIndex((c) => c.id === cur);
  // une étape de la carte ouvre son chapitre plus bas (un seul ouvert à la fois) et s'y rend
  const ouvrir = (id: string) => {
    const d = document.querySelector<HTMLDetailsElement>(`#chapitre-${id} > details`);
    if (!d) return;
    d.open = true;
    d.scrollIntoView({ behavior: calm ? "instant" : "smooth", block: "start" });
    d.querySelector("summary")?.focus({ preventScroll: true });
  };
  return (
    <Page title="Mon parcours">
      <div className="wrap page-pad">
        <h1>Mon parcours</h1>
        <p className="lead">{LESSONS.length} leçons de 2 à 5 minutes. Une par jour suffit.</p>
        <div className="lx-carte course-sum">
          <nav className="steps-map" aria-label={`Les ${CHAPTERS.length} étapes du parcours`}>
            <ol>
              {CHAPTERS.map((c, ci) => {
                const ls = lessonsOf(c.id);
                const cd = ls.filter((l) => st[l.id]?.done).length;
                const state = cd === ls.length ? "done" : c.id === cur ? "here" : "todo";
                return (
                  <li key={c.id} className={`step is-${state}`} style={{ "--fill": cd / ls.length } as React.CSSProperties} aria-current={state === "here" ? "step" : undefined}>
                    <button type="button" className="step-b" onClick={() => ouvrir(c.id)}>
                      <span className="step-n" aria-hidden="true">{state === "done" ? <Icon name="check" size={20} /> : ci + 1}</span>
                      <span className="step-t">{c.title}</span>
                      <span className="sr-only">{`Étape ${ci + 1} : ${c.title}, ${state === "done" ? "terminée" : state === "here" ? "vous êtes ici" : `${cd} leçon sur ${ls.length}`}`}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
          <p className="steps-here" aria-hidden="true">{here >= 0 ? <>Vous êtes ici : étape {here + 1} sur {CHAPTERS.length}, <b>{CHAPTERS[here].title}</b>.</> : <>Les {CHAPTERS.length} étapes sont terminées.</>}</p>
          <p><b>{done}</b> leçon{done > 1 ? "s" : ""} terminée{done > 1 ? "s" : ""} sur {LESSONS.length} · environ {Math.round(TOTAL_MINUTES / 5) * 5} minutes en tout</p>
          {next && <Link to={`/apprendre/${next.id}`} className="lx-touche lx-touche--pleine btn btn-primary" data-next={done === 0 ? "Commencer" : "Continuer"} data-to={`/apprendre/${next.id}`}><span>{(st[next.id]?.pos ?? 0) > 0 ? "Reprendre" : done === 0 ? "Commencer" : "Continuer"} : {next.title}</span><Icon name="arrowRight" size={20} /></Link>}
        </div>

        <ol className="chapters">
          {CHAPTERS.map((c, ci) => {
            const ls = lessonsOf(c.id);
            const cd = ls.filter((l) => st[l.id]?.done).length;
            return (
              <li key={c.id} className="chapter" id={`chapitre-${c.id}`}>
                <details className="lx-carte" name="chapitre" open={c.id === cur}>
                <summary className="chapter-h">
                  <span className="chapter-n" aria-hidden="true">{ci + 1}</span>
                  <span><h2 className="chapter-t">{c.title}</h2><small>{cd === ls.length ? "Terminé" : `${cd} sur ${ls.length}`}</small></span>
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
