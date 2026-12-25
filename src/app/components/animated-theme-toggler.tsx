"use client";

import { useCallback, useRef } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useGlobal } from "../../context-providers/global-provider";

type AnimatedThemeTogglerProps = {
    isLight: boolean;
    toggleTheme: () => void;
    compact?: boolean;
    className?: string;
};

function SunIcon({ size }: { size: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
    );
}

function MoonIcon({ size }: { size: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
    );
}

type ViewTransitionDoc = Document & {
    startViewTransition?: (callback: () => void) => { ready: Promise<void> };
};

export function AnimatedThemeToggler({
    isLight,
    toggleTheme,
    compact = false,
    className = "",
}: AnimatedThemeTogglerProps) {
    const { t } = useGlobal();
    const buttonRef = useRef<HTMLButtonElement>(null);

    const onToggle = useCallback(async () => {
        const btn = buttonRef.current;
        const doc = document as ViewTransitionDoc;
        const reduced =
            typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

        if (!btn || !doc.startViewTransition || reduced) {
            toggleTheme();
            return;
        }

        delete document.documentElement.dataset.transition;
        const transition = doc.startViewTransition(() => {
            flushSync(() => {
                toggleTheme();
            });
        });

        await transition.ready;

        const { left, top, width, height } = btn.getBoundingClientRect();
        const centerX = left + width / 2;
        const centerY = top + height / 2;
        const maxDistance = Math.hypot(
            Math.max(centerX, window.innerWidth - centerX),
            Math.max(centerY, window.innerHeight - centerY)
        );

        document.documentElement.animate(
            {
                clipPath: [
                    `circle(0px at ${centerX}px ${centerY}px)`,
                    `circle(${maxDistance}px at ${centerX}px ${centerY}px)`,
                ],
            },
            {
                duration: 700,
                easing: "ease-in-out",
                pseudoElement: "::view-transition-new(root)",
            }
        );
    }, [toggleTheme]);

    const darkMode = !isLight;
    const iconSize = compact ? 15 : 17;

    return (
        <button
            ref={buttonRef}
            type="button"
            onClick={onToggle}
            data-compact={compact ? "true" : undefined}
            aria-label={t(isLight ? "Switch to dark mode" : "Switch to light mode")}
            className={`theme-toggler ${className}`.trim()}
        >
            <AnimatePresence mode="wait" initial={false}>
                {darkMode ? (
                    <motion.span
                        key="sun-icon"
                        initial={{ opacity: 0, scale: 0.55, rotate: 25 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.33 }}
                        className="theme-toggler-icon"
                    >
                        <SunIcon size={iconSize} />
                    </motion.span>
                ) : (
                    <motion.span
                        key="moon-icon"
                        initial={{ opacity: 0, scale: 0.55, rotate: -25 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.33 }}
                        className="theme-toggler-icon"
                    >
                        <MoonIcon size={iconSize} />
                    </motion.span>
                )}
            </AnimatePresence>
        </button>
    );
}

export default AnimatedThemeToggler;
