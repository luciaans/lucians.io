"use client";

import { useGlobal } from "../../context-providers/global-provider";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { lockPageScroll } from "../components/sections";
import { credentials, type CredentialItem } from "../../data/credentials";

const UNDERLINE =
    "underline decoration-[color-mix(in_srgb,var(--foreground-color)_35%,transparent)] decoration-1 underline-offset-[5px] outline-none transition-opacity duration-150 hover:decoration-foreground focus-visible:decoration-foreground";

export default function Credentials() {
    const { t, language } = useGlobal();
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <>
            <section className="credential-grid" aria-label={t("Credentials list")}>
                {credentials.map((item, idx) => (
                    <figure key={item.id}>
                        <button
                            type="button"
                            onClick={() => setOpenIndex(idx)}
                            aria-label={language === "id" ? "Perbesar " + item.title : "View " + item.title + " larger"}
                        >
                            <Image
                                src={item.image}
                                alt={item.title}
                                width={item.width}
                                height={item.height}
                                loading="lazy"
                                sizes="(min-width: 1100px) 22vw, (min-width: 601px) 45vw, 92vw"
                            />
                        </button>
                        <figcaption>
                            <div className="credential-meta">
                                <span>{t(item.category)}</span>
                                <time>{t(item.date)}</time>
                            </div>
                            <h3>{item.title}</h3>
                            <p>{item.issuer}</p>
                            {item.credentialId && <small>ID: {item.credentialId}</small>}
                            {item.verifyLink && (
                                <a href={item.verifyLink} target="_blank" rel="noopener noreferrer">
                                    {t("verify certificate")} &#8599;
                                </a>
                            )}
                        </figcaption>
                    </figure>
                ))}
            </section>
            <Lightbox index={openIndex} items={credentials} onClose={() => setOpenIndex(null)} onStep={setOpenIndex} />
        </>
    );
}

/** Full-screen lightbox view of one credential */
function Lightbox({
    index,
    items,
    onClose,
    onStep,
}: {
    index: number | null;
    items: CredentialItem[];
    onClose: () => void;
    onStep: (i: number) => void;
}) {
    const { t } = useGlobal();
    const step = useCallback(
        (by: number) => {
            if (index === null) return;
            const nextIndex = (index + by + items.length) % items.length;
            onStep(nextIndex);
        },
        [index, items.length, onStep]
    );

    useEffect(() => {
        if (index === null) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            else if (e.key === "ArrowRight") step(1);
            else if (e.key === "ArrowLeft") step(-1);
        };
        window.addEventListener("keydown", onKey);
        const unlock = lockPageScroll();
        return () => {
            window.removeEventListener("keydown", onKey);
            unlock();
        };
    }, [index, onClose, step]);

    const item = index === null ? null : items[index];

    return (
        <AnimatePresence>
            {item && index !== null && (
                <motion.div
                    role="dialog"
                    data-lenis-prevent
                    aria-modal="true"
                    aria-label={item.title}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                    className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-[color-mix(in_srgb,var(--background-color)_94%,transparent)] p-4 sm:p-8 font-geistMono text-foreground backdrop-blur-sm"
                >
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2 }}
                        onClick={(e) => e.stopPropagation()}
                        className="flex max-h-[92vh] max-w-[94vw] flex-col items-center gap-4 overflow-y-auto"
                    >
                        <div className="relative max-h-[70vh] overflow-hidden rounded-[4px] border border-[color-mix(in_srgb,var(--foreground-color)_12%,transparent)] bg-[color-mix(in_srgb,var(--foreground-color)_3%,transparent)]">
                            <Image
                                src={item.image}
                                alt={item.title}
                                width={item.width}
                                height={item.height}
                                sizes="90vw"
                                className="h-auto max-h-[70vh] w-auto max-w-[90vw] object-contain"
                            />
                        </div>

                        <div className="flex w-full max-w-[800px] flex-col gap-2 rounded bg-[color-mix(in_srgb,var(--background-color)_90%,var(--foreground-color))] p-4 text-[13px] border border-[color-mix(in_srgb,var(--foreground-color)_10%,transparent)] shadow-lg">
                            <div className="flex items-start justify-between gap-4">
                                <span className="flex flex-col gap-1">
                                    <span className="font-semibold text-[15px]">{item.title}</span>
                                    <span className="opacity-70">
                                        {item.issuer} · {t(item.date)}
                                    </span>
                                </span>
                                <span className="flex items-center gap-3 tabular-nums shrink-0">
                                    <button
                                        type="button"
                                        aria-label={t("Previous")}
                                        onClick={() => step(-1)}
                                        className="opacity-50 outline-none transition-opacity hover:opacity-100 focus-visible:opacity-100 p-1"
                                    >
                                        ←
                                    </button>
                                    <span className="opacity-45 text-[12px]">
                                        {index + 1} / {items.length}
                                    </span>
                                    <button
                                        type="button"
                                        aria-label={t("Next")}
                                        onClick={() => step(1)}
                                        className="opacity-50 outline-none transition-opacity hover:opacity-100 focus-visible:opacity-100 p-1"
                                    >
                                        →
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={t("Close")}
                                        onClick={onClose}
                                        className="ml-2 opacity-50 outline-none hover:opacity-100 p-1 text-[16px]"
                                    >
                                        ✕
                                    </button>
                                </span>
                            </div>

                            {item.details && item.details.length > 0 && (
                                <ul className="mt-1 flex flex-col gap-1 border-t border-[color-mix(in_srgb,var(--foreground-color)_8%,transparent)] pt-2 text-[12px] opacity-75">
                                    {item.details.map((d, i) => (
                                        <li key={i}>{d}</li>
                                    ))}
                                </ul>
                            )}

                            {item.verifyLink && (
                                <div className="mt-1 pt-1">
                                    <a
                                        href={item.verifyLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`${UNDERLINE} text-[12px] opacity-80 hover:opacity-100`}
                                    >
                                        {t("verify certificate at issuer")} ↗
                                    </a>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
