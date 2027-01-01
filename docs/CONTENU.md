# Textes à relire avant diffusion

Version 0.2 (novembre 2026) : le support est réorganisé en **leçons courtes, une idée par écran**, pour des personnes qui ont du mal à se concentrer.

## Changements du 26 décembre 2026, à relire

L’essentiel d’abord. L’ordre pédagogique change : à valider par les auteurs.

- **Parcours** : 6 leçons essentielles, dans cet ordre : « Un schéma, c’est quoi ? », « D’où viennent les schémas ? », « Le cercle qui entretient un schéma », « L’adulte sain », « La pause en trois temps », « Choisir un schéma, puis un pas à la fois » (environ 22 minutes). Les 18 autres forment « Pour aller plus loin ».
- **À vérifier par les auteurs** : « Bienvenue », « Ce que ce support ne fait pas » et « Demander de l’aide » sont hors de l’essentiel.
- **Mon parcours** (`src/pages/Apprendre.tsx`), textes nouveaux :
  - « 6 leçons courtes, environ 22 minutes en tout. »
  - « Vous êtes ici : étape N sur 6. » ; « L’essentiel est lu. Les 6 étapes sont terminées. »
  - « Terminée », « Vous êtes ici », « À lire, 4 min » ; « N leçons terminées sur 6 ».
  - « Choisir mon schéma » ; « Pour aller plus loin » ; « 18 leçons de plus, à lire quand vous voulez. »
- **Accueil** :
  - Première visite : « Suivre plutôt le parcours : 6 leçons, 22 minutes ».
  - Ensuite : « Leçon N sur 6. » ou « Pour aller plus loin. » ; « Pour aller plus loin : N sur 18 ».
  - Essentiel lu : « L’essentiel est lu », « Choisir un schéma », « Choisir mon schéma » (ou « Mes schémas », « Voir mes schémas »).
- **Leçons** : « Leçon N sur 6 » ou « Pour aller plus loin » en tête ; « L’essentiel est lu. » et « Choisir mon schéma » à la fin.
- **Mon espace** : « L’essentiel : N leçons sur 6. » et « Pour aller plus loin : N leçons. »
- **Phrases adaptées**, pour qu’aucune leçon essentielle ne suppose une autre leçon :
  - Cercle, « À retenir » : « Capituler, éviter, surcompenser soulagent… » devient « Les réactions automatiques soulagent… ».
  - Adulte sain, aide de « Ma phrase » et dernière légende de l’animation : « carte-mémo » devient « carte-mémo, ma fiche personnelle ».
  - Choisir un schéma, première étape : « la famille » devient « la famille de schémas ».
- **Page d’un schéma** : carte « Un geste à essayer quand elle parle », avec le premier geste de « Dans le moment », mot pour mot. Pour deux schémas, la mise en garde d’« En autosoin » le suit (assujettissement, sacrifice de soi).
- **Deux gestes précisés pour se lire seuls** : « Abandon » dit « mon ami part mardi » ; « Méfiance » dit « la personne dont je me méfie ». La leçon « Dans le moment » garde le texte d’origine.

## Changements du 18 décembre 2026, à relire

Demandés après des retours d’utilisateurs qui se perdaient.

- **La fiche « Retrouver mes schémas », « Mes priorités » et le PDF de la fiche sont retirés.** Les passages plus bas qui en parlent sont de l’histoire. Raisons et droits du questionnaire de Young : [`QUESTIONNAIRE.md`](QUESTIONNAIRE.md).
- **« Faire le point avec un professionnel »** (`src/pages/FaireLePoint.tsx`) : page nouvelle, à relire en entier.
- **« Choisir un schéma, puis un pas à la fois »** remplace « Trouver mon schéma… » et passe de la 22e à la 8e leçon, à la fin de « Comprendre un schéma ». C’est un changement d’ordre pédagogique, à valider par les auteurs. La carte « Celui qui me parle » est nouvelle.
- **« Bienvenue »** perd les cartes qui expliquaient les boutons et une question : il reste 84 questions.
- **Leçon « Ce que ce support ne fait pas »** : la question sur la case cochée parle maintenant de se reconnaître dans une phrase.
- **Voix** : « vous » sur les pages qui guident (Accueil, Mes schémas, Mes outils, Faire le point) ; « je » dans les leçons, les exercices et les outils.
- **Mode accompagnant(e)** : coupé par défaut, et coupé une fois chez ceux qui l’avaient. Il s’active dans les réglages.
- **Test avec 5 personnes** : [`TEST-UTILISATEURS.md`](TEST-UTILISATEURS.md).

## L’essentiel

**Ce qui change pour la personne.**
- Les huit longues parties deviennent **24 leçons de 2 à 5 minutes**, en six étapes. Chaque écran porte une seule idée : un titre et deux ou trois phrases. Les boutons « Précédent » et « Suivant » sont en bas de l’écran, sous le pouce. En haut, l’accueil et le retour gardent la position, et le bouton « Aide » reste toujours visible.
- **Rappels** à trois niveaux :
  - une question d’une leçon précédente ouvre chaque leçon ;
  - chaque leçon se termine par « À retenir » ;
  - « Mon rappel du jour » repose trois questions, en revenant plus souvent sur les idées à revoir (révisions espacées).
- **Questions** : il y en a 85, et elles portent toujours sur une idée du support, jamais sur la personne. Il n’y a ni note ni rouge, et une explication suit chaque réponse. La liste complète est dans [`QUESTIONS.md`](QUESTIONS.md).
- **Nouveaux contenus** (demandés) : ce qu’est la thérapie des schémas, les limites du support, demander de l’aide et trouver un thérapeute formé (annuaire).
- **L’imagerie et le dialogue des chaises** : deux leçons qui expliquent ces techniques de séance et pourquoi elles peuvent aider. Ce qui est démontré est dit comme tel, et ce qui reste une hypothèse commence par « On pense que… ». Deux **exercices guidés** les accompagnent, à faire seul(e), avec des garde-fous (§ 2).
- **Cinq nouvelles animations** (dont l’imagerie et les chaises en séance) ; les textes qui défilent dessous ont été réécrits comme on raconte, sans étiquettes ni formules :
  - un parapluie : d’où vient un schéma ;
  - les trois façons de réagir ;
  - le chemin d’une thérapie.
- Les 15 schémas gardent leurs trois temps : comprendre, dans le moment, au fil des semaines. Ils sont découpés en cartes.
- **Mots expliqués** : les termes techniques et les notions difficiles sont surlignés dans le texte.
  - Au survol de la souris (ou au clavier), une phrase simple s’affiche.
  - Au clic ou au toucher, la définition complète s’ouvre directement dans le glossaire.
  - La page « Glossaire » les regroupe. « Retour », en haut, ramène à la même carte de la leçon.
  - Un mot n’est surligné qu’une fois par carte. La page « Besoin d’aide ? » n’en a aucun, pour ne pas distraire.
  - Les questions des quiz n’ont pas de mot surligné, car l’infobulle pourrait souffler la réponse. L’explication qui suit la réponse en a.
  - Ce système remplace les « phrases-ponts » (une phrase de plus dans le texte pour préparer un mot entendu en séance) : le mot reste dans le texte, et seuls ceux qui le veulent ouvrent l’explication. Exemple : « mode », dans la leçon sur l’adulte sain.
- **Références** : chaque source est citée au format APA 7, adaptation française (« et » entre deux auteurs, « et al. » à partir de trois ; guide des bibliothèques de l’Université de Montréal). Un clic mène à sa fiche dans la page « Références » ; « Retour » ramène à la même carte.
  - Dans les leçons, les citations sont dans le volet « Pour aller plus loin » (ou « Sources ») de la carte, pas dans le texte principal : il reste court.
  - 56 sources (§ 5). Chacune a une **pastille de fiabilité** : preuve solide, modérée, préliminaire ou indirecte, avis d’experts, source officielle. La couleur suit le type d’étude (échelle de la HAS, 2013). GRADE n’est cité que si les auteurs l’ont utilisé : aucune des revues citées ne l’a fait.
  - Seules trois sources sont classées « preuve solide » : les deux grands essais (Bamelis 2014, Arntz 2022) et la méta-analyse de Kip (2023).
- **Respiration guidée** (pause en trois temps) : le cercle se remplit à l’inspiration et se vide à l’expiration, avec un décompte. Son au choix, coupé par défaut : « Souffle » ou « Musique douce », qui suivent le rythme ; pas de musique enregistrée (elle ne suivrait pas le rythme, pèserait lourd hors connexion et pourrait réveiller des souvenirs). Vibration possible sur Android.
- **Mode accompagnant(e)** : il est coupé par défaut depuis le 18 décembre 2026. Il s’active dans les réglages.

**À relire en priorité.**
1. Les textes **nouveaux** du chapitre « Avant de commencer » (§ 2), en particulier la leçon sur la thérapie des schémas et celle sur les limites.
2. Les **84 questions** et leurs explications : voir [`QUESTIONS.md`](QUESTIONS.md). Les choix de réponse ont été revus le 10 novembre 2026 (§ 3) ; en priorité, les 15 « fausses forces » et les 5 situations d’enfance, qui sont des textes nouveaux.
3. Les **légendes** des trois nouvelles animations (§ 4).
4. Les **corrections factuelles** issues de la vérification du 5 novembre 2026 (§ 5). Ce sont les numéros d’aide, *Mon soutien psy* et l’annuaire.
5. Les **phrases simples** du glossaire, qui s’affichent au survol des mots (`src/data/glossaire.ts`, champ `short`), et les nouvelles définitions des soins (§ 5).
6. Le **classement de fiabilité** de chaque source et la phrase « Ce que le support en tire » : page « Références » (`src/data/references.list.ts`).

