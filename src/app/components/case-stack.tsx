import { useGlobal } from "../../context-providers/global-provider";
import { lockPageScroll, scrollToTarget } from "./sections";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { ArrowDownIcon } from "@phosphor-icons/react/dist/csr/ArrowDown";
import Image from "next/image";
import { projectsByDate, type Project } from "../../data/projects";

export function showProject(slug: string) {
    const card = document.getElementById(slug);
    card?.querySelector("button")?.focus({ preventScroll: true });
    if (card) scrollToTarget(card.closest<HTMLElement>(".cases") ?? card, "center");
}

const covers: Record<string, { title: string; images?: string[]; path?: string; capture?: string }> = {
    poniva: { title: "PONIVA", path: "/peta" },
    "orca-scribe": { title: "Orca Scribe", path: "/" },
    posestrip: { title: "PoseStrip", capture: "/projects/posestrip-scroll" },
    "kalimas-gallery": { title: "Kalimasite", capture: "/projects/kalimas-gallery-scroll" },
    "masjid-nurrudin": { title: "Nurrudin Mosque", images: ["masjid-nurrudin-manual-interior-prayer.webp"] },
    scaleup: { title: "ScaleUp", images: ["scaleup-meals.webp", "scaleup-today.webp", "scaleup-trend.webp"] },
    mutabaah: { title: "Mutaba’ah" },
    velune: { title: "Velune" },
    bloodforge: { title: "Bloodforge" },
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
    plain,
    active,
    children,
    video,
    preview,
}: {
    title: string;
    plain: boolean;
    active: boolean;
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
                tabIndex={active ? 0 : -1}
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
                    {plain ? (
                        <button
                            className="case-photo"
                            type="button"
                            aria-label={t("Close")}
                            onClick={() => zoom(false)}
                        >
                            {children}
                        </button>
                    ) : (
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
                    )}
                    {!plain &&
                        (open && video && !preview ? (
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
                        ))}
                </div>
            </dialog>
        </>
    );
}

function ProjectCard({ project, active }: { project: Project; active: boolean }) {
    const { t } = useGlobal();
    const cover = covers[project.slug];
    const images = cover?.images?.map((file) => "/projects/" + file) ?? [project.thumb];
    const title = t(cover?.title ?? project.name);

    return (
        <article id={project.slug}>
            <ProjectPreview
                active={active}
                plain={project.slug === "masjid-nurrudin"}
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
                            draggable={false}
                            src={src}
                            alt=""
                            width={images.length > 1 ? 390 : 1280}
                            height={images.length > 1 ? 844 : 800}
                            unoptimized
                        />
                    ))}
                </span>
            </ProjectPreview>
        </article>
    );
}
function ProjectInfo({ project }: { project: Project }) {
    const { t } = useGlobal();
    const title = t(covers[project.slug]?.title ?? project.name);
    return (
        <div className="case-info" aria-live="polite">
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
        </div>
    );
}
/** How far a card falls past the front before it wraps round to the back of the stack. */
const FALL = 1.6;

/** Card k's slot behind the front one, wrapped so the stack loops both ways. */
const slotOf = (k: number, roll: number, n: number) => ((((k - roll + FALL) % n) + n) % n) - FALL;

/**
 * Where card k of n sits when the stack is rolled to `roll` and card `hover` is
 * lifted by `lift` (0..1). y and z are in card heights and rot in degrees, so the
 * same numbers work at any size.
 */
function cardPose(k: number, roll: number, hover: number, lift: number, n: number) {
    const s = slotOf(k, roll, n);
    let y: number;
    let z: number;
    let rot: number;
    if (s >= 0) {
        // filed up and back along an incline: even strips, shrinking with depth
        y = -s * 0.108 - s * s * 0.001;
        z = -s * 0.15;
        rot = Math.min(s, 1) * 13;
    } else {
        // past the front a card drops out of the bottom, face on
        y = -s * 0.75;
        z = -s * 0.04;
        rot = 0;
    }
    if (hover >= 0 && lift > 0) {
        // the lifted card turns to face you; the cards in front slide down out of its way
        if (k === hover) {
            rot *= 1 - lift;
            y -= lift * 0.1;
            z += lift * 0.08;
        } else if (s < slotOf(hover, roll, n)) y += lift * 0.83;
        else y -= lift * 0.05;
    }
    // both ends fade to nothing before the wrap, so no card ever jumps in view
    const back = Math.min(13, n - FALL);
    const opacity = s < 0 ? Math.max(0, 1 + s) : s > back - 1.5 ? Math.max(0, (back - s) / 1.5) : 1;
    return { y, z, rot, opacity, slot: s };
}
const count = projectsByDate.length;
const wrap = (index: number) => ((index % count) + count) % count;

