// Test de bout en bout : parcourt toutes les pages (téléphone et ordinateur) puis rejoue les parcours qui écrivent des données.
//   npm run build && npm run test:e2e
// Nécessite Playwright (non installé par défaut, pour garder le dépôt léger) :
//   npm i --no-save playwright && npx playwright install chromium
// Avec un Chrome déjà installé : CHROME_PATH=/chemin/vers/chrome npm run test:e2e
// Les vérifications tournent en parallèle (E2E_CONCURRENCY, 4 par défaut) ; chacune a son propre navigateur isolé
// (stockage séparé) et ses résultats s'affichent dans l'ordre, à la fin. La progression s'écrit sur stderr.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "./serve.mjs";
import { layoutProblems, readingProblems, contrastProblems } from "./layout-check.mjs";

let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); }
catch { console.error("Playwright est absent : npm i --no-save playwright && npx playwright install chromium"); process.exit(2); }

const PORT = 4190;
const server = await serve(fileURLToPath(new URL("../dist", import.meta.url)), PORT, "/");
const origin = `http://127.0.0.1:${PORT}`;
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let failures = 0;
// Rejouer seulement ce qui a changé : E2E_ROUTES=/,/apprendre/cercle (ces pages, à toutes les tailles) ;
// E2E_TACHES="lecture|carnet" (les vérifications dont le nom convient).
const SEULES = process.env.E2E_ROUTES?.split(",").filter(Boolean);
const tasks = [];
/** Une vérification indépendante : `fn(check)` ; ses lignes s'affichent groupées, dans l'ordre de déclaration. */
const task = (name, fn) => { if (new RegExp(process.env.E2E_TACHES || (SEULES ? "^(pages|toutes les cartes|scènes)" : "")).test(name)) tasks.push({ name, fn }); };

// Mise en page (scripts/layout-check.mjs) : ce qui bloque. « cible<44 » (zone de clic sous les 44 px recommandés,
// mais au-dessus des 24 px exigés) est seulement compté.
const BLOCK = new Set(["chevauchement", "collé", "déborde", "coupé", "décentré", "cible", "cibles", "sous-barre"]);
const layout = async (page, opts = {}) => {
  const all = await page.evaluate(layoutProblems, { minGap: 3, ...opts });
  return { bad: all.filter((p) => BLOCK.has(p.type)).map((p) => `${p.type} : ${p.a} / ${p.b}`), small: all.filter((p) => p.type === "cible<44").length };
};
const withTextSize = (ctx, size) => ctx.addInitScript((size) => { try { localStorage.setItem("autosoin:v1:prefs", JSON.stringify({ theme: "auto", motion: "auto", size, pro: true })); localStorage.setItem("autosoin:v1:pro-coupe-par-defaut", "true"); } catch {} }, size);

/** L'essentiel, dans l'ordre attendu (écrit ici à part : le test ne relit pas la liste du site). */
const ESSENTIEL = ["schema", "origines", "cercle", "adulte-sain", "pause", "methode"];
/** Texte comparable : la typographie française pose des espaces insécables. */
const plain = (s) => (s ?? "").replace(/\s+/g, " ").trim();
const lues = (ids) => Object.fromEntries(ids.map((id) => [id, { pos: 0, done: 1, at: 1 }]));
/** Ouvre le site avec des leçons déjà enregistrées (écrites une seule fois, avant la visite). */
const setLessons = async (page, st) => { await page.goto(origin + "/a-propos", { waitUntil: "networkidle" }); await page.evaluate((st) => { localStorage.clear(); localStorage.setItem("autosoin:v1:lecons", JSON.stringify(st)); }, st); };
const nextCard = async (page) => {
  const count = page.locator(".lcard-count");
  const before = await count.innerText();
  for (let k = 0; k < 40; k++) {
    await page.locator(".lesson-next").click();
    if (await count.innerText() !== before) return;
  }
  throw new Error("La carte suivante n’a pas été atteinte.");
};
const bottomOfCard = async (page) => {
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForFunction(() => document.querySelector(".lesson-next")?.innerText.trim() !== "Lire la suite");
};
/** Avance jusqu'à la carte de fin ; renvoie le nombre de questions répondues. */
const finir = async (page) => {
  let q = 0;
  for (let k = 0; k < 40; k++) {
    await page.waitForSelector(".lcard");
    if (await page.locator(".lcard-end").count()) break;
    if (await page.locator(".lcard-quiz").count()) { await page.locator(".quiz-o").first().click(); q++; }
    await nextCard(page);
  }
  return q;
};

// Les parcours de cartes : chaque leçon, chaque temps de chaque schéma, les deux exercices guidés.
const routes = SEULES ? SEULES.filter((r) => /^\/(apprendre|schemas|outils)\/./.test(r)) : await (async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(origin + "/apprendre", { waitUntil: "networkidle" });
  const lessons = await page.$$eval("a.step-b, a.lrow", (as) => as.map((a) => a.getAttribute("href")));
  await page.goto(origin + "/schemas", { waitUntil: "networkidle" });
  const schemas = [...new Set(await page.$$eval(".sgroup a.srow", (as) => as.map((a) => a.getAttribute("href"))))];
  await ctx.close();
  return [...lessons, ...schemas.flatMap((h) => ["comprendre", "moment", "semaines"].map((p) => `${h}/${p}`)), "/outils/imagerie", "/outils/chaises"];
})();

// 0. Motifs du glossaire : pas de « lookbehind » (Safari < 16.4 refuserait de charger l'application).
task("motifs du glossaire", async (check) => {
  const src = readFileSync(new URL("../src/data/glossaire.ts", import.meta.url), "utf8");
  check(!src.includes("(?<=") && !src.includes("(?<!"), "glossaire : motifs lisibles par les anciens Safari (pas de lookbehind)");
});

// Contrôler tout le trajet du défilement : aucune action de la page ne doit pouvoir
// passer dans la marge des flèches. Sur mobile, les flèches restent dans la barre.
function readingControls() {
  const bar = document.querySelector(".tabbar").getBoundingClientRect();
  const group = document.querySelector(".advance")?.getBoundingClientRect();
  const errors = [];
  if (bar.height) {
    let previous;
    for (const label of document.querySelectorAll(".tab-l")) {
      const rect = label.getBoundingClientRect();
      if (label.scrollWidth > label.clientWidth + 1) errors.push("onglet coupé : " + label.textContent);
      if (!previous && rect.left - bar.left < 6) errors.push("moins de 6 px avant le premier onglet");
      if (previous && rect.left - previous.right < 8) errors.push("moins de 8 px avant l’onglet " + label.textContent);
      previous = rect;
    }
    if (group?.height && previous && group.left - previous.right < 8)
      errors.push("moins de 8 px entre le dernier onglet et les flèches");
    const tabs = document.querySelector(".tab-links").getBoundingClientRect();
    if (group?.height && (group.top < bar.top || group.bottom > bar.bottom || group.left < tabs.right || group.right > bar.right - 4))
      errors.push("commandes de lecture hors de leur place dans la barre");
  } else if (group?.height) {
    for (const el of document.querySelectorAll(":is(main, .footer) :is(a, button, summary, input, select, textarea, [tabindex='0'])")) {
      if (el.getBoundingClientRect().right > group.left) errors.push("dans la marge de lecture : " + el.outerHTML.slice(0, 70));
    }
  }
  return errors;
}

// 1. Toutes les pages : pas d'erreur console, pas de débordement horizontal, un titre h1, pas de page 404 ;
//    et rien qui se chevauche, se colle, déborde ou se cache sous une barre, du petit téléphone à l'écran 4K, texte agrandi compris.
//    Sur ordinateur et écran géant (thème sombre) : lignes de 80 signes au plus, contrastes du texte suffisants.
for (const [name, w, h, size, scheme] of [["petit téléphone", 320, 640], ["téléphone", 390, 844], ["téléphone, texte agrandi (140 %)", 390, 844, 1.4], ["ordinateur", 1366, 900], ["écran géant, thème sombre", 3840, 2160, 0, "dark"]]) task(`pages, ${name}`, async (check) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", colorScheme: scheme ?? "light" });
  if (size) await withTextSize(ctx, size);
  const page = await ctx.newPage();
  let small = 0;
  let errs = [];
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errs.push(m.text()); });
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("response", (r) => { if (r.status() >= 400) errs.push(`HTTP ${r.status()} ${r.url()}`); });
  const seen = new Set(); const queue = SEULES ? [...SEULES] : ["/"]; let bad = 0;
  while (queue.length) {
    const r = queue.shift();
    if (seen.has(r)) continue; seen.add(r); errs = [];
    await page.goto(origin + r, { waitUntil: "networkidle" });
    await page.waitForSelector("h1", { timeout: 8000 }).catch(() => {}); // la page se charge à la demande : on attend son titre
    const info = await page.evaluate(() => ({
      h1: document.querySelector("h1")?.textContent?.trim(),
      overflow: document.documentElement.scrollWidth - innerWidth,
      notFound: !!document.querySelector(".notfound"),
      // une citation [@id] doit toujours être rendue (lien APA), jamais affichée telle quelle
      rawCite: /\[n?@[\w-]/.test(document.body.innerText),
      // un mot expliqué est un lien : jamais dans un lien, un autre bouton ou une étiquette
      nested: document.querySelectorAll("a .term, button .term, label .term, summary .term").length,
      // … ni dans une boîte qui couperait son infobulle (overflow autre que visible)
      clipped: [...document.querySelectorAll(".term")].filter((t) => {
        for (let a = t.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a); if (o.overflowX !== "visible" || o.overflowY !== "visible") return true; }
        return false;
      }).map((t) => t.textContent).slice(0, 3),
      links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((x) => x && x.startsWith("/") && !x.startsWith("//")),
    }));
    if (!SEULES) for (const l of info.links) { const p = l.split("#")[0].split("?")[0]; if (p && !seen.has(p) && !/\.(ics|json|csv|png|svg|webmanifest|pdf|docx)$/.test(p)) queue.push(p); }
    const lay = await layout(page); small += lay.small;
    lay.bad.push(...await page.evaluate(readingControls));
    if (w >= 1366) for (const p of [...(await page.evaluate(readingProblems, {})).filter((p) => p.type === "ligne longue"), ...(await page.evaluate(contrastProblems))]) lay.bad.push(`${p.type} : ${p.a} / ${p.b}`);
    if (!info.h1 || info.overflow > 1 || info.notFound || info.rawCite || info.nested || info.clipped.length || errs.length || lay.bad.length) { bad++; check(false, `${name} ${r} : ${JSON.stringify({ h1: info.h1, overflow: info.overflow, notFound: info.notFound, citationBrute: info.rawCite, nested: info.nested, clipped: info.clipped, errs: errs.slice(0, 3), mise_en_page: lay.bad.slice(0, 4) })}`); }
  }
  check(bad === 0, `${name} : ${seen.size} pages parcourues, ${bad} problème(s) (zones de clic entre 24 et 44 px : ${small})`);
  await ctx.close();
});