**Règle d’écriture** : l’application ne parle pas de notre travail (vérification des sources, relecture, diaporama d’origine, pages ajoutées). Ces informations restent dans cette documentation et dans `docs/verification/`. Seule exception, volontaire et temporaire : le bandeau « Version de travail » du pied de page (§ 7). Elle ne décrit pas non plus nos intentions de rédaction (« une phrase simple, puis le détail », « une idée par écran », « avec des mots simples », « leçons courtes ») et ne dit jamais au lecteur qu’une chose est simple ou facile : chacun la vivra à sa façon. On dit ce que la page contient, ou un fait (« de 2 à 5 minutes », « le pas le moins difficile », « souvent la première porte d’entrée »).

**Décisions qui vous appartiennent** : voir § 7. Il s’agit des mentions légales, du logo du CRR, de la licence et de la diffusion des fiches PDF et Word.

Légende : **Nouveau** = écrit pour le web · **Adapté** = repris du diaporama puis découpé ou reformulé · **Repris** = identique au diaporama.

> Voix du site : la personne parle à la première personne (« je choisis », « mon carnet »), comme dans le diaporama. Les questions sont impersonnelles (« Un schéma, c’est… »).

## 1. Où se trouvent les textes

| Contenu | Fichier |
|---|---|
| Chapitre « Avant de commencer » (3 leçons) | `src/learn/content/avant.ts` |
| « Comprendre un schéma » (4 leçons) | `src/learn/content/comprendre.ts` |
| « Les 5 besoins, un par un » (5 leçons, générées depuis les bases) | `src/learn/content/besoins.ts` + `src/data/bases.ts` |
| « Comment un schéma agit » (3 leçons) | `src/learn/content/cercle.ts` |
| « Ce qui aide » (5 leçons) | `src/learn/content/aide.ts` et `src/learn/content/techniques.ts` (imagerie, chaises) |
| « Passer à l’action » (4 leçons) | `src/learn/content/action.ts` |
| Les 15 schémas en cartes | `src/learn/schemaLessons.ts` (textes : `src/data/schemas.generated.json`, repris du diaporama) |
| Questions construites à partir des données | `src/learn/gen.ts` |
| Textes du diaporama (parties 1 à 8) | `src/data/content.ts` |
| Numéros d’aide, *Mon soutien psy*, lectures | `src/data/content.ts` (`p8`) |
| Liens externes (annuaire, ameli) | `src/data/liens.ts` |
| Références de la page « La thérapie des schémas » | `src/data/references.ts` |
| Glossaire | `src/data/glossaire.ts` |
| Leçons « L’imagerie » et « Le dialogue des chaises » | `src/learn/content/techniques.ts` |
| Exercices guidés « Imaginer autrement » et « Deux places, deux voix » | `src/learn/content/exercices.ts` |
| Légendes des animations | `src/scenes/` (`LumaScenes.tsx`, `BaseScenes.tsx`, `DeviceScenes.tsx`) |

## Repères d’ouverture et questions sur papier

Les 24 leçons et les trois temps de chacun des 15 schémas annoncent un geste à savoir faire.
Les situations fictives de départ reprennent un exemple existant ou préparent une distinction de la leçon.
Les cartes, leurs positions et les identifiants des questions des rappels sont conservés.
La lecture sur une page reprend la première question de la leçon et son explication, visibles ensemble sur papier.
Les précautions, les citations et les exercices guidés suivent les parcours existants.

## 2. Textes nouveaux, leçon par leçon

### Avant de commencer — **Nouveau**
- **Bienvenue** : mode d’emploi (une idée par écran, « Écouter », quitter et reprendre), « Des questions pour retenir », « Si ça ne va pas ».
- **La thérapie des schémas**. Ce qu’elle est, pour qui, son idée centrale, ce qu’on fait en séance (imagerie, dialogue des chaises), ce qu’en disent les études, ce qu’on ne sait pas encore, et la place de ce support. Les phrases sur l’origine et sur l’efficacité reprennent les faits vérifiés du § 5.
- **Ce que ce support ne fait pas**. Six points :
  - ce n’est ni un diagnostic ni un soin ;
  - « je ne change pas mon traitement sans en parler à mon médecin » ;
  - pas pendant une crise ;
  - il peut réveiller des souvenirs ;
  - il n’a pas été évalué et le contenu est en relecture ;
  - sur un appareil partagé, quelqu’un pourrait lire mes notes.

### Comprendre un schéma — **Adapté** (diapos 4, 5, 7, 8)
- Le contenu des diapos est découpé en une carte par idée. L’exemple « lunettes » (un message « ok » lu de quatre façons) est repris de la version web précédente.
- **Nouveau** : la carte « Plusieurs bases à la fois » et l’entrée de glossaire « Tempérament ».

### Les 5 besoins, un par un — **Adapté** (diapos 9 à 18)
Pour chaque base : le besoin, ce qui se passe quand il manque, ses schémas et leur phrase, l’animation, « À essayer cette semaine », deux questions. **Adapté, à relire** : trois phrases de l’animation des lunettes (base 1) ont été réécrites pour sonner naturel. Les « À retenir » de chaque base sont **nouveaux** (`RETAIN` dans `besoins.ts`).

### Comment un schéma agit — **Adapté** (diapos 20 à 22)
**Nouveau** : les exemples de la carte « On peut sortir du cercle » (« Tiens, ça ressemble à avant. » ; « C’est de la peur, 7 sur 10. »).
**Adapté, à relire** : le texte de l’animation du cercle a été réécrit pour sonner naturel (voir § 4).

### Ce qui aide — **Adapté** (diapos 24, 25, 89, 90, 93)
**Nouveau** : la carte « Un thérapeute formé aux schémas » (annuaire de l’IFTS, « j’en parle d’abord avec mon équipe de soins »).
**Adapté, à relire** : le texte de l’animation de l’adulte sain est réécrit comme un récit, sans les titres d’étape (voir § 4).

### Ce qui aide : l’imagerie et le dialogue des chaises — **Nouveau**
- Placées juste après « Ce qui aide à s’en sortir ». La carte « Ressentir » des leviers y renvoie, ainsi que la leçon « La thérapie des schémas » et le glossaire.
- **L’imagerie** (`imagerie`). Les cartes expliquent :
  - comment se déroule une réécriture en imagination en séance : d’abord le thérapeute, puis l’adulte d’aujourd’hui ;
  - pourquoi passer par des images ;
  - que le passé ne change pas, mais que son sens peut changer ;
  - que l’enfant reçoit enfin ce qui lui manquait ;
  - ce qu’on en sait ;
  - qu’un souvenir douloureux ne se revit pas seul(e).
- **Le dialogue des chaises** (`chaises`). Les cartes expliquent :
  - une place pour chaque part de soi, et l’origine de la technique ;
  - que la petite voix n’est pas toute la vérité ;
  - qu’on cherche à ressentir, pas seulement à en parler ;
  - qu’on s’entraîne à répondre ;
  - ce qu’on en sait ;
  - que la petite voix est une pensée, pas une voix entendue (carte de prudence).
- Chaque mécanisme a sa carte, et son détail sourcé se trouve dans « En savoir plus ». Ce sont des hypothèses, sauf pour l’effet plus fort des images sur l’émotion, établi en laboratoire pour l’anxiété.
- Six nouvelles questions, dont une de prudence par leçon.

### Exercices guidés — **Nouveau** (`/outils/imagerie`, `/outils/chaises`)
- Ce sont des **adaptations prudentes**. Les deux leçons disent clairement qu’aucune étude n’a porté sur ces techniques faites seul(e).
- **Accès libre, avec avertissement et orientation.** Le CRR ne prend pas en charge de patients : chaque exercice commence donc par deux cartes.
  - « **À savoir avant d’essayer** » : c’est une version simplifiée d’une technique de séance, non étudiée faite seul(e) ; ce n’est pas une thérapie et elle ne remplace pas un suivi. Elle n’est pas faite pour un souvenir de violence ou d’abus, un moment de crise ou une émotion déjà très forte, ni si j’entends des voix ou me sens souvent « ailleurs ».
  - « **Pour être accompagné(e)** » : mon médecin traitant, un centre médico-psychologique (CMP, gratuit), un psychologue ou un thérapeute formé aux schémas. En danger : 3114, 15 ou 112. Des liens mènent vers « Où trouver un soutien » et « Numéros d’aide ».
  - Dans « Mes outils », les deux exercices sont regroupés sous « Exercices inspirés de la thérapie », avec le même avertissement.
- Partout où le texte disait « mon équipe de soins », il ajoute désormais le médecin traitant ou un CMP, pour qui n’est pas suivi.
- **Carte d’entrée** à cocher : « Suivant » reste bloqué tant que les trois phrases ne sont pas cochées.
  - Au calme, dix minutes.
  - Une scène **récente et légère**, jamais un souvenir de violence ou d’abus.
  - Je sais m’arrêter.
  - S’y ajoutent : « Si je suis suivi(e) en psychiatrie, j’en parle d’abord à mon équipe de soins », et pour les chaises, « la petite voix est une pensée ; si j’entends des voix, je ne fais pas cet exercice seul(e) ».
- Chaque étape porte une ligne **« Pourquoi cette étape ? »** et un rappel pour se recentrer : ouvrir les yeux, pieds au sol, cinq choses que je vois, avec un lien vers la pause en trois temps.
- **Échelle de 0 à 10**, avant et après l’exercice. Si l’émotion est à 7 ou plus au départ, l’exercice ne continue pas : le bouton devient « Aujourd’hui, je fais plutôt la pause », et le lien vers la pause en trois temps est affiché. Si elle est montée à la fin, elle conseille de s’arrêter et d’en parler à l’équipe de soins.
- **Imaginer autrement** :
  - lieu calme (avec une alternative si ce lieu met mal à l’aise) ;
  - une scène récente et légère, et ce dont j’avais besoin ;
  - l’adulte sain qui entre dans la scène ;
  - le geste répété en imagination ;
  - le retour au présent.
- **Deux places, deux voix** :
  - deux places, ou deux colonnes sur une feuille ;
  - la petite voix (courte) ;
  - ce que ça me fait ;
  - l’adulte sain debout, qui répond avec fermeté puis avec douceur ;
  - l’adulte sain a toujours le dernier mot.
