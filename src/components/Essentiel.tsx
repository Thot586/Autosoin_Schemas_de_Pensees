import { useLayoutEffect, useRef, useState } from "react";
import { Term } from "./ui";
import { Icon } from "./Icon";
import { Link, href } from "../lib/router";
import { ESSENTIELLES, MINUTES_ESSENTIEL } from "../learn/lessons";

// Lors d’une reprise, laisser la première place à ce qui est en cours.
export function Introduction() {
  return (
    <>
      <h1>Comprendre ses schémas de pensées</h1>
      <p className="lead">Un <Term id="schema">schéma de pensées</Term> donne le même sens à différentes situations.</p>
    </>
  );
}

// Une scène quotidienne, puis la même pensée à une autre occasion.
function Exemple() {
  return (
    <div className="es">
      <div className="es-scene">
        <img className="pe-img" src={href("/img/luma-0.webp")} width={1080} height={810}
          alt="Luma regarde son téléphone avec inquiétude." fetchPriority="high" />
        <div className="es-voix">
          <p>Une amie tarde à répondre.</p>
          <p className="es-pensee">Luma se dit
            <strong>« Elle ne veut plus me voir. »</strong>
          </p>
        </div>
      </div>
    </div>
  );
}

export function PremierEcran() {
  // À fort grossissement, avancer les choix dans l’ordre de lecture et de tabulation.
  const ref = useRef<HTMLElement>(null);
  const [place, setPlace] = useState<"titre" | "scene" | "fin">("fin");
  useLayoutEffect(() => {
    const intro = ref.current;
    const bar = document.querySelector<HTMLElement>(".tabbar");
    const top = document.querySelector<HTMLElement>(".header");
    if (!intro || !bar || !top) return;
    const measure = () => {
      const style = getComputedStyle(intro);
      const height = (selector: string) => intro.querySelector(selector)!.getBoundingClientRect().height;
      const nav = getComputedStyle(bar).position === "fixed" ? bar.getBoundingClientRect().height : 0;
      const padding = intro.getBoundingClientRect().top - intro.parentElement!.getBoundingClientRect().top;
      const available = innerHeight - nav - top.getBoundingClientRect().height - padding - 4;
      const scene = height("h1") + height(".es") + height(".pe-a") + 2 * parseFloat(style.rowGap);
      if (intro.getBoundingClientRect().height <= available) setPlace("fin");
      else if (style.gridTemplateAreas === "none" && scene <= available) setPlace("scene");
      else setPlace("titre");
    };
    const observer = new ResizeObserver(measure);
    for (const el of [intro, top, bar]) observer.observe(el);
    window.addEventListener("resize", measure);
    measure();
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); };
  }, []);
  const actions = (
    <div key="choix" className="pe-a">
      <Link to="/outils/faits#exercice" className="lx-touche lx-touche--pleine btn btn-primary btn-lg">
        <span>Distinguer fait et pensée</span><Icon name="arrowRight" size={22} />
      </Link>
      <Link to="/outils/pause" className="lx-touche btn btn-soft"><Icon name="wind" size={21} /><span>Faire une pause</span></Link>
    </div>
  );
  return (
    <header ref={ref} className="pe" data-choix={place}>
      <h1>Comprendre ses <span>schémas de pensées</span></h1>
      {place === "titre" && actions}
      <Exemple />
      {place === "scene" && actions}
      <div className="pe-sens">
        <p>Si son amie annule une sortie, Luma craint aussi un rejet.</p>
        <p>Cette façon de penser qui revient, c’est un <Term id="schema">schéma de pensées</Term>.</p>
      </div>
      <div className="pe-recul">
        <p>Que sait Luma au juste ?</p>
        <strong>« Mon amie n’a pas répondu. J’ignore pourquoi. »</strong>
      </div>
      {place === "fin" && actions}
    </header>
  );
}

export function PourContinuer() {
  return (
    <section className="es-suite" aria-labelledby="suite-h">
      <p className="es-paper"><b>Un carnet et un stylo suffisent.</b> Vous pouvez garder le modèle à l’écran et écrire sur papier. Rangez vos notes dans un endroit privé.</p>
      <h2 id="suite-h">Pour mieux comprendre mes réactions</h2>
      <div className="es-choix">
        <Link to="/schemas" className="lx-carte lx-carte--touche act-card">
          <span className="act-ic"><Icon name="layers" size={25} /></span>
          <span className="act-t"><b>Reconnaître une pensée qui revient</b><span>15 schémas de pensées, classés par besoin</span></span>
          <Icon name="chevronRight" className="act-go" size={23} />
        </Link>
        <Link to="/apprendre" className="lx-carte lx-carte--touche act-card">
          <span className="act-ic"><Icon name="route" size={25} /></span>
          <span className="act-t"><b>Suivre le parcours</b><span>{ESSENTIELLES.length} leçons, {MINUTES_ESSENTIEL} minutes</span></span>
          <Icon name="chevronRight" className="act-go" size={23} />
        </Link>
      </div>
      <p className="es-note">Luma et son histoire sont inventées. Ce guide peut vous aider avant ou pendant une thérapie. Il ne remplace pas une consultation.</p>
    </section>
  );
}
