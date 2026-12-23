"use client";

import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { useGlobal } from "../../context-providers/global-provider";
import LanguageSwitch from "./language-switch";
import LuciansMark from "./lucians-mark";
import VenomThemeToggle from "./venom-theme-toggle";
import { navigateSection, sections, useActiveSection } from "./sections";

type TopNavProps = {
    isLight: boolean;
    toggleTheme: () => void;
    /** Keep the nav dark while it sits over a project cover. */
    overCover?: boolean;
};

export default function TopNav({ isLight, toggleTheme, overCover = false }: TopNavProps) {
    const { t } = useGlobal();
    const active = useActiveSection();
    const prefersReducedMotion = useReducedMotion();
    const pillTransition = prefersReducedMotion
        ? { duration: 0.01 }
        : { type: "spring" as const, stiffness: 380, damping: 32, mass: 0.85 };

    const link = (label: string) => {
        const isActive = active === label.toLowerCase();
        const text = t(label === "About" ? "About me" : label);
        return (
            <a
                key={label}
                href={"/" + label}
                onClick={navigateSection}
                aria-current={isActive ? "location" : undefined}
            >
                {isActive && (
                    <motion.span
                        layoutId="nav-active-pill"
                        className="nav-active-pill"
                        aria-hidden="true"
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={pillTransition}
                    />
                )}
                <span className="nav-link-slot">
                    <span className="nav-link-text" data-label={text}>
                        {text}
                    </span>
                </span>
            </a>
        );
    };
    return (
        <nav aria-label={t("Main")} className={`site-nav ${overCover ? "cover-nav" : ""}`}>
            <div className="nav-start">
                <a className="contact" href="mailto:rizqialqadrie@gmail.com">
                    <svg
                        className="contact-mail"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <rect x="2.5" y="5" width="19" height="14" rx="3" />
                        <path className="flap" d="M3.5 7.2 12 13.2 20.5 7.2" />
                    </svg>
                    <span>{t("Contact")}</span>
                    <svg
                        className="contact-arrow"
                        width="12"
                        height="12"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M4.5 11.5 11.5 4.5M5.75 4.5h5.75v5.75" />
                    </svg>
                </a>
            </div>
            <LayoutGroup id="site-nav-pills">
                <div className="menu-links">
                    {sections.slice(0, 2).map(link)}
                    <a
                        className="brand"
                        href="/Home"
                        onClick={navigateSection}
                        aria-label={`Lucians · ${t("Home")}`}
                        aria-current={!active ? "location" : undefined}
                    >
                        <LuciansMark isLight={isLight && !overCover} />
                    </a>
                    {sections.slice(2).map(link)}
                </div>
            </LayoutGroup>
            <div className="location">
                <LanguageSwitch />
                <VenomThemeToggle isLight={isLight} toggleTheme={toggleTheme} />
            </div>
        </nav>
    );
}