- Leçon « Ce qui aide à s’en sortir », carte « Ressentir » : une phrase de cadre a été ajoutée au conseil d’écrire ce que je ressens. J’écris sur une situation d’aujourd’hui, pas sur un souvenir qui fait très mal, et je fais une pause si l’émotion monte (§ 6).

### Passer à l’action — **Adapté** (diapos 27, 28, 37 à 39)
Les six mots de la méthode, la méthode en trois étapes, la pause en trois temps (avec trois respirations guidées), et dire ce qui ne va pas (méthode DESC). Les exemples de phrases DESC sont ceux de la situation « avec un ami ».

### Pages d’appui
- **Besoin d’aide ?** (`src/pages/Aide.tsx`) — **Nouveau**. Les numéros sont en tête, à toucher pour appeler. Viennent ensuite « Pour me poser, tout de suite » et les cinq signes du diaporama, puis **« Mes personnes ressources »** (nom et téléphone, enregistrés sur l’appareil), repris de la fiche PDF « Quand demander de l’aide ».
- **La thérapie des schémas** (`src/pages/Therapie.tsx`) — **Nouveau** : la leçon sur une page, l’annuaire et les sources.
- **Où trouver un soutien** (`src/pages/Soutien.tsx`) — **Adapté** (diapos 90 et 93).
- **À propos** : section « Ses limites » réécrite (six points, reprise de la leçon).
- **Mon espace** : « Ce que j’ai retenu, leçon par leçon » (**Nouveau**).

## 3. Les questions

- Elles portent sur les **idées du support**, jamais sur la personne. Aucune ne demande « Avez-vous tel schéma ? ».
- Les réponses ne sont **pas notées**. La bonne réponse s’affiche en vert avec une coche ; la réponse choisie, si elle est autre, est en pointillés, sans rouge. Le retour commence par « Oui, c’est ça » ou « Pas tout à fait », puis vient l’explication.
- Rappels espacés (boîtes de Leitner) :
  - une idée retrouvée du premier coup revient dans 3 jours, puis dans 7, 14 et 30 jours ;
  - une idée à revoir revient le lendemain.
- 44 questions sont écrites à la main, dans les leçons. Les 41 autres sont construites à partir des données du diaporama (`src/learn/gen.ts`) : la phrase des schémas (leçons des bases), une situation d’enfance par base, le besoin derrière chaque schéma, et la phrase d’adulte sain face à la petite voix et à une « fausse force ».
- **Règle des mauvaises réponses** (revue du 10 novembre 2026) : chacune est une idée fausse que la leçon corrige elle-même, qu’on pourrait vraiment choisir. Pas de réponse absurde, pas de Vrai/Faux. Trois choix partout, deux pour les cinq questions de sécurité (se sentir bouleversé(e), crise, idées de se faire du mal, souvenir de violence, chaise d’une personne qui m’a fait du mal). Les mauvaises réponses des questions sur les schémas viennent de schémas voisins choisis à la main (`RIVALS` dans `gen.ts`).
- **Nouveau, à relire** :
  - les 15 « fausses forces » (`moment.force` dans `src/data/schemas.generated.json`) : une phrase qui a l’air forte mais surcompense. Pour contrôle émotionnel, idéaux exigeants et droits exagérés, schémas déjà proches de la surcompensation, elle ressemble davantage à la petite voix ;
  - les 5 situations d’enfance des leçons des bases (`NEED_SCENES` dans `gen.ts`) ;
  - l’explication « Je n’ai pas à chercher un souvenir oublié » (question sur les souvenirs, leçon « D’où viennent les schémas ? ») ;
  - la question « Quand on cherche d’où vient un schéma… » n’a plus le choix « Un coupable ». La carte « Pas de coupable » de la leçon dit encore « Ni l’enfant ni l’adulte ne sont coupables du schéma », ce qui peut s’entendre comme « l’adulte maltraitant n’est pas responsable » : décision à prendre.
- **Toutes les questions** sont listées, avec leurs bonnes réponses et leurs explications, dans [`QUESTIONS.md`](QUESTIONS.md). Ce fichier se régénère avec `npm run docs:questions`.

**« À retenir » sans croyance à retenir (12 novembre 2026, à relire).** La phrase d’un schéma n’est plus jamais posée seule comme une vérité : « Sa petite voix dit : « … » C’est le schéma qui parle, pas un fait. » (15 schémas, « Comprendre ») ; « Quand il s’allume, la petite voix dit : « … » Ce n’est pas un fait. » (« Dans le moment »). Bases : « Quand elle a manqué, on peut… » au lieu de « Quand elle manque, on… » (une tendance apprise, pas une fatalité). Échec, le piège : « Croire que mes réussites viennent de la chance, et que mes erreurs prouvent que je suis incapable ». Deux pièges n’étaient plus coupés en pleine citation (abandon, manque d’autocontrôle). L’étiquette « Sa phrase » devient « Sa petite voix » (fiche, leçon, page du schéma), et la liste des schémas précise : « la phrase du schéma : ce qu’il fait croire, pas un fait ».

**« Ma liste » : travailler ses schémas comme une série (16 novembre 2026, nouveau, à relire).** Après la fiche, on garde un à trois schémas dans « Ma liste » (onglet Mes schémas). Chaque schéma a ses trois temps, comme des épisodes (lu, commencé, à voir) ; un bouton « Je continue » ouvre le temps à reprendre. Un schéma dont les trois temps sont lus peut « libérer sa place » ; une place libre propose les schémas les plus cochés dans la fiche (« C’est moi qui choisis »). On peut ajouter un schéma depuis sa page, sans la fiche (« Ajouter à ma liste »), y compris dans Mes priorités (« Ajouter un schéma que je n’ai pas coché », « Par exemple, un schéma repéré avec mon thérapeute »). Pendant un temps, un bouton « Ma liste » ouvre un panneau : les trois temps du schéma, puis mes autres schémas. À la fin du troisième temps, deux voies : « Schéma suivant : … » (comprendre le suivant de ma liste) ou « Travailler celui-ci cette semaine » (le plan de la semaine) ; avec « Garder une copie de mon travail » (« Mes réponses restent sur cet appareil. Une copie évite de les perdre si je change de téléphone ou si le navigateur s’efface. Elle contient mes notes : je la garde pour moi. »). Le même encart apparaît dans le plan dès qu’un geste est écrit. Le fichier s’appelle « mes-schemas-sauvegarde-AAAA-MM-JJ.json » ; sur téléphone, le partage du système permet de se l’envoyer. Accueil : « Ma liste · Continuer : … » passe avant le parcours.

**Changer d’appareil et garder une copie (16 novembre 2026, nouveau, à relire).** Pas de compte ni de serveur : la personne fait passer elle-même une copie. Page « Continuer sur un autre appareil » (`/outils/continuer`) : « Je fais passer une copie » (1. Je garde une copie ; 2. Je me l’envoie : par mail ou par message à moi-même, ou dans mon espace de stockage (Drive, iCloud) ; 3. Je la reprends là-bas), « Je reprends mon travail » (en premier sur un appareil vide), et un encadré « Sur iPhone et iPad » (Safari peut effacer les données d’un site après sept jours d’utilisation de Safari sans l’ouvrir ; ajouté à l’écran d’accueil, il garde normalement ses données). Animation facultative « Voir comment faire », trois étapes (`src/scenes/DeviceScenes.tsx`). Reprendre : avant de remplacer, « Dans ce fichier (copie du …) » et « Sur cet appareil », avec un avertissement si l’appareil a des réponses plus récentes. L’invitation « Garder une copie de mon travail » n’apparaît plus qu’aux moments-clés (fin des trois temps d’un schéma, bilan de la semaine écrit), seulement s’il y a du nouveau depuis plus d’une semaine, avec « Plus tard » ; ailleurs, une ligne « Dernière copie de mon travail : le … ». Accueil d’un appareil neuf et « Ma liste » vide : « J’ai déjà commencé sur un autre appareil : reprendre mon travail ». Astuce montrée une seule fois dans un temps de schéma : « Le bouton Ma liste, en haut à gauche, montre mes trois temps et mes autres schémas, à tout moment. »

## 4. Animations

Les sept animations du diaporama sont gardées : lunettes, marches, verre, journée, vague, cercle, adulte sain. Le lecteur ne démarre plus tout seul ; on appuie sur « Lire », et le rythme est plus lent.

