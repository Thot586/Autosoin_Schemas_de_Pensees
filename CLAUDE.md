# Règles du dépôt

« Comprendre ses schémas de pensées » : psychoéducation et autosoin autour des 15 schémas de Young.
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
- Page longue : le bouton « Avancer » descend d'un écran, sans sauter une ligne (`src/lib/paging.ts`, `src/components/Advance.tsx`).
  En bas, il mène au lien marqué `data-next`. L’accueil, l’aide urgente, les références et le glossaire
  se parcourent sans ce bouton.
- Une étape interactive tient entre les barres visibles. Garder ensemble le dessin, les champs et les commandes.
  Placer les explications avant ou après, sans enfermer le texte dans un second défilement.
  Mesurer l’espace après rotation et tester en paysage, en portrait et avec le texte à 140 %.
- Après un geste tactile ou un tour de molette, rapprocher doucement le début de section ou l’outil voisin.
  Un petit mouvement doit permettre de repartir. Laisser la main au clavier, aux champs de saisie et au zoom.
  Désactiver cet ajustement avec la réduction de mouvement et sur la page d’aide urgente.
  Voir `src/lib/anchors.ts`, `src/styles/tools.css` et les tests « outils sur un écran » et « ancrages doux ».
- Dans une leçon, « Lire la suite » montre le bloc suivant de la carte. « Suivant », « Passer » ou « Terminer »
  apparaît quand le bas de la carte est lisible. « Remonter » revient dans la carte avant de proposer « Précédent ».
  Les touches de lecture ont la même fonction. Un quiz peut être passé avec le bouton « Passer ».
  La reprise retrouve la hauteur de lecture et les rubriques ouvertes de la carte, sur cet appareil.
- L'en-tête reste en haut quand on descend (règle du propriétaire du 27 décembre 2026, pour tous nos sites). Dans une fenêtre
  basse, il défile avec la page. Sa hauteur : `--entete-haut` ; « Avancer » et les ancres s'arrêtent dessous.
- Accueil : « L'essentiel en 4 temps » tient entre les 2 barres d'un téléphone de 360 sur 640.
- Le parcours : l'essentiel d'abord (6 leçons, liste `ESSENTIEL_IDS` dans `src/learn/lessons.ts`), puis « Pour aller plus loin »
  (les autres, par chapitres). Nombres de leçons et durées se calculent, ils ne s'écrivent pas en dur dans le site.
- « Mon parcours » montre la carte des 6 étapes (les 6 leçons essentielles, chacune un lien) et dit « Vous êtes ici ».
  Aucun chapitre ne s'ouvre d'office tant que l'essentiel n'est pas lu.
- Page d'un schéma : la petite voix, puis « Un geste à essayer quand elle parle » (`moment.steps[0]`), « Commencer », puis le besoin.
  Le geste est repris mot pour mot, sauf « Abandon » et « Méfiance » (`SEUL` dans `SchemaPage.tsx`), qui citaient la scène.
  Une mise en garde liée à ce geste dans « En autosoin » le suit sur la page (`GARDE` dans `SchemaPage.tsx`).
- Le menu range ses liens en trois groupes (`MENU_GROUPS` dans `src/nav.ts`), puis « À propos » seul.
- Une liste longue se replie. Un seul bloc ouvert à la fois. Un numéro d'urgence ne se replie jamais.
- Les repères de l'accompagnant sont coupés par défaut.

## Textes

- Jamais de tiret cadratin dans un texte nouveau.
- Pages de navigation : « vous », 12 mots au plus par phrase. `npm run check:text`.
- Leçons, exercices et outils : « je », comme dans le diaporama. Une carte ne mélange pas « je » et « vous ».
- Aucun mode d'emploi de la page.
- Un texte clinique nouveau s'inscrit dans `docs/CONTENU.md`, à relire.
- Tout texte lu fait 19 px au moins (`--t`). Étiquettes de navigation et numéros : 16 px (`--t-chrome`).

## Relief et mouvement

- Formes, ombres et appui viennent du socle commun (`vendor/socle`, classes `lx-*`, chargé par `src/styles/socle.css`) ;
  leurs réglages pour ce site sont dans `src/styles/luxe-site.css`. Aucune ombre écrite à la main : les jetons `--lx-ombre-*`.
- `src/styles/relief.css` : les petits mouvements (flèches, rubriques qui s'ouvrent, cartes de leçon).
- Un mouvement accompagne un geste ou une progression : 100 à 300 ms, `transform` et `opacity`. Coupé en mouvement réduit.
- Le survol vit dans `@media (hover: hover)` : au doigt, il resterait collé.
- `src/styles/matiere.css` : grain du papier, lavis d'aquarelle là où la couleur a un sens (les cinq besoins à l'accueil,
  la couleur du besoin sur la page d'un schéma), trait de feutre sous les titres. Retirés en sombre (grain),
  en contraste renforcé et à l'impression.

## Images de Luma

- Luma est une personne inventée, 30 ans et 6 ans, pull ocre. Ses scènes : `src/scenes/LumaScenes.tsx`, images dans `public/img/`.
- Les images se refont dans `fenohasina-village`, dossier `illustrations/`, rubrique du README sur l’autosoin des schémas. Elles ne se retouchent pas ici.
- Une image se montre entière : rognée, elle perd des pieds. Aucun mot ne couvre une tête.
- `data-image` entoure une image faite de calques. `npm run test:e2e` y vérifie que les mots ne touchent pas le dessin.
- Le thérapeute est un homme plus âgé, assis en face, sans geste tendre. Rien autour de lui n'évoque un couple.

## Droits

- Le questionnaire de Young est protégé : aucune de ses phrases dans ce dépôt ni sur le site. Voir `docs/QUESTIONNAIRE.md`.
- Aucune donnée de patient. Rien n'est envoyé : tout reste dans le navigateur.

## Avant un commit

    npm run typecheck && npm run check:text && npm run build && npm run test:e2e

Rejouer seulement les pages en échec : `E2E_ROUTES=/,/apprendre/cercle npm run test:e2e`.

Travail sur une branche. Fusion dans `main` seulement avec l'accord du propriétaire.
