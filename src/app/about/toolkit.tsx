import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useGlobal } from "../../context-providers/global-provider";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";
import { FileXlsIcon } from "@phosphor-icons/react/dist/csr/FileXls";
import {
    siChartdotjs,
    siCss,
    siDocker,
    siExpress,
    siFlutter,
    siGit,
    siGithub,
    siHtml5,
    siJavascript,
    siJson,
    siLeaflet,
    siLinux,
    siLua,
    siNextdotjs,
    siNodedotjs,
    siPostgresql,
    siPython,
    siReact,
    siRust,
    siSqlite,
    siSupabase,
    siTailwindcss,
    siTypescript,
    siVercel,
    siVite,
} from "simple-icons";
import GlassFolderCard, { type EmblemKind, type SkillItem } from "./glass-folder-card";

function JavaCupIcon({ style }: { style?: CSSProperties }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" style={style}>
            {/* Steam swirls */}
            <path
                d="M9.5 2.5C8 4.2 11 5.4 9.5 7.2M13.5 2C12 3.8 14.8 5 13.4 6.8"
                stroke="#F97316"
                strokeWidth="1.75"
                strokeLinecap="round"
            />
            {/* Coffee cup & handle */}
            <path d="M5.5 9.5H15.5V14.2C15.5 16.5 13.4 18.2 10.5 18.2C7.6 18.2 5.5 16.5 5.5 14.2V9.5Z" fill="#5382A1" />
            <path
                d="M15.5 10.6H17.4C18.5 10.6 19.2 11.4 19.2 12.4C19.2 13.4 18.5 14.2 17.4 14.2H15.5"
                stroke="#5382A1"
                strokeWidth="1.7"
                strokeLinecap="round"
            />
            {/* Saucer curves */}
            <path
                d="M4.2 19.8C7.8 21.1 14.2 21.1 17.8 19.8M6 21.8C8.8 22.6 12.6 22.6 15.6 21.8"
                stroke="#5382A1"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

const GROUPS: {
    label: string;
    emblem: EmblemKind;
    sheets: SkillItem[][];
}[] = [
    {
        label: "languages",
        emblem: "code",
        sheets: [
            [
                { name: "TypeScript", color: "#3B8CE2", icon: siTypescript },
                { name: "JavaScript", color: "#F7DF1E", icon: siJavascript },
            ],
            [
                { name: "Python", color: "#4B9CE2", icon: siPython },
                { name: "Java", color: "#F89820", icon: JavaCupIcon },
            ],
            [
                { name: "Lua", color: "#7B8CFF", icon: siLua },
                { name: "SQL", color: "#38BDF8", icon: siSqlite },
                { name: "Rust", color: "#F76B1C", icon: siRust },
            ],
        ],
    },
    {
        label: "Web & Apps",
        emblem: "orbit",
        sheets: [
            [
                { name: "HTML", color: "#E34F26", icon: siHtml5 },
                { name: "CSS", color: "#3B82F6", icon: siCss },
            ],
            [
                { name: "Next.js", color: "#FFFFFF", icon: siNextdotjs },
                { name: "React", color: "#61DAFB", icon: siReact },
            ],
            [
                { name: "Flutter", color: "#42A5F5", icon: siFlutter },
                { name: "Node.js", color: "#5FA04E", icon: siNodedotjs },
            ],
            [
                { name: "Express", color: "#E2E8F0", icon: siExpress },
                { name: "Tailwind CSS", color: "#38BDF8", icon: siTailwindcss },
            ],
        ],
    },
    {
        label: "Data & GIS",
        emblem: "radar",
        sheets: [
            [
                { name: "PostgreSQL", color: "#5C9CE6", icon: siPostgresql },
                { name: "Supabase", color: "#3ECF8E", icon: siSupabase },
            ],
            [
                { name: "Leaflet", color: "#7ED957", icon: siLeaflet },
                { name: "GeoJSON", color: "#F59E0B", icon: siJson },
            ],
            [
                { name: "Chart.js", color: "#FF6384", icon: siChartdotjs },
                { name: "Recharts", color: "#22D3EE", icon: ChartLineIcon },
            ],
            [
                { name: "SQLite", color: "#5BB8F5", icon: siSqlite },
                { name: "ExcelJS", color: "#22C55E", icon: FileXlsIcon },
            ],
        ],
    },
    {
        label: "DevOps & Tools",
        emblem: "gears",
        sheets: [
            [
                { name: "Git", color: "#F05032", icon: siGit },
                { name: "GitHub", color: "#F0F6FC", icon: siGithub },
            ],
            [
                { name: "Orca", color: "#A78BFA" },
                { name: "Linux", color: "#FCC624", icon: siLinux },
            ],
            [
                { name: "Docker", color: "#2496ED", icon: siDocker },
                { name: "Vite", color: "#BD34FE", icon: siVite },
                { name: "Vercel", color: "#FFFFFF", icon: siVercel },
            ],
        ],
    },
];

type TrackStyle = CSSProperties & {
    "--kit-active": number;
    "--kit-drag": string;
};

export default function Toolkit() {
    const { language, t } = useGlobal();
    const isId = language === "id";
    const headRef = useRef<HTMLDivElement>(null);
    const headInView = useInView(headRef, { once: true, amount: 0.4 });
    const reduced = Boolean(useReducedMotion());
    const headVisible = reduced || headInView;
    const gridRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef({
        active: false,
        lock: null as "x" | "y" | null,
        moved: false,
        captured: false,
        pointerId: -1,
        startX: 0,
        startY: 0,
        dx: 0,
    });
    const [active, setActive] = useState(0);
    const [dragging, setDragging] = useState(false);
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    useEffect(() => {
        if (openIndex === null) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpenIndex(null);
        };
        const onPointerDown = (e: PointerEvent) => {
            if (!(e.target instanceof Element) || !e.target.closest(".gfolder, .kit-dots")) {
                setOpenIndex(null);
            }
        };
        document.addEventListener("keydown", onKeyDown);
        document.addEventListener("pointerdown", onPointerDown);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.removeEventListener("pointerdown", onPointerDown);
        };
    }, [openIndex]);

    const handleToggle = (index: number) => {
        if (dragRef.current.moved) return;
        if (window.innerWidth <= 600 && active !== index) {
            setActive(index);
            setOpenIndex(index);
            return;
        }
        setOpenIndex((prev) => (prev === index ? null : index));
    };

    const finishDrag = (el: HTMLElement | null, pointerId?: number) => {
        const drag = dragRef.current;
        if (!drag.active || (pointerId !== undefined && drag.pointerId !== pointerId)) return;
        if (drag.captured && el && el.hasPointerCapture(drag.pointerId)) {
            el.releasePointerCapture(drag.pointerId);
        }
        const wasHorizontal = drag.lock === "x";
        const totalDx = drag.dx;
        drag.active = false;
        drag.lock = null;
        drag.captured = false;
        drag.dx = 0;
        if (gridRef.current) gridRef.current.style.setProperty("--kit-drag", "0px");
        setDragging(false);

        if (wasHorizontal) {
            if (totalDx <= -35 && active < GROUPS.length - 1) {
                setActive(active + 1);
                setOpenIndex(null);
            } else if (totalDx >= 35 && active > 0) {
                setActive(active - 1);
                setOpenIndex(null);
            }
        }
        requestAnimationFrame(() => {
            dragRef.current.moved = false;
        });
    };

    const trackStyle: TrackStyle = {
        "--kit-active": active,
        "--kit-drag": "0px",
    };

    return (
        <section className="about-kit" aria-labelledby="toolkit-title">
            <div ref={headRef} className="kit-head">
                <h3 id="toolkit-title">
                    <span className="kit-word-mask">
                        <motion.span
                            initial={reduced ? false : { y: "105%", opacity: 0 }}
                            animate={headVisible ? { y: "0%", opacity: 1 } : { y: "105%", opacity: 0 }}
                            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        >
                            {isId ? "Keahlian" : "Technical"}
                        </motion.span>
                    </span>
                    <span className="kit-word-mask">
                        <motion.em
                            initial={reduced ? false : { y: "105%", opacity: 0 }}
                            animate={headVisible ? { y: "0%", opacity: 1 } : { y: "105%", opacity: 0 }}
                            transition={{ duration: 0.58, delay: reduced ? 0 : 0.08, ease: [0.22, 1, 0.36, 1] }}
                        >
                            {isId ? "Teknis" : "Toolkit"}
                        </motion.em>
                    </span>
                </h3>
                <motion.span
                    className="kit-rule"
                    aria-hidden="true"
                    initial={reduced ? false : { scaleX: 0, opacity: 0 }}
                    animate={headVisible ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
                    transition={{ duration: 0.72, delay: reduced ? 0 : 0.14, ease: [0.22, 1, 0.36, 1] }}
                />
            </div>
            <div
                className="kit-viewport"
                data-dragging={dragging ? "true" : "false"}
                onPointerDown={(e) => {
                    if (window.innerWidth > 600 || (e.pointerType === "mouse" && e.button !== 0)) return;
                    dragRef.current = {
                        active: true,
                        lock: null,
                        moved: false,
                        captured: false,
                        pointerId: e.pointerId,
                        startX: e.clientX,
                        startY: e.clientY,
                        dx: 0,
                    };
                }}
                onPointerMove={(e) => {
                    const drag = dragRef.current;
                    if (!drag.active || e.pointerId !== drag.pointerId) return;
                    const dx = e.clientX - drag.startX;
                    const dy = e.clientY - drag.startY;
                    if (drag.lock === null) {
                        if (Math.hypot(dx, dy) <= 8) return;
                        drag.lock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
                        if (drag.lock === "y") {
                            drag.active = false;
                            return;
                        }
                        drag.moved = true;
                        setDragging(true);
                        if (!drag.captured) {
                            try {
                                e.currentTarget.setPointerCapture(drag.pointerId);
                                drag.captured = true;
                            } catch {}
                        }
                    }
                    if (drag.lock !== "x") return;
                    drag.dx = dx;
                    const atEdge = (active === 0 && dx > 0) || (active === GROUPS.length - 1 && dx < 0);
                    const visualDx = atEdge ? dx * 0.28 : dx;
                    if (gridRef.current) gridRef.current.style.setProperty("--kit-drag", `${visualDx.toFixed(1)}px`);
                }}
                onPointerUp={(e) => finishDrag(e.currentTarget, e.pointerId)}
                onPointerCancel={(e) => finishDrag(e.currentTarget, e.pointerId)}
            >
                <div ref={gridRef} className="kit-grid" data-dragging={dragging ? "true" : "false"} style={trackStyle}>
                    {GROUPS.map((group, index) => (
                        <GlassFolderCard
                            key={group.label}
                            index={index}
                            label={group.label}
                            emblem={group.emblem}
                            sheets={group.sheets}
                            isOpen={openIndex === index}
                            onToggle={() => handleToggle(index)}
                        />
                    ))}
                </div>
            </div>
            <div className="kit-dots" aria-label={t("Technical Toolkit")}>
                {GROUPS.map((group, index) => (
                    <button
                        key={group.label}
                        type="button"
                        aria-label={t(group.label)}
                        aria-current={active === index ? "true" : undefined}
                        onClick={() => {
                            setActive(index);
                            if (openIndex !== index) setOpenIndex(null);
                        }}
                    />
                ))}
            </div>
        </section>
    );
}