**Dessins revus le 11 novembre 2026 (à relire)** :
- **Adulte sain, dernière image** : l’adulte levait les bras en V, loin de l’enfant (on lisait « victoire », proche de la « fausse force »). Il tient maintenant la main de l’enfant, et ils marchent vers une porte ouverte, éclairée : « Je peux y aller, et repartir quand je veux. » La fin du chemin de la thérapie ne lève plus les bras non plus.
- **Aucun cœur à côté du thérapeute** (il pourrait évoquer une relation amoureuse) : dans l’imagerie, le besoin de l’enfant est un soleil (terne, puis lumineux), le retour au présent est une bulle de parole tournée vers le thérapeute, et le fond de la scène réparée est doré plutôt que rose ; dans le chemin de la thérapie, « Ressentir » est une vague et « Être en lien » deux bulles de dialogue (plus de cœur, plus d’anneaux entrelacés) ; dans les chaises, la phrase de douceur n’a plus de cœur et prend la couleur de l’adulte sain. Le cœur reste là où aucun thérapeute n’apparaît (le parapluie, les emblèmes).
- **Nouveau, à relire : deux cartes « à mon tour »** après l’animation, dans les bases 3 et 5. **Le verre, à mon tour** : « Je me tais » fait monter l’eau (des gouttes tombent), « Je dis une petite chose » la fait baisser ; plein, le verre déborde. Textes : « Le verre est presque vide. » ; « Je garde ça pour moi : le niveau monte. » ; « Ça déborde : tout sort d’un coup, plus fort que prévu. » ; « Je le dis tôt, en une phrase : le niveau redescend. » **La vague, à mon rythme** : un curseur « Le temps passe » fait avancer l’envie ; textes : « L’envie commence à monter. » ; « Elle monte. Je respire. J’attends. » ; « C’est le pic : le moment le plus difficile. » ; « Elle redescend d’elle-même. » ; « Elle est passée, sans que je lui obéisse. » (`src/learn/Widgets.tsx`).
- **Le cercle** : un point fait le tour, d’une étape à l’autre ; il tourne en boucle quand le schéma se renforce, et disparaît quand on interrompt le cercle.
- **L’imagerie** : la scène imaginée est agrandie (elle était minuscule sur téléphone).
- **Les chaises** : la chaise de la petite voix prend sa couleur ; un pointillé montre le passage d’une chaise à l’autre, puis de la chaise au centre.
- **Accueil** : l’enfant et l’adulte d’aujourd’hui, main dans la main, à la place du logo (déjà dans l’en-tête).
- **Outils** : le cercle de respiration a du volume ; dans « Un même message, quatre lectures », une paire de lunettes se teinte dès qu’un schéma est choisi ; dans la carte-mémo, l’aperçu se retourne (recto : quand il s’allume, la petite voix ; verso : le besoin, le geste, la phrase d’adulte sain). L’impression garde la carte complète.
- **Trois façons de réagir** : sous chaque figure, le mot de la leçon et des questions (capituler, éviter, surcompenser), puis l’image (se figer, fuir, combattre).
- **Un seul personnage** : tous les bonshommes ont un œil tourné vers l’avant ; l’adulte sain est de la couleur de marque dans l’adulte sain, l’imagerie, les chaises et les réactions (dans le chemin de la thérapie, cette couleur reste celle du thérapeute). Remplacé le 27 décembre 2026 par Luma, voir ci-dessous.
- **Emblèmes (nouveaux)** : une image par schéma et par base, à côté du nom (liste et page des schémas, fiche « Retrouver mes schémas », widget des cinq bases). Pas dans les questions : une image propre à chaque schéma soufflerait la réponse. Des objets, jamais une personne en détresse : `src/components/Emblem.tsx`. Carence affective : cœur en pointillés ; abandon : valise ; méfiance : bouclier et œil ; isolement : un point à l’écart d’un groupe ; imperfection : masque ; échec : flèche à côté de la cible ; dépendance : plante sur un tuteur ; vulnérabilité : nuage d’orage ; relation fusionnelle : deux cercles fondus en une forme ; assujettissement : balance qui penche du côté des autres ; sacrifice de soi : bougie qui se consume ; contrôle émotionnel : marmite au couvercle fermé ; idéaux exigeants : liste à cocher sans fin ; droits exagérés : un point qui passe devant la file d’attente ; manque d’autocontrôle : sablier. Bases : abri avec un cœur, marches, bulle de parole, cerf-volant, garde-fou.

**Luma, le fil rouge des images (27 décembre 2026).** Les bonshommes dessinés sont remplacés par des images peintes à la gouache : Luma, une personne inventée de 30 ans, et la même à 6 ans, en pull ocre toutes les deux. Elle remplace les personnages du parapluie, du cercle, de l’adulte sain, des trois façons de réagir, du chemin de la thérapie, de l’imagerie, des chaises et des marches de la confiance (`src/scenes/LumaScenes.tsx`, images dans `public/img/`). Les schémas sans personne (lunettes, verre, journée, vague) ne changent pas. Les règles des dessins d’avant restent : aucun cœur ni anneau près du thérapeute, l’adulte sain ne lève pas les bras, il tient la main de l’enfant à la fin. Une légende est raccourcie quand l’image dit déjà le détail ; le sens des étapes ne change pas.

**Textes réécrits pour sonner naturels.** Les textes du cercle, de l’adulte sain et des lunettes étaient assemblés automatiquement (« titre. texte. Exemple (abandon) : … »). Ils sont réécrits sans changer le sens : `LumaScenes.tsx`, `BaseScenes.tsx`.

**Nouvelles animations, légendes (Nouveau)** : `src/scenes/LumaScenes.tsx` (constantes `PARAPLUIE_CAPS`, `REACTIONS_CAPS`, `THERAPIE_CAPS`, `IMAGERIE_CAPS`, `CHAISES_CAPS`).
- **D’où vient un schéma (le parapluie)**, leçon « D’où viennent les schémas ? ».
- **Trois façons de réagir** : capituler, éviter, surcompenser, présentés comme des réflexes (se figer, fuir, combattre).
- **Le chemin d’une thérapie des schémas** : comprendre, ressentir, agir autrement, être en lien.
- **La réécriture en imagination, en séance** : déroulé seulement, sans mécanisme.
- **Le dialogue des chaises, en séance** : la petite voix, ce que je ressens, l’adulte sain debout qui a le dernier mot.

## 5. Faits vérifiés le 5 novembre 2026

**Depuis le 6 novembre 2026, la liste de référence est la page « Références » de l’application** (`src/data/references.list.ts`, tenue à la main ; le détail de chaque vérification, avec les phrases citées mot pour mot, est dans [`verification/`](verification/)) : 56 sources, chacune avec son type d’étude, sa fiabilité, ce que le support en tire, ce qui a été lu (résumé ou texte intégral) et les corrections publiées. Le tableau ci-dessous garde l’historique de la première vérification.

**Deuxième vérification (5 et 6 novembre 2026)**, une par une, dans Crossref, PubMed, Europe PMC, les catalogues (BnF, Library of Congress, Open Library) et les sites eux-mêmes. Ce qu’elle a changé :
- **Corrections publiées**, signalées sur les fiches : rectificatif de Kip 2023 (2025 : un même essai compté deux fois ; l’effet face aux autres traitements reste nul, sans changement notable selon les auteurs) ; correction d’une figure d’Assmann 2024 (2025) ; erratum de Giesen-Bloo 2006 (tableau et figure ; contenu non lu).
- **Retiré** : Brodowski 2026, qui ne décrit pas la méthode DESC (le sigle n’y apparaît qu’une fois, sans explication). La méthode DESC est citée d’après sa source, Bower et Bower 1976.
- **Textes précisés** : une des études « de laboratoire » s’est faite en ligne (Aleksic 2024) → « chez des volontaires qui avaient vu un film pénible » ; Lieberman 2007 porte sur l’émotion d’un visage en photo, pas sur sa propre émotion ; dans Koetsier 2024, besoins comblés et envies d’agir ne comptaient qu’ensemble ; l’exclusion des troubles psychotiques n’est attestée que pour l’essai IREM (« par exemple ») ; le psychodrame est attribué à « Moreno » (la brochure Psycom ne donne pas le prénom).
- **Livres** : le livre de Young de 1990 est retrouvé (Library of Congress) et cité ; le *Cambridge guide to schema therapy* a cinq auteurs, pas des directeurs ; *Transformational chairwork* est cité dans son édition de 2014 (Rowman & Littlefield), sans le DOI de Bloomsbury qui pourrait viser une autre édition.
- **Sites** : la brochure Psycom « Psychothérapies » est l’édition de mars 2025 (texte de février 2021) ; la fiche NHS « 5-4-3-2-1 » est sans date (et non de 2020) ; service-public.fr est devenu service-public.gouv.fr.
- **Le modèle complet compte 18 schémas** : vérifié sur la page de l’ISST (« The 18 schemas are grouped into these 5 categories »).

Les références sont passées par PubMed, Crossref et Europe PMC, avec DOI, titre, auteurs et année ; aucune n’était dans Zotero. Les livres ont été vérifiés dans le catalogue BnF et sur Cambridge Core, les sites officiels ouverts directement. Seules des adresses réellement consultées sont utilisées.

