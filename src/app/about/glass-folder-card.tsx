"use client";

import { useEffect, useId, useRef, useState, type ComponentType, type CSSProperties } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { type SimpleIcon } from "simple-icons";
import { useGlobal } from "../../context-providers/global-provider";

export type EmblemKind = "code" | "orbit" | "radar" | "gears";

export type SkillItem = {
    name: string;
    color: string;
    icon?: SimpleIcon | ComponentType<{ "aria-hidden"?: boolean | "true" | "false"; style?: CSSProperties }>;
};

type FolderStyle = CSSProperties & {
    "--phase": string;
};

type GlassFolderCardProps = {
    index: number;
    label: string;
    emblem: EmblemKind;
    sheets: SkillItem[][];
    isOpen: boolean;
    onToggle: () => void;
};

/* Normalized 280x210 back plate: low left shoulder -> smooth cubic S-curve -> top-right tab */
const BACK_PATH_UNIT =
    "M 0.0714 0.1238 L 0.4357 0.1238 C 0.4929 0.1238 0.5000 0 0.5571 0 L 0.9286 0 C 0.9680 0 1 0.0426 1 0.0952 L 1 0.9048 C 1 0.9574 0.9680 1 0.9286 1 L 0.0714 1 C 0.0320 1 0 0.9574 0 0.9048 L 0 0.2190 C 0 0.1664 0.0320 0.1238 0.0714 0.1238 Z";

/* Normalized 280x150 (71.5% height) front smoked pocket: top-left tab -> smooth S-curve -> lower right lip */
const FRONT_PATH_UNIT =
    "M 0.0714 0 L 0.3786 0 C 0.4429 0 0.4500 0.1867 0.5143 0.1867 L 0.9286 0.1867 C 0.9680 0.1867 1 0.2463 1 0.3200 L 1 0.8667 C 1 0.9403 0.9680 1 0.9286 1 L 0.0714 1 C 0.0320 1 0 0.9403 0 0.8667 L 0 0.1333 C 0 0.0597 0.0320 0 0.0714 0 Z";

/* Pixel viewBox 280x150 rim outlines for 1px non-scaling silver bevel */
const FRONT_RIM_FULL =
    "M 20 0.5 L 106 0.5 C 124 0.5 126 28.5 144 28.5 L 260 28.5 C 270.8 28.5 279.5 37.2 279.5 48 L 279.5 130 C 279.5 140.8 270.8 149.5 260 149.5 L 20 149.5 C 9.2 149.5 0.5 140.8 0.5 130 L 0.5 20 C 0.5 9.2 9.2 0.5 20 0.5 Z";

const FRONT_RIM_TOP =
    "M 1 19 C 1 8.8 9.2 0.6 19.5 0.6 L 106 0.6 C 124 0.6 126 28.6 144 28.6 L 260.5 28.6 C 270.8 28.6 279 36.8 279 47";

function FolderEmblem({ kind }: { kind: EmblemKind }) {
    if (kind === "code") {
        return (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path className="gf-emb-left" d="M8.5 7.5L4 12L8.5 16.5" />
                <path d="M13.6 5.8L10.4 18.2" opacity="0.72" />
                <path className="gf-emb-right" d="M15.5 7.5L20 12L15.5 16.5" />
            </svg>
        );
    }

    if (kind === "orbit") {
        return (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <rect x="2.5" y="4" width="15" height="11.5" rx="2.5" fill="rgb(208 206 242 / 12%)" />
                <path d="M2.5 7.5H17.5" opacity="0.65" />
                <g className="gf-emb-float">
                    <rect x="13.5" y="9.5" width="8" height="10.8" rx="2" fill="#232742" />
                    <path d="M16.5 17.6H18.5" strokeWidth="1.5" opacity="0.8" />
                </g>
            </svg>
        );
    }

    if (kind === "radar") {
        return (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M3 10.5L8.5 8.5L15.5 11L21 9V18.5L15.5 20.5L8.5 18L3 20V10.5Z" fill="rgb(208 206 242 / 12%)" />
                <path d="M8.5 8.5V18M15.5 11V20.5" opacity="0.55" />
                <g className="gf-emb-pin">
                    <path
                        d="M12 3.2C9.6 3.2 7.8 5 7.8 7.3C7.8 10.2 12 13.8 12 13.8C12 13.8 16.2 10.2 16.2 7.3C16.2 5 14.4 3.2 12 3.2Z"
                        fill="#232742"
                    />
                    <circle cx="12" cy="7.3" r="1.4" fill="currentColor" stroke="none" />
                </g>
            </svg>
        );
    }

    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <rect x="2.5" y="4.5" width="19" height="15" rx="3" fill="rgb(208 206 242 / 12%)" />
            <path d="M7.2 9.6L10.6 12.1L7.2 14.6" />
            <path className="gf-emb-cursor" d="M12.6 14.6H16.6" />
        </svg>
    );
}

