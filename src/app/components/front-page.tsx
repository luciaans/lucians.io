import { LinkedinLogoIcon } from "@phosphor-icons/react/dist/csr/LinkedinLogo";
import { InstagramLogoIcon } from "@phosphor-icons/react/dist/csr/InstagramLogo";
import { DiscordLogoIcon } from "@phosphor-icons/react/dist/csr/DiscordLogo";
import DiscordActivity from "./discord-activity";
import GithubActivity from "./github-activity";
import HeroTerminal from "./hero-terminal";
import { useGlobal } from "../../context-providers/global-provider";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

const roles = ["Software Engineer", "Data Analyst", "AI Specialist"];

function RoleLabel() {
    const still = useReducedMotion();
    const [text, setText] = useState({ fixed: roles[0], changing: "" });
    useEffect(() => {
        if (still) return;
        const symbols = "01#%_@47X$";
        let index = 0;
        let frame = 0;
        let timer: number;
        function tick() {
            const role = roles[index];
            const split = Math.floor((role.length * frame) / 12);
            const changing = role
                .slice(split)
                .replace(/\S/g, () => symbols[Math.floor(Math.random() * symbols.length)]);
            setText({ fixed: role.slice(0, split), changing });
            if (frame === 12) {
                index = (index + 1) % roles.length;
                frame = 0;
                timer = window.setTimeout(tick, 3000);
            } else {
                frame++;
                timer = window.setTimeout(tick, 50);
            }
        }
        tick();
        return () => window.clearTimeout(timer);
    }, [still]);
    return (
        <small className="roles" lang="en">
            <span className="sr-only">{roles.join(", ")}</span>
            <span aria-hidden="true">
                {still ? (
                    roles.map((role) => (
                        <span key={role} className="block">
                            {role}
                        </span>
                    ))
                ) : (
                    <>
                        {text.fixed}
                        <span className="scramble">{text.changing}</span>
                    </>
                )}
            </span>
        </small>
    );
}

export function NameLines() {
    return (
        <g className="name-lines">
            <text className="given-name" x="-9" y="140" fontSize="192" textLength="735" lengthAdjust="spacingAndGlyphs">
                LUCIANS
            </text>
            <g className="nickname">
                <text className="alias" x="571" y="242" fontSize="112" textLength="144" lengthAdjust="spacingAndGlyphs">
                    aka
                </text>
                <text x="723" y="254" fontSize="135" textLength="282" lengthAdjust="spacingAndGlyphs">
                    KIKI
                </text>
            </g>
        </g>
    );
}

