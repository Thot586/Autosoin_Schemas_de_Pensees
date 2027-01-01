import { APPOINTMENT, FOLLOWUP, WAITED } from "./autres";
import { BILAN } from "./semaines";
import { CONTENT } from "./content";
import type { SchemaData } from "./types";
import type { Practice } from "./gestes";
import type { PaperLine, PaperModel } from "../lib/paper";

// Un exemple fictif par schéma. Les cinq premières cellules décrivent le recto
// et le verso. Le plan reprend le même geste dans une situation précise.
type Example = [when: string, thought: string, need: string, action: string, words: string, time: string, fallback: string];
const examples: Record<string, Example> = {
  "carence-affective": ["Une soirée difficile.", "Je ne compte pas.", "Être écouté.", "Demander cinq minutes.", "Je peux dire ce qui me manque.", "Ce soir, après le repas.", "Si mon ami est pris, je lui propose demain."],
  abandon: ["Un message sans réponse.", "Elle va me quitter.", "Être rassuré.", "Attendre avant de relancer.", "Je ne connais pas encore la raison.", "Après un message sans urgence.", "Si je m’inquiète, je vais marcher un peu."],
  "mefiance-abus": ["On me pose une question intime.", "On va s’en servir contre moi.", "Préserver ma vie privée.", "Dire que je préfère me taire.", "Je choisis ce que je confie.", "Avec un proche en qui j’ai confiance.", "Si j’ai peur, je me mets à l’abri."],
  "isolement-social": ["Un groupe que je connais peu.", "Je suis de trop.", "Trouver ma place.", "Saluer une personne.", "Un bonjour suffit pour commencer.", "Lundi, en arrivant à l’atelier.", "Si le groupe m’intimide, je salue mon voisin."],
  "imperfection-honte": ["On me fait un compliment.", "Je ne le mérite pas.", "Me sentir accepté.", "Répondre simplement merci.", "Je peux accepter ce mot gentil.", "Au prochain compliment au travail.", "Si je suis gêné, je prends une seconde."],
  echec: ["Un dossier à préparer.", "Je vais tout rater.", "Voir ce que je sais faire.", "Noter une petite réussite.", "Une étape compte déjà.", "Vendredi, avant de quitter le bureau.", "Si j’hésite, je note une tâche terminée."],
  "dependance-incompetence": ["Un rendez-vous à prendre.", "Je n’y arriverai pas seul.", "Essayer par moi-même.", "Préparer mon appel.", "Je peux demander une aide précise.", "Mardi, au calme chez moi.", "Si je bloque, je fais relire ma phrase."],
  vulnerabilite: ["Mon bus est en retard.", "Tout va mal tourner.", "Me sentir en sécurité.", "Chercher le trajet suivant.", "Je peux prévenir de mon retard.", "À l’arrêt, si je manque mon bus.", "Si je ne trouve pas, je demande mon chemin."],
  "relation-fusionnelle": ["Un samedi sans programme.", "Je dois suivre son choix.", "Du temps pour moi.", "Prévoir un temps pour dessiner.", "J’ai le droit d’avoir mes goûts.", "Samedi matin, à la maison.", "Si je manque de temps, je fais un croquis."],
  assujettissement: ["On me propose une sortie.", "Je dois dire oui.", "Pouvoir choisir.", "Dire ma préférence.", "Mon avis compte aussi.", "Au prochain appel avec mon ami.", "Si je n’ose pas, je demande un délai."],
  "sacrifice-de-soi": ["On me demande un service.", "Je dois toujours aider.", "Me reposer.", "Proposer dix minutes d’aide.", "Je peux respecter mes limites.", "Après le travail, si on me sollicite.", "Si je suis épuisé, je dis non."],
  "controle-emotionnel": ["Une journée difficile.", "Je dois tout cacher.", "Reconnaître ma tristesse.", "Noter un mot sur mon émotion.", "Je peux garder ce mot pour moi.", "Ce soir, avant de dormir.", "Si les mots manquent, je fais un dessin."],
  "ideaux-exigeants": ["Un message à envoyer.", "Il doit être parfait.", "Pouvoir souffler.", "Limiter mes relectures.", "Mon message est assez clair.", "Au bureau, avant le prochain envoi.", "Si je doute, je vérifie le point essentiel."],
  "droits-exageres": ["Une longue file d’attente.", "Je dois passer devant.", "Être pris en compte.", "Attendre mon tour.", "Les autres attendent aussi.", "À la caisse, samedi matin.", "Si je m’impatiente, je respire doucement."],
  "manque-d-autocontrole": ["Mon téléphone vibre.", "Il faut regarder tout de suite.", "Finir ce que j’ai commencé.", "Éloigner le téléphone.", "Je peux regarder plus tard.", "Ce soir, pendant ma lecture.", "Si l’envie revient, je termine une page."],
};
const line = (question: string, example: string, label?: string): PaperLine => ({ question, example, label });

