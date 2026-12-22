"use client";

import { EnvelopeSimpleIcon } from "@phosphor-icons/react/dist/csr/EnvelopeSimple";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { navigateSection, sections, useActiveSection } from "./sections";
import { GithubLogoIcon } from "@phosphor-icons/react/dist/csr/GithubLogo";
import { LinkedinLogoIcon } from "@phosphor-icons/react/dist/csr/LinkedinLogo";
import { DiscordLogoIcon } from "@phosphor-icons/react/dist/csr/DiscordLogo";
import { InstagramLogoIcon } from "@phosphor-icons/react/dist/csr/InstagramLogo";
import { useGlobal } from "../../context-providers/global-provider";
import LanguageSwitch from "./language-switch";
import LuciansMark from "./lucians-mark";
import ThemeIcon from "./theme-icon";

const navLinks = ["Home", ...sections];

const secondaryLinks = [
    { label: "Email", href: "mailto:rizqialqadrie@gmail.com", icon: EnvelopeSimpleIcon },
    { label: "GitHub", href: "https://github.com/luciaans", icon: GithubLogoIcon },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/kikialqadrie/", icon: LinkedinLogoIcon },
    { label: "Discord", href: "https://discord.com/users/867236993683816458", icon: DiscordLogoIcon },
    { label: "Instagram", href: "https://www.instagram.com/kikiinyaa/", icon: InstagramLogoIcon },
];

interface MobileNavProps {
    isLight?: boolean;
    toggleTheme?: () => void;
}

export default function MobileNav({ isLight, toggleTheme }: MobileNavProps) {
    const [open, setOpen] = useState(false);
    function handleNavigation(event: React.MouseEvent<HTMLAnchorElement>) {
        setOpen(false);
        navigateSection(event);
    }
    const { t } = useGlobal();
    const active = useActiveSection();

    useEffect(() => {
        if (!open) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    const fg = "var(--foreground-color)";
    const fgDim = "var(--muted-color)";

    const bg = "var(--background-color)";

    return (
        <>
            <div
                className="fixed inset-x-0 top-[env(safe-area-inset-top)] z-50 flex h-14 items-center pr-3"
                style={{ backgroundColor: bg }}
            >
                <a
                    href="/Home"
                    onClick={handleNavigation}
                    aria-label={`Lucians · ${t("Home")}`}
                    className="brand mr-auto pl-5"
                >
                    <LuciansMark isLight={Boolean(isLight)} />
                </a>
                <LanguageSwitch />
                {toggleTheme && (
                    <button
                        onClick={toggleTheme}
                        aria-label={t(isLight ? "Switch to dark mode" : "Switch to light mode")}
                        className="flex h-11 w-11 cursor-pointer items-center justify-center"
                        style={{ color: fgDim }}
                    >
                        <ThemeIcon isLight={Boolean(isLight)} size={18} />
                    </button>
                )}
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    aria-label={t(open ? "Close navigation" : "Open navigation")}
                    aria-expanded={open}
                    aria-controls="mobile-navigation"
                    className="grid h-11 w-11 place-items-center"
                    style={{ color: fg }}
                >
                    <svg
                        width="22"
                        height="22"
                        viewBox="0 0 22 22"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                    >
                        <path d={open ? "M4 4L18 18M4 18L18 4" : "M1 8H21M1 14H21"} />
                    </svg>
                </button>
            </div>

            {/* Full screen overlay */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        id="mobile-navigation"
                        className="fixed inset-0 z-40 overflow-y-auto overscroll-contain"
                        style={{ backgroundColor: bg }}
                    >
                        <div className="flex min-h-[100dvh] flex-col">
                            <nav
                                aria-label={t("Main")}
                                className="flex flex-1 flex-col items-center justify-center gap-1 px-5 pb-6 pt-[max(88px,calc(env(safe-area-inset-top)+72px))]"
                            >
                                {navLinks.map((label, i) => (
                                    <motion.div
                                        key={label}
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.07 + 0.08, duration: 0.28, ease: "easeOut" }}
                                    >
                                        <a
                                            href={"/" + label}
                                            aria-current={
                                                (i === 0 ? !active : active === label.toLowerCase())
                                                    ? "location"
                                                    : undefined
                                            }
                                            onClick={handleNavigation}
                                            className="block aria-[current=location]:underline underline-offset-8 text-center display-type tracking-tight text-[clamp(16px,4.8vw,36px)] py-3"
                                            style={{ color: fg }}
                                        >
                                            {t(label)}
                                        </a>
                                    </motion.div>
                                ))}
                            </nav>

                            <div className="flex flex-wrap justify-center gap-x-8 gap-y-5 px-5 pb-[max(28px,env(safe-area-inset-bottom))] pt-2">
                                {secondaryLinks.map((link) => {
                                    const Icon = link.icon;
                                    return (
                                        <a
                                            key={link.href}
                                            href={link.href}
                                            target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 font-outfit text-[13px] tracking-wide"
                                            style={{ color: fgDim }}
                                        >
                                            {link.label}
                                            <Icon size={15} weight="bold" />
                                        </a>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
