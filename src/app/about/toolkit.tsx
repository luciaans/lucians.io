import Mascot, { type Jelly } from "./mascot";
import { motion, useReducedMotion, useSpring } from "framer-motion";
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
    siOpenjdk,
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
    type SimpleIcon,
} from "simple-icons";

const GROUPS: {
    label: string;
    mascot: Jelly;
    items: { name: string; icon?: SimpleIcon | typeof ChartLineIcon }[];
}[] = [
    {
        mascot: "drop",
        label: "languages",
        items: [
            { name: "TypeScript", icon: siTypescript },
            { name: "JavaScript", icon: siJavascript },
            { name: "Python", icon: siPython },
            { name: "Java", icon: siOpenjdk },
            { name: "Lua", icon: siLua },
            { name: "SQL", icon: siSqlite },
            { name: "Rust", icon: siRust },
        ],
    },
    {
        mascot: "orbit",
        label: "Web & mobile",
        items: [
            { name: "HTML", icon: siHtml5 },
            { name: "CSS", icon: siCss },
            { name: "Next.js", icon: siNextdotjs },
            { name: "React", icon: siReact },
            { name: "Flutter", icon: siFlutter },
            { name: "Node.js", icon: siNodedotjs },
            { name: "Express", icon: siExpress },
            { name: "Tailwind CSS", icon: siTailwindcss },
        ],
    },
    {
        mascot: "sprout",
        label: "Data & maps",
        items: [
            { name: "PostgreSQL", icon: siPostgresql },
            { name: "Supabase", icon: siSupabase },
            { name: "Leaflet", icon: siLeaflet },
            { name: "GeoJSON", icon: siJson },
            { name: "Chart.js", icon: siChartdotjs },
            { name: "Recharts", icon: ChartLineIcon },
            { name: "SQLite", icon: siSqlite },
            { name: "ExcelJS", icon: FileXlsIcon },
        ],
    },
    {
        mascot: "flame",
        label: "tools",
        items: [
            { name: "Git", icon: siGit },
            { name: "GitHub", icon: siGithub },
            { name: "Orca" },
            { name: "Linux", icon: siLinux },
            { name: "Docker", icon: siDocker },
            { name: "Vite", icon: siVite },
            { name: "Vercel", icon: siVercel },
        ],
    },
];

function Skills({ items }: { items: (typeof GROUPS)[number]["items"] }) {
    return (
        <ul>
            {items.map(({ name, icon: Icon }) => (
                <li key={name}>
                    {!Icon ? (
                        <span aria-hidden="true" className="orca-mark" />
                    ) : "path" in Icon ? (
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                            <path d={Icon.path} />
                        </svg>
                    ) : (
                        <Icon aria-hidden="true" />
                    )}
                    {name}
                </li>
            ))}
        </ul>
    );
}

function ToolkitCard({ index }: { index: number }) {
    const { t } = useGlobal();
    const reduced = useReducedMotion();
    const rotateX = useSpring(0, { stiffness: 175, damping: 23 });
    const rotateY = useSpring(0, { stiffness: 175, damping: 23 });
    const group = GROUPS[index];

    function resetTilt() {
        rotateX.set(0);
        rotateY.set(0);
    }

    return (
        <div
            className="kit-slot"
            onPointerMove={(e) => {
                if (reduced || e.pointerType === "touch" || e.buttons) return;
                const rect = e.currentTarget.getBoundingClientRect();
                rotateY.set(((e.clientX - rect.left) / rect.width - 0.5) * 13);
                rotateX.set((0.5 - (e.clientY - rect.top) / rect.height) * 11);
            }}
            onPointerLeave={resetTilt}
            onPointerCancel={resetTilt}
        >
            <motion.div className="kit-card" style={{ rotateX, rotateY }}>
                <Mascot kind={group.mascot} />
                <div>
                    <h4>{t(group.label)}</h4>
                    <Skills items={group.items} />
                </div>
            </motion.div>
        </div>
    );
}
export default function Toolkit() {
    const { t } = useGlobal();
    return (
        <section className="about-kit" aria-labelledby="toolkit-title">
            <h3 id="toolkit-title">{t("Technical Toolkit")}</h3>
            <div className="kit-grid">
                {GROUPS.map(({ label }, index) => (
                    <ToolkitCard key={label} index={index} />
                ))}
            </div>
        </section>
    );
}