| Point | Ce qui est affiché | Source |
|---|---|---|
| Origine | Créée par le psychologue américain Jeffrey Young, décrite pour la première fois en **1990**. Jeffrey Young venait de la thérapie cognitive d’A. Beck et y a ajouté l’attachement, les thérapies psychodynamiques et un travail sur les émotions. **Corrigé** : la version précédente disait « fin des années 1980 ». | Taylor et coll. 2017, doi:10.1111/papt.12112 ; Kellogg et Young 2006, doi:10.1002/jclp.20240 |
| Efficacité | Surtout étudiée dans les troubles de la personnalité, en particulier le trouble borderline. Elle réduit les difficultés et améliore la qualité de vie, avec moins d’abandons. | Giesen-Bloo 2006, doi:10.1001/archpsyc.63.6.649 ; Bamelis 2014, doi:10.1176/appi.ajp.2013.12040518 ; Arntz 2022, doi:10.1001/jamapsychiatry.2022.0010 ; Zhang 2023, doi:10.1080/08039488.2023.2228304 |
| Limites | Les études sont peu nombreuses. Les preuves restent fragiles pour la dépression, l’anxiété, les traumatismes et les troubles alimentaires. C’est une thérapie longue : 2 à 3 ans dans les grands essais sur le trouble borderline. | Taylor 2017 ; Peeters 2022, doi:10.1111/bjc.12324 ; Arntz 2022 |
| YSQ-S2 | 75 questions, 15 schémas. Le modèle complet compte 18 schémas en 5 domaines ; le YSQ-S3 couvre les 18. | Mauchand, Lachenal-Chevallet, Cottraux, *L’Encéphale* 2011;37(2):138-143, doi:10.1016/j.encep.2010.04.014 |
| Annuaire | Institut Français de Thérapie des Schémas (IFTS), association de formation qui ne soigne pas. L’annuaire est à **schematherapie.fr/annuaire-therapeutes** : il recense des thérapeutes formés, certains certifiés ISST, et ce sont eux qui déclarent leurs informations. **Corrigé** : l’ancienne adresse menait à la page de présentation. Annuaire international : schematherapysociety.org/Find-a-Therapist. | schematherapie.fr ; schematherapysociety.org |
| *Mon soutien psy* | 12 séances par an, sans ordonnance, avec un psychologue partenaire, remboursées en partie. Pour des difficultés légères à modérées ; il exclut en général les personnes **déjà suivies en psychiatrie**. **Corrigé** : la version précédente disait « sur orientation d’un médecin ». Le lien mène désormais à ameli.fr. | ameli.fr, page du 16/09/2026 |
| 3114 | Prévention du suicide, pour soi ou pour un proche : gratuit, 24 h/24, 7 j/7. | 3114.fr |
| 15, 112 | Urgence médicale (SAMU) ; numéro d’urgence européen. Gratuits, même depuis un téléphone bloqué ou sans crédit. | masecurite.interieur.gouv.fr (13/07/2026) ; ameli.fr (10/06/2026) |
| **114 (ajouté)** | Urgence pour les personnes sourdes, sourdaveugles, malentendantes ou aphasiques : SMS, visio, tchat, application. Gratuit, 24 h/24. | info.urgence114.fr |
| 3919 | Violences Femmes Info : pour les **femmes** victimes de violences, leur entourage et les professionnels. Anonyme, gratuit, 24 h/24. **Ce n’est pas un numéro d’urgence.** **Corrigé** : la version précédente disait « violences sexistes et sexuelles ». | arretonslesviolences.gouv.fr ; masecurite.interieur.gouv.fr |
| Méthode DESC | S. A. Bower et G. H. Bower, *Asserting Yourself*, Addison-Wesley, **1976**. | Open Library ; Brodowski 2026, doi:10.1177/23821205261431560 |
| Imagerie : déroulé | La personne revoit la scène comme si elle y était. Le thérapeute y entre d’abord, puis l’adulte d’aujourd’hui ; l’enfant peut demander de l’aide jusqu’à ce que son besoin soit comblé. | Protocole de l’essai IREM, Boterhoven de Haan 2017, doi:10.1186/s12888-017-1330-2 ; Arntz 2025, doi:10.1016/j.brat.2025.104913 |
| Imagerie : efficacité | Elle fait mieux que l’attente, et aussi bien, sans plus, que l’exposition, la TCC ou l’EMDR. Les études sont faites avec des thérapeutes formés. **Aucun chiffre n’est affiché** (voir § 6). | Morina 2017, doi:10.1016/j.jbtep.2016.11.003 ; Kip 2023, doi:10.1016/j.janxdis.2023.102772 ; Boterhoven de Haan 2020, doi:10.1192/bjp.2020.158 |
| Images et émotion | Les images déclenchent plus d’émotion que les mots. C’est établi en laboratoire pour l’anxiété ; pour les autres émotions, la question reste ouverte. | Holmes & Mathews 2005, doi:10.1037/1528-3542.5.4.489 ; 2010, doi:10.1016/j.cpr.2010.01.001 |
| « Le sens change, pas les faits » | C’est la théorie dominante, avec un appui partiel. En laboratoire, la mémoire des faits n’est pas altérée. | Rameckers 2024, doi:10.1016/j.brat.2024.104492 ; Assmann 2024, doi:10.1080/20008066.2024.2397890 ; Ganslmeier 2023, doi:10.1016/j.brat.2023.104409 ; Aleksic 2024, doi:10.1016/j.brat.2024.104495 |
| Besoins comblés | Plus les besoins sont comblés pendant les séances, moins il reste de symptômes. C’est une étude **pilote** de 24 patients, présentée comme une piste. | Koetsier 2024, doi:10.1080/20008066.2024.2339702 |
| Chaises : origine | Née dans le psychodrame, puis dans la Gestalt-thérapie ; reprise par la thérapie centrée sur les émotions et la thérapie des schémas. | Kroener 2024, doi:10.3389/fpsyt.2024.1397925 ; Kellogg 2014, doi:10.5040/9798216400042 |
| Chaises : efficacité | Des résultats « prometteurs », pas encore solides : moins d’autocritique, plus de douceur envers soi. | Paivio & Greenberg 1995, doi:10.1037/0022-006X.63.3.419 ; Shahar 2012, doi:10.1002/cpp.762 ; Wang 2026, doi:10.1002/cpp.70346 ; Ottingerová 2026, doi:10.3389/fpsyg.2025.1692630 |
| Chaises : mécanismes | Ils sont présentés comme des **hypothèses** : mise à distance de la voix critique, émotion vécue, répétition de la réponse. Nommer son émotion apaise la réaction du cerveau à la peur, mais c’est un résultat de laboratoire. | Pugh 2017, doi:10.1007/s10608-016-9805-x ; Kroener 2024 ; Lieberman 2007, doi:10.1111/j.1467-9280.2007.01916.x |
| Répéter son geste en imagination | Imaginer les étapes d’une action (et pas seulement le résultat) aide à passer à l’acte, notamment avec les plans « si… alors… ». | Taylor 1998, doi:10.1037/0003-066X.53.4.429 ; Gollwitzer & Sheeran 2006, doi:10.1016/S0065-2601(06)38002-1 ; Toli 2016, doi:10.1111/bjc.12086 |
| CMP (ajouté aux portes d’entrée) | Lieu de soins public, organisé selon le lieu d’habitation, pour toute personne en difficulté psychique (CMP adultes, CMP enfants et adolescents). On peut le contacter directement ; les consultations sont gratuites, entièrement financées par la Sécurité sociale. | Psycom, fiche « Centre médico-psychologique (CMP) », mise à jour le 04/03/2024 |
| Mode (glossaire) | « Un état du moment : ce que je ressens, et comment j’y fais face. » En détail : les états émotionnels et les façons de faire face que chacun traverse, d’un moment à l’autre. Le support n’en garde qu’un, l’adulte sain. | ISST, page « Schema Therapy » (schematherapysociety.org/Schema-Therapy, texte de J. Young, 2003) |
| Trouble borderline (glossaire) | Aussi appelé trouble de l’état limite : un trouble de la personnalité caractérisé par une instabilité émotionnelle qui dure dans le temps. | Psycom, page « Trouble de la personnalité borderline », mise à jour le 15/09/2026 |
| EMDR (glossaire) | Désensibilisation et retraitement par les mouvements des yeux, pour des souvenirs traumatiques que le cerveau n’a pas fini de traiter. | Psycom, page « Le trouble dissociatif de l’identité (TDI) », qui décrit l’EMDR, mise à jour le 01/09/2026 |
| Psychoéducation (glossaire) | Aussi appelée éducation thérapeutique du patient (ETP) : recevoir des informations sur le trouble, ses symptômes et les moyens d’y faire face. | Psycom, page « Trouble de la personnalité borderline », mise à jour le 15/09/2026 |
| TCC, exposition, psychodrame (glossaire) | TCC : comprendre et changer peu à peu les pensées à l’origine de comportements qui font souffrir. Exposition : s’exposer progressivement, d’abord en imagination. Psychodrame : créé par J. Moreno, rejouer des scènes de sa vie devant un groupe. | Psycom, brochure « Psychothérapies » (mise à jour en février 2021) |
| Gestalt-thérapie, thérapie centrée sur les émotions (glossaire) | La Gestalt-thérapie est associée à F. Perls, qui a développé le travail avec les chaises. La thérapie centrée sur les émotions en fait un outil central contre l’autocritique. | Kroener 2024 ; Kellogg 2014 ; Wang, Douris et Timulak 2026, doi:10.1002/cpp.70346 |
| Se recentrer | Les cinq sens : 5 choses que je vois, 4 que je touche, 3 que j’entends, 2 que je sens, 1 que je goûte. C’est une fiche de pratique clinique, pas un essai. | NHS Hull, fiche « Grounding 5-4-3-2-1 », 2020 |
| Lectures | *La thérapie des schémas* : De Boeck, traduction B. Pascal, 3e édition 2024. *Je réinvente ma vie* : Éditions de l’Homme, 1995, traduction M. Perron, réédition 2018. *Cambridge Guide to Schema Therapy* : Brockman, Simpson, Hayes, van der Wijngaart, Smout, 2023. | Catalogue BnF ; Cambridge Core, doi:10.1017/9781108918145 |

## 6. Encore à vérifier, ou à dire avec prudence

1. Une méta-analyse en **préprint** (Arendt et coll., Research Square, août 2026, non relue par des pairs) ne trouve pas de différence nette avec les groupes témoins, avec une certitude très faible. Elle n’est pas citée dans l’application. Elle justifie le ton prudent de la carte « Ce qu’on ne sait pas encore ». À surveiller.
2. L’ouverture 24 h/24 du 15 et du 112 repose sur une phrase officielle générale, pas sur chaque numéro. L’application ne l’écrit pas.
3. ~~Le titre exact du livre de Young de 1990 n’a pas été trouvé en catalogue.~~ **Réglé** : *Cognitive therapy for personality disorders: A schema-focused approach* (Professional Resource Exchange, 1990), notice de la Library of Congress. Il est cité avec Taylor et al. (2017), qui écrivent « Young (1990) first described schema therapy ».
4. ~~La durée d’une envie (« une dizaine de minutes environ »)~~ **Réglé** le 25 décembre 2026 : la durée est retirée, faute de source. Le texte dit « le plus souvent ».
5. **Exercices faits seul(e)** : aucune étude n’a porté sur la réécriture d’un souvenir d’enfance ou d’un traumatisme faite seul(e), ni sur le dialogue des chaises sans thérapeute. Les deux exercices sont des adaptations prudentes, limitées à des scènes récentes et légères, et les leçons le disent. À valider par l’équipe clinique.
6. **Psychose** et **trouble de la personnalité** : **entrées ajoutées** au glossaire (« Trouble psychotique », « Trouble de la personnalité »). La phrase simple est écrite par nous ; le détail cite mot pour mot la CIM-11 de l’OMS (version française 2026-01), dont la licence (CC BY-ND) interdit d’adapter le texte. Pour « trouble psychotique », la CIM-11 définit le groupe « schizophrénie et autres troubles psychotiques primaires » : il n’existe pas de définition générale de la psychose, ni à l’OMS, ni chez Psycom, à la HAS ou à Santé publique France. Pour la psychose : les grands essais sur l’imagerie l’excluent ; de petites études ont été menées, toujours avec des thérapeutes spécialisés. D’où la mise en garde des exercices (voix entendues, impression d’irréalité).
7. **Lieu calme** : il peut rendre triste ou faire peur à certaines personnes. Seuls des arguments indirects l’appuient (peur de la compassion, anxiété déclenchée par la relaxation). Une alternative est proposée.
8. **Écrire ce que je ressens** (diaporama, levier « Ressentir ») : l’effet de l’écriture expressive est petit, et la détresse augmente juste après avoir écrit (Frattaroli 2006, doi:10.1037/0033-2909.132.6.823 ; Smyth 1998, doi:10.1037/0022-006X.66.1.174). Une phrase de cadre a été ajoutée.
9. **Chiffres de la méta-analyse Kip 2023** : le rectificatif de 2025 a été lu (voir § 5). Aucun chiffre n’est affiché, seulement la conclusion, que le rectificatif ne change pas.
10. ~~Le statut « Version de travail · en attente de relecture ».~~ **Retiré** le 25 décembre 2026 : l’auteur est clinicien et ses textes n’ont pas besoin de cette mention.
11. **3919** : une page du site arretonslesviolences.gouv.fr annonce encore des horaires restreints (9 h-22 h en semaine), une autre « 24 heures sur 24 et 7 jours sur 7 ». Le support suit la seconde, à jour. À signaler au site, peut-être.

