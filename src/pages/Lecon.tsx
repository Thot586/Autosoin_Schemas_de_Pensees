import { useMemo } from "react";
import { LessonPlayer } from "../learn/LessonPlayer";
import { ESSENTIELLES, chapterOf, isEssential, lessonById, nextLessonAfter, openerFor } from "../learn/lessons";
import { lessonState } from "../learn/progress";
import type { Card } from "../learn/types";
import { deepFr } from "../lib/typo";
import NotFound from "./NotFound";

/** Une leçon : petit rappel (si une leçon précédente est terminée), cartes, « À retenir », fin. */
export default function Lecon({ id }: { id: string }) {
  const lesson = lessonById(id);
  // Construite une seule fois : les réponses données pendant la leçon ne changent pas la suite des cartes.
  const cards = useMemo<Card[] | null>(() => {
    if (!lesson) return null;
    const out: Card[] = [];
    const op = openerFor(lesson.id);
    if (op) out.push({ id: "rappel", kind: "rappel", title: "Petit rappel", quiz: op.quiz, from: op.label });
    out.push(...lesson.cards);
    out.push({ id: "retenir", kind: "retain", title: "À retenir", items: lesson.retain, tone: lesson.tone });
    // Fin de l'essentiel : à la 6e leçon, ou en lisant la dernière qui manquait.
    const st = lessonState.get();
    const reste = ESSENTIELLES.filter((l) => l.id !== lesson.id && !st[l.id]?.done);
    const derniere = ESSENTIELLES[ESSENTIELLES.length - 1].id === lesson.id;
    const essentielLu = isEssential(lesson.id) && reste.length === 0 && (derniere || !st[lesson.id]?.done);
    // à la 6e, s'il manque une leçon de l'essentiel, on la propose
    const next = essentielLu ? undefined : nextLessonAfter(lesson.id) ?? (derniere ? reste[0] : undefined);
    const rappel = "Les questions de cette leçon reviendront dans « Mon rappel du jour ».";
    out.push(deepFr<Card>({
      id: "fin", kind: "end", title: "Leçon terminée",
      body: essentielLu ? ["L’essentiel est lu.", rappel]
        : next ? ["Je peux continuer, ou m’arrêter là pour aujourd’hui.", rappel]
        : ["C’était la dernière leçon du parcours.", "Je peux maintenant avancer dans mes schémas, un à la fois."],
      primary: next ? { to: `/apprendre/${next.id}`, label: `Leçon suivante : ${next.title}`, icon: "arrowRight" }
        : { to: "/schemas", label: essentielLu ? "Choisir mon schéma" : "Mes schémas", icon: "layers" },
      links: [{ to: "/", label: "M’arrêter là pour aujourd’hui", icon: "home" }, { to: "/apprendre", label: essentielLu ? "Pour aller plus loin" : "Voir mon parcours", icon: "route" }, { to: `/apprendre/${lesson.id}/tout`, label: "Relire toute la leçon sur une page", icon: "book" }],
    }));
    return out;
  }, [lesson]);
  if (!lesson || !cards) return <NotFound />;
  return (
    <LessonPlayer storeKey={lesson.id} path={`/apprendre/${lesson.id}`} title={lesson.title}
      kicker={isEssential(lesson.id) ? `Leçon ${ESSENTIELLES.findIndex((l) => l.id === lesson.id) + 1} sur ${ESSENTIELLES.length}` : `Pour aller plus loin · ${chapterOf(lesson).title}`}
      ouverture={lesson.ouverture} cards={cards} tone={lesson.tone ?? "brand"} exitTo="/apprendre" />
  );
}