export function schemaSheet(tool: "memo" | "plan", schema?: SchemaData): PaperModel {
  const slug = schema?.slug;
  const [when, thought, need, action, words, time, fallback] = examples[slug ?? "isolement-social"];
  const name = schema?.name ?? CONTENT.p6.carte.exemple.schema;
  const common = { slug, tool, indexExample: tool === "memo" ? thought : action, section: schema?.name ?? "Mes outils" };
  if (tool === "memo") return {
    ...common, title: "Ma carte-mémo", drawing: "memo",
    lead: "Au recto, je repère la pensée qui revient. Au verso, je prépare ma réponse.",
    material: "Je plie la carte. 1 à 3 devant, 4 à 6 derrière.",
    lines: [
      line("Mon schéma de pensées", name), line("Quand cela arrive", when), line("Ce que je me dis", thought),
      line("Mon besoin", need), line("Un geste possible", action), line("Une phrase qui m’aide", words),
    ],
    after: "Je découpe le contour et je plie au milieu. Je garde ma carte à portée de main.",
  };
  return {
    ...common, title: "Mon plan de la semaine", drawing: "calendar",
    lead: "Je choisis un geste assez simple pour l’essayer cette semaine. Je note quand le tenter.",
    material: "Je trace sept cases, une par jour.",
    lines: [
      line("Mon schéma de pensées", name), line("Mon geste", action), line("Quand et où", time),
      line("Si un obstacle se présente", fallback), line("Qui peut me soutenir", "Une amie de confiance."),
      line("Un plaisir pour avoir essayé", "Écouter un morceau de musique."),
    ],
    after: "Je coche les jours où j’ai essayé. En fin de semaine, je note ce qui m’a aidé.",
  };
}

function fromPractice(tool: "bilan" | "retour" | "rdv", practice: Practice, material: string, drawing: PaperModel["drawing"]): PaperModel {
  return {
    tool, title: practice.title, section: "Mes outils", material, drawing,
    lead: tool === "bilan" ? "Je relis ma semaine. Même une seule observation peut m’aider." : practice.lead,
    lines: practice.steps.map((step) => {
      if (step.kind === "pick") return line(step.question, WAITED);
      if (step.kind !== "write" || typeof step.example !== "string") throw new Error("Exemple papier à préciser");
      return { ...line(step.question, step.example), optional: step.optional };
    }),
    after: practice.after,
  };
}
const pause: PaperModel = {
  tool: "pause", title: "La pause en trois temps", section: "Mes outils", drawing: "breath",
  lead: "Je m’exerce au calme. Par exemple, on vient de critiquer mon travail devant toute l’équipe.",
  material: "Je plie une bande en trois.",
  safety: "Si je ressens une gêne, je respire normalement.",
  lines: [
    line("Stop. Je fais une pause.", "Pieds au sol, je respire à mon rythme."),
    line("Nommer. Que se passe-t-il ?", "Honte, 7 sur 10. Je crains de décevoir."),
    line("Choisir. Que puis-je faire ?", "Demander à en parler en privé."),
  ],
  after: "Si l’émotion reste trop forte, je demande de l’aide. Je peux montrer ma carte à une personne de confiance.",
};
const carnet: PaperModel = {
  tool: "carnet", title: "Une situation dans mon carnet", section: "Mes outils", drawing: "book",
  lead: "Je choisis un moment de ma journée. Je peux laisser des lignes vides.",
  safety: "Si ce souvenir est trop lourd, je m’arrête et j’en parle à un professionnel.",
  material: "Je date une page de mon carnet.",
  lines: [
    line("Que s’est-il passé ?", "Un ami annule notre sortie."), line("Mon émotion et sa force", "Tristesse, 7 sur 10."),
    line("Ma première pensée", "Je compte peu pour lui."), line("De quoi avais-je besoin ?", "Être rassuré."),
    line("Ce que j’ai fait", "Je suis resté chez moi."), line("Une réponse plus juste", "Il peut avoir un empêchement."),
  ],
  after: "Je garde ma feuille dans un endroit privé. Je peux la relire plus tard.",
};
export type Conversation = "chef" | "partenaire" | "proche";
const conversations: Record<Conversation, string[]> = {
  chef: ["Avez-vous dix minutes cette semaine ?", "Lundi, la critique en public m’a gêné.", "Pourriez-vous me parler en privé ?", "On fait le point vendredi ?"],
  partenaire: ["On peut parler ce soir ?", "Le programme a changé. Je suis déçu.", "Peux-tu me prévenir plus tôt ?", "On se confirme l’heure demain ?"],
  proche: ["Tu as un moment ?", "Tu es arrivé tard. J’étais inquiet.", "Préviens-moi si tu es en retard.", "On se rappelle jeudi ?"],
};
export function conversationSheet(id: Conversation): PaperModel {
  const situation = CONTENT.p6.dire.situations.find((s) => s.id === id)!;
  const [time, fact, request, end] = conversations[id];
  return {
    tool: "dire-" + id, section: "Dire ce qui ne va pas", title: situation.titre, drawing: "cards",
    lead: situation.contexte, material: "Je note une phrase par ligne.",
    safety: "Si j’ai peur de sa réaction, je demande de l’aide avant de lui parler.",
    lines: [
      line("Demander un moment", time), line("Dire le fait et mon ressenti", fact),
      line("Faire une demande précise", request), line("Vérifier notre accord", end),
      { ...line("Plus tard, que s’est-il passé ?", "Nous avons choisi un moment."), optional: true },
    ],
    after: "Je répète mes mots en privé. Je peux attendre ou renoncer à cette discussion.",
  };
}

