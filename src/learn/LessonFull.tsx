import { Icon } from "../components/Icon";
import { CardBody, CardExtras } from "./Cards";
import { Rich, TermScope } from "./Rich";
import type { Card, Lesson } from "./types";

/** Le texte et une question de rappel restent lisibles sur une page, écran ou papier. */
export function LessonFull({ lesson, headingLevel = 2 }: { lesson: Lesson; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const cards = lesson.cards.filter((c): c is Card => c.kind !== "quiz" && c.kind !== "rappel" && c.kind !== "end");
  const rappel = lesson.ouverture ? lesson.cards.find((c) => c.kind === "quiz") : undefined;
  return (
    <div className="full">
      {lesson.ouverture && (
        <div className="lesson-ouverture">
          {lesson.ouverture.situation && <p>{lesson.ouverture.situation}</p>}
          <p><b>{lesson.ouverture.objectif}</b></p>
        </div>
      )}
      {cards.map((c) => (
        <TermScope key={c.id} card={c}>
        <section className={`lx-carte full-card lcard-${c.kind} ${c.tone ? "tone-" + c.tone : ""}`}>
          <H className="full-h">{"icon" in c && c.icon && <Icon name={c.icon} size={22} />} {c.title}</H>
          <div className="lcard-body"><CardBody card={c} onPick={() => {}} /></div>
          <CardExtras card={c} />
        </section>
        </TermScope>
      ))}
      {rappel?.kind === "quiz" && (
        <section className="lx-carte full-card rappel-papier">
          <H className="full-h"><Rich text={rappel.quiz.q} terms={false} /></H>
          <ul>{rappel.quiz.options.map((option) => <li key={option}><Rich text={option} terms={false} /></li>)}</ul>
          <details>
            <summary><span>Voir la réponse</span></summary>
            <p><b><Rich text={rappel.quiz.options[rappel.quiz.answer]} terms={false} /></b></p>
            <p><Rich text={rappel.quiz.explain} terms={false} /></p>
          </details>
        </section>
      )}
      <section className="lx-carte full-card full-retain">
        <H className="full-h"><Icon name="star" size={22} /> À retenir</H>
        <ul className="lc-retain">{lesson.retain.map((x, i) => <li key={i}><Icon name="star" size={20} /><span>{x}</span></li>)}</ul>
      </section>
    </div>
  );
}
