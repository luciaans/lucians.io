import { type MouseEvent, useEffect, useState } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";

export const sections = ["Projects", "About", "Credentials", "Activities"] as const;

let lenis: Lenis | undefined;

export function useSmoothScroll(ready: boolean) {
    useEffect(() => {
        if (!ready) return;
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        function sync() {
            lenis?.destroy();
            lenis = motion.matches ? undefined : new Lenis({ autoRaf: true, lerp: 0.12 });
            if (document.body.style.overflow === "hidden") lenis?.stop();
        }
        sync();
        motion.addEventListener("change", sync);
        return () => {
            motion.removeEventListener("change", sync);
            lenis?.destroy();
            lenis = undefined;
        };
    }, [ready]);
}

export function lockPageScroll() {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    return () => {
        document.body.style.overflow = previous;
        if (previous !== "hidden") lenis?.start();
    };
}

export function scrollToTarget(target: HTMLElement, block: "start" | "center" = "start") {
    if (!lenis) return target.scrollIntoView({ block });
    const top = target.getBoundingClientRect().top;
    if (block === "center") {
        lenis.scrollTo(window.scrollY + top + (target.offsetHeight - window.innerHeight) / 2);
        return;
    }
    const screens = Math.abs(top) / window.innerHeight;
    lenis.scrollTo(target, {
        duration: Math.min(1.9, 0.65 + screens * 0.19),
        easing: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
    });
}

export function navigateSection(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const id = event.currentTarget.pathname.slice(1).toLowerCase();
    const target = document.getElementById(id === "home" ? "top" : id);
    if (!target) return;
    event.preventDefault();
    // Mobile navigation closes after this click, so release its scroll lock first.
    if (lenis?.isStopped) lenis.start();
    scrollToTarget(target);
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
