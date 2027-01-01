import { useMemo } from "react";
import { Page, Term } from "../components/ui";
import { Icon } from "../components/Icon";
import { SchemaEmblem } from "../components/Emblem";
import { Link } from "../lib/router";
import { neighbours, schemaBySlug } from "../data/schemas";
import { baseById } from "../data/bases";
import { retained, focusSchema } from "../lib/state";
import { addToList, LIST_MAX, listOrder, nextEpisode, nextInList, partLabel, partsRead, partStatus, removeFromList } from "../learn/liste";
import { lessonStarted, lessonState } from "../learn/progress";
import { SCHEMA_PARTS, schemaLesson, type SchemaPartId } from "../learn/schemaLessons";
import { LessonPlayer } from "../learn/LessonPlayer";
import type { Card } from "../learn/types";
import NotFound from "./NotFound";
import { SEMAINES } from "../data/semaines";
import { PIEGES, PROGRES } from "../data/reperes";
import { signPath, socialPath, trapPath, weeklyPath } from "../lib/semaines";
import { GESTES } from "../data/gestes";
import { AUTRES } from "../data/autres";
import { practicePath } from "../lib/gestes";
import { Terms } from "../learn/Rich";

/** Une mise en garde écrite pour le premier geste (« En autosoin ») : elle le suit sur la page du schéma, mot pour mot. */
const GARDE = /(Pas avec une personne dont j’ai peur\.|Si quelqu’un parle de se faire du mal.*)$/;

/** Deux gestes parlent d'une personne citée dans la scène de « Dans le moment ». Ici le geste est seul : on dit de qui il s'agit. */
const SEUL: Record<string, string> = {
  abandon: "Deux colonnes : « Ce que je sais » (mon ami part mardi, il rentre jeudi) et « Ce que j’imagine » (il ne reviendra pas). Relire la première.",
  "mefiance-abus": "Qu’a fait la personne dont je me méfie, concrètement ? Ai-je des faits (promesse non tenue, secret trahi) ou seulement un air de déjà-vu ?",
};

/** Page d'un schéma : sa phrase, son besoin, et ses trois temps. */
export default function SchemaPage({ slug, tab }: { slug: string; tab?: string }) {
  const s = schemaBySlug(slug);
  if (!s) return <NotFound />;
  if (tab) {
    const t = tab === "dans-le-moment" ? "moment" : tab === "au-fil-des-semaines" ? "semaines" : tab;
    const part = SCHEMA_PARTS.find((p) => p.id === t);
    return part ? <SchemaPart slug={slug} part={part.id} /> : <NotFound />;
  }
  return <SchemaHub slug={slug} />;
}