12. **Phrases ajoutées ou changées le 25 décembre 2026**, après une relecture avec sources :
    - Chaises : « Si elle parle de me faire du mal ou de mourir, j’arrête et j’appelle le 3114 ou le 15. »
    - Méfiance et assujettissement : en danger immédiat, 17 ou 112. Pas d’exercice avec une personne qui fait peur.
    - Vulnérabilité : pour une douleur ou un signe nouveau, voir un médecin, y retourner si le signe change, appeler le 15 si c’est brutal ou intense.
    - Origines : « Si j’ai subi des violences, la personne qui les a commises en est responsable. Jamais moi. »

## 7. Décisions qui vous appartiennent

- **Le CRR ne prend pas en charge de patients** : le site oriente vers le médecin traitant, les CMP, les psychologues (dont Mon soutien psy) et les thérapeutes formés, et donne les numéros d’urgence.
- **Site public ou rattaché au CRR ?** La réponse change les mentions légales (éditeur, directeur de la publication, hébergeur, contact), à remplir dans `src/data/meta.ts`. Elle change aussi l’indexation, qui est `noindex` par défaut.
- **Logo du CRR** (pied de page, À propos) : à confirmer avant la diffusion.
- **Fiches à imprimer** : deux PDF et deux documents Word de `Other_data` sont publiés dans « Mes outils », rubrique « Versions à imprimer ». Le diaporama, lui, n’est pas publié. Oui ou non ?
- **Licence** : `UNLICENSED` pour l’instant (`package.json`). Or le dépôt GitHub est déjà **public** : il faut donc choisir une licence, par exemple CC BY-NC-ND pour les textes et MIT pour le code.

## Relecture des six chapitres et des parcours personnels

Le premier accueil part du silence d’une amie de Luma. L’accueil de reprise donne la priorité au travail en cours. Le terme courant « schéma de pensées » décrit une habitude d’interprétation. Les leçons et le glossaire précisent le rôle des souvenirs, des émotions et des sensations. Le nom de la thérapie des schémas reste inchangé.

Les ajouts pédagogiques à relire avec un professionnel et des lecteurs concernés sont les suivants.

- Repères et limites. Distinguer une pensée familière d’un diagnostic et rappeler le rôle du professionnel.
- Comprendre. Distinguer le message « OK », l’intention supposée et la peur ressentie.
- Besoins. Donner un exemple quotidien pour chacun des cinq besoins. Dans l’animation des lunettes, un ami annule un rendez-vous et un autre appelle. Les deux événements restent visibles pendant que l’attention se porte sur l’un ou sur l’autre.
- Réactions. Montrer comment des relances répétées peuvent renforcer la peur du rejet sans prouver l’intention de l’autre. L’exercice sur l’âge ressenti propose des réponses courtes.
- Soutien. Expliquer « adulte sain », imagerie et dialogue des chaises avec des situations concrètes.
- Action. Préparer une réponse à un message et une demande après une critique. Le décompte reste à quatre secondes d’inspiration et six d’expiration. Les trois respirations prennent donc trente secondes. La consigne en cas de gêne reste accessible sous les commandes.

Les trois temps de chacun des quinze parcours utilisent la scène, le besoin et la réponse de la fiche. Les exemples et les signes de progrès reformulés sont des illustrations, sans valeur de test. Les deux exercices guidés gardent leurs conditions d’arrêt. Les définitions ajoutées au glossaire expliquent le vocabulaire du guide et des études. Aucun résultat de recherche supplémentaire n’est revendiqué.

## Deux exercices à partir des supports d’autosoin

Le diaporama du Centre Ressource de Réhabilitation propose deux gestes dans les pages « Dans le moment ». Pour « Abandon », la personne sépare ce qu’elle sait de ce qu’elle imagine. Pour « Échec », elle écrit ce qu’elle redoute avant un essai à faible enjeu. Elle compare ensuite sa crainte avec ce qui est arrivé. L’outil « Les faits et mes pensées » réunit ces gestes. La crainte peut se confirmer ou rester sans réponse. Aucun score n’est calculé.

La fiche « Dire ce qui ne va pas, sans attaquer » propose de reporter la suite de la discussion dans le carnet. Une zone distincte recueille ce que la personne a observé. Les phrases préparées restent dans le brouillon. La consigne de sécurité précède la préparation.

À relire avec les auteurs et avec des personnes concernées, en particulier le passage de la pensée initiale au résultat observé et la possibilité de revenir plus tard.

## Un exercice par schéma

Les activités reprennent les rubriques « Dans le moment » et « En autosoin » du diaporama du Centre Ressource de Réhabilitation. Les exemples ci-dessous décrivent les adaptations à relire avec les auteurs, un professionnel et des lecteurs concernés. Les entrées de l’application se trouvent dans `src/data/gestes.ts`.

| Schéma de pensées | Geste proposé par le support | Ce que la personne peut faire dans l’application |
|---|---|---|
| Carence affective | Nommer le besoin, demander, prévoir une autre solution | Choisir le soutien souhaité. Adapter une phrase et prévoir une autre possibilité. |
| Abandon | Différer la relance et préparer un message calme | Choisir une occupation et lancer vingt minutes si nécessaire. Laisser le message vide ou le préparer. |
| Méfiance, abus | Poser une limite | Choisir ce que l’on souhaite préserver. Préparer une réponse et un recours si la personne insiste. |
| Isolement social | Trouver un point commun avec une personne | Choisir un sujet, essayer une question et prévoir une occasion de la poser. |
| Imperfection, honte | Accepter un compliment et le garder en mémoire | Noter les mots reçus. Dire merci et faire une pause de trois secondes. Se parler comme à un ami. |
| Échec | Relever trois réussites de la semaine | Noter un premier exemple et, si possible, deux autres. |
| Dépendance, incompétence | Découper un appel en trois étapes | Préparer la démarche, les mots et la dernière étape. Préciser une aide si nécessaire. |
| Vulnérabilité | Imaginer plusieurs suites et préparer une solution | Écrire la crainte, la suite probable, la meilleure possibilité et une solution. Aucune estimation chiffrée du risque. |
| Relation fusionnelle | Chercher son propre avis avant de demander celui d’un proche | Noter son choix, réserver un moment et revenir sur son ressenti. |
| Assujettissement | Dire sa préférence dans une situation sans enjeu | Préparer une phrase. Après un essai, noter la réaction observée si on le souhaite. |
| Sacrifice de soi | Tenir compte de sa fatigue avant de répondre | Situer sa fatigue, préciser son besoin et préparer une réponse avec une limite. |
| Contrôle émotionnel | Repérer et dire l’émotion | Décrire une sensation, nommer l’émotion, indiquer son intensité et écrire une phrase. |
| Idéaux exigeants | Décider d’un critère de fin et limiter les retouches | Écrire ce qui suffit. Utiliser jusqu’à trente minutes et évaluer l’intérêt de continuer. |
| Droits exagérés | Envisager le point de vue de l’autre | Imaginer son ressenti, formuler une demande et prévoir une réponse à un refus. |
| Manque d’autocontrôle | Éloigner une distraction et différer l’envie | Choisir un geste. Comparer l’intensité de l’envie avant et après un délai facultatif de dix minutes. |

Les situations sont ordinaires et sans danger. L’exercice sur la méfiance ne demande aucune confidence. Ceux sur l’abandon, la méfiance, la vulnérabilité, l’assujettissement et le sacrifice de soi commencent par un avertissement avec un accès direct à l’aide. Le délai proposé ne doit jamais retarder des soins ou une mise en sécurité.

La personne peut arrêter ou passer chaque minuteur. Les échelles vont de 0 à 10 sans valeur présélectionnée et ne produisent aucun score clinique. Le temps écoulé ne permet pas de déduire ce que la personne a fait. Les exemples de phrases sont distincts des réponses. L’application n’envoie aucun message.

Les réponses en cours restent dans les notes du navigateur. Les sauvegardes incluent les textes, les choix et les réponses gardées dans le carnet. La position et le décompte restent propres à l’appareil. Après relecture, « Garder au carnet » enregistre une ligne datée, puis retire le brouillon de cet exercice. La réponse préparée reste distincte d’une action réalisée ou d’un résultat observé.

## Au fil des semaines

Les diapositives « Au fil des semaines » du Centre Ressource de Réhabilitation proposent trois pas pour chaque schéma. Les fiches les conservent. Chaque exercice en adapte un ou deux que la personne peut essayer seule et interrompre. Les formulations et les exemples sont à relire avec les auteurs, des professionnels et des lecteurs concernés.