export default function CaseStack() {
    const { t } = useGlobal();
    const reduced = useReducedMotion();
    const stage = useRef<HTMLDivElement>(null);
    const [target, setTarget] = useState(0);
    const [hover, setHover] = useState(-1);
    const front = wrap(Math.round(target));
    const shown = hover < 0 ? front : hover;
    const state = useRef({ roll: 0, lift: 0, raised: -1 });
    const drag = useRef<{ y: number; start: number; moved: boolean } | null>(null);

    useLayoutEffect(() => {
        const root = stage.current!;
        const cards = Array.from(root.children) as HTMLElement[];
        const st = state.current;
        let frame = 0;
        if (hover >= 0 && hover !== st.raised) {
            st.raised = hover;
            st.lift = 0;
        }
        const goal = hover < 0 ? 0 : 1;
        function draw() {
            st.roll += (target - st.roll) * 0.16;
            st.lift += (goal - st.lift) * 0.2;
            if (reduced || Math.abs(target - st.roll) < 0.001) st.roll = target;
            if (reduced || Math.abs(goal - st.lift) < 0.001) st.lift = goal;
            cards.forEach((el, k) => {
                const p = cardPose(k, st.roll, st.raised, st.lift, count);
                el.style.transform = `translate3d(0,${p.y * 100}%,${p.z * 62.5}cqw) rotateX(${-p.rot}deg)`;
                el.style.opacity = String(p.opacity);
                el.style.zIndex = String(Math.round(1000 - p.slot * 10));
                el.style.pointerEvents = p.opacity < 0.1 ? "none" : "";
            });
            if (st.roll !== target || st.lift !== goal) frame = requestAnimationFrame(draw);
        }
        draw();
        return () => cancelAnimationFrame(frame);
    }, [hover, target, reduced]);

    useLayoutEffect(() => {
        const root = stage.current!;
        if (root.contains(document.activeElement) && document.activeElement?.matches("button.case-frame")) {
            root.querySelector<HTMLButtonElement>('button.case-frame[tabindex="0"]')?.focus({ preventScroll: true });
        }
    }, [front]);

    useEffect(() => {
        const root = stage.current!;
        let timer = 0;
        function wheel(e: WheelEvent) {
            if (e.ctrlKey || (e.target as Element).closest("dialog")) return;
            const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
            e.preventDefault();
            e.stopPropagation();
            setHover(-1);
            setTarget((n) => n + Math.max(-1, Math.min(1, (d * (e.deltaMode ? 32 : 1)) / 160)));
            clearTimeout(timer);
            timer = window.setTimeout(() => setTarget(Math.round), 160);
        }
        root.addEventListener("wheel", wheel, { passive: false });
        return () => {
            clearTimeout(timer);
            root.removeEventListener("wheel", wheel);
        };
    }, []);
    function go(step: number) {
        setHover(-1);
        setTarget((n) => Math.round(n) + step);
    }
    function release() {
        if (drag.current?.moved) setTarget(Math.round);
        drag.current = null;
    }
    return (
        <div
            className="cases"
            onKeyDown={(e) => {
                if ((e.target as Element).closest("dialog")) return;
                if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)) go(1);
                else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) go(-1);
                else return;
                e.preventDefault();
            }}
        >
            <div
                className="case-stage"
                ref={stage}
                onFocus={(e) => {
                    if (!e.target.matches("button.case-frame")) return;
                    const k = projectsByDate.findIndex((p) => p.slug === e.target.parentElement?.id);
                    if (k !== front && k >= 0) {
                        setHover(-1);
                        setTarget((n) => Math.round(n) + slotOf(k, Math.round(n), count));
                    }
                }}
                onPointerDown={(e) => {
                    if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest("dialog")) return;
                    drag.current = { y: e.clientY, start: target, moved: false };
                }}
                onPointerMove={(e) => {
                    const d = drag.current;
                    if (d) {
                        const delta = d.y - e.clientY;
                        if (!d.moved && Math.abs(delta) < 6) return;
                        d.moved = true;
                        e.currentTarget.setPointerCapture(e.pointerId);
                        setHover(-1);
                        setTarget(d.start + delta / (e.currentTarget.clientWidth * 0.26));
                    } else if (e.pointerType === "mouse" && !(e.target as Element).closest("dialog")) {
                        const card = (e.target as Element).closest("article");
                        setHover(card ? projectsByDate.findIndex((p) => p.slug === card.id) : -1);
                    }
                }}
                onPointerLeave={() => setHover(-1)}
                onPointerUp={release}
                onPointerCancel={release}
            >
                {projectsByDate.map((project, index) => (
                    <ProjectCard key={project.slug} project={project} active={index === front} />
                ))}
            </div>
            <ProjectInfo project={projectsByDate[shown]} />
            <div className="case-controls">
                <span className="case-count">
                    <strong key={shown}>{String(shown + 1).padStart(2, "0")}</strong> / {count}
                </span>
                <button type="button" aria-label={t("Previous project")} onClick={() => go(-1)}>
                    <ArrowUpIcon size={20} weight="bold" aria-hidden="true" />
                </button>
                <button type="button" aria-label={t("Next project")} onClick={() => go(1)}>
                    <ArrowDownIcon size={20} weight="bold" aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