const debrief = (kind: "chaises" | "imagerie"): PaperModel => ({
  tool: kind, section: "Après l’exercice guidé", drawing: kind === "chaises" ? "chairs" : "landscape",
  title: kind === "chaises" ? "Après les deux voix" : "Après l’exercice d’imagination",
  lead: "Je suis revenu au présent. Je peux noter ce qui m’aide, sans raconter la scène.",
  safety: "Si le malaise persiste, je m’arrête et je cherche du soutien.",
  material: "Je note seulement ce que je veux garder.",
  lines: [
    line("Comment je me sens maintenant", "Je suis encore un peu tendu."),
    line("De quoi ai-je besoin ?", kind === "chaises" ? "Moins de reproches." : "Être rassuré."),
    line("Une phrase qui me soutient", kind === "chaises" ? "J’ai le droit d’apprendre." : "Je peux être déçu et avancer."),
    line("Mon prochain petit geste", "En parler lors de ma séance."),
  ],
  after: "Cette feuille sert après l’exercice. Je laisse les souvenirs très douloureux pour un travail avec un professionnel.",
});
const support: PaperModel = {
  tool: "soutien", section: "Mes outils", title: "Mes contacts de confiance", drawing: "contact",
  material: "Je garde une carte près du téléphone.",
  lead: "Je prépare cette liste au calme et je vérifie les coordonnées.",
  safety: "En cas de danger immédiat, je contacte les secours sans attendre.",
  lines: [
    line("Qui puis-je appeler ?", "Une amie disponible le soir."),
    line("Comment la joindre ?", "Son numéro et ses horaires."),
    line("Quel professionnel contacter ?", "Mon médecin habituel."),
    line("Si personne ne répond", "Appeler le centre de soins."),
  ],
  after: "Je demande leur accord à mes proches. Je range cette liste à l’abri des regards.",
};
const point: PaperModel = {
  tool: "point", section: "Avec un professionnel", title: "Faire le point ensemble", drawing: "contact",
  material: "Je prépare une feuille pour la séance.",
  lead: "Je raconte une situation qui revient souvent. Je peux demander de l’aide pour la comprendre.",
  lines: [
    line("Ce que je remarque", "Je crains de gêner les autres."),
    line("Un exemple récent", "Hier, je n’ai pas osé appeler."),
    line("Ce que je voudrais comprendre", "Pourquoi ai-je si peur de déranger ?"),
    line("Ce que nous décidons ensemble", "En reparler à la prochaine séance."),
  ],
  after: "Cette feuille m’aide à ouvrir la discussion. Seul un professionnel peut poser un diagnostic.",
};

export const paperTools = {
  pause, carnet, point, soutien: support,
  bilan: fromPractice("bilan", BILAN, "Je relis une semaine de notes.", "calendar"),
  retour: fromPractice("retour", FOLLOWUP, "Je date une page après mon essai.", "cards"),
  rdv: fromPractice("rdv", APPOINTMENT, "Je prépare une feuille à emporter.", "contact"),
  imagerie: debrief("imagerie"), chaises: debrief("chaises"),
};
export function toolsBook() {
  const { bilan, retour, rdv, imagerie, chaises } = paperTools;
  return [pause, schemaSheet("memo"), schemaSheet("plan"), bilan, carnet,
    conversationSheet("chef"), conversationSheet("partenaire"), conversationSheet("proche"),
    retour, support, point, rdv, imagerie, chaises];
}
