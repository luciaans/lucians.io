"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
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
            {t(item.category === "Copyright" ? "Verify copyright" : "Verify certificate")} &#8599;
        </a>
    ) : null;
}

export default function Credentials() {
    const { t, language } = useGlobal();
    const [index, setIndex] = useState<number | null>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const grid = useRef<HTMLElement>(null);
    const item = index === null ? null : credentials[index];
    const open = item !== null;

    useEffect(() => {
        if (!open) return;
        const panel = dialog.current!;
        panel.showModal();
        panel.focus();
        const unlock = lockPageScroll();
        return () => {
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
        const y = to.top + to.height / 2 - (from.top + from.height / 2);
        const scale = Math.min(to.width / from.width, to.height / from.height);
        panel.dataset.closing = "true";
        const exit = panel.animate(
            [
                { transform: "none", opacity: 1 },
                { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: 0 },
            ],
            { duration: 230, easing: "cubic-bezier(.22,.8,.2,1)", fill: "forwards" }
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
        if (document.activeElement?.tagName === "A") panel.focus();
        panel.scrollTop = 0;
        setIndex((current) => (current === null ? null : (current + delta + credentials.length) % credentials.length));
    }

    return (
        <>
            <section ref={grid} className="credential-grid" aria-label={t("Credentials list")}>
                {credentials.map((entry, idx) => (
                    <figure key={entry.id}>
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
                    </figure>
                ))}
            </section>
            <dialog
                ref={dialog}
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
                        <div className="credential-document">
                            <Image
                                key={item.image}
                                src={item.image}
                                alt={t(item.title)}
                                width={item.width}
                                height={item.height}
                                sizes="(max-width: 800px) 94vw, 65vw"
                                loading="eager"
                            />
                        </div>
                        <div className="credential-info" aria-live="polite">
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
                                                item.category === "Copyright" ? "Registration number" : "Certificate ID"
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
                        <div className="credential-controls">
                            <button aria-label={t("Previous")} onClick={() => step(-1)}>
                                &larr;
                            </button>
                            <span>
                                {index + 1} / {credentials.length}
                            </span>
                            <button aria-label={t("Next")} onClick={() => step(1)}>
                                &rarr;
                            </button>
                        </div>
                    </div>
                )}
            </dialog>
        </>
    );
}
