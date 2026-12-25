"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { navigateSection, scrollToTarget, useActiveSection } from "./sections";
import { useGlobal } from "../../context-providers/global-provider";
import LanguageSwitch from "./language-switch";
import LuciansMark from "./lucians-mark";
import MeniscusTabBar, { type MeniscusItem } from "./meniscus-tab-bar";
import AnimatedThemeToggler from "./animated-theme-toggler";

const TABS = [
    {
        id: "projects",
        label: "Projects",
        href: "/Projects",
        accent: "#aaa7db",
        icon: (
            <>
                <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
                <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
                <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
                <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
            </>
        ),
    },
    {
        id: "about",
        label: "About",
        href: "/About",
        accent: "#aaa7db",
        icon: (
            <>
                <circle cx="12" cy="8.5" r="3.7" />
                <path d="M4.9 20.1a7.35 7.35 0 0 1 14.2 0" />
            </>
        ),
    },
    {
        id: "credentials",
        label: "Credentials",
        href: "/Credentials",
        accent: "#aaa7db",
        icon: (
            <>
                <circle cx="12" cy="9" r="5" />
                <path d="M8.8 13.2 7.5 20.5 12 18.2 16.5 20.5 15.2 13.2" />
            </>
        ),
    },
    {
        id: "activities",
        label: "Activities",
        href: "/Activities",
        accent: "#aaa7db",
        icon: (
            <>
                <path d="M12 3.5c1 4.2 2.3 5.5 6.5 6.5-4.2 1-5.5 2.3-6.5 6.5-1-4.2-2.3-5.5-6.5-6.5 4.2-1 5.5-2.3 6.5-6.5Z" />
                <path d="M18.5 16v3.5M16.75 17.75h3.5" />
            </>
        ),
    },
] as const;

const TAP_LOCK_MS = 1100;

interface MobileNavProps {
    isLight?: boolean;
    toggleTheme?: () => void;
}

export default function MobileNav({ isLight, toggleTheme }: MobileNavProps) {
    const { t } = useGlobal();
    const router = useRouter();
    const activeSection = useActiveSection();
    const activeIndex = Math.max(
        0,
        TABS.findIndex((tab) => tab.id === activeSection)
    );

    const [pendingIndex, setPendingIndex] = useState<number | null>(null);
    const tapLockUntilRef = useRef(0);
    const lockTimerRef = useRef<number>(0);

    const currentIndex = pendingIndex ?? activeIndex;
    const light = Boolean(isLight);

    const clearPending = useCallback(() => {
        window.clearTimeout(lockTimerRef.current);
        tapLockUntilRef.current = 0;
        setPendingIndex(null);
    }, []);

    useEffect(() => {
        if (pendingIndex === null) return;
        if (activeIndex === pendingIndex && performance.now() >= tapLockUntilRef.current - 150) {
            clearPending();
        }
    }, [activeIndex, pendingIndex, clearPending]);

    useEffect(() => {
        if (pendingIndex === null) return;
        const onUserScroll = () => {
            if (performance.now() > tapLockUntilRef.current - TAP_LOCK_MS + 120) {
                clearPending();
            }
        };
        window.addEventListener("wheel", onUserScroll, { passive: true });
        window.addEventListener("touchstart", onUserScroll, { passive: true });
        return () => {
            window.removeEventListener("wheel", onUserScroll);
            window.removeEventListener("touchstart", onUserScroll);
        };
    }, [pendingIndex, clearPending]);

    useEffect(() => () => window.clearTimeout(lockTimerRef.current), []);

    const items = useMemo<MeniscusItem[]>(
        () =>
            TABS.map((tab) => ({
                label: t(tab.label),
                accent: light ? tab.accent : "#6b68a6",
                icon: tab.icon,
            })),
        [t, light]
    );

    const handleSelect = useCallback(
        (index: number) => {
            const tab = TABS[index];
            if (!tab) return;
            const target = document.getElementById(tab.id);
            if (!target) {
                clearPending();
                router.push(tab.href);
                return;
            }
            if (index !== activeIndex) {
                setPendingIndex(index);
                tapLockUntilRef.current = performance.now() + TAP_LOCK_MS;
                window.clearTimeout(lockTimerRef.current);
                lockTimerRef.current = window.setTimeout(() => {
                    tapLockUntilRef.current = 0;
                    setPendingIndex(null);
                }, TAP_LOCK_MS);
            } else {
                clearPending();
            }
            scrollToTarget(target);
        },
        [activeIndex, clearPending, router]
    );

    const bg = "var(--background-color)";

    return (
        <>
            <div
                className="fixed inset-x-0 top-0 z-50 flex h-[calc(3.5rem+env(safe-area-inset-top))] items-center pt-[env(safe-area-inset-top)] pr-[max(4%,18px)]"
                style={{ backgroundColor: bg }}
            >
                <a
                    href="/Home"
                    onClick={(e) => {
                        clearPending();
                        navigateSection(e);
                    }}
                    aria-label={`Lucians · ${t("Home")}`}
                    className="brand mr-auto pl-[max(4%,18px)]"
                >
                    <LuciansMark isLight={light} />
                </a>
                <LanguageSwitch />
                {toggleTheme && (
                    <div className="ml-2 flex items-center">
                        <AnimatedThemeToggler isLight={light} toggleTheme={toggleTheme} compact />
                    </div>
                )}
            </div>

            <nav aria-label={t("Main")} className="meniscus-nav">
                <MeniscusTabBar
                    items={items}
                    value={currentIndex}
                    onChange={handleSelect}
                    theme={light ? "light" : "dark"}
                    stiffness={140}
                    liquid={1}
                    height={56}
                    ariaLabel={t("Main")}
                    className="mx-auto max-w-[356px]"
                />
            </nav>
        </>
    );
}
