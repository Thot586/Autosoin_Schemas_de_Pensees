import type { Lesson } from "../types";
import { CONTENT } from "../../data/content";
import { LIENS } from "../../data/liens";

// Chapitre « Ce qui aide » : diapos 24, 25, 89, 90 et 93.
const P4 = CONTENT.p4;
const P8 = CONTENT.p8;
const LEV_ICONS = { comprendre: "eye", ressentir: "heart", agir: "flag", lien: "users" } as const;

export const AIDE: Lesson[] = [
  {
    id: "adulte-sain", chapter: "aide", minutes: 4, icon: "user",
    ouverture: { situation: "Après une erreur, je pense que je rate tout.", objectif: "Je formule une réponse qui tient compte de mon besoin." },
    title: "L’adulte sain",
    short: "Comment me parler après une erreur sans me rabaisser.",
    cards: [
      { id: "a1", kind: "anim", anim: "adulte", title: "Deux parts de moi", pro: P4.adulte.pro },
      { id: "a2", kind: "text", icon: "heart", title: "Bienveillance et fermeté",
        body: ["L’adulte sain désigne ma capacité à prendre soin de moi. Après une erreur, je peux me dire « J’ai honte. Je peux demander de l’aide pour corriger cette erreur. »"],
        quote: "« Je comprends que tu aies peur. Et je fais quand même le pas. »" },
      { id: "a3", kind: "text", icon: "info", title: "L’adulte sain, ce n’est pas…", list: P4.adulte.pas,
        after: [P4.adulte.muscle, "En thérapie, on dit que l’adulte sain est un [[mode|mode]] : un état dans lequel je peux me trouver, et que je peux renforcer."] },
      { id: "a4", kind: "reflect", title: "Ma phrase d’adulte sain", noteId: "phrase-adulte",
        prompt: "Une phrase que l’adulte d’aujourd’hui pourrait me dire, avec bienveillance et fermeté.",
        hint: "Exemple : « Je peux y aller, et repartir quand je veux. » Je pourrai la recopier sur ma carte-mémo, ma fiche personnelle." },
      { id: "aq1", kind: "quiz", title: "Une question", quiz: {
        id: "adulte-quoi", q: "L’adulte sain, c’est…",
        options: ["Ma capacité à reconnaître mes besoins et à y répondre", "Une voix qui me pousse, avec sévérité", "Une voix qui voit tout en positif"], answer: 0,
        explain: "Ni sévère, ni « positif à tout prix » : il voit le besoin de l’enfant et y répond, avec bienveillance et fermeté." } },
      { id: "aq2", kind: "quiz", title: "Une question", quiz: {
        id: "adulte-muscle", q: "L’adulte sain se renforce…",
        options: ["Avec l’entraînement, comme un muscle", "En comprenant d’où viennent mes schémas", "Avec le temps, sans rien faire de spécial"], answer: 0,
        explain: "Je peux m’exercer à répondre à ma peur. Par exemple, j’accepte une invitation et je décide quand rentrer." } },
    ],
    retain: [
      "Je peux reconnaître ma peur et chercher ce qui me rassurerait.",
      "Je peux accepter une invitation et décider de rentrer tôt.",
      "Je peux préparer ma réponse avant la prochaine invitation.",
    ],
  },
  {
    id: "leviers", chapter: "aide", minutes: 4, icon: "flag",
    ouverture: { situation: "Je connais mon schéma et je réagis encore comme avant.", objectif: "Je repère quatre façons de changer ma réponse à cette pensée." },
    title: "Ce qui aide à s’en sortir",
    short: "Ce que je peux essayer seul ou avec un thérapeute.",
    cards: [
      { id: "v0", kind: "text", icon: "sparkles", title: "Comment réagir quand j’ai peur ?",
        body: ["Je sais que mes amis m’apprécient. Pourtant, j’ai encore peur de les rejoindre.", "Je peux travailler sur mes pensées, mes émotions, mes actions et mes relations."], pro: P4.leviers.pro },
      ...P4.leviers.items.map((l) => ({
        id: `v-${l.id}`, kind: "text" as const, icon: LEV_ICONS[l.id as keyof typeof LEV_ICONS], title: l.titre,
        body: [l.texte, `**De mon côté :** ${l.seul.charAt(0).toLowerCase()}${l.seul.slice(1)}`,
          ...(l.id === "ressentir" ? ["J’écris sur une situation d’aujourd’hui. Je laisse de côté les souvenirs très douloureux. Écrire peut faire monter l’émotion sur le moment : si c’est trop, je fais une pause."] : [])],
      })),
      { id: "v5", kind: "text", icon: "user", title: "Le but", body: [P4.leviers.but] },
      { id: "v6", kind: "links", icon: "eye", title: "Ressentir : deux techniques de séance",
        body: ["En séance, je peux imaginer une scène ou changer de chaise pour exprimer ce que je ressens. Ces techniques s’appellent l’imagerie et le dialogue des chaises.", "Deux leçons les expliquent, avec une version à faire seul(e)."],
        links: [{ to: "/apprendre/imagerie", label: "L’imagerie", icon: "eye" }, { to: "/apprendre/chaises", label: "Le dialogue des chaises", icon: "users" }] },
      { id: "vq1", kind: "quiz", title: "Une question", quiz: {
        id: "leviers-seance", q: "Quel exercice demande surtout l’aide d’un professionnel ?",
        options: ["Ressentir : revenir aux émotions d’origine", "Comprendre : repérer mes schémas", "Agir autrement : un geste par semaine"], answer: 0,
        explain: "Revenir aux émotions anciennes se fait surtout en séance, dans un cadre sécurisant. Comprendre et agir autrement se travaillent aussi de mon côté." } },
      { id: "vq2", kind: "quiz", title: "Une question", quiz: {
        id: "leviers-agir", q: "« Agir autrement », c’est…",
        options: ["Remplacer la réaction automatique par un nouveau geste", "Comprendre pourquoi je réagis ainsi", "Éviter les situations qui réveillent le schéma"], answer: 0,
        explain: "Par exemple, cette semaine, j’accepte une invitation au lieu de la refuser par peur. Je note ensuite comment la rencontre s’est passée." } },
    ],
    retain: [
      "Je vérifie mes pensées, je nomme ma peur et j’essaie une autre réponse. Je peux aussi demander du soutien.",
      "J’apprends ainsi à prendre soin de moi quand je me sens en difficulté.",
      "Un souvenir très douloureux se travaille avec un professionnel.",
    ],
  },
  {
    id: "demander-aide", chapter: "aide", minutes: 4, icon: "phone",
    ouverture: { situation: "Les exercices deviennent trop lourds pour moi.", objectif: "Je repère à qui demander de l’aide." },
    title: "Demander de l’aide, trouver un thérapeute",
    short: "Quand demander de l’aide, et à qui.",
    cards: [
      { id: "h1", kind: "text", icon: "phone", tone: "care", title: "Je demande de l’aide sans attendre si…", list: P8.aide.signes, pro: P8.aide.pro },
      { id: "h2", kind: "widget", widget: "numeros", tone: "care", title: "Les numéros à connaître", body: [P8.aide.horsFrance] },
      { id: "h3", kind: "text", icon: "heart", title: "Parler tôt, c’est prendre soin de soi",
        body: ["J’en parle à mon thérapeute ou à mon médecin traitant.", P8.aide.rappel] },
      { id: "h4", kind: "tiles", title: "Où trouver un soutien", body: [P8.soutien.chapeau],
        tiles: P8.soutien.portes.map((p) => ({ title: p.titre, text: p.texte })), pro: P8.soutien.pro },
      { id: "h5", kind: "links", icon: "users", title: "Un thérapeute formé aux schémas",
        body: ["L’annuaire de l’Institut Français de Thérapie des Schémas recense des thérapeutes formés ; certains sont aussi certifiés par la société internationale (ISST).", "J’en parle d’abord avec mon médecin traitant, ou mon équipe de soins si j’en ai une. J’apporte ma carte-mémo et mon carnet."],
        more: { body: ["Les informations de l’annuaire sont données par les thérapeutes eux-mêmes. L’Institut est une association de formation : il ne soigne pas de patients [@ifts-annuaire].", "Un annuaire international existe aussi, en anglais, sur le site de l’ISST [@isst-annuaire]."] },
        links: [{ to: LIENS.annuaire.url, label: "Ouvrir l’annuaire", icon: "external" }, { to: "/soutien", label: "Toutes les portes d’entrée", icon: "arrowRight" }] },
      { id: "hq1", kind: "quiz", title: "Une question", quiz: {
        id: "aide-pensees", q: "J’ai des pensées de me faire du mal. Que faire ?",
        options: ["Appeler le 3114 ou le 15, sans attendre", "Attendre mon prochain rendez-vous"], answer: 0,
        explain: "Le 3114 (prévention du suicide) est gratuit, 24 h/24. En danger immédiat : le 15 ou le 112." } },
      { id: "hq2", kind: "quiz", title: "Une question", quiz: {
        id: "aide-medecin", q: "Pour être orienté(e), la première porte d’entrée est souvent…",
        options: ["Mon médecin traitant", "Les urgences de l’hôpital", "Un moteur de recherche"], answer: 0,
        explain: "Il connaît mon histoire et peut m’orienter, par exemple vers un CMP. Les urgences, le 15 ou le 112, c’est pour un danger immédiat." } },
    ],
    retain: [
      "Pensées de me faire du mal, ou danger : 3114, 15 ou 112, sans attendre.",
      "Je peux demander à mon médecin quel professionnel consulter.",
      "Un annuaire permet de trouver un thérapeute formé aux schémas.",
    ],
  },
];
