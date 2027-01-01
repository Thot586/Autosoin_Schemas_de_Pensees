import { deepFr } from "../lib/typo";

// Une réponse personnelle n'est jamais déduite d'un exemple ni du temps écoulé.
type Field = { id: string; label: string; question: string; optional?: boolean };
export type Step =
  | (Field & { kind: "pick"; options: string[] })
  | (Field & { kind: "write"; example: string | Record<string, string> })
  | (Field & { kind: "level" })
  | { kind: "timer"; id: string; question: string; seconds: number };

export interface Practice {
  title: string;
  lead: string;
  safety?: string;
  steps: Step[];
  after: string;
}

export const pick = (id: string, label: string, question: string, options: string[]): Step =>
  ({ kind: "pick", id, label, question, options });
export const write = (id: string, label: string, question: string, example: string | Record<string, string>, optional = false): Step =>
  ({ kind: "write", id, label, question, example, optional });
export const level = (id: string, label: string, question: string): Step => ({ kind: "level", id, label, question });
export const timer = (question: string, seconds: number, id = "temps"): Step => ({ kind: "timer", id, question, seconds });

// D'après les rubriques « Dans le moment » et « En autosoin » du diaporama.
// Les exemples de phrase changent selon le premier choix, jamais les mots déjà saisis.
export const GESTES: Record<string, Practice> = deepFr({
  "carence-affective": {
    title: 'Demander du soutien',
    lead: 'Je pense à quelqu’un avec qui je me sens en confiance.',
    steps: [
      pick("besoin", 'Mon besoin', 'De quoi ai-je besoin maintenant ?', ['Parler', 'Du réconfort', 'De la compagnie']),
      write("demande", 'Ma demande', 'Que puis-je demander ?', {
        'Parler': 'Tu aurais cinq minutes pour m’écouter ?',
        'Du réconfort': 'Tu peux me rappeler ce que j’ai réussi ?',
        'De la compagnie': 'Tu veux marcher un peu avec moi ?',
      }),
      write("autre", 'Mon autre solution', 'Si la personne est occupée, que puis-je faire ?', 'Appeler une amie.'),
    ],
    after: 'Je peux répéter ma phrase à voix haute. L’autre peut proposer un autre moment.',
  },
  abandon: {
    title: 'Attendre avant de relancer',
    lead: 'Mon message reste sans réponse. Je ressens le besoin d’en envoyer un autre.',
    safety: 'En cas de danger, je cherche de l’aide sans attendre.',
    steps: [
      pick("occupation", 'Pendant l’attente', 'Que faire pendant vingt minutes ?', ['Marcher', 'Ranger', 'Cuisiner']),
      timer('Je m’occupe avant de décider.', 20 * 60),
      write("message", 'Mon message possible', 'Si je veux encore écrire, quel message envoyer ?', 'Appelle-moi quand tu peux.', true),
    ],
    after: 'Je peux aussi attendre une réponse. Je décide moi-même si j’envoie mon message.',
  },
  "mefiance-abus": {
    title: 'Dire où je mets ma limite',
    lead: 'Je prépare une phrase pour une situation ordinaire, sans révéler de secret.',
    safety: 'Si j’ai peur, je demande de l’aide. Je ne confronte pas la personne qui me menace.',
    steps: [
      pick("limite", 'Ma limite', 'Qu’est-ce que je souhaite garder pour moi ?', ['Une information', 'Une décision', 'Du temps']),
      write("phrase", 'Ma phrase', 'Comment dire ma limite calmement ?', {
        'Une information': 'Je préfère garder ça pour moi.',
        'Une décision': 'Merci, je déciderai moi-même.',
        'Du temps': 'Je ne suis pas disponible ce soir.',
      }),
      write("soutien", 'Mon recours', 'Si la personne insiste, comment me protéger ?', 'Partir et appeler une amie.'),
    ],
    after: 'Je peux répéter ma phrase en privé. Je n’ai rien à prouver ni à confier.',
  },
  "isolement-social": {
    title: 'Engager la conversation',
    lead: 'Dans un groupe, je peux commencer par une seule personne.',
    steps: [
      pick("sujet", 'Notre point commun', 'Quel point commun me vient en tête ?', ['Une activité', 'Un trajet', 'Un loisir']),
      write("phrase", 'Ma première phrase', 'Quelle question pourrais-je poser ?', {
        'Une activité': 'Tu viens souvent à cet atelier ?',
        'Un trajet': 'Tu prends aussi ce bus le matin ?',
        'Un loisir': 'Tu lis quoi en ce moment ?',
      }),
      write("moment", 'Mon occasion', 'À qui et quand pourrais-je la poser ?', 'À ma voisine, demain matin.'),
    ],
    after: 'Je peux essayer une fois cette semaine. Deux minutes de conversation peuvent suffire.',
  },
  "imperfection-honte": {
    title: 'Accueillir un compliment',
    lead: 'Je repense à un compliment. J’ai peut-être du mal à le croire.',
    steps: [
      write("mots", 'Le compliment reçu', 'Quels mots ai-je entendus ?', 'Tu as bien expliqué cette idée.'),
      timer('Je dis « Merci » et je marque une pause.', 3),
      write("ami", 'Une phrase pour moi', 'Que dirais-je à un ami dans ma situation ?', 'Tu peux être fier de ton travail.'),
    ],
    after: 'Je peux me redire cette phrase. Si je le souhaite, je garde le compliment daté.',
  },
  echec: {
    title: 'Retrouver mes réussites',
    lead: 'Je cherche jusqu’à trois petites réussites de la semaine.',
    steps: [
      write("une", 'Une réussite', 'Qu’ai-je réussi, même en partie ?', 'J’ai répondu à un message difficile.'),
      write("deux", 'Une autre réussite', 'Qu’ai-je appris ou essayé ?', 'J’ai appris à joindre un document.', true),
      write("trois", 'Une troisième réussite', 'Quel autre progrès ai-je remarqué ?', 'J’ai demandé une précision en réunion.', true),
    ],
    after: 'Une seule réussite suffit. Je pourrai la relire avant mon prochain essai.',
  },
  "dependance-incompetence": {
    title: 'Découper une démarche en trois',
    lead: 'Je choisis une démarche simple, comme prendre un rendez-vous.',
    steps: [
      write("debut", '1. Je prépare', 'Que puis-je préparer par moi-même ?', 'Chercher le numéro du cabinet.'),
      write("milieu", '2. Je prépare mes mots', 'Que vais-je demander ?', 'Bonjour, avez-vous une place mardi ?'),
      write("fin", '3. Je passe à l’action', 'Quelle sera la dernière étape ?', 'Appeler et noter la date.'),
      write("appui", 'Mon besoin d’aide', 'Si je bloque, quelle aide précise demander ?', 'Peux-tu relire ma phrase avec moi ?', true),
    ],
    after: 'Je peux lire ma phrase à voix haute avant l’appel. Je peux demander de l’aide à chaque étape.',
  },
  vulnerabilite: {
    title: 'Envisager trois possibilités',
    lead: 'J’imagine plusieurs suites à un petit imprévu, comme manquer mon bus.',
    safety: 'Un danger réel ou une urgence médicale ? Je demande de l’aide tout de suite.',
    steps: [
      write("crainte", 'Ce que je redoute', 'Que pourrait-il arriver de pire ?', 'Je manque mon rendez-vous.'),
      write("probable", 'Le plus probable', 'Qu’est-ce qui me paraît le plus probable ?', 'J’arrive un peu en retard.'),
      write("mieux", 'La meilleure possibilité', 'Et si tout allait bien ?', 'Je trouve un trajet plus rapide.'),
      write("plan", 'Ma solution', 'Si ma crainte se confirme, que faire ?', 'Appeler pour décaler le rendez-vous.'),
    ],
    after: 'Je relis la suite la plus probable et ma solution. Je peux laisser la question ouverte.',
  },
  "relation-fusionnelle": {
    title: 'Choisir un moment pour moi',
    lead: 'Avant de demander un avis, je prends le temps de choisir.',
    steps: [
      write("choix", 'Mon envie', 'Si je décidais, que ferais-je ?', 'J’aimerais aller au marché à pied.'),
      write("quand", 'Mon moment', 'Quand puis-je le faire de mon côté ?', 'Samedi matin, après le petit déjeuner.'),
      write("ressenti", 'Après ce moment', 'Qu’ai-je ressenti après ce moment ?', 'Un peu gêné au début, puis content.', true),
    ],
    after: 'Je peux garder ce choix pour moi. Je peux revenir noter mon ressenti après ce moment.',
  },
  assujettissement: {
    title: 'Oser dire ma préférence',
    lead: 'Je pense à une petite décision avec une personne de confiance.',
    safety: 'J’ai peur de sa réaction ? Je ne fais pas cet exercice avec cette personne.',
    steps: [
      pick("situation", 'La décision', 'Qu’ai-je envie de choisir ?', ['Le repas', 'La sortie', 'Le moment']),
      write("avis", 'Ma préférence', 'Que vais-je dire ?', {
        'Le repas': 'Je préfère des pâtes ce soir.',
        'La sortie': 'Je préfère aller au parc.',
        'Le moment': 'J’aimerais partir demain matin.',
      }),
      write("suite", 'Après mon essai', 'Si je l’ai dit, comment l’autre a-t-il réagi ?', 'Elle aussi préférait le parc.', true),
    ],
    after: 'Je peux d’abord m’entraîner devant un miroir. Je peux aussi demander du temps pour réfléchir.',
  },
  "sacrifice-de-soi": {
    title: 'Aider selon mes forces',
    lead: 'Un proche me demande un service. Je prends le temps de répondre.',
    safety: 'Quelqu’un parle de se faire du mal ? Je demande de l’aide tout de suite.',
    steps: [
      level("fatigue", 'Ma fatigue', 'Quelle est ma fatigue maintenant ?'),
      write("besoin", 'Mon besoin', 'De quoi ai-je besoin ce soir ?', 'Dormir tôt pour me reposer.'),
      write("limite", 'Ma réponse possible', 'Que puis-je proposer, ou refuser ?', 'Je peux parler dix minutes.'),
    ],
    after: 'Je peux demander un délai avant de répondre. Je peux aussi refuser un service.',
  },
  "controle-emotionnel": {
    title: 'Mettre des mots sur une émotion',
    lead: 'Je pars de ce que je remarque dans mon corps.',
    steps: [
      write("corps", 'Dans mon corps', 'Où est-ce que je ressens quelque chose ?', 'J’ai la gorge serrée.'),
      write("mot", 'Mon émotion', 'Quel mot décrit mon émotion ?', 'Tristesse'),
      level("intensite", 'Son intensité', 'Quelle est la force de cette émotion ?'),
      write("phrase", 'Mes mots', 'Comment le dire en une phrase ?', 'Ton départ me rend triste.'),
    ],
    after: 'Je peux garder cette phrase pour moi. Je choisis si je veux la partager.',
  },
  "ideaux-exigeants": {
    title: 'Décider quand m’arrêter',
    lead: 'Pour une tâche ordinaire, je décide à quoi reconnaître un travail terminé.',
    steps: [
      write("critere", 'Mon critère pour finir', 'Quand mon travail sera-t-il assez bon ?', 'Mon message est clair. Je l’ai relu.'),
      timer('Je limite mes dernières retouches à trente minutes.', 30 * 60),
      pick("effet", 'Une retouche de plus', 'Une retouche changerait-elle le résultat ?', ['Oui', 'Non', 'Je ne sais pas']),
      write("ami", 'Mon conseil', 'Que conseillerais-je à un ami ?', 'Tu peux envoyer ton message.'),
    ],
    after: 'Je peux revenir à mon critère de départ. Le minuteur indique une limite, je peux finir avant.',
  },
  "droits-exageres": {
    title: 'Faire une demande qui laisse le choix',
    lead: 'Je pense à un service que j’aimerais obtenir.',
    steps: [
      write("autre", 'Le point de vue de l’autre', 'Que ressent peut-être l’autre ?', 'Elle est peut-être pressée, elle aussi.'),
      write("question", 'Ma demande', 'Comment lui laisser le choix de dire non ?', 'Pourrais-tu me laisser passer ?'),
      write("refus", 'Si la réponse est non', 'Si elle refuse, que pourrais-je dire ?', 'D’accord, je vais attendre mon tour.'),
    ],
    after: 'Je peux faire trois respirations lentes avant de parler. La personne reste libre de refuser.',
  },
  "manque-d-autocontrole": {
    title: 'Observer une envie pendant dix minutes',
    lead: 'Je choisis une envie sans danger, comme consulter mon téléphone.',
    steps: [
      pick("geste", 'Ce que je peux faire', 'Comment éloigner la distraction ?', ['Ranger le téléphone', 'Fermer un onglet', 'Changer de pièce']),
      level("avant", 'Envie au départ', 'Quelle est la force de mon envie ?'),
      timer('Je laisse passer dix minutes si je le souhaite.', 10 * 60),
      level("apres", 'Envie maintenant', 'Quelle est la force de mon envie maintenant ?'),
    ],
    after: 'L’envie peut monter, rester stable ou diminuer. Je choisis ce que je fais ensuite.',
  },
});
