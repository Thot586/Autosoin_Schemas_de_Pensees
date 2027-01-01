import { deepFr } from "../lib/typo";
import { pick, write, type Practice } from "./gestes";

// Les deux colonnes du diaporama sont indépendantes. Les exemples de faits
// ne sont jamais des réponses. Seul un geste futur peut être repris tel quel.
export const UNSURE = 'Je ne sais pas';
export const NO_SIGN = 'Pas de signe clair';
const safe = 'Si je crains une réaction, je peux chercher du soutien.';
const danger = 'En danger, je cherche de l’aide sans confronter cette personne.';
const care = 'Symptôme nouveau ou aggravé ? Je demande un avis médical.';
const medical = 'Je suis les conseils de mon médecin. Je ne retarde jamais un soin urgent.';

type Marker = {
  title: string;
  lead: string;
  question: string;
  choices: [string, string];
  detail: [string, string];
  safety?: string;
  after?: string;
};

function trap({ title, lead, question, choices, detail, ideas, safety, after }: Marker & { ideas: [string, string] }): Practice {
  return {
    title, lead, safety,
    steps: [
      pick("choix", 'Ce que je reconnais', question, [...choices, UNSURE]),
      write("fait", 'La situation', ...detail, true),
      write("essai", 'Ce que je pourrais essayer', 'Que pourrais-je essayer la prochaine fois ?', {
        [choices[0]]: ideas[0], [choices[1]]: ideas[1],
      }, true),
    ],
    after: after ?? 'Je peux remarquer cette habitude sans me faire de reproches.',
  };
}

function sign({ title, lead, question, choices, detail, help, safety, after }: Marker & { help: string }): Practice {
  return {
    title, lead, safety,
    steps: [
      pick("choix", 'Ce que je remarque', question, [...choices, NO_SIGN]),
      write("fait", 'Mon observation', ...detail, true),
      write("appui", 'Ce qui peut m’aider', 'Qu’est-ce qui a pu m’aider ?', help, true),
    ],
    after: after ?? 'Un changement peut être discret. Certains jours restent difficiles.',
  };
}

