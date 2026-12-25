"use client";

import { useEffect, useRef, useState } from "react";
import { useGlobal } from "../../context-providers/global-provider";
import { VenomButton, type VenomFloodState } from "../../components/ui/venom-button";

type VenomThemeToggleProps = {
    isLight: boolean;
    toggleTheme: () => void;
    compact?: boolean;
};

export default function VenomThemeToggle({ isLight, toggleTheme, compact = false }: VenomThemeToggleProps) {
    const { t } = useGlobal();
    const [lockedAppearance, setLockedAppearance] = useState<"dark" | "light" | null>(null);
    const toggledRef = useRef(false);
    const toggleThemeRef = useRef(toggleTheme);
    const isLightRef = useRef(isLight);
    const faceRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        toggleThemeRef.current = toggleTheme;
        isLightRef.current = isLight;
    }, [toggleTheme, isLight]);

    useEffect(() => {
        if (compact) return;
        const reduced =
            typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        if (reduced) return;

        const resetFace = () => {
            const face = faceRef.current;
            if (!face) return;
            face.style.setProperty("--vx", "0px");
            face.style.setProperty("--vy", "0px");
            face.style.setProperty("--vrot", "0deg");
        };

        const onPointerMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            const face = faceRef.current;
            if (!face) return;
            const btn = face.closest("button");
            const rect = (btn ?? face).getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;

            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dx = e.clientX - cx;
            const dy = e.clientY - cy;
            const dist = Math.hypot(dx, dy);
            if (dist > 360) {
                resetFace();
                return;
            }
            const nx = dx / (dist || 1);
            const ny = dy / (dist || 1);
            const strength = Math.min(1, dist / 140) * Math.max(0.2, 1 - dist / 420);
            face.style.setProperty("--vx", `${(nx * 3.2 * strength).toFixed(2)}px`);
            face.style.setProperty("--vy", `${(ny * 1.8 * strength).toFixed(2)}px`);
            face.style.setProperty("--vrot", `${(nx * 4 * strength).toFixed(2)}deg`);
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", resetFace);
        window.addEventListener("blur", resetFace);
        return () => {
            window.removeEventListener("pointermove", onPointerMove);
            document.documentElement.removeEventListener("pointerleave", resetFace);
            window.removeEventListener("blur", resetFace);
        };
    }, [compact]);

    const activeAppearance: "dark" | "light" = lockedAppearance ?? (isLight ? "dark" : "light");

    const handleFloodChange = (state: VenomFloodState) => {
        if (state === "flooding") {
            toggledRef.current = false;
            setLockedAppearance((prev) => prev ?? (isLightRef.current ? "dark" : "light"));
            return;
        }
        if (state === "flooded") {
            if (!toggledRef.current) {
                toggledRef.current = true;
                toggleThemeRef.current();
            }
            return;
        }
        if (state === "idle") {
            toggledRef.current = false;
            setLockedAppearance(null);
        }
    };

    return (
        <VenomButton
            className="venom-theme-btn"
            ariaLabel={t(isLight ? "Switch to dark mode" : "Switch to light mode")}
            style={{
                width: compact ? 50 : 68,
                height: compact ? 30 : 32,
                borderRadius: compact ? 15 : 16,
            }}
            borderRadius={compact ? 15 : 16}
            appearance={activeAppearance}
            zIndex={60}
            portalLabel
            plainLabel
            autoDissolveOnFlood
            floodSpeed={1.65}
            senseRadius={compact ? 0 : 190}
            captureRadius={compact ? 0 : 54}
            holdRadius={compact ? 0 : 210}
            maxTendrils={6}
            onFloodChange={handleFloodChange}
        >
            <span ref={faceRef} className="venom-face" data-mode={activeAppearance}>
                <svg
                    className="venom-eyes-svg"
                    viewBox="0 0 80 34"
                    width={compact ? 38 : 50}
                    height={compact ? 17 : 22}
                    fill="currentColor"
                    aria-hidden="true"
                >
                    <g className="venom-eyes-blink">
                        <path d="M13 3.2 C11.4 8.2 13.8 14.5 21.8 18.2 C26.6 20.4 31.8 20.9 35.4 20.0 C33.1 17.8 29.8 15.6 26.2 13.0 C20.4 8.8 16.2 5.4 13 3.2 Z" />
                        <path d="M67 3.2 C68.6 8.2 66.2 14.5 58.2 18.2 C53.4 20.4 48.2 20.9 44.6 20.0 C46.9 17.8 50.2 15.6 53.8 13.0 C59.6 8.8 63.8 5.4 67 3.2 Z" />
                        <circle cx="11.2" cy="4.4" r="1.1" />
                        <circle cx="14.8" cy="2.0" r="0.8" />
                        <circle cx="68.8" cy="4.4" r="1.1" />
                        <circle cx="65.2" cy="2.0" r="0.8" />
                    </g>
                    <g className="venom-fangs">
                        <path d="M18.5 22.8 L21.0 23.4 L19.6 27.6 Z" />
                        <path d="M23.2 23.7 L26.0 24.3 L24.5 29.0 Z" />
                        <path d="M28.6 24.5 L31.6 24.9 L30.1 29.9 Z" />
                        <path d="M34.2 25.0 L37.3 25.2 L35.8 30.4 Z" />
                        <path d="M42.7 25.2 L45.8 25.0 L44.2 30.4 Z" />
                        <path d="M48.4 24.9 L51.4 24.5 L49.9 29.9 Z" />
                        <path d="M54.0 24.3 L56.8 23.7 L55.5 29.0 Z" />
                        <path d="M59.0 23.4 L61.5 22.8 L60.4 27.6 Z" />
                    </g>
                    <path
                        className="venom-tongue"
                        d="M36.5 26.8 C36.5 30.2 39.2 33.1 45.2 33.7 C48.2 34.0 50.2 33.4 51.0 32.6 C47.8 31.8 45.0 30.2 43.6 26.8 Z"
                        fill="#b91c1c"
                    />
                </svg>
            </span>
        </VenomButton>
    );
}
