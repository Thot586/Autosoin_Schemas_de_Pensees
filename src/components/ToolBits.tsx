import type { ReactNode } from "react";
import { Link } from "../lib/router";
import { Icon } from "./Icon";

export function ToolHead({ title, lead, children }: { title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <header className="parthero tone-brand subhero">
      <div className="wrap">
        <nav aria-label="Fil d’Ariane" className="crumbs"><Link to="/outils">Mes outils</Link><Icon name="chevronRight" size={14} /><span aria-current="page">{title}</span></nav>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
