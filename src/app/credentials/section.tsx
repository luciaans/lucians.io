"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useGlobal } from "../../context-providers/global-provider";
import { lockPageScroll } from "../components/sections";
import { credentials, type CredentialItem } from "../../data/credentials";

function Summary({ item }: { item: CredentialItem }) {
    const { t } = useGlobal();
    return (
        <>
            <div className="credential-meta">
                <span>{t(item.category)}</span>
                <time>{t(item.date)}</time>
            </div>
            <h3>{t(item.title)}</h3>
            <div>
                <p>{t(item.issuer)}</p>
                <Verify item={item} />
            </div>
        </>
    );
}

function Verify({ item }: { item: CredentialItem }) {
    const { t } = useGlobal();
    return item.verifyLink ? (
        <a href={item.verifyLink} target="_blank" rel="noopener noreferrer">
            {t(item.category === "Copyright" ? "Verify copyright" : "Verify certificate")}{" "}
            <span className="credential-arrow" aria-hidden="true">
                &#8599;
            </span>
        </a>
    ) : null;
}

export default function Credentials() {
    const { t, language } = useGlobal();
    const [index, setIndex] = useState<number | null>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const grid = useRef<HTMLElement>(null);
    const openIndexRef = useRef<number | null>(null);
    openIndexRef.current = index;
    const inView = useInView(grid, { once: true, amount: 0.1 });
    const reduced = Boolean(useReducedMotion());
    const item = index === null ? null : credentials[index];
    const open = item !== null;

    useEffect(() => {
        if (!open) return;
        const panel = dialog.current!;
        panel.showModal();
        panel.focus({ preventScroll: true });
        const unlock = lockPageScroll();

        let enter: Animation | undefined;
        const activeIdx = openIndexRef.current;
        if (activeIdx !== null && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const to = panel.getBoundingClientRect();
            const trigger = grid.current?.querySelectorAll("button")[activeIdx]?.getBoundingClientRect();
            if (trigger && trigger.width > 0 && trigger.height > 0 && to.width > 0 && to.height > 0) {
                const x = trigger.left + trigger.width / 2 - (to.left + to.width / 2);
                const y = trigger.top + trigger.height / 2 - (to.top + to.height / 2);
                const scale = Math.max(0.22, Math.min(trigger.width / to.width, trigger.height / to.height));
                enter = panel.animate(
                    [
                        { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: 0.12 },
                        { transform: "none", opacity: 1 },
                    ],
                    { duration: 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
                );
            }
        }

        return () => {
            enter?.cancel();
            panel.close();
            delete panel.dataset.closing;
            unlock();
        };
    }, [open]);

    function dismiss() {
        const panel = dialog.current!;
        if (index === null || panel.dataset.closing) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setIndex(null);

        const from = panel.getBoundingClientRect();
        const to = grid.current!.querySelectorAll("button")[index].getBoundingClientRect();
        const x = to.left + to.width / 2 - (from.left + from.width / 2);
        const y = to.top + to.height / 2 - (from.top + to.height / 2);
        const scale = Math.min(to.width / from.width, to.height / from.height);
        panel.dataset.closing = "true";
        const exit = panel.animate(
            [
                { transform: "none", opacity: 1 },
                { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: 0 },
            ],
            { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
        );
        exit.onfinish = () => {
            panel.close();
            exit.cancel();
            setIndex(null);
        };
    }

    function step(delta: number) {
        const panel = dialog.current!;
        if (panel.dataset.closing) return;
        if (document.activeElement?.tagName === "A") panel.focus({ preventScroll: true });
        panel.scrollTop = 0;
        setIndex((current) => (current === null ? null : (current + delta + credentials.length) % credentials.length));
    }

    return (
        <>
            <section ref={grid} className="credential-grid" aria-label={t("Credentials list")}>
                {credentials.map((entry, idx) => (
                    <motion.figure
                        key={entry.id}
                        initial={reduced ? false : { opacity: 0, y: 18 }}
                        animate={reduced || inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                        transition={
                            reduced
                                ? { duration: 0.01 }
                                : { duration: 0.46, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }
                        }
                    >
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            onClick={() => setIndex(idx)}
                            aria-label={(language === "id" ? "Perbesar " : "View ") + t(entry.title)}
                        >
                            <Image
                                src={entry.image}
                                alt={t(entry.title)}
                                width={entry.width}
                                height={entry.height}
                                sizes="(min-width: 1100px) 22vw, (min-width: 601px) 45vw, 92vw"
                            />
                        </button>
                        <figcaption>
                            <Summary item={entry} />
                        </figcaption>
                    </motion.figure>
                ))}
            </section>
            <dialog
                ref={dialog}
                tabIndex={-1}
                className="credential-view"
                data-lenis-prevent
                aria-label={item ? t(item.title) : undefined}
                onCancel={(e) => {
                    e.preventDefault();
                    dismiss();
                }}
                onClick={(e) => {
                    if (e.target === e.currentTarget) dismiss();
                }}
                onKeyDown={(e) => {
                    if (e.key === "ArrowRight") step(1);
                    if (e.key === "ArrowLeft") step(-1);
                }}
            >
                {item && index !== null && (
                    <div className="credential-panel">
                        <div className="credential-bar">
                            <span className="credential-bar-meta">
                                {t(item.category)} &middot; {index + 1} / {credentials.length}
                            </span>
                            <button
                                type="button"
                                className="credential-close"
                                aria-label={t("Close")}
                                onClick={dismiss}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="credential-document">
                            <Image
                                key={item.id}
                                className="credential-swap"
                                src={item.image}
                                alt={t(item.title)}
                                width={item.width}
                                height={item.height}
                                sizes="(max-width: 800px) 94vw, 65vw"
                                loading="eager"
                            />
                        </div>
                        <div className="credential-info" aria-live="polite">
                            <div key={item.id} className="credential-info-inner credential-swap">
                                <Summary item={item} />
                                <dl>
                                    {item.validUntil && (
                                        <div>
                                            <dt>{t("Valid until")}</dt>
                                            <dd>{t(item.validUntil)}</dd>
                                        </div>
                                    )}
                                    {item.credentialId && (
                                        <div>
                                            <dt>
                                                {t(
                                                    item.category === "Copyright"
                                                        ? "Registration number"
                                                        : "Certificate ID"
                                                )}
                                            </dt>
                                            <dd>{item.credentialId}</dd>
                                        </div>
                                    )}
                                    {item.details?.map(([label, value]) => (
                                        <div key={label}>
                                            <dt>{t(label)}</dt>
                                            <dd>{t(value)}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        </div>
                        <div className="credential-controls">
                            <button type="button" aria-label={t("Previous")} onClick={() => step(-1)}>
                                &larr;
                            </button>
                            <span>
                                {index + 1} / {credentials.length}
                            </span>
                            <button type="button" aria-label={t("Next")} onClick={() => step(1)}>
                                &rarr;
                            </button>
                        </div>
                    </div>
                )}
            </dialog>
        </>
    );
}
