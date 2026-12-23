"use client";

import { useGlobal } from "../../context-providers/global-provider";
import LanguageSwitch from "./language-switch";
import LuciansMark from "./lucians-mark";
import ThemeIcon from "./theme-icon";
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

    const link = (label: string) => (
        <a
            key={label}
            href={"/" + label}
            onClick={navigateSection}
            aria-current={active === label.toLowerCase() ? "location" : undefined}
        >
            <span data-label={t(label === "About" ? "About me" : label)}>
                {t(label === "About" ? "About me" : label)}
            </span>
        </a>
    );
    return (
        <nav aria-label={t("Main")} className={`site-nav ${overCover ? "cover-nav" : ""}`}>
            <div className="nav-start">
                <a className="contact" href="mailto:rizqialqadrie@gmail.com">
                    <svg
                        width="1.4em"
                        height="1.4em"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                    >
                        <path d="M2 6.5H22V20H2Z" />
                        <path className="flap" d="M2 6.5L12 13L22 6.5" />
                    </svg>{" "}
                    {t("Contact")}
                </a>
            </div>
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
            <div className="location">
                <LanguageSwitch />
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={t(isLight ? "Switch to dark mode" : "Switch to light mode")}
                >
                    <ThemeIcon isLight={isLight} size={16} />
                </button>
            </div>
        </nav>
    );
}
