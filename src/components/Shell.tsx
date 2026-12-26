import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "../lib/router";
import { Icon, BrandMark } from "./Icon";
import { Sheet } from "./Sheet";
import { Settings } from "./Settings";
import { MENU_END, MENU_GROUPS, TABS, type MenuLink } from "../nav";
import { prefs } from "../lib/state";
import { Advance } from "./Advance";
import { GlossaryProvider } from "./Glossary";
import { META } from "../data/meta";

function MenuItem({ m, path }: { m: MenuLink; path: string }) {
  return <li><Link to={m.to} aria-current={path === m.to ? "page" : undefined}><Icon name={m.icon} size={22} /><span>{m.label}</span></Link></li>;
}

/**
 * L'en-tête se retire quand la personne descend et revient dès qu'elle remonte : tout l'écran sert à lire.
 * Il reste en haut de page, quand le focus est dedans, quand un volet est ouvert, et à chaque changement de page.
 * État posé sur <html data-entete="visible|cachee"> : la ligne de lecture et le calcul d'« Avancer » s'y fient.
 */
function useEnteteRetractable(path: string) {
  useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector<HTMLElement>(".header");
    let last = window.scrollY, raf = 0;
    const set = (v: "visible" | "cachee") => { if (root.dataset.entete !== v) root.dataset.entete = v; };
    set("visible");
    root.dataset.defile = window.scrollY > 8 ? "oui" : "non";
    const read = () => {
      raf = 0;
      const y = window.scrollY, d = y - last;
      root.dataset.defile = y > 8 ? "oui" : "non";
      const keep = y < 120 || !!header?.contains(document.activeElement) || root.classList.contains("is-locked") || !!document.querySelector("dialog[open]");
      if (keep) { set("visible"); last = y; return; }
      if (d > 6) { set("cachee"); last = y; } else if (d < -6) { set("visible"); last = y; }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
    const onFocus = () => set("visible");
    window.addEventListener("scroll", onScroll, { passive: true });
    header?.addEventListener("focusin", onFocus);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); header?.removeEventListener("focusin", onFocus); };
  }, [path]);
}

function MenuSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { path } = useLocation();
  useEffect(() => { if (open) onClose(); /* fermer à la navigation */ // eslint-disable-next-line
  }, [path]);
  return (
    <Sheet open={open} onClose={onClose} label="Menu" side="right" className="menu-sheet">
      <nav className="menu" aria-label="Menu">
        {MENU_GROUPS.map((g) => (
          <section key={g.title} className="menu-group" aria-labelledby={`menu-${g.title}`}>
            <h2 className="menu-h" id={`menu-${g.title}`}>{g.title}</h2>
            <ul className="menu-links">{g.links.map((m) => <MenuItem key={m.to} m={m} path={path} />)}</ul>
          </section>
        ))}
        <ul className="menu-links menu-end"><MenuItem m={MENU_END} path={path} /></ul>
        <Settings />
      </nav>
    </Sheet>
  );
}

function Header() {
  const [menu, setMenu] = useState(false);
  const { path } = useLocation();
  useEnteteRetractable(path);
  return (
    <>
    <header className="lx-bande lx-bande--haut header">
      <div className="header-in wrap-wide">
        <Link to="/" className="brand" aria-label="Comprendre ses schémas, accueil">
          <BrandMark size={30} />
          <span className="brand-t">Comprendre ses schémas</span>
        </Link>
        <nav className="nav" aria-label="Navigation principale">
          {TABS.map((t) => {
            const on = t.match(path);
            return <Link key={t.to} to={t.to} className={`lx-touche lx-touche--sombre nav-btn ${on ? "is-active" : ""}`} aria-current={on ? "page" : undefined}>{t.label}</Link>;
          })}
        </nav>
        <div className="header-end">
          <Link to="/aide" className={`lx-touche lx-touche--petite help-pill ${path === "/aide" ? "is-here" : ""}`} aria-label="Aide : numéros d’urgence et soutien">
            <Icon name="heart" size={18} /><span>Aide</span>
          </Link>
          <button type="button" className="lx-touche lx-touche--sombre icon-btn" onClick={() => setMenu(true)} aria-label="Menu et réglages" aria-haspopup="dialog"><Icon name="menu" size={24} /></button>
        </div>
      </div>
    </header>
    {/* hors de l’en-tête : le volet ne prend pas les couleurs de la bande sombre */}
    <MenuSheet open={menu} onClose={() => setMenu(false)} />
    </>
  );
}

function TabBar() {
  const { path } = useLocation();
  return (
    <nav className="lx-socle tabbar" aria-label="Navigation principale">
      {TABS.map((t) => {
        const on = t.match(path);
        return (
          <Link key={t.to} to={t.to} className={`tab-item ${on ? "is-on" : ""}`} aria-current={on ? "page" : undefined}>
            <span className="tab-ic"><Icon name={t.icon} size={24} /></span>
            <span className="tab-l">{t.short ?? t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Footer() {
  return (
    <footer className="lx-bande lx-bande--bas footer">
      <div className="wrap-wide footer-grid">
        <div className="footer-credits">
          <img className="footer-logo" src={`${__BASE__}img/crr-logo.png`} alt="Centre Ressource de Réhabilitation psychosociale (CRR)" width="114" height="65" loading="lazy" />
          <p className="small">{META.credit}</p>
          <p className="small muted">D’après J. Young, J. Klosko et M. Weishaar.</p>
        </div>
        <div className="footer-note">
          <p className="small"><Icon name="lock" size={14} /> Mes réponses restent sur cet appareil. Pas de compte, pas de cookie de suivi, pas de statistiques.</p>
          <p className="small muted">Ce support ne remplace pas un suivi avec un professionnel formé. En urgence : 3114, 15 ou 112.</p>
          {META.statut && <p className="small"><span className="lx-plaque status-tag">{META.statut}</span></p>}
        </div>
        <ul className="footer-links">
          <li><Link to="/aide">Besoin d’aide ?</Link></li>
          <li><Link to="/therapie">La thérapie des schémas</Link></li>
          <li><Link to="/mon-espace">Mon espace</Link></li>
          <li><Link to="/glossaire">Les mots du support</Link></li>
          <li><Link to="/references">Les références</Link></li>
          <li><Link to="/a-propos">À propos, limites et données</Link></li>
        </ul>
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  prefs.use();
  return (
    <GlossaryProvider>
      <a href="#contenu" className="skip-link" onClick={(e) => { e.preventDefault(); const m = document.getElementById("contenu"); m?.focus(); m?.scrollIntoView(); }}>Aller au contenu</a>
      <Header />
      <main id="contenu" tabIndex={-1}>{children}</main>
      <Footer />
      <Advance />
      <TabBar />
    </GlossaryProvider>
  );
}
