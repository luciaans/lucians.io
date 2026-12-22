"use client";

import { createContext, useContext, useState, useLayoutEffect, type ReactNode } from "react";

import { indonesian } from "../data/indonesian";

type Language = "en" | "id";
interface GlobalContextType {
    language: Language;
    selectLanguage: (next: Language) => void;
    t: (text: string) => string;
    isMobile: boolean | null;
    isLight: boolean;
    toggleTheme: () => void;
}

/*
 * The one definition of "mobile"; nothing else should measure window.innerWidth.
 * Must stay the exact complement of Container's `lg:` gutter prefix, or one
 * viewport band renders the mobile layout with desktop gutters.
 */
export const MOBILE_BREAKPOINT_PX = 1024;
export const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT_PX - 1}px)`;

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const GlobalProvider = ({ children }: { children: ReactNode }) => {
    const [isMobile, setIsMobile] = useState<boolean | null>(null);
    const [isLight, setIsLight] = useState<boolean>(true);

    const [language, setLanguage] = useState<Language>("en");
    const t = (text: string) => (language === "id" ? (indonesian[text] ?? text) : text);
    const selectLanguage = (next: Language) => {
        localStorage.setItem("language", next);
        setLanguage(next);
    };
    useLayoutEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    const toggleTheme = () => {
        setIsLight((v) => {
            const next = !v;
            localStorage.setItem("theme", next ? "light" : "dark");
            return next;
        });
    };

    useLayoutEffect(() => {
        setLanguage(localStorage.getItem("language") === "id" ? "id" : "en");
        setIsLight(localStorage.getItem("theme") !== "dark");
        const query = window.matchMedia(MOBILE_QUERY);
        const update = () => setIsMobile(query.matches);

        update();
        query.addEventListener("change", update);

        return () => {
            query.removeEventListener("change", update);
        };
    }, []);

    return (
        <GlobalContext.Provider value={{ language, selectLanguage, t, isMobile, isLight, toggleTheme }}>
            {children}
        </GlobalContext.Provider>
    );
};

export const useGlobal = () => {
    const context = useContext(GlobalContext);
    if (!context) {
        throw new Error("useGlobal must be used within an GlobalProvider");
    }
    return context;
};