// Une situation par schéma, dans l’ordre des diapositives 44 à 86.
export const PIEGES: Record<string, Practice> = deepFr({
  "carence-affective": trap({
    title: 'Attendre que mes proches devinent',
    lead: 'J’espère que quelqu’un comprendra mon besoin sans que je le dise. Parfois, je demande toujours à une personne peu disponible.',
    question: 'Qu’est-ce qui a freiné ma demande ?',
    choices: ['Mon silence', 'Un proche occupé'],
    detail: ['De quoi avais-je besoin à ce moment ?', 'Que quelqu’un m’écoute.'],
    ideas: ['Peux-tu m’écouter un peu ?', 'Je peux choisir un autre proche.'],
  }),
  abandon: trap({
    title: 'Chercher des preuves d’amour',
    lead: 'Quand un proche tarde à répondre, je peux surveiller ses messages. Je peux aussi partir avant lui par peur de le perdre.',
    question: 'Quand j’ai peur de perdre ce lien, que fais-je ?',
    choices: ['Je surveille', 'Je pars en premier'],
    detail: ['Qu’est-ce qui m’a fait peur ?', 'Un message sans réponse.'],
    ideas: ['Je peux proposer un appel.', 'Je peux dire mon inquiétude.'],
    after: 'Si je me sens en danger, je cherche de l’aide.',
  }),
  "mefiance-abus": trap({
    title: 'Décider trop vite à qui me confier',
    lead: 'Je peux tout raconter très vite ou me méfier de chacun. Je peux prendre mon temps et garder mes distances.',
    safety: danger,
    question: 'Comment ai-je fait confiance ?',
    choices: ['Je dis tout', 'Je me méfie de tous'],
    detail: ['Quel geste ai-je remarqué ?', 'Mon refus a été respecté.'],
    ideas: ['Je choisis ce que je dis.', 'Je peux observer sans parler.'],
    after: 'Je n’ai rien à révéler. La personne qui me fait du mal reste responsable.',
  }),
  "isolement-social": trap({
    title: 'Prendre un silence pour un rejet',
    lead: 'Je peux attendre que quelqu’un vienne vers moi. Un silence me fait parfois croire que je dérange.',
    question: 'Dans le groupe, que m’arrive-t-il de faire ?',
    choices: ['J’attends un signe', 'Je me crois de trop'],
    detail: ['Que s’est-il passé dans le groupe ?', 'Le groupe parlait déjà.'],
    ideas: ['Je peux saluer une personne.', 'Je peux demander à participer.'],
  }),
  "imperfection-honte": trap({
    title: 'Me cacher à cause d’un défaut',
    lead: 'Je peux croire que chaque défaut doit rester invisible. Alors je m’éloigne ou je cache mes erreurs.',
    question: 'Quand j’ai honte, que fais-je parfois ?',
    choices: ['Je m’isole', 'Je cache mes erreurs'],
    detail: ['Qu’ai-je évité dans ce moment ?', 'Montrer mon brouillon.'],
    ideas: ['Je peux rester un moment.', 'Je peux dire que je débute.'],
    after: 'Je choisis ce que je garde pour moi.',
  }),
  echec: trap({
    title: 'Oublier ma part dans une réussite',
    lead: 'Je peux attribuer mes réussites à la chance. Une erreur me suffit parfois pour douter de toutes mes capacités.',
    question: 'Que me suis-je dit après cet essai ?',
    choices: ['Un coup de chance', 'Je rate tout'],
    detail: ['Qu’ai-je fait précisément ?', 'J’ai corrigé un calcul.'],
    ideas: ['Je peux nommer mon effort.', 'Je peux revoir une seule étape.'],
  }),
  "dependance-incompetence": trap({
    title: 'Tout déléguer ou refuser toute aide',
    lead: 'Je laisse parfois un proche tout faire à ma place. À d’autres moments, je refuse toute aide et je m’épuise.',
    question: 'Comment ai-je réagi à la difficulté ?',
    choices: ['Je laisse tout faire', 'Je refuse toute aide'],
    detail: ['Quelle étape me posait problème ?', 'Remplir une case du dossier.'],
    ideas: ['Je peux remplir une case.', 'Je peux demander un exemple.'],
  }),
  vulnerabilite: trap({
    title: 'Vérifier encore pour me rassurer',
    lead: 'Face à une inquiétude familière, je vérifie encore et encore. Le soulagement dure peu et la peur revient.',
    safety: care,
    question: 'Qu’ai-je répété pour me rassurer ?',
    choices: ['Des recherches', 'La même question'],
    detail: ['Quand la peur est-elle revenue ?', 'À la lecture du même avis.'],
    ideas: ['Je peux relire mon plan.', 'Je peux noter la réponse.'],
    after: medical,
  }),
  "relation-fusionnelle": trap({
    title: 'Couper le contact pour décider seul',
    lead: 'Je crois parfois devoir rompre le lien pour faire mes choix. Je peux aussi vouloir un moment pour moi.',
    safety: safe,
    question: 'Quand je veux décider seul, que fais-je ?',
    choices: ['Je coupe le contact', 'Je pars en colère'],
    detail: ['Quel choix voulais-je faire ?', 'Choisir ma sortie du samedi.'],
    ideas: ['Je peux demander du temps.', 'Je peux prévoir une pause.'],
    after: 'Je peux garder mes distances si elles me protègent.',
  }),
  assujettissement: trap({
    title: 'Attendre que la colère déborde',
    lead: 'Je peux taire mes préférences pour éviter de déplaire. La colère monte et mes mots sortent brusquement.',
    safety: safe,
    question: 'Comment ai-je réagi au désaccord ?',
    choices: ['Je me tais', 'Je hausse le ton'],
    detail: ['Que voulais-je dire plus tôt ?', 'Je préfère rentrer tôt.'],
    ideas: ['Je peux répéter en privé.', 'Je peux faire une pause.'],
    after: 'Je peux rester en retrait si parler me met en danger.',
  }),
  "sacrifice-de-soi": trap({
    title: 'Rendre service par peur de déplaire',
    lead: 'Je peux dire oui par peur de perdre l’affection d’un proche. Je peux aussi aider pour éviter de me sentir coupable.',
    question: 'Pourquoi ai-je dit oui malgré ma fatigue ?',
    choices: ['Peur de déplaire', 'Peur de culpabiliser'],
    detail: ['À quoi ai-je renoncé pour aider ?', 'Ma pause du midi.'],
    ideas: ['Je peux demander un délai.', 'Je peux proposer dix minutes.'],
  }),
  "controle-emotionnel": trap({
    title: 'Attendre que la gêne disparaisse',
    lead: 'Je peux attendre de me sentir parfaitement à l’aise pour parler. Parfois je dis tout, puis je me tais longtemps.',
    question: 'Qu’ai-je fait quand parler était difficile ?',
    choices: ['Je garde tout', 'Je dis tout d’un coup'],
    detail: ['Quelle émotion avais-je du mal à dire ?', 'Je ressentais de la peine.'],
    ideas: ['Je peux écrire un mot.', 'Je peux dire une seule chose.'],
  }),
  "ideaux-exigeants": trap({
    title: 'Vouloir réussir même mon repos',
    lead: 'Je me demande parfois si je me repose assez bien. Cette exigence peut gâcher ma pause.',
    question: 'Qu’est-ce qui a compliqué mon repos ?',
    choices: ['Je surveille l’heure', 'Je juge ma pause'],
    detail: ['Quelle règle me suis-je imposée ?', 'Je dois vite me détendre.'],
    ideas: ['Je peux poser ma montre.', 'Une pause peut suffire.'],
  }),
  "droits-exageres": trap({
    title: 'Insister ou me rabaisser après un refus',
    lead: 'Je peux croire que tout m’est dû. Puis je me traite parfois d’égoïste pour avoir insisté.',
    question: 'Après un refus, comment ai-je réagi ?',
    choices: ['J’insiste', 'Je me rabaisse'],
    detail: ['Qu’est-ce que je voulais obtenir ?', 'Changer un horaire.'],
    ideas: ['Je respecte le refus.', 'Je peux corriger mon geste.'],
    after: 'Je peux reconnaître mon insistance et respecter le refus de l’autre.',
  }),
  "manque-d-autocontrole": trap({
    title: 'Tout abandonner après un écart',
    lead: 'Après une interruption, je me dis parfois que tout est perdu. Cela peut me décourager de reprendre.',
    question: 'Après une interruption, que fais-je parfois ?',
    choices: ['J’abandonne', 'Je me critique'],
    detail: ['Qu’est-ce qui m’a interrompu ?', 'Un appel pendant ma lecture.'],
    ideas: ['Je peux relire une ligne.', 'Mon effort compte encore.'],
    after: 'Si une habitude me fait du mal, j’en parle au médecin.',
  }),
});