// 1 bis. Panneaux ouverts (menu et réglages, détail d'un mot) : même contrôle de mise en page, à l'intérieur du panneau.
task("panneaux ouverts", async (check) => {
  let bad = 0, n = 0;
  for (const [name, w, h, size] of [["petit téléphone", 320, 640], ["téléphone, texte agrandi", 390, 844, 1.4], ["ordinateur", 1366, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
    if (size) await withTextSize(ctx, size);
    const page = await ctx.newPage();
    const probe = async (what) => {
      n++;
      const lay = await layout(page, { scrollCheck: false });
      if (lay.bad.length) { bad++; check(false, `${name}, ${what} : mise en page ${JSON.stringify(lay.bad.slice(0, 4))}`); }
    };
    await page.goto(origin + "/", { waitUntil: "networkidle" });
    await page.click('button[aria-label="Menu et réglages"]');
    await page.waitForSelector("dialog.menu-sheet[open]");
    await probe("menu et réglages");
    await page.keyboard.press("Escape");
    await page.goto(origin + "/soutien", { waitUntil: "networkidle" });
    await page.locator(".term").first().click();
    await page.waitForSelector(".gl-item[aria-current] details[open] p");
    await probe("détail d’un mot");
    await ctx.close();
  }
  check(bad === 0, `panneaux ouverts : ${n} panneaux vérifiés (menu et réglages, détail d’un mot), ${bad} problème(s)`);
});

// 2. Une leçon en entier : questions, « À retenir », fin ; puis l'accueil et le rappel du jour.
task("une leçon en entier", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(origin + "/apprendre/schema", { waitUntil: "networkidle" });
  // La leçon est chargée à la demande. Contrôler ses barres dès sa première carte.
  await page.locator(".lcard").waitFor();
  check(await page.locator(".header").isHidden(), "leçon : mode concentration (en-tête masqué)");
  check(plain(await page.locator(".lesson-kicker").innerText()).toLowerCase() === "leçon 1 sur 6", "leçon : « Leçon 1 sur 6 »");
  let asked = 0;
  for (let k = 0; k < 30; k++) {
    if (await page.locator(".lcard-end").count()) break;
    if (await page.locator(".lcard-quiz").count()) { await page.locator(".quiz-o").first().click(); asked++; }
    const nav = await page.locator(".lesson-nav").boundingBox();
    if (k === 0) check(!!nav && nav.y + nav.height <= 844 + 1, "leçon : barre Précédent / Suivant visible en bas de l'écran");
    await nextCard(page);
  }
  check(await page.locator(".lcard-end").count() === 1, "leçon : carte de fin atteinte");
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:lecons") || "{}"));
  check(!!st.schema?.done, "leçon : marquée terminée");
  const q = await page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:rappels") || "{}"));
  check(asked >= 1 && Object.keys(q).length === asked, `leçon : les ${asked} réponses sont gardées pour les rappels`);
  await page.goto(origin + "/", { waitUntil: "networkidle" });
  check(plain(await page.locator(".next-lesson h2").innerText()) === "D’où viennent les schémas ?" && plain(await page.locator(".next-meta").innerText()).includes("Leçon 2 sur 6"), "accueil : propose la leçon suivante de l’essentiel (2 sur 6)");
  await page.goto(origin + "/apprendre/origines", { waitUntil: "networkidle" });
  check(await page.locator(".lcard-rappel").count() === 1, "leçon suivante : commence par un petit rappel");
  await ctx.close();
});

// 2 bis. Ne pas se perdre : peu de choix, la touche Retour, un seul chemin vers un schéma, des textes lisibles.
task("ne pas se perdre", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const go = (r) => page.goto(origin + r, { waitUntil: "networkidle" });
  const count = () => page.locator(".lcard-count").innerText();
  await go("/");
  const first = await page.locator("main a, main button").count();
  check(first <= 5, `accueil, première visite : ${first} choix (5 au plus)`);

  // première visite : l'accueil mène au parcours, le parcours à la première leçon
  const lien = page.locator('.es-suite a[href="/apprendre"]');
  check(/6 leçons, 22 minutes/.test(plain(await lien.innerText())), "accueil, première visite : le lien du parcours dit 6 leçons et 22 minutes");
  await lien.click(); await page.waitForSelector(".steps-map");
  await page.click(".course-sum .btn-primary"); await page.waitForSelector(".lesson-next");
  for (let k = 0; k < 2; k++) await nextCard(page);
  check((await count()).startsWith("3 "), "leçon : 3e carte");
  await page.goBack();
  check((await count()).startsWith("2 ") && page.url().endsWith("/apprendre/schema"), "touche Retour : la carte d’avant, pas la sortie de la leçon");
  await page.goForward();
  check((await count()).startsWith("3 "), "touche Suivant du navigateur : la carte d’après");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.click(".lesson-prev"); await page.waitForFunction(() => document.querySelector(".lcard-count").textContent.startsWith("2 "));
  await page.goBack(); check((await count()).startsWith("1 "), "bouton « Précédent » puis touche Retour : première carte");
  await page.goBack(); await page.waitForSelector(".steps-map");
  check(new URL(page.url()).pathname === "/apprendre", "touche Retour sur la première carte : la page d’où l’on vient");
  await page.goBack(); await page.waitForSelector(".home");
  check(new URL(page.url()).pathname === "/", "touche Retour ensuite : l’accueil");

  await go("/apprendre/origines");
  await bottomOfCard(page);
  await page.keyboard.press("Enter"); check((await count()).startsWith("2 "), "clavier : Entrée passe à la carte suivante au bas de la carte");
  await page.locator(".lcard-tools button").first().focus(); await page.keyboard.press("Tab");
  // un lien reçu : sans page d'avant, « Retour » mène à la page parente, puis à l'accueil, sans revenir à la leçon
  const recu = await ctx.newPage();
  await recu.goto(origin + "/apprendre/origines", { waitUntil: "networkidle" });
  await recu.locator(".lesson-top .barre-retour").focus(); await recu.keyboard.press("Enter");
  await recu.waitForSelector(".steps-map");
  await recu.click(".header .barre-retour"); await recu.waitForSelector(".home");
  check(new URL(recu.url()).pathname === "/" && await recu.locator(".header .barre-retour").count() === 0, "lien reçu : « Retour » vers le parcours, puis l’accueil, sans retour sur l’accueil");
  await recu.close();
  await go("/apprendre/origines"); await page.locator(".lesson-top .barre-accueil").focus(); await page.keyboard.press("Enter");
  await page.waitForURL(origin + "/"); check(true, "clavier : Entrée sur la maison quitte la leçon");

  for (const old of ["/trouver", "/trouver/priorites", "/trouver/fiche"]) { await go(old); await page.waitForURL(/\/schemas$/); }
  check(true, "anciennes adresses de la fiche : elles mènent à « Mes schémas »");
  await page.locator(".bneed > summary").nth(0).click(); await page.locator(".bneed > summary").nth(1).click();
  check((await page.locator(".bneed[open]").count()) === 1, "Mes schémas : une seule famille ouverte à la fois");
  await page.locator(".bneed[open] a.srow").first().click(); await page.waitForSelector(".sp-go");
  const b = await page.locator(".sp-go .btn-primary").boundingBox();
  check(!!b && b.y + b.height < 844 - 66, "page d’un schéma : « Commencer » visible sans défiler");
  await page.click(".sp-go button");
  await go("/");
  check((await page.locator(".next-lesson h2").innerText()) === "Échec", "accueil : le schéma gardé devient la prochaine étape");
  await page.evaluate(() => localStorage.setItem("autosoin:v1:lecons", JSON.stringify({ bienvenue: { pos: 5, done: 1, at: 1 } })));
  await go("/");
  const later = await page.locator("main a, main button").count();
  check(later <= 5, `accueil, ensuite : ${later} choix (5 au plus)`);
  await page.evaluate(() => localStorage.setItem("autosoin:v1:retained", JSON.stringify(["echec", "imperfection-honte", "dependance-incompetence"])));
  for (const w of [320, 360, 390, 430, 600, 768, 1024]) {
    await page.setViewportSize({ width: w, height: 844 }); await go("/schemas");
    const lay = await layout(page); check(lay.bad.length === 0, `Mes schémas avec une liste de trois, ${w} px ${JSON.stringify(lay.bad.slice(0, 3))}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  check((await page.locator(".pro").count()) === 0, "repères de l’accompagnant : cachés par défaut");

  const small = [];
  for (const r of ["/", "/apprendre", "/schemas", "/schemas/abandon", "/outils", "/outils/plan", "/outils/carnet", "/outils/dire", "/faire-le-point", "/aide"]) {
    await go(r);
    small.push(...(await page.evaluate((r) => {
      const out = []; const w = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const e = w.currentNode.parentElement; if (w.currentNode.textContent.trim().length < 2 || !e.getClientRects().length || e.closest("svg, .sr-only")) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 15.9) out.push(`${r} ${f}px ${w.currentNode.textContent.trim().slice(0, 30)}`); }
      return out;
    }, r)));
  }
  check(small.length === 0, `textes : aucun sous 16 px ${JSON.stringify(small.slice(0, 5))}`);
  await ctx.close();
});

// 2 quater. Le parcours : l'essentiel en 6 leçons, puis « Pour aller plus loin ».
task("le parcours : l’essentiel puis la suite", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const go = (r) => page.goto(origin + r, { waitUntil: "networkidle" });
  const text = async (sel) => plain(await page.locator(sel).first().innerText());
  const hrefs = (sel) => page.$$eval(sel, (as) => as.map((a) => a.getAttribute("href")));
  const kicker = async () => (await text(".lesson-kicker")).toLowerCase();

  await go("/apprendre");
  const etapes = page.getByRole("navigation", { name: "Les 6 étapes de l’essentiel" });
  await etapes.waitFor();
  const six = await etapes.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  const autres = await hrefs(".chapters a.lrow");
  check(JSON.stringify(six) === JSON.stringify(ESSENTIEL.map((i) => `/apprendre/${i}`)), `parcours : les 6 leçons essentielles, dans l’ordre ${JSON.stringify(six)}`);
  check(autres.length === 18 && new Set([...six, ...autres]).size === 24, `parcours : 18 leçons en plus, 24 en tout, aucune en double (${autres.length})`);
  check((await text(".lead")).includes("environ 22 minutes") && (await text(".steps-here")).includes("étape 1 sur 6"), "parcours : durée de l’essentiel et « étape 1 sur 6 »");
  check(await page.locator(".chapters details[open]").count() === 0, "parcours : aucun chapitre ouvert tant que l’essentiel n’est pas lu");
  check(await page.locator(".chapter").count() === 6 && JSON.stringify(await page.locator(".chapter-n").allInnerTexts()) === '["1","2","3","4","5","6"]', "parcours : chapitres numérotés de 1 à 6");
  const b = await page.locator(".course-sum .btn-primary").boundingBox();
  check(!!b && b.y + b.height < 844 - 66, "parcours : le bouton principal est visible sans défiler");
  await go("/apprendre/therapie");
  check(await kicker() === "pour aller plus loin · repères et limites", "leçon hors essentiel : « Pour aller plus loin » et son chapitre");

  // les 6 leçons à la suite, par le bouton de fin
  await setLessons(page, {});
  await go("/apprendre/schema");
  for (let i = 0; i < ESSENTIEL.length; i++) {
    await page.waitForURL(new RegExp(`/apprendre/${ESSENTIEL[i]}$`));
    await page.waitForFunction((n) => (document.querySelector(".lesson-kicker")?.textContent ?? "").includes(`${n} sur 6`), i + 1);
    await finir(page);
    const next = page.locator(".lc-end a.btn-primary");
    if (i < 5) {
      check((await next.getAttribute("href")) === `/apprendre/${ESSENTIEL[i + 1]}`, `essentiel, leçon ${i + 1} sur 6 : propose la ${i + 2}e`);
      await next.click();
    } else {
      const end = await text(".lcard-end");
      check(end.includes("L’essentiel est lu.") && plain(await next.innerText()) === "Choisir mon schéma" && (await next.getAttribute("href")) === "/schemas", "essentiel, 6e leçon : « L’essentiel est lu. », « Choisir mon schéma »");
      check(await page.locator('.lc-end a[href="/apprendre"]:has-text("Pour aller plus loin")').count() === 1, "essentiel, 6e leçon : lien « Pour aller plus loin »");
    }
  }
  await go("/apprendre");
  check(await page.locator(".step.is-done").count() === 6 && (await page.locator(".course-sum .btn-primary").getAttribute("href")) === "/schemas", "essentiel lu : 6 étapes terminées, le bouton mène aux schémas");
  check(await page.locator(".chapters details[open]").count() === 1, "essentiel lu : le chapitre de la suite s’ouvre");
  await go("/");
  check((await text(".next-lesson h2")) === "Choisir un schéma" && (await page.locator(".next-lesson .btn-primary").getAttribute("href")) === "/schemas", "accueil, essentiel lu : propose les schémas");
  check(await page.locator("main a, main button").count() <= 5, "accueil, essentiel lu : 5 choix au plus");

  // une personne déjà avancée : rien n'est perdu, les comptes restent justes
  const avant = lues(["bienvenue", "therapie", "limites", "schema", "origines", "besoins", "quinze"]);
  await setLessons(page, avant);
  await go("/");
  check((await text(".next-meta")).includes("Leçon 3 sur 6") && (await page.locator(".next-lesson .meter").getAttribute("aria-label")) === "2 leçons terminées sur 6", "personne avancée, accueil : 2 leçons sur 6, propose la 3e");
  await go("/apprendre");
  check(await page.locator(".step.is-done").count() === 2 && (await text(".steps-here")).includes("étape 3 sur 6") && await page.locator(".lrow.is-done").count() === 5, "personne avancée, parcours : 2 étapes et 5 autres leçons terminées");
  await go("/mon-espace");
  check(plain(await page.locator("main").innerText()).includes("L’essentiel : 2 leçons sur 6."), "personne avancée, Mon espace : 2 leçons sur 6");
  check(JSON.stringify(await page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:lecons")))) === JSON.stringify(avant), "personne avancée : les données enregistrées sont intactes");
  await setLessons(page, { ...avant, "base-securite-attachement": { pos: 2, at: 5 }, leviers: { pos: 1, at: 2 } });
  await go("/");
  check((await text(".next-meta")).includes("Pour aller plus loin") && (await page.locator(".next-lesson .btn-primary").getAttribute("href")) === "/apprendre/base-securite-attachement", "leçon en cours hors essentiel : l’accueil la reprend d’abord");
  await setLessons(page, lues(ESSENTIEL.filter((i) => i !== "adulte-sain")));
  await go("/apprendre/adulte-sain"); await finir(page);
  check((await text(".lcard-end")).includes("L’essentiel est lu."), "dernière leçon essentielle manquante : « L’essentiel est lu. »");
  await setLessons(page, lues(["schema"]));
  await go("/apprendre/methode"); await finir(page);
  check(!(await text(".lcard-end")).includes("L’essentiel est lu.") && (await page.locator(".lc-end a.btn-primary").getAttribute("href")) === "/apprendre/origines", "6e leçon avec des manques : propose la première non lue");
  await ctx.close();
});

// 2 quinquies. Chaque page de schéma : le premier geste, mot pour mot, avant le besoin, et « Commencer » sans défiler.
task("un geste sur les 15 pages", async (check) => {
  const data = JSON.parse(readFileSync(new URL("../src/data/schemas.generated.json", import.meta.url), "utf8"));
  const list = Array.isArray(data) ? data : data.schemas;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const SEUL = { abandon: "mon ami part mardi", "mefiance-abus": "la personne dont je me méfie" }; // gestes précisés pour se lire seuls
  const bad = [], gardes = [];
  for (const s of list) {
    await page.goto(origin + `/schemas/${s.slug}`, { waitUntil: "networkidle" });
    await page.waitForSelector(".sp-go .btn-primary");
    const r = await page.evaluate(() => {
      const g = document.querySelector(".geste"), besoin = document.querySelector(".sp .lead"), go = document.querySelector(".sp-go .btn-primary");
      const clone = g.querySelector(".geste-t").closest("p").cloneNode(true);
      clone.querySelectorAll(".term-tip").forEach((x) => x.remove()); // l'infobulle des mots expliqués n'est pas le texte
      return {
        h: g.querySelector("h2").textContent, t: clone.querySelector(".geste-t").textContent, x: clone.textContent,
        garde: g.querySelector(".geste-garde")?.textContent ?? "",
        ordre: !!(g.compareDocumentPosition(besoin) & Node.DOCUMENT_POSITION_FOLLOWING),
        bas: go.getBoundingClientRect().bottom, onglets: document.querySelector(".tabbar").getBoundingClientRect().top,
      };
    });
    const name = page.locator(".sp-title h1 .term");
    if (await name.getAttribute("href") !== `/glossaire#s-${s.slug}` || !(await page.locator(".sp-title .term-tip").textContent())?.trim()) bad.push({ slug: s.slug, mot: "définition absente" });
    const step = s.moment.steps[0];
    if (r.h !== "Que faire quand cette pensée revient ?" || plain(r.t) !== plain(step.title) || !(SEUL[s.slug] ? r.x.includes(SEUL[s.slug]) : plain(r.x) === plain(step.title + step.text)) || !r.ordre || r.bas > r.onglets) bad.push({ slug: s.slug, ...r });
    if (r.garde) { gardes.push(s.slug); if (!plain(s.autosoin.moment).toLowerCase().includes(plain(r.garde).toLowerCase())) bad.push({ slug: s.slug, garde: r.garde }); }
  }
  check(list.length === 15 && bad.length === 0, `schémas : ${list.length} pages avec leur premier geste, avant le besoin, « Commencer » sans défiler ${bad.length ? JSON.stringify(bad.slice(0, 2)) : ""}`);
  check(JSON.stringify(gardes) === '["assujettissement","sacrifice-de-soi"]', `schémas : la mise en garde suit le geste ${JSON.stringify(gardes)}`);
  await ctx.close();
});

// 2 ter. « Avancer » : les pages longues se lisent écran par écran, sans sauter une ligne, au doigt comme au clavier.
task("lecture écran par écran", async (check) => {
  for (const [w, h] of [[390, 760], [1366, 625]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const lines = () => page.evaluate(() => {
      const top = document.querySelector(".header").getBoundingClientRect().bottom - 1;
      const bar = document.querySelector(".tabbar").getBoundingClientRect();
      const low = (bar.height ? Math.min(bar.top, innerHeight) : innerHeight) + 1;
      const seen = (window.__seen ??= new Set()), miss = []; let i = 0;
      const w = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT), r = document.createRange();
      while (w.nextNode()) {
        const n = w.currentNode, e = n.parentElement; i++;
        if (!n.textContent.trim() || !e.checkVisibility() || e.closest(".sr-only, svg")) continue;
        r.selectNodeContents(n);
        for (const b of r.getClientRects()) {
          if (b.height < 4 || b.width < 3) continue;
          const id = `${i}:${Math.round(b.top + scrollY)}:${Math.round(b.left)}`;
          if (b.top >= top && b.bottom <= low) seen.add(id); else if (!seen.has(id)) miss.push(n.textContent.trim().slice(0, 30));
        }
      }
      return miss;
    });
    const left = []; let steps = 0;
    for (const r of ["/schemas", "/outils", "/outils/plan", "/outils/dire", "/therapie", "/soutien", "/faire-le-point", "/a-propos"]) {
      await page.goto(origin + r, { waitUntil: "networkidle" });
      let miss = await lines();
      for (let k = 0; k < 60 && (await page.locator(".advance-go.btn-raised").count()); k++) { await page.evaluate(() => document.querySelector(".advance-go.btn-raised")?.click()); await page.waitForTimeout(80); steps++; miss = await lines(); }
      if (miss.length) left.push(`${r} : ${miss.slice(0, 2).join(" / ")}`);
    }
    check(left.length === 0 && steps > 10, `« Avancer », ${w} px : ${steps} écrans, aucune ligne sautée ${JSON.stringify(left)}`);
    await page.goto(origin + "/therapie", { waitUntil: "networkidle" });
    await page.locator("h1").click(); await page.keyboard.press(" "); await page.waitForTimeout(60);
    const y = await page.evaluate(() => scrollY);
    await page.keyboard.press("ArrowLeft"); await page.waitForTimeout(60);
    check(y > 100 && (await page.evaluate(() => scrollY)) < 5, `clavier, ${w} px : Espace avance d’un écran, ← revient`);
    await page.goto(origin + "/outils/plan", { waitUntil: "networkidle" });
    await page.locator("#plan-print .tool-next").click();
    const ta = page.locator("#pl-geste"); await ta.focus(); await page.keyboard.type("a b"); await page.keyboard.press("Enter");
    check((await ta.inputValue()).startsWith("a b") && (await page.locator(".advance").isVisible()) === (w >= 900), `écriture, ${w} px : les touches écrivent, le bouton s’efface sur téléphone`);
    for (const r of ["/", "/aide", "/apprendre/schema"]) { await page.goto(origin + r, { waitUntil: "networkidle" }); if (await page.locator(".advance").isVisible()) check(false, `${r} : pas de bouton « Avancer » ici`); }
    await ctx.close();
  }
});

// Une carte longue se lit avant de poursuivre, même quand les barres prennent de la place.
task("lecture dans les cartes de leçon", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 550 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const next = page.locator(".lesson-next"), previous = page.locator(".lesson-prev");
  const count = () => page.locator(".lcard-count").innerText();
  const y = () => page.evaluate(() => scrollY);
  await page.goto(origin + "/apprendre/schema", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready.then(() => null));
  const first = await count();
  await next.click();
  check(await count() === first && await y() > 0, "leçon : le bouton montre la suite de la même carte");
  const lower = await y();
  if (await count() !== first) { await ctx.close(); return; }
  await previous.click();
  check(await count() === first && await y() < lower, "leçon : le bouton précédent remonte dans la carte");
  await page.locator(".lcard h2").focus();
  await page.keyboard.press("Enter");
  check(await count() === first && await y() > 0, "leçon : Entrée lit la suite depuis le texte");
  const mark = await y();
  const help = await page.locator(".lesson-top .help-pill").boundingBox();
  await page.mouse.click(help.x + help.width / 2, help.y + help.height / 2);
  await page.waitForURL(/\/aide$/);
  await page.waitForSelector("main .sos");
  await page.goBack();
  await page.waitForFunction((y) => !!document.querySelector(".lcard") && Math.abs(scrollY - y) < 3, mark);
  check(await count() === first, "leçon : après l’aide, retour à la même carte et à la même hauteur");
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction((y) => !!document.querySelector(".lcard") && Math.abs(scrollY - y) < 3, mark);
  check(await count() === first, "leçon : après actualisation, la lecture reprend à la même hauteur");

  await page.goto(origin + "/apprendre", { waitUntil: "networkidle" });
  const resume = page.locator(".course-sum .btn-primary");
  check((await resume.innerText()).includes("Reprendre"), "parcours : la première carte partiellement lue peut être reprise");
  await resume.click();
  await page.waitForFunction((y) => !!document.querySelector(".lcard") && Math.abs(scrollY - y) < 3, mark);

  await next.focus();
  for (let k = 0; k < 15 && await count() === first; k++) await page.keyboard.press("Space");
  check(await count() !== first && await y() < 5, "leçon : Espace sur Suivant agit une fois et la carte suivante commence en haut");
  if (await count() !== first) {
    await page.goBack();
    // Le compteur précède le rétablissement du défilement, qui attend les polices et la prochaine image.
    await page.waitForFunction((y) => document.querySelector(".lcard-count")?.textContent?.startsWith("1 ") && scrollY >= y, mark);
    check(await y() >= mark, "leçon : Retour du navigateur retrouve la fin de la carte quittée");
    await page.goForward();
    await page.waitForFunction(() => document.querySelector(".lcard-count")?.textContent?.startsWith("2 "));
    check(await y() < 5, "leçon : Suivant du navigateur rend la place prise sur la carte suivante");
  }

  for (let k = 0; k < 15 && !await page.locator(".quiz-o").count(); k++) await nextCard(page);
  await bottomOfCard(page);
  const question = await count();
  await page.locator(".lcard h2").evaluate((h) => h.focus({ preventScroll: true }));
  for (const key of ["Enter", "Space", "ArrowRight", "PageDown"]) await page.keyboard.press(key);
  check(await count() === question && plain(await next.innerText()) === "Passer", "quiz : les touches de lecture laissent la question et le choix Passer");
  await next.focus();
  await page.keyboard.press("Enter");
  check(await count() !== question, "quiz : Entrée sur Passer active ce choix");
  await bottomOfCard(page);
  const option = page.locator(".quiz-o").first();
  await option.focus();
  await page.keyboard.press("Space");
  check(await option.getAttribute("aria-pressed") === "true" && await page.locator(".quiz-fb-in").count() === 1, "quiz : Espace sur une réponse la sélectionne et affiche l’explication");

  const answered = await count();
  const reminders = await page.evaluate(() => localStorage.getItem("autosoin:v1:rappels"));
  const hasSelection = () => page.evaluate(() => {
    const bookmark = JSON.parse(localStorage.getItem("autosoin:v1:lecons"))?.schema;
    return [history.state, bookmark].some((state) => Object.keys(state ?? {}).some((key) => /answer|picked|choice/i.test(key)));
  });
  check(!(await hasSelection()), "quiz : le choix ne figure ni dans l’historique ni dans le signet");
  const quizHelp = await page.locator(".lesson-top .help-pill").boundingBox();
  await page.mouse.click(quizHelp.x + quizHelp.width / 2, quizHelp.y + quizHelp.height / 2);
  await page.waitForSelector("main .sos");
  await page.goBack();
  await page.waitForSelector(".quiz-fb-in");
  check(await count() === answered && await option.getAttribute("aria-pressed") === "true", "quiz : après l’aide, le choix et l’explication sont encore visibles");
  check(!(await hasSelection()) && await page.evaluate(() => localStorage.getItem("autosoin:v1:rappels")) === reminders, "quiz : le retour ne garde pas le choix dans le signet et ne compte pas une nouvelle réponse");
  await page.reload({ waitUntil: "networkidle" });
  check(await count() === answered && await option.getAttribute("aria-pressed") === "false", "quiz : après actualisation, la carte revient et le choix de l’onglet est effacé");

  await ctx.close();
  const moving = await browser.newContext({ viewport: { width: 320, height: 550 }, reducedMotion: "no-preference" });
  const animated = await moving.newPage();
  await animated.goto(origin + "/apprendre/schema", { waitUntil: "networkidle" });
  await animated.locator(".lesson-next").evaluate((button) => {
    for (let k = 0; k < 4; k++) button.click();
  });
  check((await animated.locator(".lcard-count").innerText()).startsWith("1 "), "leçon : des appuis rapides ne quittent pas la carte pendant le défilement");
  await animated.getByRole("button", { name: "Suivant", exact: true }).click();
  check((await animated.locator(".lcard-count").innerText()).startsWith("2 "), "leçon : la carte suivante s’ouvre quand la fin est visible");
  await moving.close();
});

