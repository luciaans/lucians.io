import { useGlobal } from "../../context-providers/global-provider";
import { lockPageScroll, scrollToTarget } from "./sections";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { projectsByDate, type Project } from "../../data/projects";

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
    "masjid-nurrudin": { title: "Nurrudin Mosque", images: ["masjid-nurrudin-manual-interior-hall.webp"] },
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
            dialog.focus({ preventScroll: true });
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
                tabIndex={-1}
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
                        <div className="case-dots">
                            <button
                                type="button"
                                className="case-dot case-dot-close"
                                onClick={() => zoom(false)}
                                aria-label={t("Close")}
                            />
                            <span className="case-dot case-dot-min" aria-hidden="true" />
                            <span className="case-dot case-dot-max" aria-hidden="true" />
                        </div>
                        <div className="case-term" aria-hidden="true">
                            <span className="case-term-prompt">&gt;_</span>
                            <span className="case-term-path">~/preview</span>
                            <span className="case-term-cursor" />
                        </div>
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

function ProjectCard({ project, index }: { project: Project; index: number }) {
    const { t } = useGlobal();
    const cardRef = useRef<HTMLElement>(null);
    const inView = useInView(cardRef, { once: true, amount: 0.12 });
    const reduced = Boolean(useReducedMotion());
    const cover = covers[project.slug];
    const images = cover?.images?.map((file) => "/projects/" + file) ?? [project.thumb];
    const title = t(cover?.title ?? project.name);

    return (
        <motion.article
            ref={cardRef}
            id={project.slug}
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={reduced || inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={
                reduced ? { duration: 0.01 } : { duration: 0.48, delay: (index % 2) * 0.08, ease: [0.22, 1, 0.36, 1] }
            }
        >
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
                        {t(project.slug === "masjid-nurrudin" ? "Roblox Map" : "Website")}{" "}
                        <span className="case-arrow" aria-hidden="true">
                            &#8599;
                        </span>
                    </a>
                )}
                {project.repo && (
                    <a href={project.repo} target="_blank" rel="noopener noreferrer" aria-label={title + " GitHub"}>
                        GitHub{" "}
                        <span className="case-arrow" aria-hidden="true">
                            &#8599;
                        </span>
                    </a>
                )}
            </div>
            <p>{t(project.page?.tagline ?? project.description)}</p>
        </motion.article>
    );
}

export default function CaseStack() {
    return (
        <div className="cases">
            {projectsByDate.map((project, index) => (
                <ProjectCard key={project.slug} project={project} index={index} />
            ))}
        </div>
    );
}
