import { type MouseEvent, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export const sections = ["Projects", "About", "Credentials", "Activities"] as const;

export function navigateSection(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const id = event.currentTarget.pathname.slice(1).toLowerCase();
    const target = document.getElementById(id === "home" ? "top" : id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView();
}

export function useActiveSection() {
    const pathname = usePathname();
    const [current, setCurrent] = useState("");
    useEffect(() => {
        if (!document.querySelector(".home")) return;
        const items = sections.map((label) => document.getElementById(label.toLowerCase()));
        function update() {
            const index = items.findLastIndex(
                (item) => item && item.getBoundingClientRect().top <= window.innerHeight * 0.35
            );
            const label = sections[index] ?? "Home";
            setCurrent(index < 0 ? "" : label.toLowerCase());
            const path = "/" + label;
            if (location.pathname !== path || location.hash) {
                history.replaceState(history.state, "", path + location.search);
            }
        }
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, [pathname]);
    return pathname.startsWith("/projects/") ? "projects" : current;
}
