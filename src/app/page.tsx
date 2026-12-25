"use client";
import Footer, { StarDivider } from "./components/footer";
import About from "./about/section";
import CaseStack, { showProject } from "./components/case-stack";
import Credentials from "./credentials/section";
import Activities from "./activities/section";
import { sections, useSmoothScroll } from "./components/sections";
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
            !["/", "/home"].includes(location.pathname.toLowerCase()) ||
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
            const scale = Math.min(isLogo ? 1.85 : 1.5, Math.max(1, (cy - width * 0.166 - 20) / box.height));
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
                { duration: isLogo ? 1420 : 1480, fill: "backwards" }
            );
        }
        const logo = flyIn(brand.querySelector(".orbit-logo")!, true);
        const orb = flyIn(brand.querySelector("[data-slot='live-orb']")!, false);
        const timer = window.setTimeout(() => setVisible(false), 1860);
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
    useSmoothScroll(ready);
    useLayoutEffect(() => {
        if (!ready) return;
        const target = document.getElementById(location.hash.slice(1) || location.pathname.slice(1).toLowerCase());
        target?.scrollIntoView({ behavior: "instant" });
        if (target?.matches(".chapter")) {
            const initialY = window.scrollY;
            void document.fonts.ready.then(() => {
                if (Math.abs(window.scrollY - initialY) < 3) target.scrollIntoView({ behavior: "instant" });
            });
        }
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
                            {i > 0 && <StarDivider />}
                            <header className="section-title">
                                <svg className="title-stars" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
                                    <path d="M25 10C28 29 31 32 49 35C31 38 28 41 25 60C22 41 19 38 1 35C19 32 22 29 25 10Z" />
                                    <path d="M50 0Q51 11 62 12Q51 13 50 24Q49 13 38 12Q49 11 50 0Z" />
                                    <path d="M53 41Q54 49 62 50Q54 51 53 59Q52 51 44 50Q52 49 53 41Z" />
                                </svg>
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