| Schéma de pensées | Diapositive et pas | Ce que la personne peut noter dans son carnet |
|---|---|---|
| Carence affective | 44, pas 1 | Les mots pour dire une émotion à une personne de confiance et sa réponse éventuelle. |
| Abandon | 47, pas 1 et 2 | La durée envisagée, une occupation et l’inquiétude avant et après une attente sans urgence. |
| Méfiance, abus | 50, pas 1 et 2 | L’écoute, la discrétion et l’usage des mots confiés. « Je ne sais pas » reste possible. |
| Isolement social | 53, pas 1 | Une rencontre à la fois, sans inscrire les prénoms. Trois personnes à saluer dans la semaine si possible. |
| Imperfection, honte | 56, pas 1 et 2 | Une petite erreur ou un travail partagé, puis la réaction observée. |
| Échec | 59, pas 1 | Une réussite et ce que la personne a fait pour y arriver. Elle peut en réunir trois dans la semaine. |
| Dépendance, incompétence | 62, pas 1 | Une décision prise dans la journée et le choix fait sans aide. |
| Vulnérabilité | 65, pas 1 | Un horaire régulier, une inquiétude qui peut attendre et une suite possible. Minuteur de 15 minutes. |
| Relation fusionnelle | 68, pas 1 | Des goûts et des envies en dix phrases personnelles, une par note. |
| Assujettissement | 71, pas 3 | Une demande reconnue, un refus et une proposition facultative. La réponse peut rester une répétition en privé. |
| Sacrifice de soi | 74, pas 1 | Un moment réservé, une activité et le vécu du moment. Minuteur de 30 minutes. |
| Contrôle émotionnel | 77, pas 1 | Un mot le soir pour décrire le ressenti de la journée. |
| Idéaux exigeants | 80, pas 1 | Une à trois priorités pour la journée, avec la possibilité de s’arrêter à une seule. |
| Droits exagérés | 83, pas 1 | Une petite contrariété acceptée, la réaction et le besoin éventuel. |
| Manque d’autocontrôle | 86, pas 1 | Une tâche, 25 minutes de travail et 5 de pause. Seules les périodes déclarées terminées sont comptées. |

Le plan hebdomadaire du support propose de choisir un seul geste. Le carnet du support sépare les notes quotidiennes du bilan du dimanche. Dans l’application, le suivi groupe les notes par schéma du lundi au dimanche, selon la date locale choisie. Plusieurs notes peuvent partager un jour. Une journée vide n’entraîne aucune pénalité. Le bilan reste modifiable et distinct des essais. Son prochain geste peut rejoindre un plan vide à la demande de la personne.

Les étapes sur l’abandon, la méfiance, la vulnérabilité et l’assujettissement donnent accès à l’aide avant de commencer. Une urgence ou un soin ne doit pas attendre. Aucun exercice ne demande de raconter un traumatisme, de confier un secret ou de s’exposer à un danger. Les minuteurs sont facultatifs. Les décomptes et les échelles ne mesurent ni un progrès clinique ni la gravité d’un trouble.

Les réponses restent dans le navigateur. La sauvegarde contient les brouillons, les notes et les bilans. Le CSV ajoute des colonnes de suivi uniquement quand le carnet en contient. La relecture des essais est disponible sous les commandes du calendrier et sous les questions du bilan.

## Avec les autres

Le diaporama du Centre Ressource de Réhabilitation propose un geste « Avec les autres » pour chacun des quinze schémas de pensées. La carte correspondante de la leçon « Au fil des semaines » conserve le texte de la fiche et ouvre l’exercice. La fiche du schéma réunit aussi les trois accès directs. Dans les outils, la personne peut choisir une situation sans connaître le nom de son schéma.

Les questions, les exemples et les choix de réponse de `src/data/autres.ts` sont des adaptations à relire avec des professionnels et les personnes concernées. Chaque exercice peut se limiter à une répétition privée.

| Schéma de pensées | Diapositive | Préparation et suite possible |
|---|---|---|
| Carence affective | 44 | Choisir entre une écoute, un conseil et une présence. Préciser sa demande, puis noter la réaction. |
| Abandon | 47 | Expliquer son inquiétude dans un moment calme. Proposer un prochain contact et écouter la réponse. |
| Méfiance, abus | 50 | Repenser au respect des refus, aux engagements et à la discrétion. Garder une limite et noter un fait observé. |
| Isolement social | 53 | Choisir comment répondre à une invitation. Prévoir une aide pour arriver et relever un signe d’accueil. |
| Imperfection, honte | 56 | Repérer une personne qui écoute. Préparer quelques mots sur sa gêne et décider où s’arrêter. |
| Échec | 59 | Demander un exemple précis et réfléchir aux mots qu’on adresserait à un ami. Noter le retour reçu. |
| Dépendance, incompétence | 62 | Demander une démonstration. Distinguer l’aide reçue de ce qu’on a pu essayer ensuite. |
| Vulnérabilité | 65 | Pour une inquiétude familière, demander un rappel du plan déjà prévu. Noter l’activité reprise. |
| Relation fusionnelle | 68 | Prévenir qu’on souhaite du temps pour soi. Discuter du rythme des appels ou des visites. |
| Assujettissement | 71 | Répéter une préférence en privé, avec un proche ou en séance. Prévoir ses mots si la personne insiste. |
| Sacrifice de soi | 74 | Accepter une attention si elle fait plaisir. Dire merci et observer ce qui se passe sans rendre aussitôt. |
| Contrôle émotionnel | 77 | Dire qu’on cherche ses mots. Choisir la parole, l’écriture ou un dessin et observer la réaction. |
| Idéaux exigeants | 80 | Repérer un signe de fatigue et convenir d’un rappel pour faire une pause. Noter ce qu’on a fait ensuite. |
| Droits exagérés | 83 | Inviter un proche à signaler une insistance. Préparer une réponse qui respecte son refus. |
| Manque d’autocontrôle | 86 | Proposer un objectif et un moment pour en reparler à deux. Noter la réponse de la personne. |

**Précautions.** L’application ne demande ni identité, ni confidence, ni confrontation. Observer des actes passés ne permet pas de garantir la sécurité d’une relation. Les situations sensibles donnent accès à l’aide avant de commencer. Une inquiétude familière ne dispense jamais de demander un avis médical face à un symptôme nouveau ou aggravé. Un soin urgent ne doit pas attendre. En cas de difficulté à contrôler une conduite, le texte invite à consulter un médecin.

**Suivi.** La préparation porte sa propre date. Depuis cette note, la personne peut choisir « J’en ai parlé », « J’ai observé » ou « J’ai préféré attendre ». Seul le premier choix compte comme un échange déclaré. La suite a sa propre date, même la semaine suivante. Elle peut être corrigée. Une nouvelle préparation permet de suivre un autre essai. Supprimer une préparation retire le brouillon de sa suite et laisse une suite déjà enregistrée dans le carnet.

Le calendrier rassemble les nouveaux exercices du moment, les essais hebdomadaires et les notes sur les échanges. Les compteurs propres aux exercices hebdomadaires restent séparés. Le bilan ne compte jamais comme un essai. Les notes anciennes sans indication du schéma restent disponibles dans le tableau du carnet. La sauvegarde du navigateur conserve les liens entre les notes. Le fichier CSV distingue les types de notes.

**Avant une consultation.** La fiche « Préparer mon rendez-vous » est un ajout à l’application. Elle peut servir avant une première consultation ou entre deux séances. La personne écrit ce qui la préoccupe. Elle peut ajouter les effets dans sa journée, ses essais et une question. Elle peut consulter ses notes sans les copier. « Imprimer ma fiche » limite l’impression aux réponses de cette fiche, y compris depuis le tableau du carnet. Aucun envoi à un tiers n’est déclenché. La sauvegarde complète, le CSV et l’impression du carnet peuvent contenir d’autres informations personnelles.

## Les pièges à éviter et les signes de progrès

Chaque paire d’exercices reprend deux passages de la même diapositive du Centre Ressource de Réhabilitation. Les formulations à la première personne, les choix et les exemples dans `src/data/reperes.ts` sont des adaptations à relire avec des professionnels et les personnes concernées. Les leçons et les exercices utilisent les mêmes explications courtes.

| Schéma de pensées | Diapositive | Habitude à repérer | Changement possible |
|---|---|---|---|
| Carence affective | 44 | Attendre que le proche devine ou toujours solliciter une personne peu disponible. | Demander plus tôt ou remarquer une attention reçue. |
| Abandon | 47 | Surveiller un proche ou partir le premier par peur de perdre le lien. | Poursuivre une activité ou attendre avec plus de calme. |
| Méfiance, abus | 50 | Tout dire d’emblée ou se méfier de chacun. | Choisir à qui parler ou moins s’en vouloir après une confidence. |
| Isolement social | 53 | Attendre une invitation ou prendre un silence pour un rejet. | Échanger un salut ou avoir envie de revenir dans un groupe. |
| Imperfection, honte | 56 | S’isoler ou cacher toute erreur. | Voir la honte passer plus vite ou accepter un compliment. |
| Échec | 59 | Attribuer une réussite à la chance ou généraliser une erreur. | Commencer plus tôt ou reprendre la tâche après une erreur. |
| Dépendance, incompétence | 62 | Laisser tout faire ou refuser toute aide. | Décider seul ou demander une aide précise. |
| Vulnérabilité | 65 | Répéter une recherche ou une question pour se rassurer. | Voir une inquiétude familière passer plus vite ou se déplacer plus librement. |
| Relation fusionnelle | 68 | Croire devoir couper le contact pour décider seul. | Exprimer son avis ou garder du temps pour soi. |
| Assujettissement | 71 | Taire ses préférences jusqu’à ce que la colère déborde. | Dire son choix ou moins craindre de déplaire. |
| Sacrifice de soi | 74 | Aider par peur de déplaire ou de se sentir coupable. | Garder du temps pour soi ou demander de l’aide. |
| Contrôle émotionnel | 77 | Taire ses émotions ou tout dire d’un coup. | Nommer une émotion ou être mieux compris par un proche. |
| Idéaux exigeants | 80 | Se donner pour mission de réussir son repos. | Laisser un détail sans conséquence ou profiter d’une pause. |
| Droits exagérés | 83 | Insister face à un refus ou se rabaisser ensuite. | Respecter le refus ou trouver une solution si chacun le souhaite. |
| Manque d’autocontrôle | 86 | Abandonner ou se critiquer après un écart. | Reprendre sans se rabaisser ou terminer une tâche repoussée. |

