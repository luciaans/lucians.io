"use client";

import { DiscordLogoIcon } from "@phosphor-icons/react/dist/csr/DiscordLogo";
import { GameControllerIcon } from "@phosphor-icons/react/dist/csr/GameController";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { useGlobal } from "../../context-providers/global-provider";
import { OrbitLogo } from "./lucians-mark";

const DISCORD_USER_ID = "867236993683816458";
const LANYARD_URL = `https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`;
const LANYARD_WS_URL = "wss://api.lanyard.rest/socket";

type LanyardActivity = {
    type: number;
    name: string;
    details?: string;
    state?: string;
    application_id?: string;
    emoji?: {
        id?: string | null;
        name?: string;
        animated?: boolean;
    };
    timestamps?: {
        start?: number;
        end?: number;
    };
    assets?: {
        large_image?: string;
        small_image?: string;
    };
};

type LanyardPayload = {
    discord_status: "online" | "idle" | "dnd" | "offline";
    discord_user: {
        id: string;
        username: string;
        display_name?: string;
        global_name?: string;
        avatar?: string;
    };
    activities: LanyardActivity[];
    listening_to_spotify: boolean;
    spotify?: {
        song: string;
        artist: string;
        album_art_url?: string;
        timestamps?: {
            start?: number;
            end?: number;
        };
    } | null;
};

function resolveAssetUrl(asset?: string, appId?: string): string | null {
    if (!asset) return null;
    if (asset.startsWith("mp:external/")) {
        return `https://media.discordapp.net/external/${asset.slice("mp:external/".length)}`;
    }
    if (asset.startsWith("spotify:")) {
        return `https://i.scdn.co/image/${asset.slice("spotify:".length)}`;
    }
    if (asset.startsWith("http://") || asset.startsWith("https://")) {
        return asset;
    }
    if (appId) {
        return `https://cdn.discordapp.com/app-assets/${appId}/${asset}.png?size=96`;
    }
    return null;
}

const STATUS_LABELS: Record<"online" | "idle" | "dnd" | "offline", { en: string; id: string }> = {
    online: { en: "Online", id: "Online" },
    idle: { en: "Idle", id: "Sedang santai" },
    dnd: { en: "Do Not Disturb", id: "Jangan ganggu" },
    offline: { en: "Offline", id: "Offline" },
};

const OFFLINE_QUIPS = {
    en: [
        "touching grass right now",
        "away from keyboard",
        "hanging out with cats",
        "out grabbing coffee",
        "recharging social battery",
    ],
    id: [
        "lagi menyentuh rumput",
        "lagi jauh dari keyboard",
        "main sama kucing dulu",
        "keluar cari kopi dulu",
        "ngecas baterai sosial",
    ],
};

function OfflineQuip({ isId }: { isId: boolean }) {
    const still = useReducedMotion();
    const [index, setIndex] = useState(0);
    const list = isId ? OFFLINE_QUIPS.id : OFFLINE_QUIPS.en;

    useEffect(() => {
        if (still) return;
        const interval = window.setInterval(() => {
            setIndex((prev) => (prev + 1) % list.length);
        }, 4200);
        return () => window.clearInterval(interval);
    }, [list.length, still]);

    const quip = list[index % list.length];
    return (
        <AnimatePresence mode="wait" initial={false}>
            <motion.span
                key={quip}
                style={{ display: "block" }}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
                <MarqueeText text={quip} />
            </motion.span>
        </AnimatePresence>
    );
}

function formatTime(ms: number): string {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) {
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function ElapsedTime({
    start,
    isId,
    compact,
    prefix,
}: {
    start: number;
    isId: boolean;
    compact?: boolean;
    prefix?: string;
}) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const interval = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);
        return () => window.clearInterval(interval);
    }, []);

    const elapsed = formatTime(Math.max(0, now - start));
    if (prefix) {
        return (
            <span className="dc-elapsed-line">
                {prefix} · <span className="dc-tabular">{elapsed}</span>
            </span>
        );
    }
    if (compact) {
        return <span className="dc-elapsed">{elapsed}</span>;
    }
    return <MarqueeText text={`${elapsed} ${isId ? "berlangsung" : "elapsed"}`} />;
}

