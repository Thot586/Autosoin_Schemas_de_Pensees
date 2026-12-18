# Règles du dépôt

« Comprendre ses schémas » : psychoéducation et autosoin autour des 15 schémas de Young.
Public : des personnes qui ont du mal à se concentrer, seules ou avec un professionnel. Téléphone d'abord.
React 19, TypeScript, esbuild. Un envoi sur `main` publie le site.

Méthode générale : skills du compte `conception-site-web`, `ecriture-sans-formules`, `falc`,
`illustrations-autonomes`, `videos-pas-a-pas`. Ce fichier garde ce qui est propre à ce site.

## Ne pas perdre la personne

- Accueil : une seule prochaine étape. 5 choix au plus sur la page.
- Un lieu, un nom : onglet, titre de page et liens disent la même chose (`src/nav.ts`).
- Un seul chemin vers un schéma : « Mes schémas », une famille, un schéma, « Commencer ». Aucun score.
- L'action suivante est visible sans défiler.
- Chaque carte de leçon est une étape de l'historique : la touche Retour recule d'une carte (`src/lib/router.tsx`).
- Une liste longue se replie. Un seul bloc ouvert à la fois. Un numéro d'urgence ne se replie jamais.
- Les repères de l'accompagnant sont coupés par défaut.

## Textes

- Jamais de tiret cadratin dans un texte nouveau.
- Pages de navigation : « vous », 12 mots au plus par phrase. `npm run check:text`.
- Leçons, exercices et outils : « je », comme dans le diaporama. Une carte ne mélange pas « je » et « vous ».
- Aucun mode d'emploi de la page.
- Un texte clinique nouveau s'inscrit dans `docs/CONTENU.md`, à relire.
- Tout texte lu fait 19 px au moins (`--t`). Étiquettes de navigation et numéros : 16 px (`--t-chrome`).

## Droits

- Le questionnaire de Young est protégé : aucune de ses phrases dans ce dépôt ni sur le site. Voir `docs/QUESTIONNAIRE.md`.
- Aucune donnée de patient. Rien n'est envoyé : tout reste dans le navigateur.

## Avant un commit

    npm run typecheck && npm run check:text && npm run build && npm run test:e2e

Travail sur une branche. Fusion dans `main` seulement avec l'accord du propriétaire.
