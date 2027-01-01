import { Page } from "../components/ui";
import { Icon } from "../components/Icon";
import { Link } from "../lib/router";
import { BASES } from "../data/bases";
import { SchemaEmblem } from "../components/Emblem";
import { schemaBySlug, schemasOfBase } from "../data/schemas";
import { focusSchema, plan, retained } from "../lib/state";
import { lessonState } from "../learn/progress";
import { SCHEMA_PARTS } from "../learn/schemaLessons";
import { continueTarget, isSchemaRead, LIST_MAX, listOrder, partLabel, partsRead, partStatus, removeFromList } from "../learn/liste";
import { CopyStatus } from "../components/SaveBlock";

/**
 * « Mes schémas » : un seul chemin, choisir, lire, avancer.
 * D'abord la liste de la personne (un à trois schémas), puis les quinze, repliés par besoin : un seul besoin ouvert à la fois.
 */
export default function Schemas() {
  const kept = retained.use();
  const focus = focusSchema.use();
  const st = lessonState.use();
  const pl = plan.use();
  const order = listOrder(kept, focus);
  const cont = continueTarget(kept, focus, st);
  const week = pl.slug ? schemaBySlug(pl.slug) : undefined;

  return (
    <Page title="Mes schémas de pensées">
      <div className="wrap page-pad">
        <h1>Mes schémas de pensées</h1>

        {order.length > 0 && (
          <section className="ml" aria-labelledby="ml-h">
            <h2 id="ml-h" className="h-sec">Ma liste <span className="h-count">{order.length} sur {LIST_MAX}</span></h2>
            {cont ? (
              <Link to={`/schemas/${cont.slug}/${cont.part}`} className={`lx-carte lx-carte--touche next-card tone-b${schemaBySlug(cont.slug)!.base}`}>
                <span><small>Continuer</small><b>{schemaBySlug(cont.slug)!.name} · {partLabel(cont.part)}</b><span>Environ {SCHEMA_PARTS.find((p) => p.id === cont.part)!.minutes} minutes.</span></span>
                <Icon name="arrowRight" size={26} />
              </Link>
            ) : (
              <p className="ml-done"><Icon name="check" size={20} /> Tous les schémas de votre liste sont lus.</p>
            )}

            {week && (
              <div className={`ml-week tone-b${week.base}`}>
                <p className="ml-week-t"><Icon name="calendar" size={20} /> <span><small>Cette semaine</small><b>{week.name}</b>{pl.geste && <span>Mon geste : {pl.geste}</span>}</span></p>
                <Link to="/outils/plan" className="lx-touche btn btn-soft"><Icon name="calendar" size={18} /><span>Mon plan</span></Link>
              </div>
            )}

            <ol className="ml-list">
              {order.map((slug) => <ListItem key={slug} slug={slug} isFocus={slug === order[0]} />)}
            </ol>
            <CopyStatus />
          </section>
        )}

        <section aria-labelledby="ch-h">
          <h2 id="ch-h" className="h-sec">{order.length ? "Les 15 schémas" : "Dans quoi vous reconnaissez-vous le plus ?"}</h2>
          <div className="bneeds">
            {BASES.map((b) => (
              <details key={b.id} name="besoin" className={`lx-carte sgroup bneed tone-b${b.id}`}>
                <summary>
                  <span className="w-bases-n">{b.id}</span>
                  <span className="bneed-t"><b>{b.name}</b><span>{b.manque}</span></span>
                  <Icon name="chevronRight" size={22} />
                </summary>
                <ul className="srows">
                  {schemasOfBase(b.id).map((s) => <SchemaRow key={s.slug} slug={s.slug} name={s.name} phrase={s.phrase} base={s.base} done={partsRead(s.slug, st)} inList={kept.includes(s.slug)} />)}
                </ul>
              </details>
            ))}
          </div>
        </section>

        <Link to="/faire-le-point" className="lx-carte lx-carte--touche act-card bneed-pro">
          <span className="act-ic"><Icon name="users" size={26} /></span>
          <span className="act-t"><b>Faire le point avec un professionnel</b><span>Vous voulez savoir quels schémas sont les vôtres.</span></span>
          <Icon name="arrowRight" size={24} className="act-go" />
        </Link>
      </div>
    </Page>
  );
}

/** Un schéma de ma liste : ses trois temps comme des épisodes (lu, en cours, à voir). */
function ListItem({ slug, isFocus }: { slug: string; isFocus: boolean }) {
  const st = lessonState.use();
  const s = schemaBySlug(slug)!;
  const read = isSchemaRead(slug, st);
  return (
    <li className={`lx-carte ml-item tone-b${s.base} ${read ? "is-read" : ""}`}>
      <Link to={`/schemas/${slug}`} className="ml-head">
        <span className="emb-disc"><SchemaEmblem slug={slug} size={30} /></span>
        <span className="ml-name"><b>{s.name}</b>{isFocus && !read && <span className="lx-plaque tag">En premier</span>}{read && <span className="lx-plaque tag tag-ok">Lu</span>}</span>
        <Icon name="chevronRight" size={20} />
      </Link>
      <ol className="eps" aria-label={`Les trois temps de « ${s.name} »`}>
        {SCHEMA_PARTS.map((p, i) => {
          const ps = partStatus(slug, p.id, st);
          return (
            <li key={p.id}>
              <Link to={`/schemas/${slug}/${p.id}`} className={`lx-carte lx-carte--touche ep is-${ps}`}>
                <span className="ep-n" aria-hidden="true">{ps === "lu" ? <Icon name="check" size={16} /> : i + 1}</span>
                <span className="ep-t">{p.label}<span className="sr-only">{ps === "lu" ? " (lu)" : ps === "en-cours" ? " (commencé)" : " (à voir)"}</span></span>
              </Link>
            </li>
          );
        })}
      </ol>
      {read && <button type="button" className="lx-touche btn btn-ghost ml-free" onClick={() => removeFromList(slug)}><span>Retirer de ma liste</span></button>}
    </li>
  );
}

function SchemaRow({ slug, name, phrase, base, done, inList }: { slug: string; name: string; phrase: string; base: number; done: number; inList?: boolean }) {
  return (
    <li>
      <Link to={`/schemas/${slug}`} className={`lx-carte lx-carte--touche srow tone-b${base}`}>
        <span className="emb-disc"><SchemaEmblem slug={slug} size={30} /></span>
        <span className="srow-t">
          <b>{name}{inList && <span className="lx-plaque tag">Dans ma liste</span>}</b>
          <span>{phrase}</span>
        </span>
        <span className="srow-s">
          {done > 0 && <small>{done}/3 lu{done > 1 ? "s" : ""}</small>}
          <Icon name="chevronRight" size={20} />
        </span>
      </Link>
    </li>
  );
}
