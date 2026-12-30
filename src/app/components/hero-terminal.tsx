"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useGlobal } from "../../context-providers/global-provider";
import { projectsByDate } from "../../data/projects";
import { showProject } from "./case-stack";
import { navigateSection } from "./sections";

const terminalProjects: [slug: string, title: string, note: string][] = [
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
    ["masjid-nurrudin", "Nurrudin Mosque", "I rebuilt Nurrudin Mosque in Roblox so visitors can explore it together."],
    ["velune", "Velune", "Open-source Spotify Web Player client for Android, Android TV and Wear OS."],
    ["bloodforge", "Bloodforge", "HTTP/1.1 load testing tool in Blood with a live GPU dashboard and SQLite diffs."],
    ["lucravex", "Lucravex", "Record your screen on Windows, trim pauses and add automatic zooms to product demos."],
    ["netvoy", "Netvoy", "Manage MikroTik hotspots and print hourly Wi-Fi vouchers from a local dashboard."],
];

const editions = projectsByDate.flatMap(({ slug }) => terminalProjects.filter(([id]) => id === slug));

const COMMAND_NAMES = [
    "help",
    "whoami",
    "skills",
    "projects",
    "credentials",
    "activities",
    "contact",
    "clear",
    "github",
];

const HELP_ITEMS: [cmd: string, en: string, id: string][] = [
    ["whoami", "profile & bio", "profil & bio"],
    ["skills", "tech stack", "tech stack"],
    ["projects", `all ${editions.length} builds`, `semua ${editions.length} project`],
    ["credentials", "certs & HKI", "sertifikat & HKI"],
    ["activities", "recent timeline", "aktivitas terbaru"],
    ["contact", "socials & links", "sosial & link"],
    ["clear", "live showcase", "kembali ke demo"],
];

type CommandState = {
    raw: string;
    id: number;
};

