"use client";

import { useRef, type PointerEvent } from "react";
import { motion, useInView, useReducedMotion, useScroll, useSpring } from "framer-motion";
import Image from "next/image";
import { useGlobal } from "../../context-providers/global-provider";
import { activities, type ActivityItem } from "../../data/activities";

function ActivityRow({ activity, index, reduced }: { activity: ActivityItem; index: number; reduced: boolean }) {
    const { t } = useGlobal();
    const rowRef = useRef<HTMLElement>(null);
    const inView = useInView(rowRef, { once: true, amount: 0.15 });
    const visible = reduced || inView;
    const delay = reduced ? 0 : Math.min(index * 0.04, 0.12);

    const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
        if (reduced || e.pointerType === "touch") return;
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
        e.currentTarget.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
    };

    const handlePointerEnter = (e: PointerEvent<HTMLDivElement>) => {
        if (reduced || e.pointerType === "touch") return;
        handlePointerMove(e);
        e.currentTarget.setAttribute("data-hovered", "true");
    };

    const handlePointerLeave = (e: PointerEvent<HTMLDivElement>) => {
        e.currentTarget.removeAttribute("data-hovered");
    };

    return (
        <article ref={rowRef} data-visible={visible ? "true" : "false"}>
            <motion.time
                initial={reduced ? false : { opacity: 0, x: -10 }}
                animate={visible ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
            >
                {t(activity.date)}
            </motion.time>
            <div className="activity-track">
                <motion.span
                    className="activity-node"
                    aria-hidden="true"
                    initial={reduced ? false : { opacity: 0, scale: 0.4 }}
                    animate={visible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
                    transition={
                        reduced
                            ? { duration: 0.01 }
                            : { type: "spring", stiffness: 320, damping: 22, delay: delay + 0.04 }
                    }
                />
                <motion.div
                    className="activity-card"
                    initial={reduced ? false : { opacity: 0, y: 22, scale: 0.985 }}
                    animate={visible ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 22, scale: 0.985 }}
                    transition={{ duration: 0.48, delay: delay + 0.06, ease: [0.22, 1, 0.36, 1] }}
                    onPointerEnter={handlePointerEnter}
                    onPointerMove={handlePointerMove}
                    onPointerLeave={handlePointerLeave}
                    onPointerCancel={handlePointerLeave}
                >
                    <h3>{t(activity.title)}</h3>
                    <p>{t(activity.description)}</p>
                    {/* TODO: Add photo to public/activities/ and reference in src/data/activities.ts */}
                    {activity.photo && (
                        <Image
                            src={activity.photo}
                            alt={activity.photoAlt ?? t(activity.title)}
                            width={800}
                            height={500}
                            loading="lazy"
                        />
                    )}
                </motion.div>
            </div>
        </article>
    );
}

export default function Activities() {
    const { t } = useGlobal();
    const listRef = useRef<HTMLElement>(null);
    const reduced = Boolean(useReducedMotion());
    const { scrollYProgress } = useScroll({
        target: listRef,
        offset: ["start 78%", "end 68%"],
    });
    const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

    return (
        <section ref={listRef} aria-label={t("Activity timeline")} className="activity-list">
            <motion.span className="activity-beam" aria-hidden="true" style={reduced ? undefined : { scaleY }} />
            {activities.map((activity, index) => (
                <ActivityRow key={activity.id} activity={activity} index={index} reduced={reduced} />
            ))}
        </section>
    );
}