function SchemaHub({ slug }: { slug: string }) {
  const s = schemaBySlug(slug)!;
  const b = baseById(s.base);
  const st = lessonState.use();
  const kept = retained.use();
  const focus = focusSchema.use();
  const go = nextEpisode(slug, st);
  const begun = partsRead(slug, st) > 0 || (go !== null && partStatus(slug, go, st) === "en-cours");
  const inList = kept.includes(slug);
  const full = !inList && kept.length >= LIST_MAX;
  const { prev, next } = neighbours(slug);
  const nextMine = inList ? nextInList(slug, kept, focus, st) : null;
  const nextMineS = nextMine ? schemaBySlug(nextMine) : undefined;
  const geste = s.moment.steps[0];
  const garde = GARDE.exec(s.autosoin.moment)?.[1];
  return (
    <Page title={s.name} tone={`b${s.base}`}>
      <div className="wrap-narrow page-pad sp">
        <p className="base-tag"><span className="w-bases-n">{b.id}</span> {b.name}</p>
        <div className="sp-title"><span className="emb-disc emb-lg"><SchemaEmblem slug={slug} size={44} /></span><h1><Term id={`s-${slug}`}>{s.name}</Term></h1></div>
        <blockquote className="lc-quote lc-quote-xl sp-voix"><span className="lc-quote-l">Ce que je me dis</span><p>{s.phrase}</p></blockquote>
        <section className="lx-carte geste" aria-labelledby="geste-h">
          <h2 id="geste-h">Que faire quand cette pensée revient ?</h2>
          <Terms><p><b className="geste-t">{geste.title}</b>{SEUL[slug] ?? geste.text}</p></Terms>
          {garde && <p className="geste-garde"><Icon name="info" size={18} />{garde}</p>}
        </section>
        <div className="row sp-go">
          {go && <Link to={`/schemas/${slug}/${go}`} className="lx-touche lx-touche--pleine btn btn-primary btn-lg" data-next={begun ? "Continuer" : "Commencer"} data-to={`/schemas/${slug}/${go}`}><span>{begun ? `Continuer : ${partLabel(go)}` : "Commencer"}</span><Icon name="arrowRight" size={22} /></Link>}
          {inList
            ? <button type="button" className="lx-touche btn btn-ghost" aria-pressed="true" onClick={() => removeFromList(slug)}><Icon name="check" size={20} /><span>Dans ma liste</span><span className="sr-only"> : retirer</span></button>
            : <button type="button" className="lx-touche btn btn-soft" aria-pressed="false" onClick={() => addToList(slug)} disabled={full}><Icon name="plus" size={20} /><span>{full ? "Ma liste est pleine" : "Garder dans ma liste"}</span></button>}
        </div>
        {full && <p className="muted">Votre liste a déjà 3 schémas. <Link to="/schemas">Retirez un schéma de votre liste</Link>.</p>}

        <h2 className="h-sec">Quel geste essayer ?</h2>
        <Link to={practicePath(slug)} className="lx-carte lx-carte--touche act-card practice-link">
          <span className="act-ic"><Icon name="play" size={22} /></span>
          <span className="act-t"><b>{GESTES[slug].title}</b><span>Dans le moment</span></span>
          <Icon name="arrowRight" size={22} className="act-go" />
        </Link>
        <Link to={weeklyPath(slug)} className="lx-carte lx-carte--touche act-card practice-link">
          <span className="act-ic"><Icon name="calendar" size={22} /></span>
          <span className="act-t"><b>{SEMAINES[slug].title}</b><span>Au fil des semaines</span></span>
          <Icon name="arrowRight" size={22} className="act-go" />
        </Link>
        <Link to={socialPath(slug)} className="lx-carte lx-carte--touche act-card practice-link">
          <span className="act-ic"><Icon name="chat" size={22} /></span>
          <span className="act-t"><b>{AUTRES[slug].title}</b><span>Avec les autres</span></span>
          <Icon name="arrowRight" size={22} className="act-go" />
        </Link>
        {(slug === "abandon" || slug === "echec") && (
          <p><Link to="/outils/faits">{slug === "abandon" ? "Distinguer ce que je sais de ce que j’imagine" : "Comparer ce que je crains à ce qui se passe"}</Link></p>
        )}
        <Terms><p className="lead">Ce dont j’ai besoin : {s.besoin}</p></Terms>
        <h2 className="h-sec">En trois temps</h2>
        <ol className="parts">
          {SCHEMA_PARTS.map((p, i) => {
            const ps = st[`schema:${slug}:${p.id}`];
            return (
              <li key={p.id}>
                <Link to={`/schemas/${slug}/${p.id}`} className={`lx-carte lx-carte--touche part ${ps?.done ? "is-done" : ""}`}>
                  <span className="part-n">{ps?.done ? <Icon name="check" size={20} /> : i + 1}</span>
                  <span className="part-t"><b>{p.label}</b><span>{p.short}</span><small>Environ {p.minutes} minutes{ps?.done ? " · déjà lu" : lessonStarted(ps) ? " · commencé" : ""}</small></span>
                  <Icon name="chevronRight" size={22} />
                </Link>
              </li>
            );
          })}
        </ol>
        <h2 className="h-sec">Qu’est-ce qui change pour moi ?</h2>
        <Link to={trapPath(slug)} className="lx-carte lx-carte--touche act-card practice-link">
          <span className="act-ic"><Icon name="search" size={22} /></span>
          <span className="act-t"><b>Le piège à éviter</b><span>{PIEGES[slug].title}</span></span>
          <Icon name="arrowRight" size={22} className="act-go" />
        </Link>
        <Link to={signPath(slug)} className="lx-carte lx-carte--touche act-card practice-link">
          <span className="act-ic"><Icon name="eye" size={22} /></span>
          <span className="act-t"><b>Les signes de progrès</b><span>{PROGRES[slug].title}</span></span>
          <Icon name="arrowRight" size={22} className="act-go" />
        </Link>
        <p className="mt"><Link to={`/outils/carte-memo?schema=${slug}`} className="lx-touche btn btn-ghost"><Icon name="copy" size={20} /><span>Ma carte-mémo pour ce schéma</span></Link></p>

        {inList ? (
          <nav className="pager" aria-label="Ma liste">
            <Link to="/schemas" className="lx-carte lx-carte--touche pager-l"><Icon name="layers" size={18} /><span><small>Ma liste</small>Voir ma liste</span></Link>
            {nextMineS ? <Link to={`/schemas/${nextMineS.slug}`} className="lx-carte lx-carte--touche pager-r"><span><small>Suivant dans ma liste</small>{nextMineS.name}</span><Icon name="arrowRight" size={18} /></Link> : <span />}
          </nav>
        ) : (
          <nav className="pager" aria-label="Autres schémas">
            {prev ? <Link to={`/schemas/${prev.slug}`} className="lx-carte lx-carte--touche pager-l"><Icon name="arrowLeft" size={18} /><span><small>Précédent</small>{prev.name}</span></Link> : <span />}
            {next ? <Link to={`/schemas/${next.slug}`} className="lx-carte lx-carte--touche pager-r"><span><small>Suivant</small>{next.name}</span><Icon name="arrowRight" size={18} /></Link> : <span />}
          </nav>
        )}
      </div>
    </Page>
  );
}

