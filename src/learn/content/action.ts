import type { Lesson } from "../types";
import { CONTENT } from "../../data/content";

// Chapitre « Passer à l'action » : diapos 27, 28, 37 à 39.
const P5 = CONTENT.p5;
const P6 = CONTENT.p6;
const TRAME_ICONS = { besoin: "heart", voix: "chat", reaction: "bolt", adulte: "user", geste: "flag", carte: "copy" } as const;

export const ACTION: Lesson[] = [
  {
    id: "six-mots", chapter: "action", minutes: 3, icon: "book",
    ouverture: { situation: "Je veux retrouver une phrase utile au bon moment.", objectif: "Je distingue les six mots qui me guident." },
    title: "Les six mots de la méthode",
    short: "Besoin, petite voix, réaction, adulte sain, geste, carte-mémo.",
    cards: [
      { id: "m0", kind: "text", icon: "chat", title: "Un même exemple pour six mots",
        body: ["Pour chaque schéma, je repère six choses.", "Exemple : je lis un groupe de messagerie, sans jamais y écrire."], pro: P5.trame.pro },
      ...P5.trame.concepts.map((c) => ({
        id: `m-${c.id}`, kind: "text" as const, icon: TRAME_ICONS[c.id as keyof typeof TRAME_ICONS], title: c.titre,
        body: [c.def], quote: c.exemple, quoteLabel: "Dans l’exemple",
      })),
      { id: "mq1", kind: "quiz", title: "Une question", quiz: {
        id: "mots-voix", q: "« Personne n’attend ce que j’ai à dire. » C’est…",
        options: ["La petite voix", "Un fait, que je constate", "Le besoin"], answer: 0,
        explain: "La petite voix : la phrase que le schéma répète dans ma tête. Elle parle comme si c’était un fait, mais ce n’en est pas un." } },
      { id: "mq2", kind: "quiz", title: "Une question", quiz: {
        id: "mots-geste", q: "Je lis un groupe de messagerie sans jamais y écrire. Lequel est un geste ?",
        options: ["Écrire un mot sous un message", "Me promettre de participer davantage", "Quitter le groupe, pour ne plus y penser"], answer: 0,
        explain: "Un geste est un petit pas concret, choisi à l’avance : un seul à la fois. Une promesse reste vague ; quitter le groupe, c’est éviter." } },
    ],
    retain: [
      "Besoin, petite voix, réaction automatique, adulte sain, geste, carte-mémo.",
      "Un seul geste à la fois.",
      "La carte-mémo réunit tout sur une seule carte.",
    ],
  },
  {
    id: "pause", chapter: "action", minutes: 3, icon: "wind",
    ouverture: { situation: "Je suis sur le point d’envoyer une réponse sèche.", objectif: "Je nomme les trois temps de la pause." },
    title: "La pause en trois temps",
    short: "Stop, nommer, choisir : vingt secondes.",
    cards: [
      { id: "p1", kind: "steps", title: "Stop, nommer, choisir", pro: P6.pause.pro,
        steps: P6.pause.etapes.map((e) => ({ title: e.mot, text: e.texte })) },
      { id: "p2", kind: "steps", title: "Un exemple",
        body: ["Mon chef critique mon dossier devant l’équipe. La honte monte."],
        steps: [
          { title: "Stop", text: "Trois respirations." },
          { title: "Nommer", text: "« C’est mon schéma d’imperfection, 7 sur 10. »" },
          { title: "Choisir", text: "« Je prends note. Pouvons-nous en reparler après la réunion ? »" },
        ],
        foot: "Plus tard, j’en parle à mon chef en tête-à-tête." },
      { id: "p3", kind: "widget", widget: "respiration", title: "J’essaie maintenant, à froid",
        body: ["Trois respirations lentes : j’expire plus longtemps que j’inspire."], pro: "Le son de la respiration est coupé par défaut ; avec une personne gênée par les bruits, ou qui entend des voix, préférer l’exercice sans son." },
      { id: "p4", kind: "text", icon: "info", title: "Elle me laisse le choix",
        body: [P6.pause.resume, "Je m’exerce d’abord à froid, deux ou trois fois, avant d’en avoir besoin."] },
      { id: "pq1", kind: "quiz", title: "Une question", quiz: {
        id: "pause-debut", q: "La pause en trois temps commence par…",
        options: ["Stop : je m’arrête et je respire", "Choisir un geste", "Nommer le schéma"], answer: 0,
        explain: "Stop, nommer, choisir. Vingt secondes suffisent." } },
      { id: "pq2", kind: "quiz", title: "Une question", quiz: {
        id: "pause-souffle", q: "Pendant la pause, je respire…",
        options: ["En expirant plus longtemps que j’inspire", "En inspirant plus longtemps que j’expire", "En retenant mon souffle"], answer: 0,
        explain: "Pieds au sol, trois respirations lentes : l’expiration plus longue que l’inspiration." } },
    ],
    retain: [
      "Stop, nommer, choisir : vingt secondes suffisent.",
      "La pause ne règle rien : elle me laisse le choix.",
      "Je m’entraîne à froid, avant d’en avoir besoin.",
    ],
  },
  {
    id: "dire", chapter: "action", minutes: 3, icon: "chat",
    ouverture: { situation: "Je voudrais parler d’un désaccord sans répondre à chaud.", objectif: "Je prépare les quatre temps d’une demande." },
    title: "Dire ce qui ne va pas, sans attaquer",
    short: "Quatre temps, préparés par écrit.",
    cards: [
      { id: "d1", kind: "text", icon: "pencil", title: "Préparer, puis dire",
        body: ["Je prépare par écrit, puis je le dis en tête-à-tête.", "Pas à chaud : une fois calme."], pro: P6.dire.pro },
      ...P6.dire.temps.map((t, i) => ({
        id: `d-t${i}`, kind: "text" as const, icon: (["clock", "eye", "chat", "check"] as const)[i], title: `${i + 1}. ${t.titre}`,
        body: [t.texte], quote: P6.dire.situations[2].phrases[i], quoteLabel: "Avec un ami",
      })),
      { id: "d2", kind: "text", icon: "phone", tone: "care", title: "Si je me sens en danger", body: [P6.dire.danger] },
      { id: "dq1", kind: "quiz", title: "Une question", quiz: {
        id: "dire-moment", q: "Pour dire ce qui ne va pas, le bon moment, c’est…",
        options: ["Une fois calme, en tête-à-tête", "Tout de suite, tant que c’est frais", "Par message, pour éviter la discussion"], answer: 0,
        explain: "Pas à chaud, pas devant les autres : j’attends d’être calme, puis je demande un court moment en tête-à-tête." } },
      { id: "dq2", kind: "quiz", title: "Une question", quiz: {
        id: "dire-fait", q: "Quelle phrase décrit un fait, sans jugement ?",
        options: ["« Samedi, notre sortie a été annulée le jour même. »", "« Tu annules toujours tout. »", "« Nos sorties ne t’intéressent pas. »"], answer: 0,
        explain: "Un fait précis, sans « toujours » ni « jamais », et sans deviner ce que l’autre pense. Puis ce que je ressens, en disant « je »." } },
    ],
    retain: [
      "Le bon moment ; le fait et mon ressenti ; ma demande ; conclure ensemble.",
      "Pas à chaud : je prépare par écrit.",
      "En danger ou sous emprise, je ne le fais pas seul(e).",
    ],
  },
];
