"use client";
import Footer from "./components/footer";
import About from "./about/section";
import CaseStack, { showProject } from "./components/case-stack";
import Credentials from "./credentials/section";
import Activities from "./activities/section";
import { sections } from "./components/sections";
import { finishTransition } from "../lib/view-transition";
import { useLayoutEffect, useState } from "react";
import { useGlobal } from "../context-providers/global-provider";
import MobileNav from "./components/mobile-nav";
import TopNav from "./components/top-nav";
import FrontPage, { NameLines } from "./components/front-page";

const content = { About, Projects: CaseStack, Credentials, Activities };

// Replay on a fresh page load, not when returning from a project.
let firstVisit = true;

function Opening() {
    const [visible, setVisible] = useState(false);

    useLayoutEffect(() => {
        if (
            !firstVisit ||
            (location.hash && location.hash !== "#top") ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
            return;
        setVisible(true);
    }, []);

    useLayoutEffect(() => {
        if (!visible) return;
        firstVisit = false;
        const brand = document.querySelector<HTMLElement>(".home .brand")!;
        const title = document.querySelector<SVGSVGElement>(".opening .type")!;
        const width = title.clientWidth * Number(getComputedStyle(title).getPropertyValue("--intro-size"));
        const cx = document.documentElement.clientWidth / 2;
        const cy = window.innerHeight / 2;

        // Measure the navbar destinations first. The live canvas keeps blinking in flight.
        function flyIn(element: Element, isLogo: boolean) {
            const box = element.getBoundingClientRect();
            const scale = Math.min(1.55, Math.max(1, (cy - width * 0.166 - 20) / box.height));
            const direction = isLogo ? 1 : -1;
            const left = box.left + box.width / 2;
            const top = box.top + box.height / 2;
            const x = cx - direction * (width * 0.36 - (box.width * scale) / 2) - left;
            const y =
                cy +
                direction * Math.min(cy - (box.height * scale) / 2 - 6, width * 0.166 + (box.height * scale) / 2 + 16) -
                top;
            const start = { translate: `${x}px ${y}px`, scale: String(scale), color: "#aaa7db", opacity: 1 };
            // Round the left edge of the title before moving across the navbar.
            const edge = Math.max(box.width / 2 + 3, cx - width * 0.36 - box.width * 0.7) - left;
            const path = isLogo
                ? [
                      {
                          translate: `${edge}px ${cy - top}px`,
                          scale: "0.85",
                          offset: 0.645,
                          easing: "cubic-bezier(.2,0,.4,1)",
                      },
                      { translate: `${edge * 0.78}px 0px`, offset: 0.78, easing: "cubic-bezier(.22,.6,.3,1)" },
                  ]
                : [];
            return element.animate(
                [
                    { ...start, opacity: 0, scale: "1", easing: "ease-out" },
                    { ...start, offset: 0.22 },
                    {
                        ...start,
                        offset: isLogo ? 0.49 : 0.55,
                        easing: isLogo ? "cubic-bezier(.5,0,.75,.5)" : "cubic-bezier(.6,0,.2,1)",
                    },
                    ...path,
                    { translate: "0px 0px", scale: "1" },
                ],
                { duration: isLogo ? 1750 : 1830, fill: "backwards" }
            );
        }
        const logo = flyIn(brand.querySelector("svg")!, true);
        const orb = flyIn(brand.querySelector("[data-slot='live-orb']")!, false);
        const timer = window.setTimeout(() => setVisible(false), 2300);
        return () => {
            logo.cancel();
            orb.cancel();
            window.clearTimeout(timer);
        };
    }, [visible]);

    if (!visible) return null;
    return (
        <div className="opening" aria-hidden="true">
            <svg viewBox="0 0 1000 265" className="type">
                <g className="opening-outline">
                    <NameLines />
                </g>
                <g className="opening-fill">
                    <NameLines />
                </g>
            </svg>
        </div>
    );
}

export default function Home() {
    const { t, isLight, isMobile, toggleTheme } = useGlobal();
    const ready = isMobile !== null;
    useLayoutEffect(() => {
        if (!ready) return;
        const target = document.getElementById(location.hash.slice(1));
        target?.scrollIntoView({ behavior: "instant" });
        if (target?.matches(".cases article")) showProject(target.id);
        finishTransition();
    }, [ready]);
    if (isMobile === null) return null;
    const Nav = isMobile ? MobileNav : TopNav;
    return (
        <div className={`home bg-background text-foreground ${isLight ? "light" : "dark"}`}>
            <Opening />
            <Nav isLight={isLight} toggleTheme={toggleTheme} />
            <main id="top">
                <FrontPage />
                {sections.map((label, i) => {
                    const Section = content[label];
                    const id = label.toLowerCase();
                    return (
                        <section key={id} id={id} aria-labelledby={id + "-title"} className={"folio chapter " + id}>
                            <header className="section-title">
                                <span aria-hidden="true">0{i + 1}</span>
                                <h2 id={id + "-title"}>{t(label === "About" ? "About me" : label)}</h2>
                            </header>
                            <Section />
                        </section>
                    );
                })}
                <Footer />
            </main>
        </div>
    );
}