function getSheetTarget(
    pos: number,
    count: number,
    isOpen: boolean,
    isHovered: boolean,
    isSheetHovered: boolean,
    reduced: boolean
) {
    if (isOpen) {
        const openFour = [
            { yNum: -56, x: "-8%", rotate: -4.4, scale: 0.96 },
            { yNum: -38, x: "-2.7%", rotate: -1.4, scale: 0.975 },
            { yNum: -20, x: "2.7%", rotate: 1.4, scale: 0.99 },
            { yNum: -2, x: "8%", rotate: 4.0, scale: 1 },
        ];
        const openThree = [
            { yNum: -46, x: "-8%", rotate: -4.2, scale: 0.97 },
            { yNum: -25, x: "0%", rotate: 0, scale: 0.985 },
            { yNum: -4, x: "8%", rotate: 4.0, scale: 1 },
        ];
        const preset = (count >= 4 ? openFour : openThree)[pos] ?? (count >= 4 ? openFour : openThree)[0];
        const lift = isSheetHovered && !reduced ? -10 : 0;
        const nextRotate = isSheetHovered && !reduced ? preset.rotate * 0.55 : preset.rotate;
        return {
            y: `${preset.yNum + lift}%`,
            x: preset.x,
            rotate: nextRotate,
            scale: preset.scale,
        };
    }

    if (isHovered && !reduced) {
        const hoverFour = [
            { y: "-6%", x: "-5.5%", rotate: 0, scale: 0.96 },
            { y: "1%", x: "-1.8%", rotate: 0, scale: 0.975 },
            { y: "8%", x: "1.8%", rotate: 0, scale: 0.99 },
            { y: "15%", x: "5.5%", rotate: 0, scale: 1 },
        ];
        const hoverThree = [
            { y: "-4%", x: "-5%", rotate: 0, scale: 0.97 },
            { y: "5%", x: "0%", rotate: 0, scale: 0.985 },
            { y: "14%", x: "5%", rotate: 0, scale: 1 },
        ];
        const preset = (count >= 4 ? hoverFour : hoverThree)[pos] ?? (count >= 4 ? hoverFour : hoverThree)[0];
        return preset;
    }

    /* Rest / Idle: shifted down inside 80% height pocket so top edge is 100% hidden below pocket dip */
    return {
        y: "34%",
        x: "0%",
        rotate: 0,
        scale: 1 - (count - 1 - pos) * 0.018,
    };
}

function SkillPill({ item }: { item: SkillItem }) {
    const { name, color, icon: Icon } = item;
    return (
        <li className="gfolder-skill">
            {!Icon ? (
                <span aria-hidden="true" className="orca-mark" style={{ color }} />
            ) : "path" in Icon ? (
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" style={{ color }}>
                    <path d={Icon.path} />
                </svg>
            ) : (
                <Icon aria-hidden="true" style={{ color }} />
            )}
            <span>{name}</span>
        </li>
    );
}