// 3. Toutes les cartes : chaque leçon, chaque temps de chaque schéma, la fiche, et chaque étape d'animation.
task("toutes les cartes, téléphone", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  let errs = [];
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errs.push(m.text()); });
  page.on("pageerror", (e) => errs.push(e.message));
  let cards = 0, steps = 0, terms = 0, bad = 0;
  for (const r of routes) {
    errs = [];
    await page.goto(origin + r, { waitUntil: "networkidle" });
    let navOk = true, reached = false;
    for (let k = 0; k < 60; k++) {
      await page.waitForSelector(".lcard");
      cards++;
      if (await page.locator(".lcard-end").count()) { reached = true; break; }
      const nav = await page.locator(".lesson-nav").boundingBox();
      if (!nav || nav.y + nav.height > 844 + 1) navOk = false;
      if (await page.locator(".lcard-anim, .lcard-widget .player").count()) {
        const fwd = page.locator('.pc-btn[aria-label="Étape suivante"]');
        for (let j = 0; j < 9 && (await fwd.isEnabled()); j++) { await fwd.click(); steps++; }
      }
      if (await page.locator(".lcard-gate").count()) {
        await bottomOfCard(page);
        if (!(await page.locator(".lesson-next").isDisabled())) { bad++; check(false, `${r} : la carte d’entrée laisse passer sans cocher`); }
        for (const b of await page.locator(".gate .fiche-c").all()) await b.click();
      }
      const lay = await layout(page);
      if (await page.locator(".quiz-o").count()) { await page.locator(".quiz-o").first().click(); lay.bad.push(...(await layout(page)).bad); }
      if (lay.bad.length) { bad++; check(false, `${r} carte ${k + 1} : mise en page ${JSON.stringify(lay.bad.slice(0, 4))}`); }
      const tw = await page.evaluate(() => ({
        n: document.querySelectorAll(".lcard .term").length,
        nested: document.querySelectorAll("a .term, button .term, label .term, summary .term").length,
        dup: (() => { const ids = [...document.querySelectorAll(".lcard .term")].map((b) => b.closest(".term-w")?.querySelector(".term-tip")?.textContent); return ids.length - new Set(ids).size; })(),
        quiz: document.querySelectorAll(".lcard h2 .term, .quiz-q .term").length,  // la question ne souffle pas la réponse
        clip: [...document.querySelectorAll(".lcard .term")].filter((t) => {
          for (let a = t.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a); if (o.overflowX !== "visible" || o.overflowY !== "visible") return true; }
          return false;
        }).length,
      }));
      terms += tw.n;
      if (tw.nested || tw.dup || tw.clip || tw.quiz) { bad++; check(false, `${r} carte ${k + 1} : mot expliqué mal placé ou répété ${JSON.stringify(tw)}`); }
      await nextCard(page);
    }
    if (!reached || !navOk || errs.length) { bad++; check(false, `${r} : ${JSON.stringify({ fin: reached, barre: navOk, errs: errs.slice(0, 3) })}`); }
  }
  check(bad === 0 && (!!SEULES || routes.length >= 24 + 45 + 2), `toutes les cartes : ${routes.length} parcours, ${cards} cartes, ${steps} étapes d’animation, ${terms} mots expliqués, ${bad} problème(s)`);
  await ctx.close();
});

// 3 ter. Les mots posés dans une image peinte ([data-image]) : ni sur Luma, ni sur une marche, ni sur un rond du cercle.
task("scènes peintes", async (check) => {
  let vus = 0; const touche = [];
  for (const [name, w, h, size] of [["petit téléphone", 320, 640], ["petit téléphone, texte agrandi", 320, 568, 1.4], ["téléphone bas", 375, 553], ["téléphone", 390, 844], ["téléphone, texte agrandi", 390, 844, 1.4], ["ordinateur", 1366, 768]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
    if (size) await withTextSize(ctx, size);
    const page = await ctx.newPage();
    for (const [r, scene] of [["/apprendre/cercle", ".cercle"], ["/apprendre/base-autonomie-competence", ".marches"]]) {
      await page.goto(origin + r, { waitUntil: "networkidle" });
      for (let k = 0; k < 20 && !(await page.locator(scene).count()); k++) await nextCard(page);
      const fwd = page.locator('.pc-btn[aria-label="Étape suivante"]');
      for (let j = 0; j < 9; j++) {
        const t = await page.evaluate((scene) => {
          const s = document.querySelector(scene), mot = s.querySelector(".ce-mot span, .ma-mot"); if (!mot) return [];
          const range = document.createRange(); range.selectNodeContents(mot);
          const sur = [];
          for (const m of range.getClientRects()) {
          // un rond : la distance de son centre au mot ; Luma : la moitié du milieu de son image, le reste est vide
          for (const c of s.querySelectorAll(".ce-n .ce-bord")) { const b = c.getBoundingClientRect(), x = (b.left + b.right) / 2, y = (b.top + b.bottom) / 2; if (Math.hypot(Math.max(m.left - x, 0, x - m.right), Math.max(m.top - y, 0, y - m.bottom)) < b.width / 2) sur.push("un rond"); }
          for (const c of s.querySelectorAll(".ma-m, .ma-fig")) { const b = c.getBoundingClientRect(), v = c.matches(".ma-fig") ? b.width / 4 : 0; if (m.right > b.left + v && m.left < b.right - v && m.bottom > b.top && m.top < b.bottom) sur.push(v ? "Luma" : "une marche"); }
          }
          return [[mot.textContent, sur]];
        }, scene);
        vus += t.length; for (const [mot, sur] of t) if (sur.length) touche.push(`${name} : « ${mot} » sur ${sur[0]}`);
        if (!(await fwd.isEnabled())) break;
        await fwd.click(); await page.waitForTimeout(30);
      }
    }
    await ctx.close();
  }
  check(vus >= 6 * 12 && !touche.length, `scènes peintes : ${vus} mots posés dans une image, aucun sur le dessin ${JSON.stringify(touche.slice(0, 6))}`);
});

// 3 (suite). Les mêmes cartes sur ordinateur, sur petit téléphone et avec le texte agrandi : mise en page seulement.
for (const [name, w, h, size] of [["ordinateur", 1366, 768], ["petit téléphone", 320, 640], ["téléphone, texte agrandi", 390, 844, 1.4]]) task(`toutes les cartes, ${name}`, async (check) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
  if (size) await withTextSize(ctx, size);
  const page = await ctx.newPage();
  let n = 0, bad = 0;
  for (const r of routes) {
    await page.goto(origin + r, { waitUntil: "networkidle" });
    for (let k = 0; k < 60; k++) {
      await page.waitForSelector(".lcard"); n++;
      const lay = await layout(page);
      if (await page.locator(".lcard-gate").count()) for (const b of await page.locator(".gate .fiche-c").all()) await b.click();
      if (await page.locator(".quiz-o").count()) { await page.locator(".quiz-o").first().click(); lay.bad.push(...(await layout(page)).bad); }
      if (lay.bad.length) { bad++; check(false, `${name} ${r} carte ${k + 1} : mise en page ${JSON.stringify(lay.bad.slice(0, 4))}`); }
      if (await page.locator(".lcard-end").count()) break;
      await nextCard(page);
    }
  }
  check(bad === 0, `toutes les cartes, ${name} : ${n} cartes, ${bad} problème(s) de mise en page`);
  await ctx.close();
});

