import { SCHEMAS, schemaBySlug } from "../data/schemas";
import { focusSchema, retained, tickCount, type Tick } from "../lib/state";
import type { LessonState } from "./progress";
import { SCHEMA_PARTS, type SchemaPartId } from "./schemaLessons";

/* « Ma liste » : les un à trois schémas que je travaille, comme une série d'épisodes.
   Chaque schéma a trois temps (comprendre, dans le moment, au fil des semaines).
   Logique pure, sans interface : la liste, la page d'un schéma, l'accueil et le lecteur s'en servent. */

export const LIST_MAX = 3;
type St = Record<string, LessonState | undefined>;

export const partKey = (slug: string, part: SchemaPartId) => `schema:${slug}:${part}`;

/** État d'un temps : lu, commencé, ou à voir. */
export function partStatus(slug: string, part: SchemaPartId, st: St): "lu" | "en-cours" | "a-voir" {
  const s = st[partKey(slug, part)];
  return s?.done ? "lu" : (s?.pos ?? 0) > 0 ? "en-cours" : "a-voir";
}

/** Nombre de temps lus (0 à 3). */
export const partsRead = (slug: string, st: St) => SCHEMA_PARTS.filter((p) => st[partKey(slug, p.id)]?.done).length;

/** Les trois temps sont lus. */
export const isSchemaRead = (slug: string, st: St) => partsRead(slug, st) === SCHEMA_PARTS.length;

/** Le temps à reprendre : le premier commencé, sinon le premier à voir. Rien si tout est lu. */
export function nextEpisode(slug: string, st: St): SchemaPartId | null {
  const started = SCHEMA_PARTS.find((p) => partStatus(slug, p.id, st) === "en-cours");
  if (started) return started.id;
  return SCHEMA_PARTS.find((p) => !st[partKey(slug, p.id)]?.done)?.id ?? null;
}

/** L'ordre de ma liste : le schéma « je commence par celui-ci » d'abord, puis les autres dans l'ordre où je les ai gardés. */
export function listOrder(kept: string[], focus: string | null): string[] {
  const ok = kept.filter((s) => schemaBySlug(s));
  return focus && ok.includes(focus) ? [focus, ...ok.filter((s) => s !== focus)] : ok;
}

/** Le schéma qui suit dans ma liste, en sautant ceux qui sont déjà lus. Rien s'il n'y en a plus. */
export function nextInList(slug: string, kept: string[], focus: string | null, st: St): string | null {
  const order = listOrder(kept, focus);
  const i = order.indexOf(slug);
  const after = i < 0 ? order : order.slice(i + 1);
  return after.find((s) => !isSchemaRead(s, st)) ?? null;
}

/** Où reprendre ma liste : le premier schéma qui a encore un temps à lire, et ce temps. */
export function continueTarget(kept: string[], focus: string | null, st: St): { slug: string; part: SchemaPartId } | null {
  for (const slug of listOrder(kept, focus)) {
    const part = nextEpisode(slug, st);
    if (part) return { slug, part };
  }
  return null;
}

/** Aide au choix : les schémas les plus cochés dans ma fiche, hors de ma liste et pas encore lus (du plus coché au moins coché). */
export function suggestions(ticks: Record<string, Tick | undefined>, kept: string[], st: St = {}, n = 3) {
  return SCHEMAS.map((s) => ({ s, n: tickCount(ticks[s.slug]), cout: ticks[s.slug]?.cout ? 1 : 0 }))
    .filter((r) => r.n > 0 && !kept.includes(r.s.slug) && !isSchemaRead(r.s.slug, st))
    .sort((a, b) => b.n - a.n || b.cout - a.cout || a.s.name.localeCompare(b.s.name, "fr"))
    .slice(0, n);
}

export const partLabel = (part: SchemaPartId) => SCHEMA_PARTS.find((p) => p.id === part)!.label;

/* Actions sur ma liste (elles écrivent dans les données de l'appareil). */

/** Ajoute un schéma à ma liste, s'il reste une place. Le premier ajouté devient « je commence par celui-ci ». */
export function addToList(slug: string): boolean {
  const kept = retained.get();
  if (kept.includes(slug)) return true;
  if (kept.length >= LIST_MAX || !schemaBySlug(slug)) return false;
  retained.set([...kept, slug]);
  if (!focusSchema.get()) focusSchema.set(slug);
  return true;
}

/** Retire un schéma de ma liste (sa lecture reste enregistrée). Si c'était celui par lequel je commençais, le suivant prend sa place. */
export function removeFromList(slug: string) {
  const rest = retained.get().filter((s) => s !== slug);
  retained.set(rest);
  if (focusSchema.get() === slug) focusSchema.set(rest[0] ?? null);
}