**Choix et prudence.** La personne peut faire chaque exercice séparément. La première question propose deux observations et une réponse qui laisse place au doute. Elle peut ensuite écrire une situation et, si elle le souhaite, une autre façon d’agir ou une aide possible. Seul un geste futur peut être repris explicitement depuis un exemple. Le carnet ne déduit aucune action de la lecture de la fiche.

Les questions sur les relations laissent la possibilité de garder ses distances. Aucune confidence, confrontation ou prise de contact n’est nécessaire. Une personne qui subit des violences n’en porte pas la responsabilité. Les exercices sur les inquiétudes familières rappellent de demander un avis médical pour un symptôme nouveau ou aggravé et de ne pas retarder un soin urgent.

**Suivi.** Chaque note garde sa date, son schéma et ses réponses. Le calendrier compte les notes. Les observations ne comptent ni comme des réussites de l’exercice hebdomadaire ni comme des échanges. « Je ne sais pas » et « Pas de signe clair » ont des libellés distincts dans le bilan et le CSV. Le site ne calcule aucun score et ne déduit aucune amélioration clinique.

La comparaison réunit les observations des semaines antérieures du même schéma, avec un lien vers la semaine de chaque note. Les corrections gardent leur propre brouillon et remplacent la note choisie. Supprimer une note retire seulement le brouillon de sa correction. La sauvegarde du navigateur comprend les réponses. Les notes peuvent être relues lors de la préparation du rendez-vous, sans copie automatique sur la fiche imprimée.

## Accueil et premier exercice à relire

À la découverte du guide, Luma attend une réponse. Elle pense « Elle ne veut plus me voir. » Une sortie annulée lui fait aussi craindre un rejet. Ces deux circonstances permettent d’expliquer la répétition sans attribuer une intention à son amie. La question « Que sait Luma au juste ? » ramène au message. La peur est réelle. La raison du silence reste inconnue.

Le choix de Luma sert à préciser qui pense « elle ne veut plus me voir ». Sa présence reste à évaluer avec les lecteurs. La [méta-analyse de Shen, Sheer et Li](https://scispace.com/papers/impact-of-narratives-on-persuasion-in-health-communication-a-2lol83a75p) porte sur la persuasion. Elle ne permet pas de trancher la question de la compréhension de cet accueil. Les [concepts de la thérapie des schémas](https://schematherapysociety.org/Schema-Therapy) et les [conseils du NHS pour examiner ses pensées](https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/reframing-unhelpful-thoughts/) éclairent deux aspects distincts, le thème qui revient et le geste à essayer dans l’instant.

### Points à vérifier avec les lecteurs et un professionnel

- Le lecteur comprend que Luma peut avoir cette crainte et que d’autres explications existent. Un épisode isolé ne permet de conclure ni à un abandon ni à un diagnostic.
- La première page simplifie la notion de schéma de pensées. Le glossaire précise les liens avec les souvenirs, les émotions et les sensations. La scène de l’enfance reste dans les leçons.
- L’exercice « Les faits et mes pensées » porte sur une situation quotidienne sans danger. On peut attendre avant de comparer avec la suite. Les exemples restent des indications dans les champs vides. Seule la personne décide de garder une comparaison dans son carnet.
- Un schéma ou une leçon en cours garde la priorité à l’accueil. Sinon, le brouillon de l’exercice peut être repris sans en afficher le texte. Ce brouillon reste accessible à toute personne qui utilise le même profil du navigateur.

## Reproduire les exercices sur papier

Les cinq séries du diaporama sont adaptées en 75 fiches, dans l’ordre des quinze schémas de pensées. Une fiche d’introduction reprend la situation fictive de Luma. Chaque modèle part de l’exercice correspondant, avec ses précautions, ses questions et ses exemples. Une réponse ou une intensité donnée à titre d’exemple ne constitue jamais une valeur attendue. La durée d’une pause reste une proposition.

Un carnet, des cartes, une montre ou un agenda peuvent aider à pratiquer loin de l’écran. Le matériel reste facultatif. Pour les exercices répétés, la feuille réserve de la place aux trois réussites de la semaine, aux dix phrases sur les goûts personnels ou à un mot par soir. Ces adaptations pédagogiques sont à relire avec les lecteurs et un professionnel. Il reste à vérifier que les exemples aident à commencer sans donner l’impression qu’il faut obtenir la même réponse.

La personne décide si elle veut conserver une trace de son exercice sur papier. Le carnet garde la date et l’intitulé, avec le schéma et la rubrique quand ils existent. Pour un même exercice, il ne crée qu’une trace par jour. Le calendrier distingue ces dates des essais détaillés, des échanges et des signes de progrès. La consultation, l’impression et le téléchargement d’un modèle laissent le carnet intact.

Les fiches à remplir ne contiennent ni brouillons ni notes personnelles. L’export du carnet réunit en revanche toutes les notes enregistrées, y compris les traces des exercices sur papier. Le navigateur prépare le document localement. Les fichiers téléchargés et les feuilles imprimées restent à protéger, même après l’effacement des données dans l’application.

## Les outils à emporter

Le cahier des outils rassemble quatorze modèles illustrés. Les exemples sont fictifs. La personne peut recopier une fiche, la télécharger ou l’imprimer sans répondre dans l’application. Les cartes et les plans existent aussi pour chacun des quinze schémas de pensées. Ces propositions de situations et de gestes sont des adaptations pédagogiques à relire avec les lecteurs et un professionnel.

- Pour la carte-mémo, le recto associe une situation à la pensée qui revient. Le verso réunit le besoin, un geste possible et une phrase qui aide. La personne peut découper le contour et plier les deux faces dos à dos.
- La pause reprend les trois temps sur une bande pliée en accordéon. L’exemple décrit une remarque devant l’équipe. Le rythme de la respiration reste libre. En cas de gêne, la personne reprend sa respiration habituelle.
- Le plan associe un seul geste à un moment précis. On peut cocher les jours d’essai, sans créer de score. La fiche de bilan sert à décider ce que l’on garde ou change. Une trace sur papier reste distincte du bilan détaillé dans le carnet.
- La fiche de situation reprend les six rubriques du carnet. Les trois conversations reprennent les situations de « Dire ce qui ne va pas ». L’exemple de retour illustre aussi la possibilité d’avoir préféré attendre. La préparation ou la lecture d’une fiche ne compte jamais comme une conversation.
- Les contacts de confiance, les observations à évoquer avec un professionnel et les questions pour une séance ont des fiches séparées. Aucun item du questionnaire de Young n’y figure.
- Pour les deux exercices guidés, les feuilles servent au retour sur l’expérience, une fois revenu au présent. Elles ne demandent ni de revivre ni de décrire un souvenir. Dans le parcours, on y accède à la fin, après les précautions et les étapes de retour au calme. Ces deux fiches du cahier peuvent aussi être utilisées avec un professionnel.

### Retrouver une fiche dans les recueils

Dans « Les versions à imprimer », les six recueils ont une couverture illustrée et un sommaire cliquable. Les numéros comptent la couverture comme page 1. Ils correspondent aux pages du lecteur PDF et de la fenêtre d’impression.

Pour chaque série séparée, le sommaire tient sur la page 2. On peut retrouver une carte par un exemple de pensée et un plan par un exemple de geste. Dans le cahier, le tableau donne les cinq numéros de page pour chaque schéma. Les numéros et les exemples sont tirés des fiches du recueil.

| Série | Total | Pages à imprimer pour les fiches seules |
|---|---:|---:|
| Les 14 modèles de base | 16 | 3 à 16 |
| Les 15 cartes-mémo | 17 | 3 à 17 |
| Les 15 plans de la semaine | 17 | 3 à 17 |
| Le cahier d’exercices | 78 | 3 pour Luma, puis 4 à 78 pour les exercices |

Les deux recueils qui réunissent plusieurs séries ont leur propre numérotation.

| Contenu | Tous les outils | Outils et exercices |
|---|---:|---:|
| Sommaire | 2 | 2 à 4 |
| 14 modèles de base | 3 à 16 | 5 à 18 |
| 15 cartes-mémo | 17 à 31 | 19 à 33 |
| 15 plans de la semaine | 32 à 46 | 34 à 48 |
| L’exemple de Luma | | 49 |
| 5 exercices par schéma | | 50 à 124 |

Dans les tableaux du sommaire, chaque numéro renvoie à la fiche indiquée. Le lien en bas de la fiche ramène à sa rubrique. Le PDF téléchargé contient aussi un signet pour chaque page. En imprimant, on peut sélectionner une seule page ou une série. Pour découper une carte ou la bande de la pause, imprimer en recto simple.

Les fiches individuelles et les lots de cinq fiches pour un schéma gardent leur format sans couverture ni sommaire. Chaque fiche tient sur une page A4. Les textes suivent un interligne de 1,5 et les questions gardent de la place pour écrire. Les exemples, les précautions et les zones à découper restent sur la même feuille.

Le PDF vierge contient uniquement les consignes et les exemples du guide. Les commandes de la carte remplie, du plan rempli, du bilan, des phrases préparées et du rendez-vous exportent les réponses du document concerné. Dans le carnet, utiliser la commande associée au rendez-vous pour isoler cette note du reste du carnet. Le navigateur produit ces fichiers localement. Une réponse trop longue pour une carte pliée est conservée en entier sur une ou plusieurs pages.