// 3 bis. Exercice : à 8 sur 10 avant de commencer, « Suivant » est bloqué et propose la pause.
task("exercice guidé", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(origin + "/outils/imagerie", { waitUntil: "networkidle" });
  check(await page.locator(".lcard h2").innerText() === "À savoir avant d’essayer", "exercice : commence par un avertissement");
  await nextCard(page);
  check((await page.locator(".lc-links a").count()) >= 2, "exercice : puis une carte d’orientation (soutien, numéros)");
  await nextCard(page);
  for (const b of await page.locator(".gate .fiche-c").all()) await b.click();
  await nextCard(page);
  await page.locator(".w-scale input[type=range]").fill("8");
  await bottomOfCard(page);
  check(await page.locator(".lesson-next").isDisabled() && (await page.locator(".lesson-next").innerText()).includes("pause"), "exercice : à 8 sur 10, « Suivant » bloqué, la pause est proposée");
  await page.locator(".w-scale input[type=range]").fill("3");
  check(!(await page.locator(".lesson-next").isDisabled()), "exercice : à 3 sur 10, on peut continuer");
  await nextCard(page);
  await page.goBack();
  const scale = page.locator(".w-scale input[type=range]");
  await scale.fill("7");
  await scale.focus();
  await page.keyboard.press("ArrowRight");
  check(await scale.inputValue() === "8", "exercice : la flèche règle l’échelle quand elle a le focus");
  await bottomOfCard(page);
  const idx = await page.evaluate(() => history.state.idx);
  await page.goForward();
  await page.waitForFunction((idx) => history.state.idx === idx, idx);
  check(await scale.count() === 1 && await page.locator(".lesson-next").isDisabled(), "exercice : Suivant du navigateur respecte aussi la garde devenue active");
  await ctx.close();
});

// 3 ter. Mots expliqués : survol = une phrase simple ; clic = le détail ; retour facile à la lecture.
task("glossaire dans les activités", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  for (const [lesson, widget, count] of [["schema", ".w-lens", 1], ["besoins", ".w-bases", 5], ["quinze", ".w-quinze", 20]]) {
    await page.goto(origin + "/apprendre/" + lesson, { waitUntil: "networkidle" });
    for (let k = 0; k < 12 && !(await page.locator(widget).count()); k++) await nextCard(page);
    const links = page.locator(widget + " a.term");
    const ids = await links.evaluateAll((els) => els.map((el) => el.hash.slice(1)));
    check(ids.length === count && new Set(ids).size === count, `${lesson} : ${count} lien(s) distinct(s) vers le glossaire`);
    const choice = page.locator('.w-lens [role="radio"]').nth(1);
    if (lesson === "schema") await choice.click();
    await links.last().click();
    await page.locator(".gl-item[aria-current] details[open]").waitFor();
    check(await page.locator(".gl-item[aria-current]").getAttribute("id") === ids.at(-1), `${lesson} : la fiche correspond au mot choisi`);
    await page.goBack();
    await page.locator(widget).waitFor();
    if (lesson === "schema") check(await choice.getAttribute("aria-checked") === "true", "Retour : la pensée choisie pour le message reste sélectionnée");
  }
  await ctx.close();
});

task("survol dans une fenêtre étroite", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  for (const route of ["/", "/apprendre/schema", "/schemas/dependance-incompetence"]) {
    await page.goto(origin + route, { waitUntil: "networkidle" });
    const term = page.locator("main .term").first();
    await term.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const before = await term.boundingBox();
    await term.hover();
    const tip = page.locator("main .term-tip").first();
    await tip.waitFor({ state: "visible", timeout: 3000 }).catch(() => {});
    // Laisser passer le repositionnement et le délai de fermeture après une sortie du pointeur.
    await page.waitForTimeout(600);
    const after = await term.boundingBox(), bubble = await tip.boundingBox();
    check(before && after && Math.abs(before.x - after.x) < 1 && Math.abs(before.y - after.y) < 1 &&
      bubble && bubble.x >= 0 && bubble.x + bubble.width <= 360 && await tip.isVisible(),
      `${route} : le mot reste sous la souris et la définition reste visible`);
  }
  await ctx.close();
});

task("accueil et glossaire au toucher", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  for (const returning of [false, true]) {
    await page.goto(origin + "/", { waitUntil: "networkidle" });
    if (returning) {
      await page.evaluate(() => localStorage.setItem("autosoin:v1:lecons", JSON.stringify({ bienvenue: { pos: 5, done: 1, at: 1 } })));
      await page.reload({ waitUntil: "networkidle" });
    }
    const header = page.locator(returning ? ".home-hero" : ".pe");
    check(plain(await header.locator("h1").innerText()) === "Comprendre ses schémas de pensées", "accueil : nom complet");
    if (returning) {
      check(await page.locator(".next-lesson").isVisible() && !await page.locator(".es-scene").count(),
        "accueil : une leçon commencée passe avant l’exemple");
    } else {
      check((await header.innerText()).includes("Luma") && await insideScreen(page, ".es-scene, .pe-sens, .pe-recul, .pe-a .btn"),
        "accueil : exemple et deux actions visibles dès le premier écran à 360 × 640");
    }
    await header.locator(".term").tap();
    await page.waitForURL(/\/glossaire#schema$/);
    const def = page.locator("#schema details[open] p");
    await def.first().waitFor();
    check(await def.count() >= 2 && (await def.first().innerText()).includes("rendez-vous"), "accueil : un toucher ouvre l’exemple du glossaire");
    await page.goBack();
    await header.waitFor();
  }
  await ctx.close();
});

task("accueil, de l’exemple au brouillon", async (check) => {
  for (const [width, height, size] of [[390, 844, 1], [320, 568, 1.4]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: "reduce" });
    if (size > 1) await withTextSize(ctx, size);
    const page = await ctx.newPage();
    await page.goto(origin + "/", { waitUntil: "networkidle" });
    const first = page.locator(".pe .btn-primary");
    check(await insideScreen(page, ".pe-a .btn"), "accueil : les choix tiennent à " + width + " × " + height + ", taille " + size);
    if (size === 1) {
      check(await insideScreen(page, ".pe") && await page.locator(".pe .btn-soft").getAttribute("href") === "/outils/pause",
        "accueil : exercice et pause restent accessibles en un geste");
      await first.tap();
    } else {
      await first.focus();
      await page.keyboard.press("Enter");
    }
    await page.waitForURL(/\/outils\/faits#exercice$/);
    await page.waitForFunction(() => document.activeElement?.id === "exercice");
    const facts = page.locator(".facts");
    check(await insideScreen(page, ".facts") && !await page.locator(".advance").isVisible() &&
      await facts.locator("textarea").evaluateAll((fields) => fields.length === 2 && fields.every((f) => !f.value)),
      "accueil : les champs vides et la commande tiennent ensemble, sans recopier l’exemple");
    await page.setViewportSize({ width: height, height: width });
    await page.waitForTimeout(250);
    check(await insideScreen(page, ".facts") && !await page.locator(".advance").isVisible(),
      "accueil : la comparaison reste entière après rotation à " + height + " × " + width);
    await page.fill("#faits-situation", "La porte est fermée.");
    await page.goto(origin + "/", { waitUntil: "networkidle" });
    const resume = page.getByRole("link", { name: "Reprendre mon exercice" });
    check(await resume.isVisible() && !(await page.locator("main").innerText()).includes("La porte") &&
      !await page.locator(".es-scene").count(), "accueil : reprise du brouillon sans révéler le texte");
    await resume.tap();
    check(await page.locator("#faits-situation").inputValue() === "La porte est fermée." &&
      !await page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:carnet") || "[]").length),
      "accueil : la reprise retrouve le texte sans l’ajouter au carnet");
    await ctx.close();
  }
});

task("mots expliqués et glossaire", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(origin + "/apprendre/therapie", { waitUntil: "networkidle" });
  for (let k = 0; k < 8 && !(await page.locator(".lcard h2").innerText()).includes("Est-ce que ça marche"); k++) await nextCard(page);
  const card = await page.locator(".lcard h2").innerText();
  const term = page.locator(".lcard .term").first();
  check(await term.count() === 1, "mots expliqués : un mot surligné sur la carte");
  await term.hover();
  const tip = page.locator(".lcard .term-tip").first();
  await tip.waitFor({ state: "visible", timeout: 3000 }).catch(() => {});
  const tb = await tip.boundingBox();
  check(await tip.isVisible() && !!tb && tb.x >= 0 && tb.x + tb.width <= 1366, "mots expliqués : au survol, une phrase simple, dans l’écran");
  const tipText = await tip.innerText();
  await term.click();
  const entry = page.locator(".gl-item[aria-current]");
  await entry.locator("details[open] p").first().waitFor();
  check(new URL(page.url()).hash === "#" + await entry.getAttribute("id"), "glossaire : la fiche ouverte correspond à l’adresse");
  check(await entry.locator(".gl-short").innerText() === tipText &&
    (await entry.locator("details p").first().innerText()).length > 10, "mots expliqués : un clic ouvre la définition complète du même mot");
  await page.keyboard.press("Escape");
  await term.waitFor();
  await page.waitForFunction(() => document.activeElement?.classList.contains("term"), null, { timeout: 3000 }).catch(() => {});
  check(await term.evaluate((el) => el === document.activeElement), "mots expliqués : Échap ramène au mot choisi");
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/glossaire#/);
  const id = new URL(page.url()).hash.slice(1);
  await page.waitForFunction((x) => { const el = document.getElementById(x); if (!el) return false; const r = el.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; }, id, { timeout: 4000 }).catch(() => {});
  check(await page.evaluate((x) => { const r = document.getElementById(x)?.getBoundingClientRect(); return !!r && r.top >= 0 && r.top < innerHeight; }, id), `glossaire : arrive sur le mot (#${id})`);
  await page.click(".header .barre-retour");
  await page.waitForURL(/\/apprendre\/therapie$/);
  await page.waitForSelector(".lcard h2");
  check(await page.locator(".lcard h2").innerText() === card, "glossaire : « Retour » ramène à la même carte");
  for (let k = 0; k < 6 && !(await page.locator(".lcard h2").innerText()).includes("Et ce support"); k++) await nextCard(page);
  check(!(await page.locator(".lcard .term").allInnerTexts()).some((t) => /^bases?$/i.test(t)), "mots expliqués : « les idées de base » n’est pas pris pour une des 5 bases");
  await page.goto(origin + "/glossaire", { waitUntil: "networkidle" });
  check(await page.locator(".header .barre-retour").getAttribute("href") === "/", "glossaire ouvert directement : « Retour » mène à l’accueil");
  await page.fill("#gl-q", "CMP");
  check(await page.locator(".gl-item").count() >= 1 && await page.locator("#cmp").isVisible(), "glossaire : la recherche trouve « CMP »");
  await page.goto(origin + "/soutien", { waitUntil: "networkidle" });
  check(await page.locator(".door .term").count() >= 2, "pages : les mots techniques sont aussi surlignés hors des leçons (Soutien)");
  await page.goto(origin + "/aide", { waitUntil: "networkidle" });
  check(await page.locator(".term").count() === 0, "page d’urgence : rien de surligné, rien pour distraire");
  await ctx.close();
});

// 3 quater. Sur téléphone, au clavier : l'infobulle de chaque mot s'ouvre et reste dans l'écran.
task("infobulles au clavier", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(origin + "/apprendre/therapie", { waitUntil: "networkidle" });
  let seen = 0; const bad = [];
  for (let c = 0; c < 8; c++) {
    for (let k = 0; k < 12; k++) {
      await page.keyboard.press("Tab");
      // on laisse l'infobulle se placer (la carte peut encore finir de glisser), comme la verrait la personne
      if (await page.evaluate(() => document.activeElement?.classList.contains("term"))) await page.waitForTimeout(500);
      const r = await page.evaluate(() => {
        const a = document.activeElement;
        if (!a?.classList.contains("term")) return null;
        const tip = a.parentElement.querySelector(".term-tip"), b = tip.getBoundingClientRect();
        return { w: a.textContent, shown: getComputedStyle(tip).display !== "none", l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top) };
      });
      if (r) { seen++; if (!r.shown || r.l < 0 || r.r > 390 || r.t < 0) bad.push(r); }
    }
    await nextCard(page);
  }
  check(seen >= 5 && bad.length === 0, `téléphone, clavier : ${seen} infobulles ouvertes, toutes dans l’écran ${bad.length ? JSON.stringify(bad.slice(0, 3)) : ""}`);
  await ctx.close();
});