export default function FrontPage() {
    const { t, language } = useGlobal();
    const still = useReducedMotion();
    const spreadRef = useRef<HTMLDivElement>(null);
    const eyeHostRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        if (still) return;

        function resetLook() {
            const spread = spreadRef.current;
            if (!spread) return;
            spread.style.setProperty("--look-x", "0");
            spread.style.setProperty("--look-y", "0");
            spread.style.setProperty("--prox", "0");
        }

        function onPointerMove(e: PointerEvent) {
            if (e.pointerType !== "mouse") return;
            const spread = spreadRef.current;
            const host = eyeHostRef.current;
            if (!spread || !host) return;
            const r = host.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) return;

            const eyeX = r.left + r.width * 0.525;
            const eyeY = r.top + r.height * 0.46;
            const dx = e.clientX - eyeX;
            const dy = e.clientY - eyeY;
            const dist = Math.hypot(dx, dy) || 1;
            const mag = Math.min(1, dist / 260);
            const lx = (dx / dist) * mag;
            const ly = (dy / dist) * mag;
            const prox = Math.max(0, 1 - dist / 340);
            spread.style.setProperty("--look-x", lx.toFixed(3));
            spread.style.setProperty("--look-y", ly.toFixed(3));
            spread.style.setProperty("--prox", prox.toFixed(3));
        }

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", resetLook);
        window.addEventListener("blur", resetLook);
        return () => {
            window.removeEventListener("pointermove", onPointerMove);
            document.documentElement.removeEventListener("pointerleave", resetLook);
            window.removeEventListener("blur", resetLook);
        };
    }, [still]);

    function renderArtwork(suffix: "base" | "lens") {
        const clipId = `hero-eye-clip-${suffix}`;
        const blurId = `hero-eye-soft-${suffix}`;
        return (
            <>
                <svg className="type" viewBox="0 0 1000 265" aria-hidden>
                    <NameLines />
                </svg>
                <span ref={suffix === "base" ? eyeHostRef : undefined} className="hero-illusion" aria-hidden>
                    <span className="hero-glitch-wrap hero-glitch-wrap-a" aria-hidden="true">
                        <span className="hero-glitch hero-glitch-a" />
                    </span>
                    <span className="hero-glitch-wrap hero-glitch-wrap-b" aria-hidden="true">
                        <span className="hero-glitch hero-glitch-b" />
                    </span>
                    <span className="hero-illusion-ink">
                        <svg className="hero-eye-rig" viewBox="0 0 992 1000" fill="none" aria-hidden="true">
                            <defs>
                                <clipPath id={clipId}>
                                    <path d="M 446 452 Q 524 426 602 448 Q 544 485 500 483 Q 468 479 446 452 Z" />
                                </clipPath>
                                <filter id={blurId} x="-25%" y="-25%" width="150%" height="150%">
                                    <feGaussianBlur stdDeviation="1.4" />
                                </filter>
                            </defs>
                            <g clipPath={`url(#${clipId})`}>
                                <g className="hero-eye-pupil" filter={`url(#${blurId})`}>
                                    <ellipse cx="528" cy="450" rx="29" ry="22" fill="#351e30" />
                                    <ellipse cx="528" cy="451" rx="17" ry="14" fill="#1b0e19" />
                                    <ellipse cx="519" cy="447" rx="3.2" ry="2.2" fill="#efe9ff" opacity="0.45" />
                                </g>
                                <g className="hero-eye-lid">
                                    <rect className="hero-eye-lid-fill" x="440" y="424" width="170" height="72" />
                                    <path
                                        d="M 442 490 Q 524 500 606 490"
                                        stroke="#321c2d"
                                        strokeWidth="9"
                                        strokeLinecap="round"
                                    />
                                </g>
                            </g>
                        </svg>
                        <span className="hero-glitch-scan" aria-hidden="true" />
                    </span>
                </span>
                <span className="author" aria-hidden>
                    <Image
                        src="/lucians-portrait.png"
                        alt=""
                        width={2048}
                        height={2048}
                        sizes="(max-width: 760px) 70vw, (max-width: 1680px) 52vw, 840px"
                        priority
                        quality={90}
                    />
                </span>
            </>
        );
    }

    return (
        <header className="hero">
            <div
                ref={spreadRef}
                className="spread"
                onPointerLeave={(e) => {
                    e.currentTarget.style.removeProperty("--spot");
                    e.currentTarget.style.removeProperty("--pan");
                }}
                onPointerMove={(e) => {
                    if (still || e.pointerType !== "mouse") return;
                    const box = e.currentTarget.getBoundingClientRect();
                    const x = e.clientX - box.left;
                    const y = e.clientY - box.top;
                    e.currentTarget.style.setProperty("--spot", x + "px " + y + "px");
                    e.currentTarget.style.setProperty("--pan", (x / box.width - 0.5) * 5 + "%");
                }}
            >
                <svg width="0" height="0" className="absolute" aria-hidden>
                    <defs>
                        {/* Inset the filled glyphs so overlapping font contours never draw interior seams. */}
                        <filter id="letter-inset" colorInterpolationFilters="sRGB">
                            <feMorphology operator="erode" radius="1.9" />
                        </filter>
                        <filter id="violet-ink" colorInterpolationFilters="sRGB">
                            <feColorMatrix type="saturate" values="0" />
                            <feComponentTransfer>
                                <feFuncR type="table" tableValues="0.06 0.19 0.37 0.52 0.65" />
                                <feFuncG type="table" tableValues="0.08 0.20 0.36 0.50 0.64" />
                                <feFuncB type="table" tableValues="0.15 0.34 0.56 0.74 0.88" />
                            </feComponentTransfer>
                        </filter>
                    </defs>
                </svg>
                <h1 aria-label="Lucians, aka Kiki">{renderArtwork("base")}</h1>
                <div aria-hidden className="ink-lens">
                    {renderArtwork("lens")}
                </div>

                <div className="bio">
                    <RoleLabel />
                    <h2>{t("I build software and make sense of data.")}</h2>
                    <p>
                        {language === "id"
                            ? "Tinggal di Kalimantan Barat, Indonesia. Suka membaca pola dari data dan mengubahnya jadi aplikasi bermanfaat dengan AI."
                            : "I'm based in West Borneo, Indonesia. I enjoy finding patterns in data and turning them into useful tools with AI."}
                    </p>
                </div>
                <DiscordActivity />
                <div className="social">
                    <a href="https://www.linkedin.com/in/kikialqadrie/">
                        <LinkedinLogoIcon size="1.3em" weight="fill" aria-hidden="true" />
                        LinkedIn
                    </a>{" "}
                    <b aria-hidden="true">/</b>
                    <a href="https://www.instagram.com/kikiinyaa/">
                        <InstagramLogoIcon size="1.3em" weight="bold" aria-hidden="true" />
                        Instagram
                    </a>
                    <b aria-hidden="true">/</b>
                    <a href="https://discord.com/users/867236993683816458">
                        <DiscordLogoIcon size="1.3em" weight="fill" aria-hidden="true" />
                        Discord
                    </a>
                </div>
                <GithubActivity />
                <HeroTerminal />
            </div>
        </header>
    );
}