export default function HeroTerminal() {
    const { t, language } = useGlobal();
    const isId = language === "id";
    const still = Boolean(useReducedMotion());

    const [index, setIndex] = useState(0);
    const [command, setCommand] = useState<CommandState | null>(null);
    const [inputFocused, setInputFocused] = useState(false);
    const [hovered, setHovered] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const historyRef = useRef<string[]>([]);
    const historyIdxRef = useRef(-1);
    const nextCmdId = useRef(1);

    const manual = inputFocused || command !== null;

    function selectProject(nextIndex: number) {
        setCommand(null);
        setIndex((nextIndex + editions.length) % editions.length);
    }

    function stepProject(step: number) {
        setCommand(null);
        setIndex((current) => (current + step + editions.length) % editions.length);
    }

    function invokeCommand(rawInput: string) {
        const value = rawInput.trim().toLowerCase();
        if (!value) return;

        const hist = historyRef.current;
        if (hist[hist.length - 1] !== value) hist.push(value);
        historyIdxRef.current = -1;

        if (value === "clear" || value === "exit" || value === "reset") {
            setCommand(null);
            return;
        }

        const isOpen = value.startsWith("open ");
        const runArg = value.startsWith("./run ")
            ? value.slice(6).trim()
            : value.startsWith("run ")
              ? value.slice(4).trim()
              : isOpen
                ? value.slice(5).trim()
                : null;

        if (runArg) {
            const matchIdx = editions.findIndex(
                ([id, name]) => id === runArg || id.startsWith(runArg) || name.toLowerCase().includes(runArg)
            );
            if (matchIdx >= 0) {
                selectProject(matchIdx);
                if (isOpen) showProject(editions[matchIdx][0]);
                return;
            }
        } else {
            const exactIdx = editions.findIndex(([id, name]) => id === value || name.toLowerCase() === value);
            if (exactIdx >= 0) {
                selectProject(exactIdx);
                return;
            }
        }

        setCommand({ raw: value, id: nextCmdId.current++ });
    }

    useEffect(() => {
        if (bodyRef.current) bodyRef.current.scrollTop = 0;
    }, [command]);

    useEffect(() => {
        if (still || manual || hovered) return;
        const timer = window.setTimeout(() => {
            setIndex((current) => (current + 1) % editions.length);
        }, 7500);
        return () => window.clearTimeout(timer);
    }, [index, still, manual, hovered]);

    const [slug, title, note] = editions[index];
    const number = String(index + 1).padStart(2, "0");
    const hint = isId ? "Ketik help" : "Type help";

    function renderOutput(cmd: string) {
        switch (cmd) {
            case "help":
            case "?":
            case "man":
                return (
                    <div className="cli-help">
                        {HELP_ITEMS.map(([name, en, id]) => (
                            <button
                                key={name}
                                type="button"
                                className="cli-help-item"
                                onClick={() => invokeCommand(name)}
                            >
                                <span>{name}</span>
                                <small>{isId ? id : en}</small>
                            </button>
                        ))}
                    </div>
                );

            case "whoami":
            case "about":
            case "neofetch":
                return (
                    <div className="cli-kv">
                        <div>
                            <span>user</span>
                            <span>kiki@lucians</span>
                        </div>
                        <div>
                            <span>{isId ? "lokasi" : "base"}</span>
                            <span>{isId ? "Kalimantan Barat, ID" : "West Borneo, Indonesia"}</span>
                        </div>
                        <div>
                            <span>{isId ? "peran" : "role"}</span>
                            <span>Software · Data · AI</span>
                        </div>
                        <div>
                            <span>{isId ? "studi" : "edu"}</span>
                            <span>S.Kom UM Pontianak (3.83)</span>
                        </div>
                        <a href="/About" onClick={navigateSection}>
                            {t("About me")}{" "}
                            <span className="cli-arrow" aria-hidden="true">
                                &#8599;
                            </span>
                        </a>
                    </div>
                );

            case "skills":
            case "stack":
            case "tech":
                return (
                    <div className="cli-kv">
                        <div>
                            <span>lang</span>
                            <span>TS, JS, Python, Java, Lua, Rust</span>
                        </div>
                        <div>
                            <span>web</span>
                            <span>Next.js, React, Flutter, Tailwind</span>
                        </div>
                        <div>
                            <span>data</span>
                            <span>PostgreSQL, Supabase, Leaflet</span>
                        </div>
                        <a href="/About" onClick={navigateSection}>
                            {t("Technical Toolkit")}{" "}
                            <span className="cli-arrow" aria-hidden="true">
                                &#8599;
                            </span>
                        </a>
                    </div>
                );

            case "projects":
            case "ls":
            case "ls projects":
            case "ls projects/":
                return (
                    <div className="cli-links">
                        {editions.map(([id, name], i) => (
                            <button key={id} type="button" onClick={() => selectProject(i)}>
                                {name}/
                            </button>
                        ))}
                    </div>
                );

            case "credentials":
            case "certs":
            case "hki":
                return (
                    <div className="cli-kv">
                        <div>
                            <span>dicoding</span>
                            <span>AI &amp; JavaScript Fundamentals</span>
                        </div>
                        <div>
                            <span>hki</span>
                            <span>DJKI #001529903</span>
                        </div>
                        <div>
                            <span>intern</span>
                            <span>Diskominfo Pontianak</span>
                        </div>
                        <a href="/Credentials" onClick={navigateSection}>
                            {t("Credentials")}{" "}
                            <span className="cli-arrow" aria-hidden="true">
                                &#8599;
                            </span>
                        </a>
                    </div>
                );

            case "activities":
            case "log":
            case "timeline":
                return (
                    <div className="cli-kv">
                        <div>
                            <span>2026-27</span>
                            <span>{isId ? "Mitra Statistik BPS Kubu Raya" : "Statistical Partner BPS Kubu Raya"}</span>
                        </div>
                        <div>
                            <span>2026</span>
                            <span>{isId ? "Web Monitoring Al Jihad" : "Al Jihad Monitoring Web"}</span>
                        </div>
                        <div>
                            <span>2026</span>
                            <span>{isId ? "Pencatatan HKI Masjid Nurrudin" : "HKI Nurrudin Mosque"}</span>
                        </div>
                        <a href="/Activities" onClick={navigateSection}>
                            {t("Activities")}{" "}
                            <span className="cli-arrow" aria-hidden="true">
                                &#8599;
                            </span>
                        </a>
                    </div>
                );

            case "contact":
            case "social":
            case "links":
            case "github":
                return (
                    <div className="cli-links">
                        <a href="https://github.com/luciaans" target="_blank" rel="noopener noreferrer">
                            GitHub{" "}
                            <span className="cli-arrow" aria-hidden="true">
                                &#8599;
                            </span>
                        </a>
                        <a href="https://www.linkedin.com/in/kikialqadrie/" target="_blank" rel="noopener noreferrer">
                            LinkedIn{" "}
                            <span className="cli-arrow" aria-hidden="true">
                                &#8599;
                            </span>
                        </a>
                        <a href="https://www.instagram.com/kikiinyaa/" target="_blank" rel="noopener noreferrer">
                            Instagram{" "}
                            <span className="cli-arrow" aria-hidden="true">
                                &#8599;
                            </span>
                        </a>
                        <a
                            href="https://discord.com/users/867236993683816458"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Discord{" "}
                            <span className="cli-arrow" aria-hidden="true">
                                &#8599;
                            </span>
                        </a>
                    </div>
                );

            default:
                return (
                    <div className="cli-unknown">
                        <span>{isId ? `Perintah tidak dikenal: ${cmd}.` : `Unknown command: ${cmd}.`}</span>{" "}
                        <button type="button" onClick={() => invokeCommand("help")}>
                            help
                        </button>
                    </div>
                );
        }
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        const input = e.currentTarget;
        if (e.key === "Escape") {
            setCommand(null);
            input.value = "";
            historyIdxRef.current = -1;
            input.blur();
            return;
        }

        if (e.key === "Tab") {
            e.preventDefault();
            const raw = input.value.trim().toLowerCase();
            if (!raw) return;

            if (raw.startsWith("./run ") || raw.startsWith("run ")) {
                const prefix = raw.startsWith("./run ") ? "./run " : "run ";
                const partial = raw.slice(prefix.length);
                const hit = editions.find(([id]) => id.startsWith(partial));
                if (hit) input.value = prefix + hit[0];
                return;
            }

            const hitCmd = COMMAND_NAMES.find((c) => c.startsWith(raw));
            if (hitCmd) input.value = hitCmd;
            return;
        }

        if (e.key === "ArrowUp") {
            const hist = historyRef.current;
            if (hist.length === 0) return;
            e.preventDefault();
            const nextIdx = historyIdxRef.current === -1 ? hist.length - 1 : Math.max(0, historyIdxRef.current - 1);
            historyIdxRef.current = nextIdx;
            input.value = hist[nextIdx];
            const len = input.value.length;
            requestAnimationFrame(() => input.setSelectionRange(len, len));
            return;
        }

        if (e.key === "ArrowDown") {
            const hist = historyRef.current;
            if (historyIdxRef.current === -1) return;
            e.preventDefault();
            if (historyIdxRef.current >= hist.length - 1) {
                historyIdxRef.current = -1;
                input.value = "";
            } else {
                const nextIdx = historyIdxRef.current + 1;
                historyIdxRef.current = nextIdx;
                input.value = hist[nextIdx];
                const len = input.value.length;
                requestAnimationFrame(() => input.setSelectionRange(len, len));
            }
        }
    }

    return (
        <article
            className="project-console"
            aria-label="Terminal"
            data-manual={manual}
            onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setHovered(true);
            }}
            onPointerLeave={() => setHovered(false)}
        >
            <div className="terminal-bar">
                <div className="terminal-dots" aria-hidden="true">
                    <span className="terminal-dot-r" />
                    <span className="terminal-dot-y" />
                    <span className="terminal-dot-g" />
                </div>
                <span>
                    lucians@arch<span>:~/projects</span>
                </span>
                <div className="pager">
                    <button type="button" aria-label={t("Previous project")} onClick={() => stepProject(-1)}>
                        &larr;
                    </button>
                    <span>
                        {number}/{String(editions.length).padStart(2, "0")}
                    </span>
                    <button type="button" aria-label={t("Next project")} onClick={() => stepProject(1)}>
                        &rarr;
                    </button>
                </div>
            </div>

            <div
                ref={bodyRef}
                className="terminal-body"
                data-lenis-prevent
                onClick={(e) => {
                    if (e.target instanceof Element && e.target.closest("a, button")) return;
                    inputRef.current?.focus({ preventScroll: true });
                }}
            >
                {command === null ? (
                    <div key={slug} className="demo">
                        <div className="command">
                            <b>&#10095;</b> ./run {slug}
                        </div>
                        <div className="transfer" aria-hidden="true">
                            <span>[</span>
                            <i />
                            <span>]</span>
                        </div>
                        <div className="result">
                            <button type="button" aria-controls={slug} onClick={() => showProject(slug)}>
                                <b>&#10003;</b> {title}{" "}
                                <span className="cli-arrow" aria-hidden="true">
                                    &#8599;
                                </span>
                            </button>
                            <div>{t(note)}</div>
                        </div>
                    </div>
                ) : (
                    <div key={command.id} className="cli-out" role="status">
                        <div className="command">
                            <b>&#10095;</b> {command.raw}
                        </div>
                        {renderOutput(command.raw)}
                    </div>
                )}
            </div>

            <form
                className="prompt"
                onSubmit={(e) => {
                    e.preventDefault();
                    const field = inputRef.current;
                    if (!field) return;
                    invokeCommand(field.value);
                    field.value = "";
                }}
            >
                <b aria-hidden="true">&#10095;</b>
                <input
                    ref={inputRef}
                    name="cmd"
                    maxLength={32}
                    autoComplete="off"
                    spellCheck={false}
                    autoCapitalize="none"
                    placeholder={hint}
                    aria-label={isId ? "Perintah terminal" : "Terminal command"}
                    onFocus={() => setInputFocused(true)}
                    onBlur={() => setInputFocused(false)}
                    onKeyDown={handleKeyDown}
                />
                {command !== null && (
                    <button type="button" onClick={() => setCommand(null)}>
                        {isId ? "Kembali" : "Back"}
                    </button>
                )}
                <button type="submit" aria-label={isId ? "Jalankan" : "Run"}>
                    &#8629;
                </button>
            </form>
        </article>
    );
}