// 3 quinquies. Références : chaque citation mène à une fiche qui existe ; chaque fiche est citée ; aller-retour facile.
task("références et citations", async (check) => {
  const { readdirSync, statSync } = await import("node:fs");
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
  const src = fileURLToPath(new URL("../src", import.meta.url));
  const files = walk(src).filter((f) => /\.(ts|tsx)$/.test(f));
  // (les commentaires sont retirés : ils donnent des exemples de balisage, comme [@id])
  const text = files.map((f) => readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")).join("\n");
  const list = readFileSync(path.join(src, "data", "references.list.ts"), "utf8");
  const ids = new Set([...list.matchAll(/\bid: "([^"]+)"/g)].map((m) => m[1]));
  const themes = new Map([...list.matchAll(/\bid: "([^"]+)"[^\n]*?\btheme: "([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const cited = new Set();
  for (const m of text.matchAll(/\[n?@([^\]]+)\]/g)) for (const x of m[1].split(";")) cited.add(x.trim().replace(/^@/, ""));
  for (const m of text.matchAll(/<Cite ids=\{\[([^\]]+)\]\}/g)) for (const x of m[1].matchAll(/"([^"]+)"/g)) cited.add(x[1]);
  const unknown = [...cited].filter((x) => !ids.has(x));
  check(unknown.length === 0, `citations : ${cited.size} sources citées, toutes dans la liste des références${unknown.length ? ` — inconnues : ${unknown.join(", ")}` : ""}`);
  const orphan = [...ids].filter((x) => !cited.has(x) && themes.get(x) !== "lectures");
  check(orphan.length === 0, `références : ${ids.size} fiches, chacune citée au moins une fois (sauf les lectures conseillées)${orphan.length ? ` — jamais citées : ${orphan.join(", ")}` : ""}`);
  const old = files.filter((f) => /\bet coll\.,? (19|20)\d\d/.test(readFileSync(f, "utf8"))).map((f) => path.basename(f));
  check(old.length === 0, `citations : plus aucune au format « et coll., année » ${old.length ? `— reste dans ${old.join(", ")}` : ""}`);

  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(origin + "/references", { waitUntil: "networkidle" });
  const n = await page.locator(".ref").count();
  const badges = await page.locator(".ref .ref-badge").count();
  check(n === ids.size && badges === n, `page Références : ${n} fiches affichées, chacune avec sa pastille de fiabilité`);
  // depuis une carte de leçon : la citation mène à sa fiche, et « Revenir à ma page » ramène à la même carte
  await page.goto(origin + "/apprendre/imagerie", { waitUntil: "networkidle" });
  for (let k = 0; k < 12 && !(await page.locator(".lcard h2").innerText()).includes("Ce qu’on en sait"); k++) await nextCard(page);
  const card = await page.locator(".lcard h2").innerText();
  await page.locator(".lcard details summary").first().click();
  const cite = page.locator(".lcard a.cite").first();
  const href = await cite.getAttribute("href");
  await cite.evaluate((node) => node.addEventListener("click", () => { window.__citationY = scrollY; }, { once: true }));
  await cite.click();
  await page.waitForURL(/\/references#/);
  const yFromCitation = await page.evaluate(() => window.__citationY);
  const id = new URL(page.url()).hash.slice(1);
  await page.waitForFunction((x) => { const el = document.getElementById(x); if (!el) return false; const r = el.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; }, id, { timeout: 4000 }).catch(() => {});
  check(!!href && href.endsWith(`#${id}`) && await page.evaluate((x) => { const r = document.getElementById(x)?.getBoundingClientRect(); return !!r && r.top >= 0 && r.top < innerHeight; }, id), `citation : un clic mène à la fiche (#${id}), visible à l’écran`);
  await page.click(".header .barre-retour");
  await page.waitForURL(/\/apprendre\/imagerie$/);
  await page.waitForSelector(".lcard h2");
  await page.waitForFunction((y) => !!document.querySelector(".lcard details[open]") && Math.abs(scrollY - y) < 3, yFromCitation);
  check(await page.locator(".lcard h2").innerText() === card, "références : « Retour » rend la même carte, le volet et la hauteur de lecture");
  await ctx.close();
});

// Les mesures comprennent la barre du bas et l'en-tête seulement quand il reste fixe.
const insideScreen = (page, selector) => page.evaluate((selector) => {
  const header = document.querySelector("html.is-focus .lesson-top, html:not(.is-focus) .header");
  const bar = document.querySelector("html.is-focus .lesson-nav, html:not(.is-focus) .tabbar").getBoundingClientRect();
  const top = getComputedStyle(header).position === "sticky" ? header.getBoundingClientRect().bottom : 0;
  const bottom = bar.height ? Math.min(bar.top, innerHeight) : innerHeight;
  const rects = Array.from(document.querySelectorAll(selector), (el) => el.getBoundingClientRect());
  return rects.length > 0 && rects.every((r) => r.height > 0 && r.top >= top - 1 && r.bottom <= bottom + 1 && r.left >= -1 && r.right <= innerWidth + 1);
}, selector);

task("outils sur un écran", async (check) => {
  for (const [width, height, size] of [[320, 400], [320, 550], [412, 730], [480, 320], [568, 260], [568, 320], [568, 320, 1.4], [844, 390], [320, 568, 1.4], [390, 844, 1.4], [1366, 625]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: "reduce" });
    if (size) await withTextSize(ctx, size);
    const page = await ctx.newPage();
    await page.goto(origin + "/outils/pause");
    await page.waitForSelector(".pz");
    await page.evaluate(() => document.fonts.ready);
    const misses = [];
    for (const step of [0, 1, 2]) {
      // Ne pas laisser Playwright faire défiler automatiquement la page avant la mesure.
      await page.locator(".pz-steps button").nth(step).evaluate((b) => b.click());
      await page.waitForSelector(`.pz[data-step="${step}"]`);
      await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
      const covered = await page.evaluate(() => [...document.querySelectorAll(".pz button, .pz select, .pz input, .pz label")].some((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 20 && r.height > 20 && !el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      }));
      if (covered || !(await insideScreen(page, ".pz"))) misses.push(step + 1);
    }
    check(!misses.length, `Pause à ${width} × ${height} (×${size ?? 1}) : trois étapes entières, commandes accessibles. Étapes coupées : ${JSON.stringify(misses)}`);
    await ctx.close();
  }
});

task("ancrages doux", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 730 }, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  const wheel = async (delta) => {
    await page.mouse.move(64, 130);
    await page.mouse.wheel(0, delta);
    await page.waitForTimeout(800);
  };
  const overshoot = async (route, selector) => {
    await page.goto(origin + route, { waitUntil: "networkidle" });
    const delta = await page.locator(selector).first().evaluate((el) => {
      const header = document.querySelector("html.is-focus .lesson-top, html:not(.is-focus) .header");
      return Math.round(el.getBoundingClientRect().top - header.getBoundingClientRect().bottom + 25);
    });
    await wheel(delta);
    return delta;
  };
  await overshoot("/outils/pause", ".pz");
  check(await insideScreen(page, ".pz"), "la molette laisse la pause entière entre les barres");
  await page.setViewportSize({ width: 730, height: 412 });
  await page.waitForTimeout(300);
  check(await insideScreen(page, ".pz"), "l’outil déjà aligné reste entier après une rotation");
  const y = await page.evaluate(() => scrollY);
  await wheel(33);
  check(Math.abs(await page.evaluate(() => scrollY) - y - 33) < 3, "un petit mouvement permet de quitter l’outil");
  await page.setViewportSize({ width: 375, height: 553 });
  await overshoot("/apprendre/cercle", ".player");
  check(await insideScreen(page, ".player .stage, .player-controls"), "la scène reste visible avec ses commandes");
  await overshoot("/outils/dire", ".section-head");
  const gap = await page.evaluate(() => document.querySelector(".section-head").getBoundingClientRect().top - document.querySelector(".header").getBoundingClientRect().bottom);
  check(Math.abs(gap - 10) < 3, "le titre de section s’aligne sous la barre");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const delta = await overshoot("/outils/pause", ".pz");
  check(Math.abs(await page.evaluate(() => scrollY) - delta) < 3, "mouvements réduits : aucun déplacement après la molette");
  await ctx.close();
});

// 3 sexies. Respiration guidée : sans son par défaut ; le cercle et le décompte suivent les secondes ;
//           le son ne démarre que s'il a été choisi, et « Arrêter » le coupe.
task("respiration guidée", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { const A = window.AudioContext; window.__actx = []; if (A) window.AudioContext = class extends A { constructor(...a) { super(...a); window.__actx.push(this); } }; });
  const page = await ctx.newPage();
  await page.goto(origin + "/outils/pause", { waitUntil: "networkidle" });
  check((await page.locator('.breath [role="radio"][aria-checked="true"]').innerText()) === "Sans son", "respiration : sans son par défaut");
  await page.click('.breath button:has-text("Commencer")');
  await page.waitForTimeout(300);
  const a = await page.evaluate(() => ({ l: document.querySelector(".breath-l")?.textContent, c: document.querySelector(".breath-count")?.textContent, n: window.__actx.length }));
  check(a.l.startsWith("J’inspire") && a.c === "4" && a.n === 0, `respiration : « J’inspire », décompte à 4, aucun son ${JSON.stringify(a)}`);
  await page.waitForTimeout(1200);
  check((await page.locator(".breath-count").innerText()) === "3", "respiration : le décompte avance chaque seconde");
  await page.click('.breath button:has-text("Arrêter")');
  await page.click('.breath [role="radio"]:has-text("Souffle")');
  await page.click('.breath button:has-text("Commencer")');
  await page.waitForTimeout(300);
  check(await page.evaluate(() => window.__actx.length === 1 && window.__actx[0].state !== "closed"), "respiration : le souffle démarre seulement quand on l’a choisi");
  await page.click('.breath button:has-text("Arrêter")');
  await page.waitForTimeout(900);
  check(await page.evaluate(() => window.__actx[0].state === "closed"), "respiration : « Arrêter » coupe le son");
  await page.locator(".pz-steps button").nth(2).click();
  await page.fill("#pz-geste", "Attendre avant de répondre");
  await page.locator(".pz-nav button").last().click();
  const entry = await page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:carnet")).at(-1));
  check(entry.fait === "Attendre avant de répondre" && entry.emotion === "", "carnet : le geste est enregistré sans inventer une intensité");
  await ctx.close();
});

// 3 septies. Son de la respiration, calculé hors ligne (le navigateur de test est muet) : audible sans être fort,
//            il monte à l'inspiration et redescend à l'expiration, pour « Souffle » comme pour « Musique douce ».
task("son de la respiration (rendu hors ligne)", async (check) => {
  const { build } = createRequire(import.meta.url)("esbuild");
  const out = await build({ entryPoints: [fileURLToPath(new URL("../src/lib/breathSound.ts", import.meta.url))], bundle: true, write: false, format: "iife", globalName: "BreathSound", target: "es2020" });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(origin + "/", { waitUntil: "networkidle" });
  await page.addScriptTag({ content: out.outputFiles[0].text });
  for (const kind of ["souffle", "musique"]) {
    const m = await page.evaluate(async (kind) => {
      const sr = 22050, ctx = new OfflineAudioContext(1, sr * 20, sr);
      const b = window.BreathSound.buildBreath(ctx, kind);
      b.inhaleAt(0, 4); b.exhaleAt(4, 6); b.inhaleAt(10, 4); b.exhaleAt(14, 6);
      const d = (await ctx.startRendering()).getChannelData(0);
      const rms = (a, z) => { let q = 0; for (let i = Math.round(a * sr); i < Math.round(z * sr); i++) q += d[i] * d[i]; return Math.sqrt(q / ((z - a) * sr)); };
      let peak = 0; for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
      return { peak: +peak.toFixed(3), debut: +rms(0, 0.3).toFixed(4), finInspi: +rms(3.5, 4).toFixed(4), finExpi: +rms(9.5, 10).toFixed(4) };
    }, kind);
    check(m.peak > 0.02 && m.peak < 0.35 && m.finInspi > 3 * m.finExpi && m.debut < m.finInspi / 5, `son « ${kind} » : audible sans être fort, monte à l’inspiration et redescend ${JSON.stringify(m)}`);
  }
  await ctx.close();
});

// Les exercices courts se lisent par étape. Les réponses et le temps sont indépendants.
const practiceNames = {
  gestes: "exercices des schémas", semaines: "au fil des semaines", "avec-les-autres": "avec les autres",
  pieges: "pièges à éviter", progres: "signes de progrès",
};
for (const [path, name] of Object.entries(practiceNames)) task(name + " sur un écran", async (check) => {
  const schemas = JSON.parse(readFileSync(new URL("../src/data/schemas.generated.json", import.meta.url), "utf8"));
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, reducedMotion: "reduce" });
  await withTextSize(ctx, 1.4);
  const page = await ctx.newPage();
  const box = page.locator(".practice");
  const rows = () => page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:carnet") || "[]"));
  const misses = [], timers = [], guards = [];
  let count = 0;
  for (const { slug } of schemas) {
    await page.goto(origin + "/schemas/" + slug);
    await page.locator(`.practice-link[href="/outils/${path}/${slug}"]`).tap();
    await box.waitFor();
    for (let i = 0; i < 9; i++) {
      const kind = await box.getAttribute("data-kind");
      const landscape = i % 2 === 1;
      await page.setViewportSize(landscape ? { width: 568, height: 320 } : { width: 320, height: 568 });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok))));
      });
      const covered = await box.evaluate((el) => [...el.querySelectorAll("button, a, input, textarea")].some((b) => {
        const r = b.getBoundingClientRect();
        return !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }));
      if (covered || !(await insideScreen(page, ".practice"))) misses.push([slug, i, kind]);
      count++;
      if (kind === "saved") break;
      if (kind === "guard") {
        guards.push(slug);
        if (!await box.locator('a[href="/aide"]').count()) misses.push([slug, "aide"]);
        await box.locator("button").tap();
      } else if (kind === "review") {
        await box.locator(".practice-save").tap();
      } else {
        const next = box.locator(".practice-next");
        if (kind === "timer") {
          timers.push(await box.locator('[role="timer"]').innerText());
        } else if (kind === "write") {
          await box.locator("textarea").fill("Mon essai " + i);
        } else {
          if (!(await next.isDisabled())) misses.push([slug, "réponse imposée"]);
          await box.locator("[aria-pressed]").first().tap();
        }
        await next.tap();
      }
    }
  }
  check(schemas.length === 15 && !misses.length, `15 exercices à 140 %, ${count} affichages en alternant les orientations. Problèmes : ${JSON.stringify(misses.slice(0, 4))}`);
  if (path === "pieges" || path === "progres") {
    const saved = await rows();
    const type = path === "pieges" ? "piege" : "progres";
    check(saved.length === 15 && new Set(saved.map((r) => r.suivi.slug)).size === 15 &&
      saved.every((r) => r.suivi.type === type && r.suivi.valeurs.choix && !r.suivi.bilan && !r.fait),
      name + " · quinze notes distinctes dans le carnet");
    check(guards.join() === (path === "pieges" ? "mefiance-abus,vulnerabilite,relation-fusionnelle,assujettissement"
      : "mefiance-abus,vulnerabilite,assujettissement"), name + " · aide avant les situations sensibles");
    await ctx.close();
    return;
  }
  if (path === "avec-les-autres") {
    const saved = await rows();
    check(saved.length === 15 && new Set(saved.map((r) => r.suivi.slug)).size === 15 &&
      saved.every((r) => r.suivi.type === "autres" && !r.suite), "quinze préparations distinctes sans discussion inventée");
    check(guards.join() === "mefiance-abus,imperfection-honte,vulnerabilite,relation-fusionnelle,assujettissement",
      "précautions avant les situations sensibles");
    await ctx.close();
    return;
  }
  if (path === "semaines") {
    check(guards.join() === "abandon,mefiance-abus,vulnerabilite,assujettissement", "les précautions restent accessibles avant les essais");
    check(timers.join() === "15:00,30:00,25:00,05:00", "inquiétude, temps pour soi, travail et pause ont chacun leur durée");
    const saved = await rows();
    check(saved.length === 15 && new Set(saved.map((r) => r.suivi.slug)).size === 15 &&
      saved.every((r) => !r.suivi.bilan && r.exercice && !r.fait) && saved[1].suivi.valeurs.apres === "0",
      "le carnet distingue les quinze schémas et garde le zéro choisi");
    await box.locator('a[href*="carnet"]').tap();
    await page.locator("#suivi").waitFor();
    await page.waitForTimeout(200);
    check(await insideScreen(page, "#suivi") && (await page.locator(".week-count").innerText()).includes("1 période terminée"),
      "le suivi tient sur un écran et compte la période déclarée");
    await ctx.close();
    return;
  }
  check(guards.join() === "abandon,mefiance-abus,vulnerabilite,assujettissement,sacrifice-de-soi", "l’aide précède les situations qui demandent de la prudence");
  check(timers.join() === "20:00,00:03,30:00,10:00", "les quatre minuteurs sont facultatifs et durent le temps annoncé");
  const saved = await rows();
  check(saved.length === 15 && new Set(saved.map((r) => r.situation)).size === 15 &&
    saved.every((r) => r.exercice && !r.fait && !r.suite) && saved.at(-1).exercice.includes("0/10"),
    "un enregistrement par exercice, sans action inventée, même pour une intensité nulle");
  await ctx.close();
});

