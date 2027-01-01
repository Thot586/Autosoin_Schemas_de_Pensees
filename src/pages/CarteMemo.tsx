import { ToolFields } from "../components/ToolFields";
import { schemaSheet } from "../data/paperTools";
import { PaperActions } from "../components/PaperActions";
import { useEffect, useMemo, useState } from "react";
import { Page, Section, Reveal, Callout, Invite, NextUp, Pro, Button } from "../components/ui";
import { ToolHead } from "../components/ToolBits";
import { useLocation } from "../lib/router";
import { SCHEMAS, schemaBySlug } from "../data/schemas";
import { CONTENT } from "../data/content";
import { cartes, retained, focusSchema, type Carte } from "../lib/state";
import { CarteFlip, CarteView, FIELDS, defaultCarte } from "../components/SchemaBits";

const C = CONTENT.p6.carte;
export default function CarteMemo() {
  const { search } = useLocation();
  const saved = cartes.use();
  const kept = retained.use();
  const focus = focusSchema.use();
  const qs = new URLSearchParams(search).get("schema");
  const first = [qs, focus, ...kept, ...Object.keys(saved), SCHEMAS[0].slug].find((x) => x && schemaBySlug(x)) as string;
  const [slug, setSlug] = useState(first);
  const s = schemaBySlug(slug)!;
  // Un changement de schéma garde les saisies en mémoire jusqu’au départ de la page.
  const [drafts, setDrafts] = useState<Record<string, Carte>>({});
  const draft = useMemo(() => drafts[slug] ?? saved[slug] ?? defaultCarte(s), [drafts, saved, slug, s]);
  const [flash, setFlash] = useState("");
  useEffect(() => { setFlash(""); }, [slug]);
  useEffect(() => { if (qs && schemaBySlug(qs)) setSlug(qs); }, [qs]);

  const count = Object.keys(saved).length;
  const isSaved = !!saved[slug];
  const limit = !isSaved && count >= 3;
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved[slug] || null), [draft, saved, slug]);
  const set = (k: keyof Carte, v: string) => { setDrafts((all) => ({ ...all, [slug]: { ...draft, [k]: v } })); setFlash(""); };
  const save = () => { cartes.set((x) => ({ ...x, [slug]: draft })); setFlash("Carte gardée sur cet appareil."); };
  const remove = () => {
    const without = (all: Record<string, Carte>) => {
      const remaining = { ...all };
      delete remaining[slug];
      return remaining;
    };
    cartes.set(without);
    setDrafts(without);
    setFlash("Carte supprimée.");
  };
  const text = [draft.schema, ...FIELDS.map((f) => `${C.champs[f.k]} : ${draft[f.k]}`)].join("\n");
  const copy = async () => { try { await navigator.clipboard.writeText(text); setFlash("Texte copié."); } catch { setFlash("Copie impossible : je sélectionne le texte de la carte à la main."); } };

  return (
    <Page title="Ma carte-mémo" tone={`b${s.base}`}>
      <ToolHead title="Ma carte-mémo" lead={C.resume} />

      <Section eyebrow="Mode d’emploi" title={C.titre}>
        <ol className="steps3 steps3-s">
          {C.etapes.map((e, i) => <li key={e.titre} className="lx-carte step3"><span className="lx-medaillon badge-n">{i + 1}</span><h3>{e.titre}</h3><p>{e.texte}</p></li>)}
        </ol>
        <Reveal>
          <div className="mt cm-ex">
            <p className="eyebrow">Un exemple (isolement social)</p>
            <CarteView tone="b1" c={{ schema: C.exemple.schema, quand: C.exemple.quand, voix: C.exemple.voix, besoin: C.exemple.besoin, geste: C.exemple.geste, phrase: C.exemple.phrase }} />
            <p className="small muted">C’est une illustration : chacun écrit avec ses mots.</p>
          </div>
        </Reveal>
      </Section>

      <Section className="alt" eyebrow="À moi" title="Je fais ma carte" lead="Je pars des mots du support, puis je les réécris avec les miens. Une carte par schéma, trois au maximum.">
        <div className="cm">
          <form className="cm-form" onSubmit={(e) => { e.preventDefault(); if (!limit) save(); }}>
            <ToolFields model={schemaSheet("memo", s)} action={
              <Button type="submit" variant="soft" disabled={limit || (!dirty && isSaved)}>
                {isSaved && !dirty ? "Gardée" : "Garder"}
              </Button>
            }>
              <div className="field">
                <label htmlFor="cm-schema">Mon schéma</label>
                <select className="lx-champ" id="cm-schema" value={slug} onChange={(e) => setSlug(e.target.value)}>
                  {SCHEMAS.map((x) => <option key={x.slug} value={x.slug}>{x.name}{saved[x.slug] ? " ✓" : ""}{kept.includes(x.slug) ? " (gardé)" : ""}</option>)}
                </select>
              </div>
              {FIELDS.map((f) => (
                <div className="field" key={f.k}>
                  <label htmlFor={`cm-${f.k}`}>{C.champs[f.k]}</label>
                  <textarea className="lx-champ" id={`cm-${f.k}`} rows={f.rows} value={draft[f.k]} onChange={(e) => set(f.k, e.target.value)} />
                </div>
              ))}
            </ToolFields>
            <p className="hint">{count} carte{count > 1 ? "s" : ""} gardée{count > 1 ? "s" : ""} sur 3.</p>
            {limit && <Callout tone="care" title="Trois cartes au maximum">Pour en faire une nouvelle, je supprime d’abord une carte déjà gardée (je la choisis dans la liste ci-dessus).</Callout>}
            <div className="row">
              <b>Ma carte remplie</b>
              <PaperActions personal name="ma-carte-memo" source={() => ({ personal: {
                title: "Ma carte-mémo", drawing: "memo", format: "memo",
                fields: [[C.champs.schema, draft.schema], ...FIELDS.map(({ k }): [string, string] => [C.champs[k], draft[k]])],
              } })} />
              <Button variant="ghost" icon="copy" onClick={copy}>Copier le texte</Button>
              {isSaved && <Button variant="ghost" icon="trash" onClick={remove}>Supprimer</Button>}
            </div>
            <p className="small muted" role="status" aria-live="polite">{flash || "Ma carte reste sur cet appareil. Je peux l’imprimer ou la recopier à la main."}</p>
          </form>
          <div className="cm-preview">
            <p className="eyebrow">Aperçu</p>
            <CarteFlip key={slug} c={draft} tone={`b${s.base}`} />
            {/* la carte complète, pour l'impression seulement (le recto et le verso sur une même feuille) */}
            <div className="cm-print-only"><CarteView c={draft} tone={`b${s.base}`} id="carte-print" /></div>
          </div>
        </div>
        <div className="mt stack" style={{ ["--gap" as string]: "1.2rem" }}>
          <Invite id="p6-carte" prompt="Une situation récente pour ma carte" hint={C.invite} />
          <Pro>{C.pro}</Pro>
        </div>
      </Section>

      <Section>
        <NextUp to="/outils/pause" label="La pause en trois temps" hint="Pour sortir ma carte-mémo au bon moment : stop, nommer, choisir." eyebrow="Outil suivant" />
      </Section>
    </Page>
  );
}
