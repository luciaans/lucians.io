import { useGlobal } from "../../context-providers/global-provider";
import { lockPageScroll, scrollToTarget } from "./sections";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { StarFourIcon } from "@phosphor-icons/react/dist/csr/StarFour";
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

const covers: Record<string, { title: string; images?: string[]; path?: string; capture?: string }> = {
    poniva: { title: "PONIVA", path: "/peta" },
    "orca-scribe": { title: "Orca Scribe", path: "/" },
    posestrip: { title: "PoseStrip", capture: "/projects/posestrip-scroll" },
    "kalimas-gallery": { title: "Kalimasite", capture: "/projects/kalimas-gallery-scroll" },
    "masjid-nurrudin": { title: "Masjid Nurrudin", images: ["masjid-nurrudin-manual-interior-hall.webp"] },
    scaleup: { title: "ScaleUp", images: ["scaleup-meals.webp", "scaleup-today.webp", "scaleup-trend.webp"] },
    mutabaah: { title: "Mutaba’ah" },
};

type Preview = { live: string } | { capture: string };

// Cross-origin frames own their scrollbars. Reserve just the browser's native gutter.
function measureGutter(frame: HTMLDivElement | null) {
    if (!frame) return;
    frame.style.overflowY = "scroll";
    frame.style.setProperty("--gutter", frame.offsetWidth - frame.clientWidth + "px");
    frame.style.overflowY = "";
}

function ProjectPreview({
    title,
    children,
    video,
    preview,
}: {
    title: string;
    children: ReactNode;
    video?: string;
    preview?: Preview;
}) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        if (open) return lockPageScroll();
    }, [open]);
    const trigger = useRef<HTMLButtonElement>(null);
    const modal = useRef<HTMLDialogElement>(null);
    const still = useReducedMotion();
    const { t } = useGlobal();

    function zoom(open: boolean) {
        const dialog = modal.current!;
        const button = trigger.current!;
        if (open) {
            setOpen(true);
            dialog.showModal();
        }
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
            </button>
            <dialog
                ref={modal}
                className="case-zoom"
                data-lenis-prevent
                onClose={() => setOpen(false)}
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
                    <div className="case-bar">
                        <strong>
                            <StarFourIcon weight="fill" size={18} />
                            {title}
                        </strong>
                    </div>
                    {open && video && !preview ? (
                        <video src={video} autoPlay={!still} muted loop playsInline controls />
                    ) : open && preview ? (
                        "live" in preview ? (
                            <div className="case-live" ref={measureGutter}>
                                <iframe
                                    title={title}
                                    src={preview.live}
                                    referrerPolicy="no-referrer"
                                    sandbox="allow-scripts allow-same-origin allow-popups"
                                />
                            </div>
                        ) : (
                            <div className="case-scroll" tabIndex={0} role="region" aria-label={title}>
                                <picture>
                                    <source media="(max-width: 640px)" srcSet={preview.capture + "-mobile.webp"} />
                                    <Image
                                        src={preview.capture + ".webp"}
                                        alt={title}
                                        width={1440}
                                        height={900}
                                        unoptimized
                                    />
                                </picture>
                            </div>
                        )
                    ) : (
                        children
                    )}
                </div>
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
                            preview={
                                cover?.path !== undefined && project.link
                                    ? { live: new URL(cover.path, project.link).href }
                                    : cover?.capture
                                      ? { capture: cover.capture }
                                      : undefined
                            }
                            video={project.page?.video}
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
