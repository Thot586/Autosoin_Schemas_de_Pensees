import { Page } from "../components/ui";
import { Icon } from "../components/Icon";
import { Link } from "../lib/router";
import { BASES } from "../data/bases";
import { SchemaEmblem } from "../components/Emblem";
import { SCHEMAS, schemaBySlug, schemasOfBase } from "../data/schemas";
import { focusSchema, plan, retained, ticks, tickCount } from "../lib/state";
import { lessonState } from "../learn/progress";
import { SCHEMA_PARTS } from "../learn/schemaLessons";
import { addToList, continueTarget, isSchemaRead, LIST_MAX, listOrder, partLabel, partsRead, partStatus, removeFromList, suggestions } from "../learn/liste";
import { Terms } from "../learn/Rich";
import { CopyStatus } from "../components/SaveBlock";

/** « Mes schémas » : ma liste de un à trois schémas, travaillés un par un en trois temps, puis les quinze. */
export default function Schemas() {
  const t = ticks.use();
  const kept = retained.use();
  const focus = focusSchema.use();
  const st = lessonState.use();
  const pl = plan.use();
  const ticked = SCHEMAS.filter((s) => tickCount(t[s.slug]) > 0).length;
  const fichePos = st.fiche?.pos ?? 0;
  const order = listOrder(kept, focus);
  const cont = continueTarget(kept, focus, st);
  const sugg = kept.length < LIST_MAX ? suggestions(t, kept, st) : [];
  const week = pl.slug ? schemaBySlug(pl.slug) : undefined;

  const ficheCard = (
    <Link to="/trouver" className={`act-card ${order.length ? "" : "tone-brand"}`}>
      <span className="act-ic"><Icon name="check" size={26} /></span>
      <span className="act-t">
        <b>{st.fiche?.done ? "Revoir ma fiche à cocher" : fichePos > 0 ? "Reprendre ma fiche à cocher" : "Retrouver mes schémas"}</b>
        <span>Un schéma par écran, trois cases. Environ 10 minutes. Ni test, ni diagnostic.</span>
        {ticked > 0 && <small>{ticked} schéma{ticked > 1 ? "s" : ""} avec au moins une case.</small>}
      </span>
      <Icon name="arrowRight" size={24} className="act-go" />
    </Link>
  );

  return (
    <Page title="Mes schémas">
      <div className="wrap page-pad">
        <h1>Mes schémas</h1>
        <Terms><p className="lead">Je travaille un à trois schémas, un par un, en trois temps. Sous chaque nom, la phrase du schéma : ce qu’il fait croire, pas un fait.</p></Terms>

        {order.length === 0 ? (
          <section className="hub-cards" aria-label="Commencer ma liste">
            {ficheCard}
            {ticked > 0 && (
              <Link to="/trouver/priorites" className="act-card">
                <span className="act-ic"><Icon name="flag" size={26} /></span>
                <span className="act-t"><b>Mes priorités</b><span>Je garde un à trois schémas, et je choisis par lequel je commence.</span></span>
                <Icon name="arrowRight" size={24} className="act-go" />
              </Link>
            )}
            <p className="small muted">Je connais déjà mon schéma ? J’ouvre sa page plus bas, puis « Ajouter à ma liste ».</p>
            <p className="small muted">J’ai déjà commencé sur un autre appareil ? <Link to="/outils/continuer?reprendre">Reprendre mon travail</Link></p>
          </section>
        ) : (
          <section className="ml" aria-labelledby="ml-h">
            <h2 id="ml-h" className="h-sec">Ma liste <span className="h-count">{order.length} sur {LIST_MAX}</span></h2>

            {cont ? (
              <Link to={`/schemas/${cont.slug}/${cont.part}`} className={`next-card tone-b${schemaBySlug(cont.slug)!.base}`}>
                <span><small>Je continue</small><b>{schemaBySlug(cont.slug)!.name} · {partLabel(cont.part)}</b><span>Environ {SCHEMA_PARTS.find((p) => p.id === cont.part)!.minutes} minutes.</span></span>
                <Icon name="arrowRight" size={26} />
              </Link>
            ) : (
              <p className="ml-done"><Icon name="check" size={20} /> J’ai lu les trois temps de chaque schéma de ma liste. Je peux libérer une place pour un autre schéma.</p>
            )}

            {week && (
              <div className={`ml-week tone-b${week.base}`}>
                <p className="ml-week-t"><Icon name="calendar" size={20} /> <span><small>Cette semaine</small><b>{week.name}</b>{pl.geste && <span>Mon geste : {pl.geste}</span>}</span></p>
                <div className="row">
                  <Link to="/outils/plan" className="btn btn-soft btn-sm"><Icon name="calendar" size={18} /><span>Mon plan</span></Link>
                  <Link to={`/outils/carte-memo?schema=${week.slug}`} className="btn btn-ghost btn-sm"><Icon name="copy" size={18} /><span>Ma carte-mémo</span></Link>
                  <Link to="/outils/carnet" className="btn btn-ghost btn-sm"><Icon name="pencil" size={18} /><span>Mon carnet</span></Link>
                </div>
              </div>
            )}

            <ol className="ml-list">
              {order.map((slug) => <ListItem key={slug} slug={slug} isFocus={slug === order[0]} />)}
            </ol>

            {order.length < LIST_MAX && (
              <div className="ml-sugg">
                <h3 className="ml-sugg-h">Une place libre</h3>
                {sugg.length > 0 ? (
                  <>
                    <p className="small muted">Les schémas les plus cochés dans ma fiche, du plus coché au moins coché. C’est moi qui choisis.</p>
                    <ul className="ml-sugg-l">
                      {sugg.map(({ s, n }) => (
                        <li key={s.slug} className={`tone-b${s.base}`}>
                          <Link to={`/schemas/${s.slug}`} className="ml-sugg-n">{s.name}</Link>
                          <span className="dots" role="img" aria-label={`${n} case${n > 1 ? "s" : ""} cochée${n > 1 ? "s" : ""} sur 3`}>{[0, 1, 2].map((j) => <i key={j} className={j < n ? "on" : ""} />)}</span>
                          <button type="button" className="btn btn-soft btn-sm" onClick={() => addToList(s.slug)}><Icon name="plus" size={18} /><span>Ajouter</span></button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : <p className="small muted">J’ajoute un schéma depuis sa page, ou je remplis ma fiche pour m’aider à choisir.</p>}
              </div>
            )}

            <div className="hub-cards ml-more">{ficheCard}</div>
            <CopyStatus />
          </section>
        )}

        <h2 className="h-sec">Les 15 schémas</h2>
        <p className="muted">Regroupés selon le besoin dont ils naissent. J’ouvre un schéma pour le lire, ou pour l’ajouter à ma liste.</p>
        {BASES.map((b) => (
          <section key={b.id} className={`sgroup tone-b${b.id}`} aria-labelledby={`sg-${b.id}`}>
            <h3 id={`sg-${b.id}`} className="sgroup-h"><span className="w-bases-n">{b.id}</span>{b.name}</h3>
            <ul className="srows">
              {schemasOfBase(b.id).map((s) => <SchemaRow key={s.slug} slug={s.slug} name={s.name} phrase={s.phrase} base={s.base} done={partsRead(s.slug, st)} ticks={tickCount(t[s.slug])} inList={kept.includes(s.slug)} />)}
            </ul>
          </section>
        ))}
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
    <li className={`ml-item tone-b${s.base} ${read ? "is-read" : ""}`}>
      <Link to={`/schemas/${slug}`} className="ml-head">
        <span className="emb-disc"><SchemaEmblem slug={slug} size={30} /></span>
        <span className="ml-name"><b>{s.name}</b>{isFocus && !read && <span className="tag">Je commence par lui</span>}{read && <span className="tag tag-ok">Lu</span>}</span>
        <Icon name="chevronRight" size={20} />
      </Link>
      <ol className="eps" aria-label={`Les trois temps de « ${s.name} »`}>
        {SCHEMA_PARTS.map((p, i) => {
          const ps = partStatus(slug, p.id, st);
          return (
            <li key={p.id}>
              <Link to={`/schemas/${slug}/${p.id}`} className={`ep is-${ps}`}>
                <span className="ep-n" aria-hidden="true">{ps === "lu" ? <Icon name="check" size={16} /> : i + 1}</span>
                <span className="ep-t">{p.label}<span className="sr-only">{ps === "lu" ? " (lu)" : ps === "en-cours" ? " (commencé)" : " (à voir)"}</span></span>
              </Link>
            </li>
          );
        })}
      </ol>
      {read && <button type="button" className="btn btn-ghost btn-sm ml-free" onClick={() => removeFromList(slug)}><span>Libérer sa place</span></button>}
    </li>
  );
}

function SchemaRow({ slug, name, phrase, base, done, ticks: n, inList }: { slug: string; name: string; phrase: string; base: number; done: number; ticks?: number; inList?: boolean }) {
  return (
    <li>
      <Link to={`/schemas/${slug}`} className={`srow tone-b${base}`}>
        <span className="emb-disc"><SchemaEmblem slug={slug} size={30} /></span>
        <span className="srow-t">
          <b>{name}{inList && <span className="tag">Dans ma liste</span>}</b>
          <span>{phrase}</span>
        </span>
        <span className="srow-s">
          {n !== undefined && n > 0 && <span className="dots" role="img" aria-label={`${n} case${n > 1 ? "s" : ""} cochée${n > 1 ? "s" : ""} sur 3`}>{[0, 1, 2].map((j) => <i key={j} className={j < n ? "on" : ""} />)}</span>}
          {done > 0 && <small>{done}/3 lu{done > 1 ? "s" : ""}</small>}
          <Icon name="chevronRight" size={20} />
        </span>
      </Link>
    </li>
  );
}
