import { pick, write, type Practice } from "./gestes";
import { deepFr } from "../lib/typo";

// Diapositives 44 à 86. Une répétition privée reste possible pour chaque geste.
interface Exchange extends Practice {
  observe: string;
  example: string;
}
const caution = 'Si je crains sa réaction, je peux rester en retrait.';
const facts = ['Oui', 'Non', 'Je ne sais pas'];
export const AUTRES: Record<string, Exchange> = deepFr({
  "carence-affective": {
    title: 'Préciser comment m’aider',
    lead: 'Un proche veut m’aider. Je peux lui dire ce qui me ferait du bien.',
    steps: [
      pick("besoin", 'Ce qui m’aiderait', 'De quoi ai-je besoin ?', ['Une écoute', 'Un conseil', 'Une présence']),
      write("phrase", 'Ma demande', 'Comment préciser ce qui m’aiderait ?', {
        'Une écoute': 'Peux-tu juste m’écouter un peu ?',
        'Un conseil': 'Que ferais-tu à ma place ?',
        'Une présence': 'Tu peux rester un moment ?',
      }),
      write("moment", 'Un moment possible', 'Quand vérifier si la personne est disponible ?', 'Après le repas.', true),
    ],
    after: 'Je peux remarquer une petite attention, même si la réponse tarde.',
    observe: 'Comment la personne a-t-elle accueilli ma demande ?',
    example: 'Elle m’a proposé de parler ce soir.',
  },
  abandon: {
    title: 'Convenir du prochain contact',
    lead: 'Je choisis un moment calme pour parler de l’attente.',
    steps: [
      write("effet", 'Ce que je ressens', 'Que se passe-t-il quand les nouvelles tardent ?', 'Je commence à m’inquiéter.'),
      pick("accord", 'Un repère à proposer', 'Que puis-je proposer à mon proche ?', ['Un horaire', 'Un appel', 'Un message']),
      write("phrase", 'Ma proposition', 'Comment laisser une place à son avis ?', 'Quel moment te conviendrait ?'),
    ],
    after: 'Chacun peut proposer un autre moment. Je peux continuer mes activités entre deux nouvelles.',
    observe: 'Comment mon proche a-t-il répondu ?',
    example: 'Il préfère en reparler dimanche.',
  },
  "mefiance-abus": {
    title: 'Observer si mes limites sont respectées',
    lead: 'Je repense à des actes déjà observés. Je n’ai rien à confier pour faire cet exercice.',
    safety: 'En danger, je cherche de l’aide sans confronter cette personne.',
    steps: [
      pick("non", 'Respect de mon refus', 'Cette personne respecte-t-elle mes refus ?', facts),
      pick("parole", 'Parole tenue', 'Tient-elle ses engagements ?', facts),
      pick("discretion", 'Discrétion', 'Garde-t-elle pour elle mes confidences ?', facts),
      write("limite", 'Ma limite', 'Qu’est-ce que je préfère garder pour moi ?', 'Ma vie privée.', true),
    ],
    after: 'Ces réponses ne garantissent pas ma sécurité. Je peux garder mes distances et chercher du soutien.',
    observe: 'Quel comportement ai-je remarqué ?',
    example: 'La personne a respecté mon refus.',
  },
  "isolement-social": {
    title: 'Répondre à une invitation',
    lead: 'Une invitation me tente, mais je doute de ma place.',
    steps: [
      pick("choix", 'Ce qui me conviendrait', 'Quel essai me conviendrait ?', ['Passer un moment', 'Venir à deux', 'Poser une question']),
      write("phrase", 'Mes mots', 'Que puis-je proposer ?', {
        'Passer un moment': 'Je passerai pour le café.',
        'Venir à deux': 'Tu veux venir avec moi ?',
        'Poser une question': 'Comment se passe la soirée ?',
      }),
      write("appui", 'Mon appui', 'Qui pourrait faciliter mon arrivée ?', 'Une personne du groupe.', true),
    ],
    after: 'Je peux repartir quand je veux. Un silence peut avoir plusieurs explications.',
    observe: 'Quel accueil ai-je remarqué ?',
    example: 'Une personne m’a salué.',
  },
  "imperfection-honte": {
    title: 'Parler de ma gêne à mon rythme',
    lead: 'Je choisis une personne qui écoute sans se moquer. Je peux taire ce qui me fait honte.',
    safety: caution,
    steps: [
      pick("accueil", 'Ce qui me rassure', 'Qu’ai-je déjà remarqué chez cette personne ?', ['Elle écoute', 'Elle reste discrète', 'Je ne sais pas']),
      write("phrase", 'Ce que je peux dire', 'Comment parler de ma gêne sans entrer dans les détails ?', 'J’ai du mal à en parler.'),
      write("limite", 'Où m’arrêter', 'Comment dire que cela suffit pour aujourd’hui ?', 'Je préfère en rester là.', true),
    ],
    after: 'Je peux garder cette phrase pour une séance avec un professionnel.',
    observe: 'Comment la personne a-t-elle réagi à ma gêne ?',
    example: 'Elle m’a laissé le temps de finir.',
  },
  echec: {
    title: 'Demander un avis précis',
    lead: 'Je pense à quelqu’un qui peut me donner un exemple concret.',
    steps: [
      write("sujet", 'Le point à revoir', 'Sur quoi voudrais-je un avis ?', 'Le début de mon exposé.'),
      write("phrase", 'Ma question', 'Que puis-je demander de précis ?', 'Quel passage puis-je clarifier ?'),
      write("ami", 'Une parole encourageante', 'Que dirais-je à un ami dans ma situation ?', 'Tu peux corriger ce passage.', true),
    ],
    after: 'Je peux demander aussi ce qui fonctionne déjà.',
    observe: 'Quel exemple concret ai-je reçu ?',
    example: 'La conclusion était claire.',
  },
  "dependance-incompetence": {
    title: 'Demander une démonstration',
    lead: 'Je choisis une tâche simple que je voudrais refaire moi-même.',
    steps: [
      write("etape", 'L’étape difficile', 'Où ai-je besoin d’aide ?', 'Joindre un fichier au message.'),
      write("phrase", 'Ma demande', 'Comment demander une seule démonstration ?', 'Tu peux me montrer une fois ?'),
      write("essai", 'Ce que je veux refaire', 'Que vais-je essayer ensuite ?', 'Joindre le deuxième fichier.'),
    ],
    after: 'Je peux remercier la personne et avancer à mon rythme.',
    observe: 'Quelle étape ai-je pu essayer moi-même ?',
    example: 'J’ai choisi le fichier.',
  },
  vulnerabilite: {
    title: 'Demander un rappel de mon plan',
    lead: 'Je pense à une inquiétude familière qui revient après une réponse.',
    safety: 'Symptôme nouveau ou aggravé ? Je demande un avis médical.',
    steps: [
      write("plan", 'Mon plan', 'Qu’ai-je déjà prévu pour cette situation ?', 'Préparer le trajet la veille.'),
      write("phrase", 'Ma demande', 'Si je redemande, que peut me rappeler mon proche ?', 'Peux-tu me rappeler mon plan ?'),
      write("action", 'Mon prochain geste', 'Que puis-je reprendre ensuite ?', 'Je prépare mes affaires.', true),
    ],
    after: 'Je suis les conseils de mon médecin. Je ne retarde jamais un soin urgent.',
    observe: 'Qu’ai-je pu reprendre après cet échange ?',
    example: 'J’ai repris mes préparatifs.',
  },
  "relation-fusionnelle": {
    title: 'Prévoir du temps pour moi',
    lead: 'Je peux vouloir un moment pour moi et garder le lien.',
    safety: caution,
    steps: [
      write("temps", 'Mon moment', 'Quel moment voudrais-je garder pour moi ?', 'Samedi matin, pour dessiner.'),
      write("phrase", 'Mes mots', 'Comment prévenir mon proche ?', 'Je vais dessiner ce matin.'),
      write("rythme", 'Un rythme à discuter', 'Quand proposer de se retrouver ou de se parler ?', 'Un appel dimanche matin ?', true),
    ],
    after: 'Chacun peut dire quel rythme lui convient.',
    observe: 'Quel rythme semble convenir à chacun ?',
    example: 'Un appel le week-end.',
  },
  assujettissement: {
    title: 'Répéter un désaccord à voix haute',
    lead: 'Je pense à un désaccord sans danger. Je peux m’entraîner sans parler à la personne concernée.',
    safety: 'Si j’ai peur de sa réaction, je cherche du soutien.',
    steps: [
      pick("lieu", 'Où répéter', 'Où puis-je répéter ma phrase ?', ['En privé', 'Avec un proche', 'En séance']),
      write("phrase", 'Mes mots', 'Quelle préférence voudrais-je dire ?', 'Je préfère partir plus tôt.'),
      write("suite", 'Si la personne insiste', 'Comment redire ma préférence calmement ?', 'Je garde mon horaire.', true),
    ],
    after: 'Je peux lire ma phrase à voix haute, puis m’arrêter.',
    observe: 'Comment mon désaccord a-t-il été accueilli ?',
    example: 'La personne a proposé un horaire.',
  },
  "sacrifice-de-soi": {
    title: 'Recevoir un geste sans me sentir redevable',
    lead: 'Je peux accepter une attention qui me fait plaisir.',
    steps: [
      pick("geste", 'Ce que je reçois', 'Quelle attention ai-je envie d’accepter ?', ['Un service', 'Un compliment', 'Un cadeau']),
      write("phrase", 'Ma réponse', 'Comment dire merci simplement ?', 'Merci, ça me fait du bien.'),
      write("pause", 'Ce que je peux me dire', 'Si je me sens en dette, que me dire ?', 'Je peux prendre mon temps.', true),
    ],
    after: 'Je peux aussi refuser un geste qui me met mal à l’aise.',
    observe: 'Comment mon merci a-t-il été accueilli ?',
    example: 'La personne a souri.',
  },
  "controle-emotionnel": {
    title: 'Dire que je cherche mes mots',
    lead: 'Je peux dire à un proche que je cherche mes mots.',
    steps: [
      pick("moyen", 'Mon moyen d’expression', 'Comment ai-je envie de commencer ?', ['En parlant', 'Par écrit', 'Avec un dessin']),
      write("phrase", 'Mes premiers mots', 'Que dire pour prévenir mon proche ?', {
        'En parlant': 'Je cherche mes mots.',
        'Par écrit': 'C’est plus facile à écrire.',
        'Avec un dessin': 'Ce dessin montre mon humeur.',
      }),
      write("mot", 'Ce que je veux exprimer', 'Quel sentiment aimerais-je montrer ?', 'Je ressens de la fierté.', true),
    ],
    after: 'Je choisis ce que je montre et ce que je garde.',
    observe: 'Comment mon proche a-t-il accueilli ce que j’ai exprimé ?',
    example: 'Il a pris le temps de lire.',
  },
  "ideaux-exigeants": {
    title: 'Demander un signe pour faire une pause',
    lead: 'Un proche peut remarquer quand je me fatigue à tout refaire.',
    steps: [
      write("signal", 'Ce qui se voit', 'À quoi mon proche peut-il voir que je fatigue ?', 'Je relis la même page.'),
      write("phrase", 'Le signe à proposer', 'Quel rappel puis-je lui demander ?', 'Tu peux me proposer une pause ?'),
      write("repos", 'Ma permission de souffler', 'Que dirais-je à un ami aussi fatigué ?', 'Tu peux arrêter pour ce soir.', true),
    ],
    after: 'Mon proche peut refuser. Je peux aussi décider de me reposer.',
    observe: 'Qu’ai-je fait après ce rappel ?',
    example: 'J’ai fermé mon ordinateur.',
  },
  "droits-exageres": {
    title: 'Laisser une place au refus de l’autre',
    lead: 'Je peux demander à un proche de me prévenir si j’insiste.',
    steps: [
      write("phrase", 'Ma demande', 'Comment inviter mon proche à me le signaler ?', 'Si j’insiste, peux-tu me le dire ?'),
      write("reponse", 'Ma réponse possible', 'Que dire si mon proche refuse ?', 'D’accord, je respecte ton choix.'),
      write("besoin", 'Mon besoin', 'Qu’est-ce qui me pousse à insister ?', 'Je veux que mon avis compte.', true),
    ],
    after: 'Je reste responsable de respecter son refus, même sans rappel.',
    observe: 'Quelle place ai-je laissée à sa réponse ?',
    example: 'Je l’ai laissé finir sa phrase.',
  },
  "manque-d-autocontrole": {
    title: 'Proposer de faire le point à deux',
    lead: 'Je choisis un objectif simple et un moment pour en reparler.',
    steps: [
      write("but", 'Mon objectif', 'Qu’est-ce que je veux essayer ?', 'Lire dix minutes ce soir.'),
      write("phrase", 'Ma proposition', 'Comment demander son accord ?', 'Tu veux en reparler demain ?'),
      write("moment", 'Le moment proposé', 'Quand proposer de faire le point ?', 'Demain après le déjeuner.', true),
    ],
    after: 'Un écart ne gâche pas mes efforts. Alcool, jeu ou achats difficiles à contrôler ? J’en parle à mon médecin.',
    observe: 'Que pense la personne de ma proposition ?',
    example: 'Elle propose un appel vendredi.',
  },
});

