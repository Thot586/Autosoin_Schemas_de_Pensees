import type { IconName } from "./components/Icon";

/** Quatre onglets, toujours les mêmes, au même endroit (barre du bas sur téléphone, en-tête sur ordinateur).
 *  `short` : le nom dans la barre du bas, où un onglet ne fait que 78 px de large sur un petit téléphone. */
export const TABS: { to: string; label: string; short?: string; icon: IconName; match: (p: string) => boolean }[] = [
  { to: "/", label: "Accueil", icon: "home", match: (p) => p === "/" },
  { to: "/apprendre", label: "Mon parcours", short: "Parcours", icon: "route", match: (p) => p === "/apprendre" || p.startsWith("/apprendre/") || p === "/therapie" || p === "/rappel" },
  { to: "/schemas", label: "Mes schémas", short: "Schémas", icon: "layers", match: (p) => p === "/schemas" || p.startsWith("/schemas/") || p === "/faire-le-point" },
  { to: "/outils", label: "Mes outils", short: "Outils", icon: "sliders", match: (p) => p === "/outils" || p.startsWith("/outils/") || p === "/mon-espace" },
];

/** La page parente, pour « Retour ». Quelques pages ne sont pas rangées sous leur parente par leur adresse. */
const PARENTS: Record<string, string> = { "/soutien": "/aide", "/therapie": "/soutien", "/faire-le-point": "/schemas", "/mon-espace": "/outils" };
export function parentOf(path: string): string | null {
  if (path === "/") return null;
  if (path.startsWith("/outils/pieges/")) return "/outils/pieges";
  if (path.startsWith("/outils/progres/")) return "/outils/progres";
  if (path.startsWith("/outils/avec-les-autres/")) return "/outils/avec-les-autres";
  if (path.startsWith("/outils/gestes/")) return "/outils/gestes";
  if (path.startsWith("/outils/semaines/")) return path.includes("/bilan/") ? path.split("/bilan/")[0] : "/outils/semaines";
  return PARENTS[path] ?? (path.lastIndexOf("/") > 0 ? path.slice(0, path.indexOf("/", 1)) : "/");
}

/** Le menu : ce qui sert moins souvent, rangé en trois groupes, puis « À propos » seul. */
export type MenuLink = { to: string; label: string; icon: IconName };
export const MENU_GROUPS: { title: string; links: MenuLink[] }[] = [
  {
    title: "Mes affaires",
    links: [
      { to: "/rappel", label: "Mon rappel du jour", icon: "star" },
      { to: "/mon-espace", label: "Mon espace (mes notes, sauvegarde)", icon: "user" },
      { to: "/outils/continuer?reprendre", label: "Reprendre depuis un autre appareil", icon: "replay" },
    ],
  },
  {
    title: "Comprendre",
    links: [
      { to: "/therapie", label: "La thérapie des schémas", icon: "book" },
      { to: "/glossaire", label: "Glossaire", icon: "text" },
      { to: "/references", label: "Les références (sources)", icon: "external" },
    ],
  },
  {
    title: "Être accompagné",
    links: [
      { to: "/faire-le-point", label: "Faire le point avec un professionnel", icon: "chat" },
      { to: "/outils/rendez-vous", label: "Préparer mon rendez-vous", icon: "pencil" },
      { to: "/soutien", label: "Où trouver un soutien", icon: "users" },
    ],
  },
];
export const MENU_END: MenuLink = { to: "/a-propos", label: "À propos, limites et données", icon: "info" };
/** Tous les liens du menu, dans l'ordre. */
export const MENU: MenuLink[] = [...MENU_GROUPS.flatMap((g) => g.links), MENU_END];
