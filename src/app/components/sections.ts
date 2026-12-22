import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export const sections = ["Projects", "About", "Credentials", "Activities"] as const;

export function useActiveSection() {
    const pathname = usePathname();
    const [current, setCurrent] = useState("");
    useEffect(() => {
        if (pathname !== "/") return;
        const items = sections.map((label) => document.getElementById(label.toLowerCase()));
        function update() {
            const active = items.filter(
                (item) => item && item.getBoundingClientRect().top <= window.innerHeight * 0.35
            );
            setCurrent(active.at(-1)?.id ?? "");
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