export const SPOKEN = 'J’en ai parlé';
export const WAITED = 'J’ai préféré attendre';
export const FOLLOWUP: Practice = deepFr({
  title: 'Après mon essai',
  lead: 'Je peux noter une absence de réponse ou mon choix d’attendre. Je garde les détails que je souhaite.',
  steps: [
    pick("choix", 'Mon choix', 'Qu’ai-je choisi de faire ?', [SPOKEN, 'J’ai observé', WAITED]),
    write("faits", 'Ce qui s’est passé', 'Qu’ai-je remarqué ?', 'J’ai gardé ma phrase pour moi.'),
    write("effet", 'Mon ressenti', 'Comment est-ce que je me sens maintenant ?', 'Je me sens encore tendu.', true),
    write("suite", 'Ce que je souhaite reprendre', 'De quoi ai-je encore besoin ?', 'En parler avec mon médecin.', true),
  ],
  after: 'Je peux changer d’avis ou en rester là. Si j’ai peur, je cherche de l’aide.',
});

export const APPOINTMENT: Practice = deepFr({
  title: 'Préparer mon rendez-vous',
  lead: 'Je peux préparer une première rencontre ou une prochaine séance. Je choisis les mots que je souhaite montrer.',
  steps: [
    write("sujet", 'Ce qui me préoccupe', 'De quoi aimerais-je parler ?', 'Je redoute les moments de silence.'),
    write("effet", 'Dans ma vie quotidienne', 'Qu’est-ce que cela change dans ma journée ?', 'Je dors moins bien.', true),
    write("essai", 'Ce que j’ai essayé', 'Qu’ai-je essayé et avec quel effet ?', 'Marcher m’a aidé un moment.', true),
    write("demande", 'Ma demande', 'Quelle question voudrais-je poser ?', 'Qui peut m’aider en attendant ?', true),
  ],
  after: 'Je peux venir avec une seule question. Je n’ai rien à prouver pour demander de l’aide.',
});