task("avec les autres, préparer puis revenir", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 740 }, hasTouch: true, isMobile: true, reducedMotion: "reduce", acceptDownloads: true });
  const page = await ctx.newPage();
  const box = page.locator(".practice");
  const rows = () => page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:carnet") || "[]"));
  const next = () => box.locator(".practice-next").click();
  const write = async (value) => { await box.locator("textarea").fill(value); await next(); };
  await page.goto(origin + "/outils");
  await page.locator('a[href="/outils/avec-les-autres"]').tap();
  await page.locator(".practice-directory").waitFor();
  check(await page.locator(".practice-directory .tools a").count() === 15, "quinze exercices relationnels depuis les outils");
  await page.locator(".practice-directory summary").first().tap();
  await page.locator('.tools a[href$="/carence-affective"]').tap();
  await box.locator("[aria-pressed]").first().tap();
  await next();
  check(!await box.locator("textarea").inputValue() && await box.locator(".use-example").isVisible(), "la demande reste personnelle");
  await write("Je voudrais discuter un moment.");
  await next();
  await box.locator("input").fill("2024-12-29");
  await box.locator(".practice-save").tap();
  const [prep] = await rows();
  check(prep.suivi.type === "autres" && !prep.suite && !prep.fait, "une préparation ne vaut pas une conversation");
  await box.locator('a[href*="carnet"]').tap();
  await page.locator(".week-entries .social-follow").tap();
  await box.locator("[aria-pressed]").last().tap();
  await next();
  await box.locator("textarea").fill("Je voulais un moment calme.");
  await page.reload({ waitUntil: "networkidle" });
  check(await box.locator("textarea").inputValue() === "Je voulais un moment calme.", "la suite en cours retrouve sa propre préparation");
  await next(); await next(); await next();
  await box.locator("input").fill("2024-12-28");
  check(await box.locator(".practice-save").isDisabled(), "la suite ne peut pas précéder la préparation");
  await box.locator("input").fill("2024-12-30");
  await box.locator(".practice-save").tap();
  await box.locator('a[href*="carnet"]').tap();
  await page.locator(".week-entries").waitFor();
  const data = await rows();
  check(data.length === 2 && data[1].suivi.origine === prep.id && data[1].suivi.lundi === "2024-12-30" &&
    data[0].suivi.lundi === "2024-12-23" && !/échange/.test(await page.locator(".week-count").innerText()),
    "les dates traversent la semaine, attendre ne compte pas comme un échange");
  await page.locator(".week-entries .social-follow").tap();
  await box.locator("[aria-pressed]").first().tap();
  await next();
  check((await box.locator("h2").innerText()).includes("accueilli ma demande"), "la question correspond au geste choisi");
  await write("Mon amie a proposé de me rappeler.");
  await next(); await next();
  await box.locator(".practice-save").tap();
  await box.locator('a[href*="carnet"]').tap();
  await page.locator(".week-entries").waitFor();
  check((await rows()).length === 2 && (await page.locator(".week-count").innerText()).includes("1 échange"),
    "la correction modifie la suite existante et le compteur");
  const [csv] = await Promise.all([page.waitForEvent("download"), page.click("text=Exporter (.csv)")]);
  const exported = readFileSync(await csv.path(), "utf8");
  check(exported.includes('"Préparation"') && exported.includes('"Suite"') && exported.includes("Mon amie a proposé"), "le CSV distingue la préparation et la suite");
  await page.locator('.week-history a[href$="/rendez-vous"]').tap();
  await page.locator(".appointment-reader summary").tap();
  await page.locator(".appointment-reader select").selectOption(prep.id);
  check((await page.locator(".appointment-reader").innerText()).includes("discuter un moment") && !await box.locator("textarea").inputValue(),
    "consulter une note ne la recopie pas sur la fiche");
  await write("Ma question pour la séance.");
  await next(); await next(); await next();
  await page.evaluate(() => { window.print = () => { document.documentElement.dataset.impression = "oui"; }; });
  await page.locator(".appointment-print").tap();
  await page.waitForSelector('html[data-impression="oui"]');
  await page.emulateMedia({ media: "print" });
  const paper = await page.locator("body").innerText();
  check(paper.includes("Ma question pour la séance.") && !paper.includes("discuter un moment") && !paper.includes("Mon amie a proposé") && !paper.includes("Exemple"),
    "seuls les mots choisis apparaissent à l’impression");
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
  await box.locator(".practice-save").tap();
  await page.goto(origin + "/mon-espace");
  const [backup] = await Promise.all([page.waitForEvent("download"), page.click("text=Télécharger ma sauvegarde")]);
  await page.click("text=Effacer mes données"); await page.click("text=Oui, tout effacer");
  await page.setInputFiles("#me-file", { name: "ma-copie.json", mimeType: "application/json", buffer: readFileSync(await backup.path()) });
  await page.click("text=Oui, reprendre ce fichier");
  const restored = await rows();
  check(restored.length === 3 && restored[1].suivi.origine === restored[0].id && restored[2].rendezVous && restored[2].exercice.includes("Ma question"),
    "copie et restauration du lien entre les deux notes et de la fiche");
  await page.goto(origin + "/outils/avec-les-autres");
  await page.locator(".preparations summary").tap();
  const list = await page.locator(".preparations").innerText();
  check(list.includes("29/12/2024") && list.includes("30/12/2024") && !list.includes("discuter un moment"),
    "la liste affiche les dates liées sans dévoiler mes réponses");
  await page.locator(".preparations .social-follow").tap();
  await box.waitFor();
  check((await page.locator(".week-entries").innerText()).includes("discuter un moment") &&
    await box.locator('[aria-pressed="true"]').innerText() === "J’en ai parlé", "retour direct à la bonne préparation après restauration");
  await ctx.close();
});

task("pièges et signes, carnet et corrections", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 680 }, hasTouch: true, isMobile: true,
    reducedMotion: "reduce", acceptDownloads: true, timezoneId: "Europe/Paris" });
  const page = await ctx.newPage();
  const box = page.locator(".practice");
  const field = box.locator("textarea");
  const next = () => box.locator(".practice-next").tap();
  const choose = async (n) => { await box.locator("[aria-pressed]").nth(n).tap(); await next(); };
  const rows = () => page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:carnet") || "[]"));
  const save = async (date) => {
    await box.locator("input").fill(date);
    await box.locator(".practice-save").tap();
    await box.locator('a[href*="carnet"]').tap();
    await page.locator(".week-entries").waitFor();
  };
  for (const name of ["progres", "pieges"]) {
    await page.goto(origin + "/outils");
    await page.locator(`a[href="/outils/${name}"]`).tap();
    await page.locator(".practice-directory").waitFor();
    check(await page.locator(".practice-directory .tools a").count() === 15, name + " · quinze exercices depuis les outils");
  }
  await page.locator(".practice-directory summary").nth(1).tap();
  await page.locator('.tools a[href$="/pieges/echec"]').tap();
  await choose(1);
  await field.fill("Une erreur dans le total.");
  await page.reload();
  check(await field.inputValue() === "Une erreur dans le total.", "le brouillon du piège survit au rechargement");
  await next();
  check(!await field.inputValue() && await box.locator(".use-example").isVisible(), "la proposition de geste reste facultative");
  await box.locator(".use-example").tap();
  const idea = await field.inputValue();
  await next();
  await box.locator("input").fill("2099-12-30");
  check(await box.locator(".practice-save").isDisabled(), "date future refusée");
  await save("2024-12-29");
  const [trap] = await rows();
  check(idea.includes("étape") && trap.suivi.valeurs.essai === idea && !trap.fait, "le geste proposé reste une intention");
  await page.locator('.week-history a[href="/outils/progres/echec"]').tap();
  await choose(2);
  check(!await field.inputValue() && !(await box.locator("h2").innerText()).includes("réussi"), "aucun progrès imposé");
  await next(); await next();
  await save("2024-12-30");
  const entries = page.locator(".week-entries");
  const [before, unsure] = await rows();
  check(before.suivi.lundi === "2024-12-23" && unsure.suivi.lundi === "2024-12-30" &&
    (await entries.innerText()).includes("Aucun signe clair") && !(await page.locator(".week-count").innerText()).includes("réussite"),
    "un doute ne crée ni signe ni réussite dans le calendrier");
  await page.locator(".marker-history summary").tap();
  check((await page.locator(".marker-history").innerText()).includes("Une erreur dans le total."), "le même schéma retrouve les observations des semaines précédentes");
  await entries.locator(".marker-edit").tap();
  await choose(1);
  await field.fill("J’ai repris mon calcul.");
  await next(); await next();
  await save("2024-12-31");
  const corrected = await rows();
  check(corrected.length === 2 && corrected[1].id === unsure.id && corrected[1].date === "2024-12-31" &&
    (await entries.innerText()).includes("Signe de progrès") && !JSON.stringify(corrected).includes("Pas de signe clair"),
    "la correction remplace la bonne observation et garde sa date choisie");
  const [csv] = await Promise.all([page.waitForEvent("download"), page.click("text=Exporter (.csv)")]);
  const content = readFileSync(await csv.path(), "utf8");
  check(content.includes('"Piège repéré"') && content.includes('"Signe de progrès"') && content.includes("J’ai repris mon calcul."), "le CSV distingue les deux types de notes");
  await page.locator('.week-card a[href*="/bilan/"]').tap();
  check((await entries.innerText()).includes("J’ai repris mon calcul.") && !(await entries.innerText()).includes("Une erreur dans le total."), "le bilan reprend uniquement la semaine choisie");
  await page.goto(origin + "/mon-espace");
  const [backup] = await Promise.all([page.waitForEvent("download"), page.click("text=Télécharger ma sauvegarde")]);
  await page.click("text=Effacer mes données"); await page.click("text=Oui, tout effacer");
  await page.setInputFiles("#me-file", { name: "repères.json", mimeType: "application/json", buffer: readFileSync(await backup.path()) });
  await page.click("text=Oui, reprendre ce fichier");
  const restored = await rows();
  check(restored.length === 2 && restored[0].suivi.type === "piege" && restored[0].suivi.valeurs.essai === idea &&
    restored[1].suivi.type === "progres" && restored[1].suivi.valeurs.fait === "J’ai repris mon calcul.",
    "restauration du piège, de la proposition et du changement observé");
  await ctx.close();
});

task("au fil des semaines, historique et bilan", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 740 }, reducedMotion: "reduce",
    timezoneId: "Europe/Paris", acceptDownloads: true, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const box = page.locator(".practice");
  const rows = () => page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:carnet") || "[]"));
  const next = () => box.locator(".practice-next").click();
  const write = async (value) => { await box.locator("textarea").fill(value); await next(); };
  const save = async () => {
    await box.locator(".practice-save").click();
    await box.locator('a[href*="carnet"]').click();
    await page.locator("#suivi").waitFor();
  };
  await page.goto(origin + "/outils");
  await page.locator('a[href="/outils/semaines"]').click();
  await page.locator(".practice-directory").waitFor();
  check(await page.locator(".practice-directory .tools a").count() === 15, "quinze exercices depuis la rubrique de la semaine");
  for (const [d, mot] of [["2024-12-29", "Fierté"], ["2024-12-30", "Joie"], ["2025-01-05", "Calme"], ["2025-01-05", "Surprise"]]) {
    await page.goto(origin + "/outils/semaines/controle-emotionnel");
    await write(mot);
    const date = box.locator("input");
    await date.fill("2099-12-12");
    check(await box.locator(".practice-save").isDisabled(), "date future refusée");
    await date.fill(d);
    await save();
  }
  const issues = await layout(page);
  check(!issues.bad.length && await insideScreen(page, "#suivi") && !await page.locator(".advance").isVisible(),
    "la semaine et ses commandes restent visibles avec des notes " + JSON.stringify(issues.bad.slice(0, 3)));
  for (const [width, height] of [[730, 365], [390, 740]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    check(await insideScreen(page, "#suivi"), `après rotation, calendrier entier à ${width} × ${height}`);
  }
  const week = page.locator("#suivi select").last();
  check(await week.inputValue() === "2024-12-30" && await page.locator(".week-count [data-filled]").count() === 2 &&
    await page.locator(".week-entries dd").count() === 3, "trois notes sur deux jours de la même semaine à cheval sur deux années");
  await week.selectOption("2024-12-23");
  check((await page.locator(".week-entries dd").innerText()).includes("Fierté"), "le dimanche reste dans la semaine précédente");
  await week.selectOption("2024-12-30");
  const bilan = page.locator('#suivi a[href*="/bilan/"]');
  await bilan.click();
  await write("J’ai écrit trois mots.");
  await page.reload();
  await next();
  await next();
  await write("Écrire mardi soir.");
  await save();
  const id = (await rows()).at(-1).id;
  await bilan.click();
  check(await box.locator("textarea").inputValue() === "J’ai écrit trois mots.", "le bilan peut être complété");
  await write("J’ai relu mes trois mots.");
  await next(); await next(); await next();
  await save();
  const data = await rows();
  check(data.length === 5 && data.at(-1).id === id && data.at(-1).suivi.valeurs.suite === "Écrire mardi soir." &&
    data.at(-1).exercice.includes("relu") && (await page.locator(".week-count").innerText()).includes("3 notes"),
    "un seul bilan par semaine, exclu du nombre de notes");
  await page.locator('.week-history a[href*="plan?"]').click();
  await page.getByText("Reprendre le geste de mon dernier bilan").click();
  check(await page.inputValue("#pl-geste") === "Écrire mardi soir.", "reprise volontaire du prochain geste dans le plan");
  await page.goto(origin + "/outils/semaines/manque-d-autocontrole");
  await write("Lire un article.");
  await next();
  await box.locator(".timer-switch").click();
  await page.reload();
  check((await box.locator('[role="timer"]').innerText()).startsWith("0"), "la reprise conserve la pause de cinq minutes");
  await next();
  await box.locator("[aria-pressed]").last().click();
  await next();
  await save();
  check((await page.locator(".week-count").innerText()).includes("0 période"), "le minuteur seul ne valide aucune période");
  const [csv] = await Promise.all([page.waitForEvent("download"), page.click("text=Exporter (.csv)")]);
  const exported = readFileSync(await csv.path(), "utf8");
  check(exported.includes("Semaine du") && exported.includes('"2024-12-30";"Bilan"') && exported.includes("Écrire mardi soir."), "le CSV distingue la semaine et le bilan");
  await page.goto(origin + "/mon-espace");
  const [backup] = await Promise.all([page.waitForEvent("download"), page.click("text=Télécharger ma sauvegarde")]);
  await page.click("text=Effacer mes données"); await page.click("text=Oui, tout effacer");
  await page.setInputFiles("#me-file", { name: "ma-copie.json", mimeType: "application/json", buffer: readFileSync(await backup.path()) });
  await page.click("text=Oui, reprendre ce fichier");
  const restored = await rows();
  check(restored.length === 6 && restored[4].suivi.valeurs.suite === "Écrire mardi soir." && restored[1].suivi.lundi === "2024-12-30",
    "les semaines et le bilan survivent à la sauvegarde et à la restauration");
  await ctx.close();
});

