import { useCallback, useId } from "react";
import { flushSync } from "react-dom";
import { useGlobal } from "../../context-providers/global-provider";

const SYMBOLS = "01#%_@47X$";
const SKIP_SELECTOR = "script, style, noscript, svg, input, textarea, select, .roles, .sr-only, [aria-hidden='true']";

let cancelScramble: (() => void) | null = null;

function scrambleVisibleText() {
    cancelScramble?.();

    const targets: { node: Text; target: string; delay: number; tail: string; lastGlyphTick: number }[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let current = walker.nextNode();
    const vh = window.innerHeight || 1;

    while (current) {
        const textNode = current as Text;
        const parent = textNode.parentElement;
        const value = textNode.nodeValue ?? "";
        if (parent && /\S/.test(value) && !parent.closest(SKIP_SELECTOR)) {
            const rect = parent.getBoundingClientRect();
            if (rect.bottom > 0 && rect.top < vh && rect.width > 0 && rect.height > 0) {
                const delay = Math.min(140, Math.max(0, (rect.top / vh) * 140));
                targets.push({ node: textNode, target: value, delay, tail: "", lastGlyphTick: -1 });
            }
        }
        current = walker.nextNode();
    }

    if (!targets.length) return;

    const DURATION = 680;
    const GLYPH_MS = 48;
    let rafId = 0;
    let start = 0;

    const restore = () => {
        if (rafId) cancelAnimationFrame(rafId);
        for (const item of targets) {
            item.node.nodeValue = item.target;
        }
        cancelScramble = null;
    };

    cancelScramble = restore;

    const tick = (now: number) => {
        if (!start) start = now;
        const elapsed = now - start;
        let allDone = true;

        for (const item of targets) {
            const local = elapsed - item.delay;
            if (local >= DURATION) {
                if (item.node.nodeValue !== item.target) {
                    item.node.nodeValue = item.target;
                }
                continue;
            }
            allDone = false;
            const t = Math.max(0, local) / DURATION;
            const eased = 1 - Math.pow(1 - t, 2.2);
            const split = Math.floor(item.target.length * eased);
            const glyphTick = Math.floor(elapsed / GLYPH_MS);

            if (glyphTick !== item.lastGlyphTick || item.tail.length !== item.target.length - split) {
                item.lastGlyphTick = glyphTick;
                item.tail = item.target
                    .slice(split)
                    .replace(/\S/g, () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
            }
            item.node.nodeValue = item.target.slice(0, split) + item.tail;
        }

        if (allDone) {
            restore();
            return;
        }
        rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
}

function FlagIcon({ code }: { code: "id" | "en" }) {
    const uid = useId().replace(/:/g, "");
    const clipId = `lang-flag-${code}-${uid}`;

    return (
        <svg viewBox="0 0 24 16" className="lang-flag" aria-hidden="true">
            <defs>
                <clipPath id={clipId}>
                    <rect x="0.5" y="0.5" width="23" height="15" rx="2.5" />
                </clipPath>
            </defs>
            {code === "id" ? (
                <g clipPath={`url(#${clipId})`}>
                    <rect x="0" y="0" width="24" height="8" fill="#dc2626" />
                    <rect x="0" y="8" width="24" height="8" fill="#f8f8fa" />
                </g>
            ) : (
                <g clipPath={`url(#${clipId})`}>
                    <rect x="0" y="0" width="24" height="16" fill="#1e3a8a" />
                    <path d="M0 0L24 16M24 0L0 16" stroke="#ffffff" strokeWidth="3.6" />
                    <path d="M0 0L24 16M24 0L0 16" stroke="#dc2626" strokeWidth="1.8" />
                    <path d="M12 0V16M0 8H24" stroke="#ffffff" strokeWidth="5.2" />
                    <path d="M12 0V16M0 8H24" stroke="#dc2626" strokeWidth="3" />
                </g>
            )}
            <rect
                x="0.5"
                y="0.5"
                width="23"
                height="15"
                rx="2.5"
                fill="none"
                stroke="rgba(27, 33, 54, 0.16)"
                strokeWidth="1"
            />
        </svg>
    );
}

export default function LanguageSwitch() {
    const { language, selectLanguage } = useGlobal();

    const handleSelect = useCallback(
        (code: "id" | "en") => {
            if (code === language) return;
            cancelScramble?.();

            const reduced =
                typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

            flushSync(() => {
                selectLanguage(code);
            });

            if (!reduced) {
                scrambleVisibleText();
            }
        },
        [language, selectLanguage]
    );

    return (
        <div
            className="language-switch"
            data-language={language}
            role="group"
            aria-label={language === "id" ? "Bahasa" : "Language"}
        >
            {(["id", "en"] as const).map((code) => {
                const title = code === "id" ? "Bahasa Indonesia" : "English";
                return (
                    <button
                        type="button"
                        key={code}
                        lang={code}
                        title={title}
                        aria-label={title}
                        aria-pressed={language === code}
                        onClick={() => handleSelect(code)}
                    >
                        <FlagIcon code={code} />
                    </button>
                );
            })}
        </div>
    );
}
