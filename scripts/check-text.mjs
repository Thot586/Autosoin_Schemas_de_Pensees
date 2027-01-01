// Contrôle des textes d'un site : formulations refusées, règles du FALC, phrases trop longues.
// Lit les chaînes entre apostrophes droites des fichiers .ts, .tsx, .js, .jsx
// (le texte affiché utilise l'apostrophe typographique ’, donc il tient dans ces chaînes).
//
// Usage :
//   node scripts/check-text.mjs src/content src/components src/App.tsx
// Options :
//   --max-mots 12          longueur maximale d'une phrase (0 : pas de contrôle)
//   --libre sources.ts     fichier à longueur libre, seul le tiret cadratin y est cherché (répétable)
//   --phrase-ok "…"        phrase admise malgré sa longueur (répétable)
//   --sans-falc            garde les motifs robotiques, retire les règles propres au FALC
// Sort avec le code 1 si un motif refusé est trouvé. Les phrases longues sont signalées sans bloquer.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opts = { maxMots: 12, libre: [], phraseOk: [], falc: true, chemins: [] };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--max-mots') opts.maxMots = Number(args[++i]);
  else if (a === '--libre') opts.libre.push(args[++i]);
  else if (a === '--phrase-ok') opts.phraseOk.push(args[++i]);
  else if (a === '--sans-falc') opts.falc = false;
  else opts.chemins.push(a);
}
if (!opts.chemins.length) opts.chemins.push('src');

function fichiers(chemin) {
  const s = statSync(chemin);
  if (s.isFile()) return [chemin];
  return readdirSync(chemin).flatMap((f) => fichiers(join(chemin, f)));
}
const liste = opts.chemins
  .flatMap(fichiers)
  .filter((f) => /\.(ts|tsx|js|jsx)$/.test(f) && !/types?\.ts$|\.d\.ts$|\.test\./.test(f));

const tiret = /\u2014/;
// Formulations robotiques ou forcées : refusées dans tous les projets.
const robotique = [
  /la leçon est simple/i,
  /\bretenez\b/i,
  /le principe tient/i,
  /c[’']est tout l[’']intérêt/i,
  /le meilleur réflexe/i,
  /(ce|la question) qui change tout/i,
  /rassurez-vous/i,
  /c[’']est tout à fait normal/i,
  /pas grave du tout/i,
  /au bon endroit/i,
  /\bregardons\b|voyons ensemble|prenons le temps|\brevenons\b/i,
  /plus simple qu[’']il n[’']y paraît/i,
  /\bmieux vaut\b/i,
  /à vous de/i,
  /\bVers (une?|la|le|les)\b/,
  /\bDu .+ au .+/,
  /\bD[’']une? .+ à une? /,
  /plutôt que/i,
  /un excellent point de départ/i,
  /changer la vie|ouvre beaucoup de portes|s[’']enrichit au fil/i,
  /cet espace permet/i,
  /(?<!\p{L})et voilà(?!\p{L})/iu,
  /construit pour l[’']enseignement|pour ancrer la séance|question de la séance/i,
  // Mode d'emploi de la page : le lecteur le voit, inutile de l'écrire.
  /s[’']agrandit/i,
  /\bun clic\b|\bcliquez\b/i,
  /selon vos besoins/i,
  /servent? d[’']exemples?/i,
  /\bce schéma\b|l[’']animation (vous )?montre/i,
  /flèches? du clavier/i,
  /mots surlignés/i,
  /(?<!\p{L})enregistrée?s?(?!\p{L})/iu,
  /ce qu[’']il faut écrire/i,
  // Titre étiquette suivi d'un compte : « Votre attitude : 6 repères ».
  /\p{L}\s?[:,] \d+ \p{L}+$/u,
  /\d+ repères/i,
  // Antithèse « X, pas Y » et ordres à la 2e personne en début de phrase.
  /, pas (le|la|les|un|une|sur|sa|son|ses)\b/i,
  /(^|[.!?] )(Posez|Faites|Notez|Pensez|Évitez|Dites)\b/,
];
// Règles du facile à lire et à comprendre.
const falc = [
  /(?<!\p{L})nous(?!\p{L})/iu,
  /(?<!\p{L})on(?!\p{L})/iu,
  /\betc\./i,
  /;/,
  /[()]/,
  /\d+ ?%/,
];
const motifs = [tiret, ...robotique, ...(opts.falc ? falc : [])];

let problemes = 0;
let longues = 0;
for (const f of liste) {
  const src = readFileSync(f, 'utf8');
  const libre = opts.libre.some((l) => f.endsWith(l));
  // Cette formule figurait en texte JSX. Le contrôle des seules apostrophes ne la voyait pas.
  if (!libre && /une\s+façon\s+de\s+réagir,?\s+apprise\s+tôt\s+dans\s+la\s+vie/iu.test(src)) {
    console.log(`✗ ${f} : définition vague. Nommer la notion et donner un exemple de pensée qui revient.`);
    problemes++;
  }
  const chaines = [...src.matchAll(/'((?:[^'\\\n]|\\.){12,})'/g)].map((m) => m[1]);
  for (const s of chaines) {
    // Ne garder que les chaînes qui ressemblent à du texte.
    if (!/[a-zà-ÿ]{3,} [a-zà-ÿ]{2,}/i.test(s) || /^[\w./-]+$/.test(s) || s.includes('var(--')) continue;
    const texte = s
      .replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1')
      .replace(/\[\[([^\]]+)\]\]/g, '$1')
      .replace(/\*\*/g, '');
    if (/https?:|doi\.org/.test(texte)) continue;
    for (const re of libre ? [tiret] : motifs) {
      if (re.test(texte)) {
        console.log(`✗ ${f} : « ${texte} » contient ${re}`);
        problemes++;
      }
    }
    if (libre || !opts.maxMots) continue;
    for (const phrase of texte.split(/(?<=[.?!»])\s+/)) {
      const mots = phrase.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w));
      if (mots.length > opts.maxMots && !opts.phraseOk.includes(phrase)) {
        console.log(`· phrase de ${mots.length} mots (${f}) : ${phrase}`);
        longues++;
      }
    }
  }
}
console.log(`\n${problemes} problème(s), ${longues} phrase(s) de plus de ${opts.maxMots} mots.`);
process.exit(problemes ? 1 : 0);
