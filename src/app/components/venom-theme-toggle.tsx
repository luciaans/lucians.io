"use client";

import { useEffect, useRef, useState } from "react";
import { useGlobal } from "../../context-providers/global-provider";
import { VenomButton, type VenomFloodState } from "../../components/ui/venom-button";
import ThemeIcon from "./theme-icon";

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

    useEffect(() => {
        toggleThemeRef.current = toggleTheme;
        isLightRef.current = isLight;
    }, [toggleTheme, isLight]);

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
                width: compact ? 42 : 48,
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
            <span className="venom-theme-icon" data-mode={activeAppearance}>
                <ThemeIcon isLight={isLight} size={compact ? 15 : 16} />
            </span>
        </VenomButton>
    );
}
