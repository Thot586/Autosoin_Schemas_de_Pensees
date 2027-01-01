import { level, pick, timer, write, type Practice } from "./gestes";
import { deepFr } from "../lib/typo";

// Une note correspond à un essai. Les rythmes proposés restent facultatifs.
const observation = ['Oui', 'Non', 'Je ne sais pas'];
export const SEMAINES: Record<string, Practice> = deepFr({
  "carence-affective": {
    title: 'Dire ce que je ressens',
    lead: 'Chaque jour, je peux dire une émotion à une personne de confiance.',
    steps: [
      write("mots", 'Mes mots', 'Comment dire ce que j’ai ressenti ?', 'Ta visite m’a fait plaisir.'),
      write("retour", 'Sa réponse', 'Si je l’ai dit, comment a réagi cette personne ?', 'Elle a souri et m’a pris la main.', true),
    ],
    after: 'Je peux commencer par une émotion agréable. Une phrase suffit.',
  },
  abandon: {
    title: 'Attendre avant de renvoyer un message',
    lead: 'Je choisis un échange sans urgence. Je note mon inquiétude avant et après l’attente.',
    safety: 'En cas de danger, je cherche de l’aide sans attendre.',
    steps: [
      pick("duree", 'Durée prévue', 'Combien de temps ai-je envie d’essayer ?', ['Une heure', 'Deux heures', 'Une demi-journée']),
      write("pendant", 'Mon activité', 'Que vais-je faire en attendant ?', 'Je vais promener le chien.'),
      level("avant", 'Avant', 'Quelle est mon inquiétude avant d’attendre ?'),
      level("apres", 'Après', 'Quelle est mon inquiétude à la fin de l’essai ?'),
    ],
    after: 'Je peux revenir après l’attente. Je peux aussi écourter cet essai.',
  },
  "mefiance-abus": {
    title: 'Observer comment l’autre accueille mes mots',
    lead: 'Je choisis une personne de confiance. Je parle d’un goût ou d’un petit souci. Je peux garder les détails pour moi.',
    safety: 'Si je crains sa réaction, je peux me taire.',
    steps: [
      pick("sujet", 'Sujet', 'De quoi ai-je parlé ?', ['Un film', 'Un plat', 'Un petit souci']),
      pick("ecoute", 'Cette personne a écouté mon avis', 'Cette personne m’a-t-elle écouté ?', observation),
      pick("discretion", 'Cette personne a gardé mes mots pour elle', 'Cette personne a-t-elle gardé cela pour elle ?', observation),
      pick("respect", 'Mes mots utilisés contre moi', 'Cette personne a-t-elle utilisé mes mots contre moi ?', observation),
    ],
    after: 'Je peux attendre avant de me confier davantage. Je reste libre de garder mes secrets.',
  },
  "isolement-social": {
    title: 'Saluer quelqu’un par son prénom',
    lead: 'Cette semaine, je peux saluer trois personnes par leur prénom. Je note une rencontre à la fois.',
    steps: [
      pick("bonjour", 'Mes mots', 'Comment ai-je commencé ?', ['Un bonjour', 'Avec son prénom', 'Une question']),
      write("suite", 'La suite', 'Que s’est-il passé ensuite ?', 'Elle m’a parlé de son week-end.', true),
    ],
    after: 'Je peux demander à une personne comment son week-end s’est passé.',
  },
  "imperfection-honte": {
    title: 'Oser montrer un travail imparfait',
    lead: 'Je choisis une personne bienveillante. Je peux parler d’une petite erreur ou montrer un travail.',
    steps: [
      pick("essai", 'Mon essai', 'Qu’ai-je partagé ?', ['Une petite erreur', 'Un dessin', 'Une idée']),
      write("retour", 'Sa réaction', 'Qu’a dit ou fait cette personne ?', 'Elle a souri.'),
    ],
    after: 'Je peux montrer ce que j’ai fait sans commencer par m’excuser.',
  },
  echec: {
    title: 'Mes trois réussites de la semaine',
    lead: 'Je note une réussite à la fois, même petite. Je peux revenir en ajouter deux autres cette semaine.',
    steps: [
      write("reussite", 'Ma réussite', 'Qu’ai-je réussi ?', 'J’ai obtenu un rendez-vous.'),
      write("part", 'Ma contribution', 'Qu’ai-je fait pour y arriver ?', 'J’ai rappelé le lendemain.'),
    ],
    after: 'Même avec de l’aide, je peux reconnaître ce que j’ai fait.',
  },
  "dependance-incompetence": {
    title: 'Repérer mes propres décisions',
    lead: 'Chaque soir, je repense à une petite décision prise sans aide.',
    steps: [
      pick("sujet", 'Ma décision concerne', 'Qu’ai-je décidé moi-même ?', ['Le repas', 'Le trajet', 'Mon programme']),
      write("choix", 'Mon choix', 'Quel choix ai-je fait ?', 'J’ai choisi le bus de neuf heures.'),
    ],
    after: 'Je peux demander de l’aide quand j’en ai besoin.',
  },
  vulnerabilite: {
    title: 'Réserver quinze minutes à mes inquiétudes',
    lead: 'Je choisis la même heure chaque jour. Je note une inquiétude que je peux reprendre plus tard.',
    safety: 'Si un danger ou un soin demande une réponse immédiate, j’agis maintenant.',
    steps: [
      write("heure", 'Heure prévue', 'À quelle heure vais-je y repenser ?', 'À 17 h, après le goûter.'),
      write("idee", 'Mon inquiétude', 'Quelle pensée peut attendre ce moment ?', 'Et si je ratais le train vendredi ?'),
      timer('À l’heure prévue, je relis ma pensée.', 900),
      write("suite", 'Ce que je décide', 'Que puis-je faire maintenant ?', 'Je prépare mon sac ce soir.', true),
    ],
    after: 'Je peux quitter cette page et revenir à l’heure choisie.',
  },
  "relation-fusionnelle": {
    title: 'Dix phrases sur ce qui compte pour moi',
    lead: 'Je note un goût ou une envie qui m’appartient. Je peux ajouter une phrase à la fois, jusqu’à dix.',
    steps: [
      pick("debut", 'Début de ma phrase', 'Comment commencer ma phrase ?', ['J’aime', 'Je tiens à']),
      write("suite", 'Ma phrase', 'Qu’est-ce qui compte pour moi ?', {
        'J’aime': 'J’aime lire dans le calme.',
        'Je tiens à': 'Je tiens à chanter dans une chorale.',
      }),
    ],
    after: 'Je peux relire mes phrases dans le carnet à mon rythme.',
  },
  assujettissement: {
    title: 'Préparer un refus en trois phrases',
    lead: 'Je peux répéter ma réponse en privé avant de la dire.',
    safety: 'Si dire non me met en danger, je cherche du soutien.',
    steps: [
      write("demande", 'Ce que j’ai compris', 'Que me demande cette personne ?', 'Tu as besoin d’aide ce soir.'),
      write("refus", 'Mon refus', 'Comment dire non clairement ?', 'Je ne peux pas venir ce soir.'),
      write("autre", 'Ma proposition', 'Si je le souhaite, que puis-je proposer ?', 'Je peux passer jeudi.', true),
      write("suite", 'Sa réaction', 'Si je l’ai dit, comment a réagi cette personne ?', 'Elle a proposé de me rappeler jeudi.', true),
    ],
    after: 'Je peux refuser même si je n’ai rien à proposer.',
  },
  "sacrifice-de-soi": {
    title: 'Garder trente minutes pour moi',
    lead: 'Chaque jour, je réserve un moment pour moi dans mon agenda.',
    steps: [
      write("heure", 'Mon rendez-vous', 'Quand puis-je garder trente minutes pour moi ?', 'De 13 h à 13 h 30.'),
      pick("activite", 'Mon choix', 'De quoi ai-je envie ?', ['Lire', 'Marcher', 'Me reposer']),
      timer('Je prends ce moment pour moi.', 1800),
      write("retour", 'Mon expérience', 'Comment ce moment s’est-il passé ?', 'J’ai lu dix minutes au calme.', true),
    ],
    after: 'Je peux adapter la durée aux besoins du jour.',
  },
  "controle-emotionnel": {
    title: 'Un mot chaque soir',
    lead: 'Je choisis un mot pour dire ce que j’ai ressenti aujourd’hui.',
    steps: [write("mot", 'Mon mot du soir', 'Quel mot décrit ma journée ?', 'Soulagement')],
    after: 'Je peux garder ce mot pour moi. Je n’ai rien à expliquer.',
  },
  "ideaux-exigeants": {
    title: 'Limiter mes priorités du jour',
    lead: 'Je choisis au plus trois tâches importantes pour aujourd’hui.',
    steps: [
      write("une", 'En premier', 'Quelle tâche compte le plus aujourd’hui ?', 'Préparer le rendez-vous de demain.'),
      write("deux", 'En deuxième', 'Quelle autre tâche compte aussi ?', 'Faire les courses.', true),
      write("trois", 'En troisième', 'Ai-je besoin d’une troisième tâche ?', 'Envoyer le courrier.', true),
    ],
    after: 'Je peux m’arrêter à une seule tâche. Le reste peut attendre demain.',
  },
  "droits-exageres": {
    title: 'Accepter une petite contrariété',
    lead: 'Chaque jour, je peux essayer de faire une place aux autres.',
    steps: [
      pick("essai", 'Mon essai', 'Qu’ai-je essayé aujourd’hui ?', ['Attendre mon tour', 'Laisser passer', 'Accepter un refus']),
      write("reaction", 'Ma réaction', 'Comment ai-je réagi ?', 'J’ai soupiré, puis j’ai attendu.'),
      write("besoin", 'Mon besoin', 'De quoi avais-je besoin ?', 'Je voulais connaître le délai.', true),
    ],
    after: 'Je peux ressentir de la déception et respecter son choix.',
  },
  "manque-d-autocontrole": {
    title: 'Alterner travail et pause',
    lead: 'Je prévois 25 minutes de travail et 5 minutes de pause. Je garde une note par période de travail.',
    steps: [
      write("tache", 'Ma tâche', 'Sur quoi vais-je travailler ?', 'Je rassemble les papiers du dossier.'),
      timer('Je travaille pendant 25 minutes.', 1500),
      timer('Je fais une pause de 5 minutes.', 300, "pause"),
      pick("etat", 'Temps de travail', 'Ai-je terminé les 25 minutes de travail ?', ['Oui', 'En partie', 'Pas cette fois']),
    ],
    after: 'Je peux reprendre plus tard. Le carnet compte les périodes que je déclare terminées.',
  },
});

export const BILAN: Practice = deepFr({
  title: 'Mon bilan de la semaine',
  lead: 'Je peux relire mes notes sous les questions. Je fais le point même si j’ai peu écrit.',
  steps: [
    write("faits", 'Ce qui s’est passé', 'Qu’ai-je essayé et que s’est-il passé ?', 'J’ai salué un voisin. Il a souri.'),
    write("repere", 'Ce que je remarque', 'Quelle situation revient souvent ?', 'Je le croise chaque matin.', true),
    write("ajuster", 'Ce que je garde ou change', 'Que vais-je garder ou changer ?', 'Je continue à le saluer.', true),
    write("suite", 'Mon prochain geste', 'Quel petit geste essayer la semaine prochaine ?', 'Lundi, je lui demande comment il va.', true),
  ],
  after: 'Je peux compléter mon bilan plus tard. Je choisis un seul geste pour la semaine suivante.',
});