function MarqueeText({ text }: { text: string }) {
    const containerRef = useRef<HTMLSpanElement>(null);
    const measureRef = useRef<HTMLSpanElement>(null);
    const [overflow, setOverflow] = useState<{ isOverflow: boolean; durationSec: number }>({
        isOverflow: false,
        durationSec: 10,
    });

    useEffect(() => {
        const container = containerRef.current;
        const measure = measureRef.current;
        if (!container || !measure) return;

        const update = () => {
            const overflowWidth = measure.scrollWidth - container.clientWidth;
            const isOverflow = overflowWidth > 2;
            const durationSec = isOverflow ? Math.max(8, Math.round((overflowWidth / 24) * 10) / 10) : 10;
            setOverflow((prev) =>
                prev.isOverflow === isOverflow && prev.durationSec === durationSec ? prev : { isOverflow, durationSec }
            );
        };

        update();
        const ro = new ResizeObserver(update);
        ro.observe(container);
        ro.observe(measure);
        return () => ro.disconnect();
    }, [text]);

    return (
        <span ref={containerRef} className="dc-marquee" data-overflow={overflow.isOverflow ? "true" : "false"}>
            <span ref={measureRef} className="dc-marquee-measure" aria-hidden="true">
                {text}
            </span>
            {overflow.isOverflow ? (
                <span
                    className="dc-marquee-track"
                    style={{ "--dc-marquee-dur": `${overflow.durationSec}s` } as CSSProperties}
                >
                    <span className="dc-marquee-item">{text}</span>
                    <span className="dc-marquee-item" aria-hidden="true">
                        {text}
                    </span>
                </span>
            ) : (
                <span className="dc-marquee-static">{text}</span>
            )}
        </span>
    );
}

function SpotifyProgress({ start, end }: { start: number; end: number }) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const interval = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);
        return () => window.clearInterval(interval);
    }, []);

    const duration = Math.max(1, end - start);
    const elapsed = Math.min(duration, Math.max(0, now - start));
    const pct = Math.min(100, Math.max(0, (elapsed / duration) * 100));

    return (
        <span className="dc-progress">
            <span>{formatTime(elapsed)}</span>
            <span className="dc-progress-track" aria-hidden="true">
                <span className="dc-progress-fill" style={{ width: `${pct}%` }} />
            </span>
            <span>{formatTime(duration)}</span>
            <span className="dc-eq" aria-hidden="true">
                <span />
                <span />
                <span />
            </span>
        </span>
    );
}