export const PROGRES: Record<string, Practice> = deepFr({
  "carence-affective": sign({
    title: 'Demander plus tôt ou remarquer une attention',
    lead: 'Je peux demander du soutien avant de me sentir à bout. Je remarque aussi un message, un sourire ou une attention.',
    question: 'Quel changement ai-je remarqué ?',
    choices: ['Je demande plus tôt', 'Je remarque un geste'],
    detail: ['Quelle demande ou quelle attention ai-je en tête ?', 'Un ami a pris des nouvelles.'],
    help: 'Dire ce qui me manque.',
    after: 'Ma demande compte, quelle que soit la réponse.',
  }),
  abandon: sign({
    title: 'Garder mes activités pendant une absence',
    lead: 'Je peux continuer ma journée pendant une absence. Parfois, je vis mieux une attente plus longue.',
    question: 'Pendant l’absence, qu’ai-je remarqué ?',
    choices: ['Je garde mes activités', 'Je me sens plus calme'],
    detail: ['Comment ai-je passé ce moment ?', 'J’ai terminé mon repas.'],
    help: 'Prévoir une promenade.',
    after: 'Je peux encore ressentir de la peur et continuer une activité.',
  }),
  "mefiance-abus": sign({
    title: 'Choisir ce que je confie et à qui',
    lead: 'Je peux choisir à qui parler selon ses actes. Après avoir parlé, je peux aussi moins m’en vouloir.',
    safety: danger,
    question: 'Qu’ai-je remarqué en parlant ?',
    choices: ['Je choisis à qui parler', 'Je m’en veux moins'],
    detail: ['Qu’ai-je observé sans entrer dans les détails ?', 'La personne a accepté mon silence.'],
    help: 'Pouvoir dire stop.',
    after: 'Je peux me protéger sans me confier. Je choisis ce que je dis.',
  }),
  "isolement-social": sign({
    title: 'Me sentir plus à ma place dans un groupe',
    lead: 'Je connais quelques prénoms ou quelqu’un me salue. Je reviens parfois avec plaisir dans le groupe.',
    question: 'Dans le groupe, quel signe ai-je remarqué ?',
    choices: ['Un salut échangé', 'L’envie de revenir'],
    detail: ['Quel moment ai-je envie de retenir ?', 'Je connais deux prénoms.'],
    help: 'Arriver avec un proche.',
  }),
  "imperfection-honte": sign({
    title: 'Voir la honte passer ou accepter un compliment',
    lead: 'La honte peut passer plus vite après une confidence. Je peux aussi accepter un compliment plus facilement.',
    question: 'Qu’est-ce qui a changé pour moi ?',
    choices: ['La honte passe plus vite', 'J’accepte un compliment'],
    detail: ['Que s’est-il passé ensuite ?', 'J’ai dit merci sans me justifier.'],
    help: 'Une écoute sans jugement.',
    after: 'Je peux garder le contenu de la confidence pour moi.',
  }),
  echec: sign({
    title: 'Commencer ou reprendre après une erreur',
    lead: 'Je commence plus vite ou je reprends après une erreur. Je peux aussi citer plus facilement une réussite.',
    question: 'Que fais-je plus facilement ?',
    choices: ['Je commence plus tôt', 'Je reprends la tâche'],
    detail: ['Quel petit geste ai-je fait ?', 'J’ai rouvert mon dossier.'],
    help: 'Commencer par une ligne.',
  }),
  "dependance-incompetence": sign({
    title: 'Décider ou demander une aide précise',
    lead: 'Je prends davantage de décisions par moi-même. Je peux demander de l’aide pour une seule étape.',
    question: 'Qu’ai-je pu faire cette fois ?',
    choices: ['J’ai décidé seul', 'Une aide précise'],
    detail: ['Quelle partie ai-je faite moi-même ?', 'J’ai envoyé le dossier.'],
    help: 'Voir un exemple.',
    after: 'Je peux recevoir de l’aide et reconnaître ma part.',
  }),
  vulnerabilite: sign({
    title: 'Reprendre mes activités malgré une inquiétude',
    lead: 'Une inquiétude familière dure parfois moins longtemps. Je peux sortir sans multiplier les vérifications.',
    safety: care,
    question: 'Qu’est-ce qui a changé ?',
    choices: ['La peur passe plus vite', 'Je sors plus librement'],
    detail: ['Qu’ai-je pu faire ce jour-là ?', 'J’ai pris le bus.'],
    help: 'Suivre mon plan habituel.',
    after: medical,
  }),
  "relation-fusionnelle": sign({
    title: 'Dire mon avis ou garder du temps pour moi',
    lead: 'Je peux exprimer un désaccord avec moins de peur. Je passe du temps seul à faire ce qui me plaît.',
    question: 'Quel choix ai-je pu faire ?',
    choices: ['Dire mon avis', 'Prendre du temps seul'],
    detail: ['Que voulais-je faire pour moi ?', 'Lire au calme le matin.'],
    help: 'Prévoir un moment à moi.',
    after: 'Je choisis la durée qui me convient.',
  }),
  assujettissement: sign({
    title: 'Exprimer un choix malgré un désaccord',
    lead: 'Je dis plus souvent ce que je préfère. Je supporte mieux la déception d’un proche et ma colère diminue.',
    safety: safe,
    question: 'Qu’ai-je pu dire ou ressentir ?',
    choices: ['Je dis mon choix', 'Moins de peur'],
    detail: ['Quel choix me tenait à cœur ?', 'Rentrer avant la nuit.'],
    help: 'Préparer mes mots en privé.',
    after: 'Je peux me taire pour me protéger.',
  }),
  "sacrifice-de-soi": sign({
    title: 'Garder du temps pour moi ou demander de l’aide',
    lead: 'Je me sens moins coupable de garder du temps pour moi. Je demande de l’aide plus facilement et je me fatigue moins.',
    question: 'Qu’ai-je fait pour moi ?',
    choices: ['Du temps pour moi', 'Une aide demandée'],
    detail: ['Quel moment ai-je pu garder ou partager ?', 'Un proche a fait les courses.'],
    help: 'Prévoir du temps libre.',
  }),
  "controle-emotionnel": sign({
    title: 'Reconnaître une émotion ou me faire comprendre',
    lead: 'Je reconnais plus vite ce que je ressens. Mes proches me disent parfois qu’ils me comprennent mieux.',
    question: 'En parlant, qu’ai-je remarqué ?',
    choices: ['Je nomme mon émotion', 'Un proche me comprend'],
    detail: ['Quels mots ont compté pour moi ?', 'J’ai pu dire ma tristesse.'],
    help: 'Écrire avant de parler.',
  }),
  "ideaux-exigeants": sign({
    title: 'Terminer une tâche et profiter de ma pause',
    lead: 'Je peux terminer malgré une petite imperfection sans conséquence. Je profite davantage de mon temps libre.',
    question: 'Que puis-je faire plus facilement ?',
    choices: ['Laisser un détail', 'Profiter de ma pause'],
    detail: ['Quel détail ai-je laissé ou quel plaisir ai-je pris ?', 'J’ai laissé un cadre de travers.'],
    help: 'Décider quand arrêter.',
    after: 'Je peux aussi me reposer sans en faire un exercice.',
  }),
  "droits-exageres": sign({
    title: 'Accepter un refus ou chercher une solution ensemble',
    lead: 'J’accepte plus facilement un refus. Si chacun le souhaite, je peux discuter d’une autre solution.',
    question: 'Comment ai-je accueilli le refus ?',
    choices: ['J’ai cessé d’insister', 'Un accord trouvé'],
    detail: ['Quelle réponse ai-je donnée ?', 'D’accord, je comprends.'],
    help: 'Écouter jusqu’au bout.',
    after: 'Un refus suffit. L’autre personne peut arrêter la discussion.',
  }),
  "manque-d-autocontrole": sign({
    title: 'Reprendre sans me rabaisser ou finir une tâche',
    lead: 'Je reprends après une interruption sans me faire de reproches. Parfois, je termine une tâche que je repoussais.',
    question: 'Qu’ai-je pu faire ?',
    choices: ['Je reprends calmement', 'Je termine la tâche'],
    detail: ['Qu’ai-je repris ou terminé ?', 'J’ai rangé les papiers.'],
    help: 'Éloigner mon téléphone.',
    after: 'Même une courte reprise compte. Je peux avancer à mon rythme.',
  }),
});