function SchemaPart({ slug, part }: { slug: string; part: SchemaPartId }) {
  const s = schemaBySlug(slug)!;
  const lesson = schemaLesson(slug, part)!;
  const kept = retained.use();
  const focus = focusSchema.use();
  const st = lessonState.use();
  const idx = SCHEMA_PARTS.findIndex((p) => p.id === part);
  const meta = SCHEMA_PARTS[idx];
  const nextPart = SCHEMA_PARTS[idx + 1];
  const inList = kept.includes(slug);
  // calculé une fois à l'ouverture : la carte de fin ne change pas pendant la lecture
  const nextMine = useMemo(() => (inList ? nextInList(slug, kept, focus, lessonState.get()) : null), [inList, slug, kept, focus]);
  const nextMineS = nextMine ? schemaBySlug(nextMine) : undefined;
  const cards = useMemo<Card[]>(() => {
    const stop = { to: "/", label: "M’arrêter là pour aujourd’hui", icon: "home" } as const;
    const liste = { to: "/schemas", label: inList ? "Voir ma liste" : "Voir les 15 schémas", icon: "layers" } as const;
    const fin: Card = nextPart
      ? { id: "fin", kind: "end", title: `${meta.label} : c’est lu`,
          body: [`Prochain temps : « ${nextPart.label} ».`, "Je peux aussi m’arrêter là : je reprendrai quand je veux."],
          primary: { to: `/schemas/${slug}/${nextPart.id}`, label: `Continuer : ${nextPart.label}`, icon: "arrowRight" },
          links: part === "moment" ? [{ to: practicePath(slug), label: GESTES[slug].title, icon: "play" }, liste, stop] : [liste, stop] }
      // fin du troisième temps : deux voies, de même poids
      : { id: "fin", kind: "end", title: "Les trois temps sont lus",
          body: [`J’ai lu les trois temps de « ${s.name} ». Deux voies s’offrent à moi :`,
            nextMineS ? `comprendre le schéma suivant de ma liste, « ${nextMineS.name} » ;` : "revenir à ma liste pour choisir la suite ;",
            "ou travailler celui-ci cette semaine : un seul pas, pendant une semaine."],
          primary: nextMineS ? { to: `/schemas/${nextMineS.slug}`, label: `Schéma suivant : ${nextMineS.name}`, icon: "arrowRight" } : liste,
          primary2: { to: `/outils/plan?schema=${slug}`, label: "Travailler celui-ci cette semaine", icon: "calendar" },
          links: [{ to: weeklyPath(slug), label: SEMAINES[slug].title, icon: "play" }, ...(nextMineS ? [liste] : []), stop], save: true };
    return [...lesson.cards, { id: "retenir", kind: "retain", title: "À retenir", items: lesson.retain }, fin];
  }, [lesson, meta, nextPart, part, slug, s.name, inList, nextMineS]);
  const aside = {
    label: "Ma liste",
    dit: "Ici, je vois mes trois temps et mes autres schémas.",
    content: (close: () => void) => <ListPanel slug={slug} part={part} st={st} kept={kept} focus={focus} close={close} />,
  };
  return (
    <LessonPlayer storeKey={`schema:${slug}:${part}`} path={`/schemas/${slug}/${part}`} title={s.name} kicker={`Temps ${idx + 1} sur 3 : ${meta.label.charAt(0).toLowerCase()}${meta.label.slice(1)}`}
      ouverture={lesson.ouverture} cards={cards} tone={lesson.tone} exitTo={`/schemas/${slug}`} aside={aside} />
  );
}

