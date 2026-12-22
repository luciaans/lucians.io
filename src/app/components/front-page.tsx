import { LinkedinLogoIcon } from "@phosphor-icons/react/dist/csr/LinkedinLogo";
import { InstagramLogoIcon } from "@phosphor-icons/react/dist/csr/InstagramLogo";
import { DiscordLogoIcon } from "@phosphor-icons/react/dist/csr/DiscordLogo";
import GithubActivity from "./github-activity";
import { useGlobal } from "../../context-providers/global-provider";
import { navigateSection } from "./sections";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import { showProject } from "./case-stack";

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

const editions = [
    ["orca-scribe", "Orca Scribe", "Compare papers, draft manuscripts and check citations with your AI agent."],
    [
        "posestrip",
        "PoseStrip",
        "Create photo strips and Instagram Stories in your browser. Photos stay on your device.",
    ],
    [
        "sidis",
        "SIDIS",
        "Staff at Pesantren Al-Jihad can log incidents, review student histories and export PDF reports.",
    ],
    ["poniva", "PONIVA", "PONIVA maps population data for each district in Pontianak."],
    ["scaleup", "ScaleUp", "ScaleUp tracks meals and weight, even when your phone is offline."],
    ["kalimas-gallery", "Kalimasite", "A digital home for the people and stories of Desa Kalimas."],
    ["mutabaah", "Mutaba'ah", "Student advisors can follow daily worship records in one place."],
    ["masjid-nurrudin", "Nurrudin", "I rebuilt Masjid Nurrudin in Roblox so visitors can explore it together."],
];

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
    const [index, setIndex] = useState(0);
    const still = useReducedMotion();
    const [command, setCommand] = useState<string | null>(null);
    const [focused, setFocused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const manual = focused || command !== null;

    function changeProject(step: number) {
        setCommand(null);
        setIndex((current) => (current + step + editions.length) % editions.length);
    }

    useEffect(() => {
        if (still || manual || hovered) return;
        const timer = setTimeout(() => changeProject(1), 9400);
        return () => clearTimeout(timer);
    }, [index, still, manual, hovered]);

    const [slug, title, note] = editions[index];
    const number = String(index + 1).padStart(2, "0");
    const hint = language === "id" ? "Ketik help" : "Type help";
    const output = () => {
        switch (command) {
            case "clear":
                return null;
            case "help":
                return (
                    <div className="cli-links">
                        {["about", "projects", "github", "clear"].map((name) => (
                            <button key={name} onClick={() => setCommand(name)}>
                                {name}
                            </button>
                        ))}
                    </div>
                );
            case "github":
                return <a href="https://github.com/luciaans">github.com/luciaans &#8599;</a>;
            case "about":
                return (
                    <>
                        <div>{t("I build apps and interactive maps.")}</div>
                        <a href="/About" onClick={navigateSection}>
                            {t("About me")} &rarr;
                        </a>
                    </>
                );
            case "projects":
            case "ls":
            case "ls projects/":
                return (
                    <div className="cli-links">
                        {editions.map(([id, name], i) => (
                            <button key={id} onClick={() => changeProject(i - index)}>
                                {name}/
                            </button>
                        ))}
                    </div>
                );
            default:
                return (
                    <span>
                        {language === "id" ? "Perintah tidak dikenal." : "Unknown command."} {hint}.
                    </span>
                );
        }
    };
    const artwork = (
        <>
            <svg className="type" viewBox="0 0 1000 265" aria-hidden>
                <NameLines />
            </svg>
            <span className="author" aria-hidden>
                <Image
                    src="/elias-portrait.png"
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
    return (
        <header className="hero">
            <div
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
                <h1 aria-label="Lucians, aka Kiki">{artwork}</h1>
                <div aria-hidden className="ink-lens">
                    {artwork}
                </div>

                <div className="bio">
                    <RoleLabel />
                    <h2>{t("I build software and make sense of data.")}</h2>
                    <p>
                        {language === "id"
                            ? "Saya tinggal di Kalimantan Barat, Indonesia. Saya senang mencari pola dalam data dan memanfaatkan AI untuk membuat aplikasi yang berguna."
                            : "I'm based in West Borneo, Indonesia. I enjoy finding patterns in data and turning them into useful tools with AI."}
                    </p>
                </div>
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
                <article
                    className="project-console"
                    aria-label="Terminal"
                    data-manual={manual}
                    onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") setHovered(true);
                    }}
                    onPointerLeave={() => setHovered(false)}
                    onFocus={() => setFocused(true)}
                    onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
                    }}
                >
                    <div className="terminal-bar">
                        <span>
                            lucians@arch<span>:~/projects</span>
                        </span>
                        <div className="pager">
                            <button aria-label={t("Previous project")} onClick={() => changeProject(-1)}>
                                &larr;
                            </button>
                            <span>
                                {number}/{String(editions.length).padStart(2, "0")}
                            </span>
                            <button aria-label={t("Next project")} onClick={() => changeProject(1)}>
                                &rarr;
                            </button>
                        </div>
                    </div>
                    <div className="terminal-body" data-lenis-prevent>
                        {command === null ? (
                            <div key={slug} className="demo">
                                <div className="command">
                                    <b>&#10095;</b> ./run {slug}
                                </div>
                                <div className="transfer" aria-hidden>
                                    <span>[</span>
                                    <i />
                                    <span>]</span>
                                </div>
                                <div className="result">
                                    <button aria-controls={slug} onClick={() => showProject(slug)}>
                                        <b>&#10003;</b> {title} +
                                    </button>
                                    <div>{t(note)}</div>
                                </div>
                            </div>
                        ) : (
                            <div role="status">
                                {command !== "clear" && (
                                    <div className="command">
                                        <b>&#10095;</b> {command}
                                    </div>
                                )}
                                {output()}
                            </div>
                        )}
                    </div>
                    <form
                        className="prompt"
                        onSubmit={(e) => {
                            e.preventDefault();
                            const field = e.currentTarget.elements.namedItem("cmd") as HTMLInputElement;
                            const value = field.value.trim().toLowerCase();
                            if (!value) return;
                            const target = editions.findIndex(([id]) => value === "./run " + id);
                            if (target >= 0) changeProject(target - index);
                            else setCommand(value);
                            field.value = "";
                        }}
                    >
                        <b aria-hidden>&#10095;</b>
                        <input
                            name="cmd"
                            maxLength={32}
                            autoComplete="off"
                            spellCheck={false}
                            autoCapitalize="none"
                            placeholder={hint}
                            aria-label={language === "id" ? "Perintah terminal" : "Terminal command"}
                            onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                    setCommand(null);
                                    e.currentTarget.value = "";
                                    e.currentTarget.blur();
                                }
                            }}
                        />
                        {command !== null && (
                            <button type="button" onClick={() => setCommand(null)}>
                                {language === "id" ? "Kembali" : "Back"}
                            </button>
                        )}
                        <button type="submit" aria-label={language === "id" ? "Jalankan" : "Run"}>
                            &#8629;
                        </button>
                    </form>
                </article>
            </div>
        </header>
    );
}
