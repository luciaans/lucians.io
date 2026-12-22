import { useGlobal } from "../../context-providers/global-provider";
import { scrollToTarget } from "./sections";
import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowsOutSimpleIcon } from "@phosphor-icons/react/dist/csr/ArrowsOutSimple";
import Image from "next/image";
import {
    siAgentskills,
    siPython,
    siGnubash,
    siNextdotjs,
    siReact,
    siTypescript,
    siTailwindcss,
    siSupabase,
    siRobloxstudio,
    siLua,
    siJavascript,
    siLeaflet,
    siChartdotjs,
    siJson,
    siAstro,
    siHtml5,
    siCss,
    siBootstrap,
    siFlutter,
    siDart,
    siSqlite,
    type SimpleIcon,
} from "simple-icons";
import { TerminalWindowIcon } from "@phosphor-icons/react/dist/csr/TerminalWindow";
import { CubeIcon } from "@phosphor-icons/react/dist/csr/Cube";
import { TreeStructureIcon } from "@phosphor-icons/react/dist/csr/TreeStructure";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";
import { FileXlsIcon } from "@phosphor-icons/react/dist/csr/FileXls";
import { projectsByDate } from "../../data/projects";

const logos: Record<string, SimpleIcon | typeof CubeIcon> = {
    "Agent Skills": siAgentskills,
    Python: siPython,
    Shell: siGnubash,
    PowerShell: TerminalWindowIcon,
    "Next.js": siNextdotjs,
    React: siReact,
    TypeScript: siTypescript,
    "Tailwind CSS": siTailwindcss,
    Supabase: siSupabase,
    "Roblox Studio": siRobloxstudio,
    Lua: siLua,
    "3D Interactive Simulation": CubeIcon,
    JavaScript: siJavascript,
    "Leaflet.js": siLeaflet,
    "Chart.js": siChartdotjs,
    GeoJSON: siJson,
    Astro: siAstro,
    HTML5: siHtml5,
    CSS3: siCss,
    Bootstrap: siBootstrap,
    Flutter: siFlutter,
    Dart: siDart,
    Riverpod: TreeStructureIcon,
    "SQLite (Drift)": siSqlite,
    Recharts: ChartLineIcon,
    ExcelJS: FileXlsIcon,
};

function StackLogo({ name }: { name: string }) {
    const Icon = logos[name.replace(/ [0-9]+$/, "")];
    if (!Icon) return null;
    return (
        <span title={name} role="img" aria-label={name}>
            {"path" in Icon ? (
                <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">
                    <path d={Icon.path} />
                </svg>
            ) : (
                <Icon size={22} aria-hidden="true" />
            )}
        </span>
    );
}

export function showProject(slug: string) {
    const card = document.getElementById(slug);
    card?.querySelector("button")?.focus({ preventScroll: true });
    if (card) scrollToTarget(card, "center");
}

const covers: Record<string, { title: string; images?: string[] }> = {
    poniva: { title: "PONIVA" },
    "masjid-nurrudin": { title: "Masjid Nurrudin", images: ["masjid-nurrudin-manual-interior-hall.webp"] },
    scaleup: { title: "ScaleUp", images: ["scaleup-meals.webp", "scaleup-today.webp", "scaleup-trend.webp"] },
    mutabaah: { title: "Mutaba’ah" },
};

function ProjectPreview({ title, children, video }: { title: string; children: ReactNode; video?: string }) {
    const trigger = useRef<HTMLButtonElement>(null);
    const modal = useRef<HTMLDialogElement>(null);
    const still = useReducedMotion();
    const { t } = useGlobal();

    function zoom(open: boolean) {
        const dialog = modal.current!;
        const button = trigger.current!;
        if (open) dialog.showModal();
        const frame = dialog.querySelector(".case-frame")!;
        const from = button.getBoundingClientRect();
        const to = frame.getBoundingClientRect();
        const small =
            "translate(" +
            (from.left - to.left) +
            "px," +
            (from.top - to.top) +
            "px) scale(" +
            from.width / to.width +
            ")";
        const player = dialog.querySelector("video");
        if (open && !still) void player?.play().catch(() => {});
        if (!open) player?.pause();
        const animation = frame.animate(
            { transform: open ? [small, "none"] : ["none", small] },
            {
                duration: still ? 0 : open ? 300 : 230,
                easing: "cubic-bezier(.22,.8,.2,1)",
            }
        );
        if (!open) animation.onfinish = () => dialog.close();
    }

    return (
        <>
            <button
                ref={trigger}
                className="case-frame"
                aria-label={t("Preview") + " " + title}
                aria-haspopup="dialog"
                onClick={() => zoom(true)}
            >
                {children}
                <span aria-hidden="true" className={video ? "case-action" : "case-action case-expand"}>
                    {video ? <>&#9654;</> : <ArrowsOutSimpleIcon size={19} />}
                </span>
            </button>
            <dialog
                ref={modal}
                className="case-zoom"
                aria-label={title}
                onCancel={(e) => {
                    e.preventDefault();
                    zoom(false);
                }}
                onClick={(e) => {
                    if (e.target === e.currentTarget) zoom(false);
                }}
            >
                <div className="case-frame">
                    {video ? <video src={video} preload="metadata" muted loop playsInline controls /> : children}
                </div>
                <button aria-label={t("Close")} onClick={() => zoom(false)}>
                    &times;
                </button>
            </dialog>
        </>
    );
}

export default function CaseStack() {
    const { t } = useGlobal();
    return (
        <div className="cases">
            {projectsByDate.map((project) => {
                const cover = covers[project.slug];
                const images = cover?.images?.map((file) => "/projects/" + file) ?? [project.thumb];
                const title = cover?.title ?? project.name;
                return (
                    <article id={project.slug} key={project.slug}>
                        <ProjectPreview
                            title={title}
                            video={project.slug === "orca-scribe" ? "/projects/orca-scribe.mp4" : project.page?.video}
                        >
                            <span className="case-cover">
                                {images.map((src) => (
                                    <Image
                                        key={src}
                                        src={src}
                                        alt=""
                                        width={images.length > 1 ? 390 : 1280}
                                        height={images.length > 1 ? 844 : 800}
                                        unoptimized
                                    />
                                ))}
                            </span>
                        </ProjectPreview>
                        <div className="case-caption">
                            <h3>{title}</h3>
                            {project.link && !["sidis", "mutabaah"].includes(project.slug) && (
                                <a href={project.link} target="_blank" rel="noopener noreferrer">
                                    {t(project.slug === "masjid-nurrudin" ? "Roblox Map" : "Website")} &#8599;
                                </a>
                            )}
                            {project.repo && (
                                <a
                                    href={project.repo}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={title + " GitHub"}
                                >
                                    GitHub &#8599;
                                </a>
                            )}
                        </div>
                        <p>{t(project.page?.tagline ?? project.description)}</p>
                        <div className="project-stack">
                            {project.tech.map((name) => (
                                <StackLogo key={name} name={name} />
                            ))}
                        </div>
                    </article>
                );
            })}
        </div>
    );
}