/** Le panneau « Ma liste », ouvert pendant la lecture : les trois temps de ce schéma, puis mes autres schémas. */
function ListPanel({ slug, part, st, kept, focus, close }: { slug: string; part: SchemaPartId; st: ReturnType<typeof lessonState.get>; kept: string[]; focus: string | null; close: () => void }) {
  const s = schemaBySlug(slug)!;
  const others = listOrder(kept, focus).filter((x) => x !== slug);
  return (
    <div className="lp">
      <h3 className="lp-h">{s.name}</h3>
      <ol className="eps eps-col" aria-label={`Les trois temps de « ${s.name} »`}>
        {SCHEMA_PARTS.map((p, i) => {
          const ps = partStatus(slug, p.id, st);
          const cur = p.id === part;
          return (
            <li key={p.id}>
              <Link to={`/schemas/${slug}/${p.id}`} className={`lx-carte lx-carte--touche ep is-${ps} ${cur ? "is-cur" : ""}`} aria-current={cur ? "page" : undefined} onClick={close}>
                <span className="ep-n" aria-hidden="true">{ps === "lu" ? <Icon name="check" size={16} /> : i + 1}</span>
                <span className="ep-t">{p.label}{cur && <small> · en ce moment</small>}<span className="sr-only">{ps === "lu" ? " (lu)" : ps === "en-cours" ? " (commencé)" : " (à voir)"}</span></span>
              </Link>
            </li>
          );
        })}
      </ol>
      {others.length > 0 && <>
        <h3 className="lp-h2">Mes autres schémas</h3>
        <ul className="lp-others">
          {others.map((o) => {
            const os = schemaBySlug(o)!;
            const ep = nextEpisode(o, st);
            return (
              <li key={o}>
                <Link to={ep ? `/schemas/${o}/${ep}` : `/schemas/${o}`} className={`lx-carte lx-carte--touche lp-o tone-b${os.base}`} onClick={close}>
                  <span className="emb-disc"><SchemaEmblem slug={o} size={26} /></span>
                  <span><b>{os.name}</b><small>{ep ? `Reprendre : ${partLabel(ep)}` : "Lu"} · {partsRead(o, st)} sur 3</small></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </>}
      <p className="lp-foot"><Link to="/schemas" className="lx-touche lx-touche--petite btn btn-ghost btn-sm" onClick={close}><Icon name="layers" size={18} /><span>{kept.length ? "Voir toute ma liste" : "Voir les 15 schémas"}</span></Link></p>
    </div>
  );
}
