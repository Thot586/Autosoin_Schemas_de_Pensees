import { deepFr } from "../lib/typo";
import type { BaseData, BaseId } from "./types";

// Contenu des cinq pages « base » du diaporama (parties 2) + animations natives.
const BASES_RAW: BaseData[] = [
  {
    id: 1, slug: "securite-attachement", name: "Sécurité et attachement", domain: "Séparation et rejet",
    besoins: ["Se sentir en sécurité auprès d’un adulte", "Recevoir de l’affection de façon régulière", "Pouvoir parler et se sentir accepté"],
    manque: "Quand un proche s’absente, je peux craindre qu’il ne revienne jamais.",
    quotidien: {},
    pro: "La base la plus fondamentale : les autres besoins s’appuient sur elle. Les cinq schémas ont un point commun : l’attente que le lien ne sera pas sûr. Chacun dit comment il ne le sera pas : l’autre partira (abandon), fera du mal (méfiance), ne donnera pas assez (carence), ne m’inclura pas (isolement), me rejettera s’il me voit vraiment (imperfection). Inviter chacun à repérer la phrase qui « sonne » le plus vrai, sans la commenter.",
    autosoin: "lire les cinq phrases à voix basse et noter celle qui me parle le plus, sans me juger.",
    anim: {
      id: "lunettes", titre: "Ce que je remarque quand je crains un rejet",
      explication: "Je retiens surtout le rendez-vous annulé. Ma peur du rejet peut me faire oublier l’ami qui m’a appelé.",
      essai: "sur qui ai-je pu compter cette semaine ? Qu’a fait cette personne pour moi ?",
    },
  },
  {
    id: 2, slug: "autonomie-competence", name: "Autonomie et compétence", domain: "Autonomie et performance altérées",
    besoins: ["Recevoir des encouragements pour essayer seul", "Avoir confiance en ses capacités", "Avoir ses propres goûts, même si ses parents en ont d’autres"],
    manque: "Je peux douter de moi au point de laisser les autres décider à ma place.",
    quotidien: {},
    pro: "Cette base se fragilise par le manque (on n’a pas été guidé) mais aussi par le trop (surprotection, parent qui fait à la place, ou qui a besoin que l’enfant reste proche). On peut avoir un schéma d’échec tout en étant objectivement compétent : le schéma parle de ce qu’on ressent, pas des faits. Exemple à proposer : demander l’avis de quelqu’un avant chaque petite décision.",
    autosoin: "",
    anim: {
      id: "marches", titre: "Des décisions que je peux prendre seul",
      explication: "Je choisis mon repas, puis je prends un rendez-vous. Chaque décision que je prends moi-même peut me donner confiance.",
      essai: "quelle décision simple puis-je prendre sans demander un avis ? Après mon essai, je peux noter ce qui s’est passé.",
    },
  },
  {
    id: 3, slug: "exprimer-besoins-emotions", name: "Exprimer besoins et émotions", domain: "Orientation vers les autres",
    besoins: ["Pouvoir dire ce qu’il ressent et ce qu’il veut", "Que ses besoins comptent autant que ceux des autres", "Pouvoir confier ses soucis sans devoir consoler ses parents"],
    manque: "Je peux dire oui malgré ma fatigue, par peur de déplaire.",
    extra: "Je peux aussi chercher à plaire à tout prix. Je me dis « Je vaux quelque chose seulement si les autres m’approuvent. »",
    quotidien: {
      "assujettissement": "Je laisse toujours les autres choisir le repas. J’ai du mal à dire ce que je préfère.",
      "sacrifice-de-soi": "J’écoute les soucis de mes proches. Je demande rarement de l’aide.",
    },
    pro: "Différence utile : dans l’assujettissement, on cède souvent par crainte ou par habitude ; dans le sacrifice de soi, on donne volontairement, par empathie ou par sens du devoir. Les deux ont le même coût : ses propres besoins disparaissent, et une colère ou une fatigue s’installe. La colère est ici un signal précieux : elle indique un besoin écrasé.",
    autosoin: "cette semaine, qu’ai-je gardé pour moi ? À qui pourrais-je en parler en confiance ?",
    anim: {
      id: "verre", titre: "Pourquoi je finis par crier",
      explication: "Je rends chaque soir un service malgré ma fatigue. Mon agacement grandit. Je peux dire plus tôt que j’ai besoin de repos.",
      essai: "cette semaine, qu’ai-je gardé pour moi ? À qui pourrais-je en parler en confiance ?",
    },
  },
  {
    id: 4, slug: "spontaneite-jeu", name: "Spontanéité et jeu", domain: "Survigilance et inhibition",
    besoins: ["Jouer, rire et agir selon ses envies", "Avoir droit à l’erreur", "Avoir des moments de détente en famille"],
    manque: "Je peux m’interdire de jouer tant que tout n’est pas parfait.",
    extra: "Je peux aussi imaginer le pire. Je peux croire que chaque erreur mérite une punition.",
    quotidien: {
      "controle-emotionnel": "Même dans la peine, je garde un visage calme.",
      "ideaux-exigeants": "Je relis chaque message plusieurs fois. Je me reproche la moindre faute.",
    },
    pro: "Le contrôle émotionnel n’empêche pas de ressentir : il empêche de montrer. Les idéaux exigeants ne sont pas du perfectionnisme « de surface » : la personne se sent sous pression permanente, même quand tout va bien. Question au groupe : « Quand avez-vous joué ou ri sans retenue pour la dernière fois ? »",
    autosoin: "se poser la question et noter la dernière fois où l’on a joué ou ri sans retenue, même si c’est ancien.",
    anim: {
      id: "journee", titre: "Une même journée, deux façons de la vivre",
      explication: "Je me sens tendu après avoir vérifié plusieurs fois mon travail. Jouer et en parler à un ami peuvent me détendre.",
      essai: "quand pourrais-je jouer pour le plaisir ? À qui pourrais-je confier un souci ?",
    },
  },
  {
    id: 5, slug: "limites-maitrise-de-soi", name: "Limites et maîtrise de soi", domain: "Manque de limites",
    besoins: ["Connaître les règles et les comprendre", "Apprendre à attendre ou à accepter un refus", "Tenir compte des autres"],
    manque: "Je peux avoir du mal à attendre mon tour ou à finir une tâche difficile.",
    extra: "Ai-je souvent dû céder dans le passé ? Aujourd’hui, je refuse parfois toute règle par peur de céder encore. Je peux en parler en séance.",
    quotidien: {
      "droits-exageres": "Je passe devant les autres au lieu d’attendre mon tour.",
      "manque-d-autocontrole": "Dès que je m’ennuie, je laisse mon travail de côté. Je regarde mon téléphone.",
    },
    pro: "Ces schémas naissent souvent du « trop » (enfant à qui tout était permis) ou de l’absence de cadre, mais aussi parfois d’une compensation : quand on a beaucoup manqué ou beaucoup cédé, on peut se rattraper en refusant toute limite. Décrire la difficulté à supporter la frustration sans juger la personne.",
    autosoin: "retenir l’idée sans la creuser seul(e) ; une piste à explorer avec un professionnel si elle fait écho.",
    anim: {
      id: "vague", titre: "Que devient mon envie si j’attends ?",
      explication: "Mon envie de renvoyer un message grandit. Si je patiente quelques minutes, elle peut diminuer.",
      essai: "si je veux renvoyer un message, je peux patienter dix minutes. Mon envie est-elle plus forte ou plus faible ensuite ?",
    },
  },
];

export const BASES: BaseData[] = deepFr(BASES_RAW);
export const baseById = (id: BaseId): BaseData => BASES[id - 1];