task("exercices des schémas, brouillon et minuteur", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 640 }, reducedMotion: "reduce", acceptDownloads: true });
  const page = await ctx.newPage();
  await page.clock.install();
  const open = (slug) => page.goto(origin + "/outils/gestes/" + slug, { waitUntil: "networkidle" });
  const next = page.locator(".practice-next");
  await page.goto(origin + "/outils");
  await page.locator('a[href="/outils/gestes"]').click();
  await page.locator(".practice-directory summary").first().click();
  await page.locator('a[href$="/gestes/carence-affective"]').click();
  await page.locator(".practice-options button").last().click();
  await next.click();
  const input = page.locator(".practice textarea");
  check(!(await input.inputValue()) && /marcher/.test(await input.getAttribute("placeholder")) && await next.isDisabled(), "l’exemple suit le besoin choisi, sans remplir la réponse");
  await page.locator(".use-example").click();
  await input.fill("Veux-tu faire un tour avec moi ?");
  await open("abandon");
  await page.locator(".practice button").click();
  await page.locator(".practice-options button").first().click();
  await next.click();
  await page.locator(".timer-switch").click();
  await page.clock.fastForward(62000);
  await page.locator(".timer-switch").click();
  const timer = page.locator('[role="timer"]');
  const held = await timer.innerText();
  await page.clock.fastForward(60000);
  check(held.startsWith("18:") && (await timer.innerText()) === held, "le minuteur s’arrête pendant la pause");
  await page.reload({ waitUntil: "networkidle" });
  await page.locator(".practice button").click();
  check((await timer.innerText()) === held, "le décompte en pause survit au rechargement");
  await page.locator(".timer-switch").click();
  await page.clock.fastForward(20 * 60000);
  check((await timer.innerText()) === "00:00", "le temps écoulé n’impose aucune action");
  await page.locator(".timer-reset").click();
  check((await timer.innerText()) === "20:00", "remise à zéro du minuteur");
  await page.getByText("Effacer le brouillon", { exact: true }).click();
  await page.getByText("Oui, effacer le brouillon", { exact: true }).click();
  await open("carence-affective");
  check((await input.inputValue()) === "Veux-tu faire un tour avec moi ?", "un autre exercice a gardé ses mots et son étape");
  await next.click();
  await input.fill("Téléphoner à un ami.");
  await next.click();
  check((await page.locator(".practice-review").innerText()).includes("Téléphoner à un ami.") &&
    !await page.evaluate(() => localStorage.getItem("autosoin:v1:carnet")), "la relecture seule ne remplit pas le carnet");
  await page.locator(".practice-save").click();
  await page.locator('.practice a[href*="carnet"]').click();
  await page.locator("#carnet-liste").waitFor();
  const [csv] = await Promise.all([page.waitForEvent("download"), page.click("text=Exporter (.csv)")]);
  const exported = readFileSync(await csv.path(), "utf8");
  check(exported.includes("Mes réponses à l’exercice") && exported.includes("Téléphoner à un ami."), "le CSV garde les réponses dans une colonne distincte");
  await page.goto(origin + "/mon-espace");
  const [backup] = await Promise.all([page.waitForEvent("download"), page.click("text=Télécharger ma sauvegarde")]);
  await page.click("text=Effacer mes données"); await page.click("text=Oui, tout effacer");
  await page.setInputFiles("#me-file", { name: "ancienne-copie.json", mimeType: "application/json", buffer: readFileSync(await backup.path()) });
  await page.click("text=Oui, reprendre ce fichier");
  check((await page.locator(".me-carnet .practice-entry").innerText()).includes("Téléphoner à un ami."), "une sauvegarde restaure les réponses à l’exercice");
  await ctx.close();
});

task("faits, pensées et suite de la discussion", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, reducedMotion: "reduce", acceptDownloads: true });
  await withTextSize(ctx, 1.4);
  const page = await ctx.newPage();
  const tmp = mkdtempSync(path.join(tmpdir(), "autosoin-"));
  await page.goto(origin + "/outils", { waitUntil: "networkidle" });
  await page.locator('a[href="/outils/faits"]').tap();
  const action = page.locator(".facts .pz-nav button");
  const rows = () => page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:carnet") || "[]"));
  check(await action.isDisabled(), "les exemples ne remplissent pas le carnet");
  await page.locator("#faits-avant").tap();
  await page.waitForTimeout(120);
  check(await insideScreen(page, ".facts"), "Avant : les deux champs tiennent ensemble avec le texte à 140 %");
  await page.fill("#faits-situation", "Mon amie n’a pas répondu.");
  await page.fill("#faits-pensee", "Je crois qu’elle m’en veut.");
  await page.locator(".subhero a.term").tap();
  await page.locator("#interpretation details[open]").waitFor();
  await page.goBack();
  await page.locator("#faits-pensee").waitFor();
  await page.reload({ waitUntil: "networkidle" });
  check(await page.locator("#faits-situation").inputValue() === "Mon amie n’a pas répondu." && !(await rows()).length, "un brouillon reste disponible après le glossaire et une actualisation");
  await action.tap();
  await page.waitForSelector("#faits-suite");
  await page.setViewportSize({ width: 568, height: 320 });
  await page.waitForTimeout(200);
  check(await insideScreen(page, ".facts") && await page.locator("#faits-pensee").inputValue() === "Je crois qu’elle m’en veut.", "Après : la pensée de départ et la suite tiennent ensemble en paysage");
  await page.fill("#faits-suite", "Elle m’a écrit après sa réunion.");
  await action.tap();
  await page.locator(".facts a").tap();
  await page.locator("#carnet-liste").waitFor();
  const saved = await rows();
  check(saved.length === 1 && saved[0].situation === "Mon amie n’a pas répondu." && saved[0].voix === "Je crois qu’elle m’en veut." && saved[0].suite === "Elle m’a écrit après sa réunion." && saved[0].fait === "", "carnet : le fait, la pensée et la suite sont distincts");
  await page.goto(origin + "/outils/faits", { waitUntil: "networkidle" });
  check(await page.locator("#faits-situation").inputValue() === "" && await action.isDisabled(), "la situation enregistrée ne laisse aucun brouillon");
  await page.fill("#faits-situation", "Autre situation");
  await page.getByText("Effacer le brouillon", { exact: true }).click();
  await page.getByText("Oui, effacer le brouillon", { exact: true }).click();
  check(await page.locator("#faits-situation").inputValue() === "" && (await rows()).length === 1, "effacer un brouillon préserve les situations du carnet");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + "/outils/dire", { waitUntil: "networkidle" });
  for (let i = 0; i < 2; i++) await page.locator(".dire-panel .tool-next").click();
  await page.locator("#m-dire-chef-2").fill("Phrase préparée seulement");
  await page.fill("#dire-suite", "Nous reparlerons du dossier lundi.");
  await page.locator("#dire-proche").click();
  check(await page.locator("#dire-suite").inputValue() === "", "la discussion avec un proche a son propre brouillon");
  await page.locator("#dire-chef").click();
  await page.locator(".dire-outcome button").click();
  const all = await rows();
  check(all.length === 2 && all[1].suite === "Nous reparlerons du dossier lundi." && !JSON.stringify(all).includes("Phrase préparée") && await page.locator(".dire-outcome button").isDisabled(), "seul le résultat saisi passe dans le carnet, une seule fois");
  await page.goto(origin + "/outils/carnet", { waitUntil: "networkidle" });
  const [csv] = await Promise.all([page.waitForEvent("download"), page.click("text=Exporter (.csv)")]);
  const pathCSV = path.join(tmp, "carnet.csv");
  await csv.saveAs(pathCSV);
  const text = readFileSync(pathCSV, "utf8");
  check(text.includes("Ce qui s’est passé ensuite") && text.includes(all[0].suite) && text.includes(all[1].suite), "CSV : les deux résultats sont dans la dernière colonne");
  await page.goto(origin + "/mon-espace", { waitUntil: "networkidle" });
  const [backup] = await Promise.all([page.waitForEvent("download"), page.click("text=Télécharger ma sauvegarde")]);
  const file = path.join(tmp, "sauvegarde.json");
  await backup.saveAs(file);
  await page.click("text=Effacer mes données"); await page.click("text=Oui, tout effacer");
  await page.setInputFiles("#me-file", file);
  await page.click("text=Oui, reprendre ce fichier");
  const restored = await rows();
  check(restored.length === 2 && restored.every((r, i) => r.suite === all[i].suite), "sauvegarde : les deux résultats restent lisibles après restauration");
  await ctx.close();
});

task("commandes de lecture et boutons du carnet", async (check) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem("autosoin:v1:carnet", JSON.stringify([
    { id: "1", date: "2026-01-05", situation: "Le bus arrive.", emotion: "", voix: "", base: "", fait: "", adulte: "" },
  ])));
  await page.goto(origin + "/outils/carnet", { waitUntil: "networkidle" });
  for (const [width, height] of [[414, 864], [320, 568], [360, 640], [844, 390], [900, 620], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    const actions = page.locator("#carnet-liste .row.noprint button");
    await actions.last().evaluate((el) => el.scrollIntoView({ block: "end", behavior: "instant" }));
    await page.locator(".advance-up").waitFor();
    if (width === 414) {
      const before = await actions.last().boundingBox();
      await Promise.all([page.waitForEvent("download"), actions.first().tap()]);
      await page.locator("#carnet-liste [role=status]").waitFor();
      const after = await actions.last().boundingBox();
      check(Math.abs(after.y - before.y) < 1, "carnet : le message d’export ne déplace pas Imprimer");
    }
    const visible = await actions.evaluateAll((els) => els.length === 3 && els.every((el) => {
      const r = el.getBoundingClientRect();
      return [r.left + 8, r.right - 8].every((x) => [r.top + 8, r.bottom - 8].every((y) => el.contains(document.elementFromPoint(x, y))));
    }));
    const errors = await page.evaluate(readingControls);
    check(visible && !errors.length && await page.locator(".advance-go").isVisible(),
      `carnet, ${width} px : Exporter, PDF, Imprimer et les deux flèches restent accessibles ${errors.join(", ")}`);
  }
  await withTextSize(ctx, 1.4);
  await page.reload({ waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  const errors = await page.evaluate(readingControls);
  check(!errors.length && await page.locator(".advance-up").isVisible(),
    "ordinateur à 140 % : les liens du pied de page restent hors de la marge de lecture " + errors.join(", "));
  await ctx.close();
});

task("en-tête mobile au défilement", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 730 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(origin + "/outils/carnet", { waitUntil: "networkidle" });
  const marge = () => page.locator(".header .lx-touche:visible").evaluateAll((boutons) =>
    boutons.length ? Math.min(...boutons.map((b) => b.getBoundingClientRect().top)) : 0);
  const avant = await marge();
  await page.mouse.wheel(0, 360);
  await page.waitForFunction(() => scrollY > 100);
  const pendant = await marge();
  // Quand la barre d’adresse se replie, la hauteur disponible augmente.
  await page.setViewportSize({ width: 412, height: 850 });
  check(avant >= 8 && pendant === avant && await marge() === avant,
    "carnet : l’espace au-dessus des boutons reste visible quand on descend");
  await ctx.close();
});