export default function GlassFolderCard({ index, label, emblem, sheets, isOpen, onToggle }: GlassFolderCardProps) {
    const { t } = useGlobal();
    const reduced = Boolean(useReducedMotion());
    const rawId = useId().replace(/:/g, "");
    const backClipId = `gf-back-${rawId}`;
    const frontClipId = `gf-front-${rawId}`;

    const slotRef = useRef<HTMLDivElement>(null);
    const inView = useInView(slotRef, { once: true, amount: 0.05 });

    const [isHovered, setIsHovered] = useState(false);
    const [hoveredSheet, setHoveredSheet] = useState<number | null>(null);
    const [useStagger, setUseStagger] = useState(true);

    useEffect(() => {
        if (!isOpen) {
            setHoveredSheet(null);
            setUseStagger(true);
        }
    }, [isOpen]);

    const flapRotateX = isOpen ? (reduced ? -8 : -26) : isHovered && !reduced ? -14 : 0;

    return (
        <div
            ref={slotRef}
            className="kit-slot"
            data-open={isOpen ? "true" : "false"}
            onPointerEnter={(e) => {
                if (e.pointerType === "mouse") {
                    setUseStagger(true);
                    setIsHovered(true);
                }
            }}
            onPointerLeave={() => {
                setUseStagger(true);
                setIsHovered(false);
                setHoveredSheet(null);
            }}
            onPointerCancel={() => {
                setUseStagger(true);
                setIsHovered(false);
                setHoveredSheet(null);
            }}
        >
            <svg width="0" height="0" aria-hidden="true" className="gfolder-defs">
                <defs>
                    <clipPath id={backClipId} clipPathUnits="objectBoundingBox">
                        <path d={BACK_PATH_UNIT} />
                    </clipPath>
                    <clipPath id={frontClipId} clipPathUnits="objectBoundingBox">
                        <path d={FRONT_PATH_UNIT} />
                    </clipPath>
                </defs>
            </svg>

            <motion.div
                role="button"
                tabIndex={0}
                aria-expanded={isOpen}
                aria-label={t(label)}
                className="gfolder"
                data-open={isOpen ? "true" : "false"}
                style={{ "--phase": `${index * -2.6}s` } as FolderStyle}
                animate={reduced || inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                transition={{ duration: 0.44, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => {
                    setUseStagger(true);
                    onToggle();
                }}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setUseStagger(true);
                        onToggle();
                    }
                }}
            >
                <div className="gfolder-shadow" aria-hidden="true" />

                {/* Layer 1: Unified Lavender-Periwinkle-Sky Aurora Back Plate */}
                <div
                    className="gfolder-back"
                    style={{ clipPath: `url(#${backClipId})`, WebkitClipPath: `url(#${backClipId})` }}
                >
                    <div className="gfolder-aurora" aria-hidden="true" />
                    <svg className="gfolder-silk" viewBox="0 0 280 210" preserveAspectRatio="none" aria-hidden="true">
                        <path
                            d="M-20 56 C 48 16, 128 96, 206 34 C 248 2, 278 46, 304 24 L 304 222 L -20 222 Z"
                            fill="currentColor"
                            opacity="0.26"
                        />
                        <path
                            d="M-20 106 C 64 52, 142 138, 222 66 C 258 34, 282 78, 304 54 L 304 222 L -20 222 Z"
                            fill="#ffffff"
                            opacity="0.14"
                        />
                        <path
                            d="M-20 144 C 78 102, 168 178, 304 108 L 304 222 L -20 222 Z"
                            fill="#191E2D"
                            opacity="0.34"
                        />
                    </svg>
                </div>

                {/* Layer 2: Tiered Dark Frosted Slate-Lavender Sheets */}
                <div className="gfolder-sheets">
                    {sheets.map((items, pos) => {
                        const isSheetHovered = isOpen && hoveredSheet === pos;
                        const target = getSheetTarget(pos, sheets.length, isOpen, isHovered, isSheetHovered, reduced);
                        const anim =
                            reduced || inView
                                ? { ...target, opacity: 1 }
                                : { y: "34%", x: "0%", rotate: 0, scale: 0.94, opacity: 0 };
                        const isFrontSheet = pos === sheets.length - 1;
                        const staggerDelay = reduced || !useStagger ? 0 : (sheets.length - 1 - pos) * 0.048;
                        const tier = sheets.length === 3 ? (pos === 0 ? 0 : pos === 1 ? 2 : 3) : pos;

                        return (
                            <motion.div
                                key={items.map((i) => i.name).join("-")}
                                className="gfolder-sheet"
                                data-tier={String(tier)}
                                data-front={isFrontSheet ? "true" : "false"}
                                data-sheet-hover={isSheetHovered ? "true" : "false"}
                                style={{ zIndex: pos + 1 }}
                                initial={false}
                                animate={anim}
                                transition={
                                    reduced
                                        ? { duration: 0.01 }
                                        : {
                                              type: "spring",
                                              stiffness: !useStagger ? 350 : 280,
                                              damping: !useStagger ? 26 : 24,
                                              mass: 0.85,
                                              delay: staggerDelay,
                                          }
                                }
                                onPointerEnter={(e) => {
                                    if (!isOpen || e.pointerType !== "mouse") return;
                                    setUseStagger(false);
                                    setHoveredSheet(pos);
                                }}
                                onPointerLeave={(e) => {
                                    if (!isOpen || e.pointerType !== "mouse") return;
                                    setUseStagger(false);
                                    setHoveredSheet((prev) => (prev === pos ? null : prev));
                                }}
                            >
                                <div className="gfolder-sheet-scrim" aria-hidden="true" />
                                <ul className="gfolder-skills">
                                    {items.map((item) => (
                                        <SkillPill key={item.name} item={item} />
                                    ))}
                                </ul>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Layer 3: Bottom-Hinged Smoked Periwinkle-Navy Front Pocket */}
                <motion.div
                    className="gfolder-front-hinge"
                    style={{ transformPerspective: 900 }}
                    animate={{ rotateX: flapRotateX }}
                    transition={
                        reduced ? { duration: 0.01 } : { type: "spring", stiffness: 280, damping: 24, mass: 0.85 }
                    }
                >
                    <div
                        className="gfolder-front-glass"
                        style={{ clipPath: `url(#${frontClipId})`, WebkitClipPath: `url(#${frontClipId})` }}
                    />
                    <svg
                        className="gfolder-rim"
                        viewBox="0 0 280 150"
                        preserveAspectRatio="none"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path className="gfolder-rim-base" d={FRONT_RIM_FULL} vectorEffect="non-scaling-stroke" />
                        <path className="gfolder-rim-top" d={FRONT_RIM_TOP} vectorEffect="non-scaling-stroke" />
                    </svg>

                    <div className="gfolder-emblem" aria-hidden="true">
                        <FolderEmblem kind={emblem} />
                    </div>

                    <div className="gfolder-front-content">
                        <h4 className="gfolder-title">{t(label)}</h4>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}