export default function DiscordActivity() {
    const { language } = useGlobal();
    const isId = language === "id";
    const [data, setData] = useState<LanyardPayload | null>(null);
    const [failedUrl, setFailedUrl] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        let controller: AbortController | null = null;
        let ws: WebSocket | null = null;
        let heartbeatTimer: number | null = null;
        let pollTimer: number | null = null;

        async function loadRest() {
            controller?.abort();
            controller = new AbortController();
            try {
                const res = await fetch(LANYARD_URL, { signal: controller.signal, cache: "no-store" });
                if (!res.ok) return;
                const json = (await res.json()) as { success?: boolean; data?: LanyardPayload };
                if (active && json.success && json.data) {
                    setData(json.data);
                }
            } catch {
                // Keep previous state or silent fallback
            }
        }

        function startPollingFallback() {
            if (pollTimer !== null || !active) return;
            pollTimer = window.setInterval(() => {
                void loadRest();
            }, 25000);
        }

        void loadRest();

        try {
            ws = new WebSocket(LANYARD_WS_URL);
            ws.onmessage = (event) => {
                if (!active) return;
                try {
                    const msg = JSON.parse(String(event.data)) as {
                        op?: number;
                        t?: string;
                        d?: { heartbeat_interval?: number } & Partial<LanyardPayload>;
                    };
                    if (msg.op === 1 && msg.d?.heartbeat_interval) {
                        ws?.send(
                            JSON.stringify({
                                op: 2,
                                d: { subscribe_to_id: DISCORD_USER_ID },
                            })
                        );
                        if (heartbeatTimer !== null) window.clearInterval(heartbeatTimer);
                        heartbeatTimer = window.setInterval(() => {
                            if (ws?.readyState === WebSocket.OPEN) {
                                ws.send(JSON.stringify({ op: 3 }));
                            }
                        }, msg.d.heartbeat_interval);
                    } else if (msg.op === 0 && (msg.t === "INIT_STATE" || msg.t === "PRESENCE_UPDATE") && msg.d) {
                        setData(msg.d as LanyardPayload);
                    }
                } catch {
                    // Ignore malformed WS payloads
                }
            };
            ws.onerror = () => startPollingFallback();
            ws.onclose = () => {
                if (heartbeatTimer !== null) {
                    window.clearInterval(heartbeatTimer);
                    heartbeatTimer = null;
                }
                startPollingFallback();
            };
        } catch {
            startPollingFallback();
        }

        return () => {
            active = false;
            controller?.abort();
            if (heartbeatTimer !== null) window.clearInterval(heartbeatTimer);
            if (pollTimer !== null) window.clearInterval(pollTimer);
            if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
                ws.close();
            }
        };
    }, []);

    if (!data) return null;

    const status = data.discord_status ?? "offline";
    const primaryApp = data.activities.find((a) => a.type === 0);
    const customStatus = data.activities.find((a) => a.type === 4);
    const customEmoji = customStatus?.emoji?.name && !customStatus.emoji.id ? customStatus.emoji.name : "";
    const customText = customStatus?.state?.trim() ?? "";
    const customStatusText = [customEmoji, customText].filter(Boolean).join(" ").trim();
    const avatarUrl = data.discord_user.avatar
        ? `https://cdn.discordapp.com/avatars/${data.discord_user.id}/${data.discord_user.avatar}.png?size=96`
        : null;

    let mode: "app" | "spotify" | "idle";
    let title: string;
    let details: string;
    let stateLine: string;
    let imageUrl: string | null;

    if (primaryApp) {
        mode = "app";
        title = primaryApp.name;
        details = primaryApp.details || (isId ? "Sedang bermain" : "Playing");
        const rawState = primaryApp.state || STATUS_LABELS[status][isId ? "id" : "en"];
        stateLine = /^working\s+in\s+orca$/i.test((primaryApp.details ?? "").trim())
            ? rawState.replace(/\bworking\b/i, "coding")
            : rawState;
        imageUrl =
            resolveAssetUrl(primaryApp.assets?.large_image, primaryApp.application_id) ||
            resolveAssetUrl(primaryApp.assets?.small_image, primaryApp.application_id) ||
            (primaryApp.application_id ? `/api/discord-app-icon/${primaryApp.application_id}` : null);
    } else if (data.listening_to_spotify && data.spotify) {
        mode = "spotify";
        title = data.spotify.song;
        details = data.spotify.artist;
        stateLine = isId ? "Mendengarkan Spotify" : "Listening on Spotify";
        imageUrl = data.spotify.album_art_url ?? avatarUrl;
    } else {
        mode = "idle";
        const handle = data.discord_user.username.replace(/^luciansk$/i, "lucians");
        title = `@${handle}`;
        if (status === "offline") {
            details = isId ? "Sedang Offline" : "Currently Offline";
            stateLine = isId ? "lagi jauh dari layar" : "away from keyboard";
        } else {
            details = STATUS_LABELS[status][isId ? "id" : "en"];
            stateLine = customStatusText || (isId ? "Aktif di Discord" : "Active on Discord");
        }
        imageUrl = avatarUrl;
    }

    const showSpotifyProgress =
        mode === "spotify" &&
        typeof data.spotify?.timestamps?.start === "number" &&
        typeof data.spotify?.timestamps?.end === "number";

    const isOrcaWorking =
        mode === "app" &&
        typeof primaryApp?.timestamps?.start === "number" &&
        /^working\s+in\s+orca$/i.test((primaryApp.details ?? "").trim());

    const showAppElapsed = mode === "app" && !primaryApp?.state && typeof primaryApp?.timestamps?.start === "number";

    const showInlineElapsed =
        mode === "app" &&
        Boolean(primaryApp?.state) &&
        typeof primaryApp?.timestamps?.start === "number" &&
        !isOrcaWorking;

    const activityKey = `${mode}|${title}|${details}|${mode === "idle" ? stateLine : ""}|${imageUrl ?? ""}`;
    const showImage = Boolean(imageUrl) && failedUrl !== imageUrl;

    return (
        <a
            className="discord-activity"
            href={`https://discord.com/users/${DISCORD_USER_ID}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Discord: ${title} — ${details}`}
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={activityKey}
                    className="dc-content"
                    initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                    <span className="dc-thumb" data-mode={mode} data-status={status}>
                        {showImage && imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={imageUrl} alt="" width={36} height={36} onError={() => setFailedUrl(imageUrl)} />
                        ) : (
                            <span className="dc-fallback" aria-hidden="true">
                                {mode === "app" ? (
                                    <GameControllerIcon weight="fill" size={22} />
                                ) : (
                                    <DiscordLogoIcon weight="fill" size={18} />
                                )}
                            </span>
                        )}
                        <span className="dc-status" data-status={status} aria-hidden="true" />
                    </span>
                    <span className="dc-meta">
                        <span className="dc-title">
                            <span className="dc-title-text">
                                <MarqueeText text={title} />
                            </span>
                            {showInlineElapsed && typeof primaryApp?.timestamps?.start === "number" ? (
                                <ElapsedTime start={primaryApp.timestamps.start} isId={isId} compact />
                            ) : null}
                            <OrbitLogo className="orbit-logo dc-badge" />
                        </span>
                        <span className="dc-details">
                            {isOrcaWorking && typeof primaryApp?.timestamps?.start === "number" ? (
                                <ElapsedTime start={primaryApp.timestamps.start} isId={isId} prefix="Working" />
                            ) : (
                                <MarqueeText text={details} />
                            )}
                        </span>
                        {showSpotifyProgress && data.spotify?.timestamps?.start && data.spotify?.timestamps?.end ? (
                            <SpotifyProgress start={data.spotify.timestamps.start} end={data.spotify.timestamps.end} />
                        ) : showAppElapsed && typeof primaryApp?.timestamps?.start === "number" ? (
                            <span className="dc-state">
                                <ElapsedTime start={primaryApp.timestamps.start} isId={isId} />
                            </span>
                        ) : mode === "idle" && status === "offline" ? (
                            <span className="dc-state">
                                <OfflineQuip isId={isId} />
                            </span>
                        ) : (
                            <span className="dc-state">
                                <MarqueeText text={stateLine} />
                            </span>
                        )}
                    </span>
                </motion.span>
            </AnimatePresence>
        </a>
    );
}