// 4. Carnet, sauvegarde, restauration, effacement.
task("carnet et sauvegarde", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const tmp = mkdtempSync(path.join(tmpdir(), "autosoin-"));
  await page.goto(origin + "/outils/carnet", { waitUntil: "networkidle" });
  check(await page.locator("button[type=submit]").isDisabled(), "carnet : ajout impossible sans situation");
  await page.locator(".carnet-form .tool-next").click();
  await page.fill("#cn-sit", "Mon collègue ne répond pas");
  await page.locator(".carnet-form .tool-next").click();
  await page.fill("#cn-emo", "Inquiétude");
  await page.locator(".carnet-form .tool-next").click();
  await page.locator("#cn-lvl").fill("6");
  await page.click("button[type=submit]");
  const rows = await page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:carnet") || "[]"));
  check(rows.length === 1 && rows[0].emotion === "Inquiétude : 6", "carnet : ligne enregistrée");
  const [csv] = await Promise.all([page.waitForEvent("download"), page.click("text=Exporter (.csv)")]);
  await csv.saveAs(path.join(tmp, "carnet.csv"));
  check(readFileSync(path.join(tmp, "carnet.csv"), "utf8").includes("Inquiétude : 6"), "carnet : export CSV");

  await page.goto(origin + "/mon-espace", { waitUntil: "networkidle" });
  const [bk] = await Promise.all([page.waitForEvent("download"), page.click("text=Télécharger ma sauvegarde")]);
  const file = path.join(tmp, "sauvegarde.json");
  await bk.saveAs(file);
  check(JSON.parse(readFileSync(file, "utf8")).data.carnet.length === 1, "Mon espace : sauvegarde JSON");
  await page.click("text=Effacer mes données"); await page.click("text=Oui, tout effacer");
  check((await page.evaluate(() => localStorage.getItem("autosoin:v1:carnet"))) === null, "Mon espace : effacement");
  await page.setInputFiles("#me-file", file);
  check(await page.locator(".resume-cmp").waitFor({ state: "visible", timeout: 4000 }).then(() => true, () => false), "Mon espace : le contenu du fichier s’affiche avant de reprendre");
  await page.click("text=Oui, reprendre ce fichier");
  check((await page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:carnet")).length)) === 1, "Mon espace : restauration");
  const bad = path.join(tmp, "autre.json"); writeFileSync(bad, JSON.stringify({ app: "autre", version: 1, data: {} }));
  await page.setInputFiles("#me-file", bad);
  check(await page.locator("text=ne vient pas de ce site").waitFor({ state: "visible", timeout: 4000 }).then(() => true, () => false), "Mon espace : un fichier étranger est refusé");
  await ctx.close();
});

task("modèles sur papier et carnet PDF", async (check) => {
  const { PDFDocument } = await import("pdf-lib");
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, reducedMotion: "reduce", acceptDownloads: true });
  await withTextSize(ctx, 1.4);
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.print = () => {
      window.sheet = document.querySelector("[data-print-target]")?.textContent;
      window.dispatchEvent(new Event("afterprint"));
    };
  });
  const download = async (target) => {
    const [file] = await Promise.all([page.waitForEvent("download"), page.locator(target + " .paper-pdf").click()]);
    const pdf = await PDFDocument.load(readFileSync(await file.path()));
    return pdf.getPageCount();
  };
  const rows = () => page.evaluate(() => JSON.parse(localStorage.getItem("autosoin:v1:carnet") || "[]"));
  const modal = page.locator(".paper-modal");
  await page.goto(origin + "/outils/gestes/carence-affective");
  await page.locator(".practice [aria-pressed]").first().tap();
  await page.locator(".practice-next").tap();
  const field = page.locator(".practice textarea");
  await field.fill("Brouillon privé");
  await page.locator(".paper-trigger").tap();
  await modal.locator(".paper-print").tap();
  await page.waitForFunction(() => window.sheet);
  const sheet = await page.evaluate(() => window.sheet);
  check(sheet.includes("Demander du soutien") && !sheet.includes("Brouillon privé"), "fiche à imprimer sans le brouillon");
  check(await download(".paper-modal") === 1 && !(await rows()).length, "fiche A4 unique, sans inscription automatique au carnet");
  await page.keyboard.press("Escape");
  check(await field.inputValue() === "Brouillon privé", "retour à la même étape sans perdre le brouillon");
  await page.locator(".paper-trigger").tap();
  const seen = new Set();
  for (let i = 0; i < 6 && await modal.locator(".paper-next").count(); i++) {
    for (const n of await modal.locator('.paper-line[aria-hidden="false"] b span').allTextContents()) seen.add(n);
    await modal.locator(".paper-next").tap();
  }
  check(seen.size === 3, "les trois exemples se lisent à 140 %");
  await page.setViewportSize({ width: 568, height: 320 });
  await modal.locator("input").fill("2099-01-02");
  check(await modal.locator(".paper-save").isDisabled(), "date future refusée");
  await modal.locator("input").fill("2025-01-02");
  await modal.locator(".paper-save").tap();
  await modal.locator("a").tap();
  await page.locator(".week-entries").waitFor();
  const notes = await rows();
  check(notes.length === 1 && notes[0].date === "2025-01-02" && notes[0].suivi.type === "papier" &&
    !Object.keys(notes[0].suivi.valeurs).length && !JSON.stringify(notes).includes("Brouillon") &&
    (await page.locator(".week-entries").innerText()).includes("Demander du soutien"), "suivi papier daté dans la semaine choisie, sans réponse");
  check(await download(".carnet-files") === 1, "les notes personnelles ont leur propre PDF");
  await page.goto(origin + "/outils");
  await page.locator("#documents summary").tap();
  check(await download(".paper-book") === 78, "couverture, sommaire, exemple de Luma et 75 exercices");
  await page.locator(".paper-book select").selectOption("abandon");
  check(await download(".paper-book") === 5, "un seul schéma donne cinq fiches");
  await ctx.close();
});

task("outils et fiches à emporter", async (check) => {
  const { PDFDocument, PDFArray, PDFDict, PDFName } = await import("pdf-lib");
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, reducedMotion: "reduce", acceptDownloads: true });
  await withTextSize(ctx, 1.4);
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.print = () => {
      window.sheet = document.querySelector("[data-print-target]")?.textContent;
      const sheets = [...document.querySelectorAll("[data-print-target] .paper-page svg")];
      window.bookPages = sheets.map((sheet, i) => ({
        numbered: sheet.lastElementChild && [...sheet.querySelectorAll("text")].at(-1)?.textContent === (i + 1) + " / " + sheets.length,
        labels: [...sheet.querySelectorAll("a")].map((link) => link.getAttribute("aria-label")),
        links: [...sheet.querySelectorAll("a")].map((link) => {
          const id = link.getAttribute("href").slice(1);
          return document.getElementById(id) ? Number(id.split("-").at(-1)) : 0;
        }),
      }));
      window.dispatchEvent(new Event("afterprint"));
    };
  });
  const print = async (target) => {
    await page.evaluate(() => { window.sheet = ""; });
    await page.locator(target + " .paper-print").tap();
    await page.waitForFunction(() => window.sheet);
    return page.evaluate(() => window.sheet);
  };
  const book = page.locator(".tool-book select");
  await page.goto(origin + "/outils#documents");
  const collections = [
    ["", 16, "Les 14 modèles de base"], ["memos", 17, "Mes cartes-mémo"], ["plans", 17, "Mes plans de la semaine"],
    ["cahier", 78, "Mon cahier d’exercices"], ["outils-complets", 46, "Tous les outils"],
    ["outils-et-exercices", 124, "Outils et exercices"], ["pause", 1],
  ];
  for (const [choice, count, title] of collections) {
    const target = choice === "cahier" ? ".paper-book" : ".tool-book";
    await page.locator(target + " select").selectOption(choice === "cahier" ? "" : choice);
    const [file] = await Promise.all([page.waitForEvent("download"), page.locator(target + " .paper-pdf").tap()]);
    const pdf = await PDFDocument.load(readFileSync(await file.path()));
    check(pdf.getPageCount() === count && pdf.getPages().every((p) => p.getHeight() === 842 && p.getWidth() === 595),
      "fiches A4 · " + (choice || "modèles de base") + " · " + count);
    if (title) {
      const printed = await print(target);
      const sheets = await page.evaluate(() => window.bookPages);
      const opening = count === 124 ? 4 : 2;
      check(sheets.length === count && sheets.every((s) => s.numbered) && pdf.getTitle() === title &&
        printed.includes(title) && printed.includes("SOMMAIRE") && printed.includes("Luma") === (count === 124 || count === 78) &&
        (await page.locator(target + " .book-choice label").innerText()).includes(count + " pages"),
        title + " · impression groupée et numérotation continue · " + count + " pages");
      const refs = pdf.getPages().map((p) => p.ref.toString());
      const links = pdf.getPages().map((p) => {
        const list = p.node.lookup(PDFName.of("Annots"), PDFArray);
        return list.asArray().map((ref) => {
          const target = pdf.context.lookup(ref, PDFDict).lookup(PDFName.of("Dest"), PDFArray);
          return refs.indexOf(target.get(0).toString()) + 1;
        });
      });
      check(pdf.catalog.has(PDFName.of("Outlines")) && links.every((targets, i) => targets.length &&
        !targets.includes(0) && targets.join() === sheets[i].links.join()), "signets et liens internes PDF et impression · " + count);
      const reached = links.slice(1, opening).flat().filter((n) => n > opening);
      check(reached.length === count - opening && links.slice(opening).every((targets, i) => {
        const toc = opening === 2 || i < 14 ? 2 : i < 44 ? 3 : 4;
        return targets.length === 1 && targets[0] === toc && links[toc - 1].includes(i + opening + 1);
      }), "chaque fiche accessible depuis le sommaire, avec retour à la bonne rubrique · " + title);
      if (count === 17) {
        const lines = await page.evaluate(() => window.bookPages[1].labels);
        check(lines.length === 15 && new Set(lines).size === 15 && lines.every((name) => name && printed.includes(name)) &&
          printed.includes(choice === "memos" ? "Exemple de pensée" : "Exemple de geste"), title + " · les quinze exemples du sommaire");
      }
    } else {
      check(!pdf.catalog.has(PDFName.of("Outlines")), "la fiche isolée garde son format sans couverture");
    }
  }
  const missed = [];
  for (const id of await book.locator("optgroup option").evaluateAll((options) => options.map((o) => o.value))) {
    await book.selectOption(id);
    await page.locator(".tool-book .paper-trigger").tap();
    const modal = page.locator(".paper-modal");
    const seen = new Set();
    for (let i = 0; i < 10 && await modal.locator(".paper-next").count(); i++) {
      const current = await modal.evaluate((d) => {
        const nav = d.querySelector(".paper-nav").getBoundingClientRect();
        const lines = [...d.querySelectorAll('.paper-line[aria-hidden="false"]')];
        return {
          cut: d.scrollWidth > d.clientWidth + 1 || d.scrollHeight > d.clientHeight + 1 ||
            lines.some((l) => l.getBoundingClientRect().bottom > nav.top + 1),
          ids: lines.map((l) => l.textContent), total: d.querySelectorAll(".paper-line").length,
        };
      });
      if (current.cut) missed.push(id);
      current.ids.forEach((v) => seen.add(v));
      await modal.locator(".paper-next").tap();
      if (!await modal.locator(".paper-next").count() && seen.size !== current.total) missed.push(id);
    }
    if (!await modal.locator(".paper-save").isVisible()) missed.push(id);
    await page.keyboard.press("Escape");
  }
  check(!missed.length && !await page.evaluate(() => localStorage.getItem("autosoin:v1:carnet")),
    "modèles complets à 140 %, sans inscrire une lecture au carnet " + missed.join(", "));
  for (const [path, code, id, container] of [["carte-memo", "memo", "cm", ".cm-form"], ["plan", "plan", "pl", "#plan-print"]]) {
    await page.goto(origin + "/outils/" + path);
    await page.selectOption("#" + id + "-schema", "abandon");
    await page.locator(container + " .tool-next").tap();
    const field = page.locator(container + " .tool-current textarea");
    await field.fill("Exemple personnel confidentiel");
    await page.locator(container + " .paper-trigger").tap();
    const empty = await print(".paper-modal");
    check(empty.includes("Abandon") && !empty.includes("confidentiel"), code + " · exemple du schéma choisi sans la saisie privée");
    await page.keyboard.press("Escape");
    check(await field.inputValue() === "Exemple personnel confidentiel" && (await print(container)).includes("confidentiel"),
      code + " · saisie retrouvée et impression personnelle distincte");
  }
  await ctx.close();
});

task("formulaires et carte retournée sur un écran", async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, reducedMotion: "reduce" });
  await withTextSize(ctx, 1.4);
  const page = await ctx.newPage();
  const misses = [];
  let count = 0;
  for (const route of ["carte-memo", "plan", "dire", "carnet"]) {
    await page.goto(origin + "/outils/" + route);
    await page.locator(".tool-fields").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const element of await page.locator(".tool-fields").all()) {
      const tool = await element.getAttribute("data-tool");
      const selector = '[data-tool="' + tool + '"]';
      for (let i = 0; i < 10; i++) {
        await page.setViewportSize(i % 2 ? { width: 568, height: 320 } : { width: 320, height: 568 });
        await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
        await element.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
        if (!await insideScreen(page, selector) || !await element.locator(".tool-current").isVisible()) misses.push([tool, i]);
        count++;
        if (await element.locator("#cn-sit").isVisible()) {
          check(await element.locator(".tool-next").isDisabled(), "le carnet attend la situation avant les champs facultatifs");
          await element.locator("#cn-sit").fill("Mon bus est en retard.");
        }
        if (!await element.locator(".tool-next").count()) break;
        await element.locator(".tool-next").tap();
      }
    }
    if (route === "carte-memo") {
      await page.locator("#cm-phrase").fill("Je prends le temps. ".repeat(30) + "Dernier mot.");
      await page.locator(".flip-btn").tap();
      await page.locator(".flip-next").waitFor();
      const last = await page.locator(".flip-next").evaluate((b) => {
        const dl = document.querySelector(".flip-back dl");
        return { width: dl.scrollWidth, visible: dl.clientWidth, enabled: !b.disabled };
      });
      check(last.enabled && last.width > last.visible && await insideScreen(page, ".flip"), "une phrase longue reste accessible au verso");
    }
  }
  check(count === 26 && !misses.length, "26 étapes des outils entre les barres, à 140 % " + JSON.stringify(misses));
  await ctx.close();
});

// Exécution : les plus longues d'abord, CONC à la fois ; les résultats s'affichent dans l'ordre de déclaration.
const CONC = Math.max(1, Number(process.env.E2E_CONCURRENCY) || 4);
const order = tasks.map((_, i) => i).sort((a, b) => (/cartes/.test(tasks[b].name) - /cartes/.test(tasks[a].name)) || (/pages/.test(tasks[b].name) - /pages/.test(tasks[a].name)));
const results = [];
const t0 = Date.now();
let next = 0;
await Promise.all(Array.from({ length: CONC }, async () => {
  while (next < order.length) {
    const i = order[next++]; const t = tasks[i]; const lines = []; const start = Date.now();
    const check = (cond, msg) => { if (!cond) failures++; lines.push((cond ? "✔ " : "✗ ") + msg); };
    try { await t.fn(check); } catch (e) { failures++; lines.push(`✗ ${t.name} : arrêt sur erreur — ${String(e.message || e).split("\n")[0]}`); }
    results[i] = lines;
    process.stderr.write(`· ${t.name} : ${Math.round((Date.now() - start) / 1000)} s\n`);
  }
}));
for (const lines of results) for (const l of lines) console.log(l);

await browser.close(); server.close();
console.log(`\n${failures ? `${failures} échec(s)` : "Tout est vert."} (${Math.round((Date.now() - t0) / 60000)} min)`);
process.exit(failures ? 1 : 0);
