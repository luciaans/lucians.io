import { useId } from "react";

const shapes = {
    drop: "M81 145C40 145 19 112 33 73C43 43 72 13 111 8C118 7 119 12 112 18C90 39 134 65 132 98C131 125 109 145 81 145Z",
    orbit: "M80 145C42 145 19 117 27 80Q15 70 13 51Q28 62 40 56C55 29 77 17 113 14Q94 25 90 39Q107 33 121 35L109 47Q116 50 120 56Q132 62 147 51Q145 70 133 80C141 117 118 145 80 145Z",
    sprout: "M80 145C34 145 17 117 31 79Q42 50 75 43C54 45 38 33 39 15Q69 10 79 37Q88 5 121 10Q119 41 86 43Q124 46 132 83C142 120 116 145 80 145Z",
    flame: "M79 145C41 145 18 119 28 79Q37 90 43 71C49 52 42 47 38 32Q59 36 63 53Q82 39 72 8C102 20 111 45 106 60Q121 55 123 41C146 97 137 144 79 145Z",
};
export type Jelly = keyof typeof shapes;

export default function Mascot({ kind }: { kind: Jelly }) {
    const id = useId();
    const paint = (name: string) => `url(#${id}-${name})`;
    return (
        <svg className="kit-cover" aria-hidden="true" viewBox="0 0 160 160">
            <defs>
                <linearGradient id={id + "-fire"} x2="0" y2="1">
                    <stop stopColor="var(--jelly)" stopOpacity=".3" />
                    <stop offset=".6" stopColor="currentColor" />
                    <stop offset="1" stopColor="var(--jelly)" stopOpacity=".5" />
                </linearGradient>
                <radialGradient id={id + "-body"} cx=".4" cy=".36" r=".7">
                    <stop stopColor="var(--visor)" />
                    <stop offset=".48" stopColor="var(--jelly)" />
                    <stop offset=".81" stopColor="var(--depth)" />
                    <stop offset="1" stopColor="var(--visor)" />
                </radialGradient>
                <linearGradient id={id + "-rim"} x2=".55" y2="1">
                    <stop stopColor="#fff" />
                    <stop offset=".3" stopColor="var(--visor)" />
                    <stop offset=".61" stopColor="#63ffe3" />
                    <stop offset=".86" stopColor="#fff29f" />
                    <stop offset="1" stopColor="#ff8ddf" />
                </linearGradient>
                <radialGradient id={id + "-bounce"}>
                    <stop stopColor="var(--bounce)" />
                    <stop offset="1" stopColor="var(--bounce)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={id + "-shine"}>
                    <stop stopColor="white" />
                    <stop offset=".48" stopColor="white" stopOpacity=".58" />
                    <stop offset="1" stopColor="white" stopOpacity="0" />
                </radialGradient>
                <clipPath id={id + "-clip"}>
                    <path d={shapes[kind]} />
                </clipPath>
                <linearGradient id={id + "-eye"} x2="0" y2="1">
                    <stop stopColor="#17152f" />
                    <stop offset=".58" stopColor="#2c2846" />
                    <stop offset="1" stopColor="#51496b" />
                </linearGradient>
            </defs>
            <g className="jelly">
                <g className="jelly-aura" fill={paint("fire")}>
                    <path d="M80 149C34 148 10 127 4 84Q14 99 20 89C2 52 36 49 24 18Q44 30 40 52C64 35 44 19 69 2Q66 24 86 32Q104 23 99 7C130 26 108 45 130 59Q128 44 146 30C132 55 161 74 144 102Q155 97 159 86C152 132 121 150 80 149Z" />
                    <path d="M80 150Q14 144 16 66Q23 83 32 78C24 47 50 38 50 19Q63 35 57 53Q85 26 84 4C105 30 89 47 114 62Q125 51 119 27C154 62 124 74 143 96Q153 89 155 79Q158 145 80 150Z" />
                </g>
                <g fill={paint("body")} stroke={paint("rim")} strokeWidth="1.5">
                    <path className="jelly-arm" d="M36 84C0 88 1 112 36 111Z" />
                    <path className="jelly-arm" d="M124 84C160 88 159 112 124 111Z" />
                    <path d={shapes[kind]} />
                </g>
                <g clipPath={paint("clip")}>
                    <ellipse cx="56" cy="119" rx="63" ry="31" fill={paint("bounce")} transform="rotate(33 56 119)" />
                    <ellipse cx="118" cy="102" rx="20" ry="39" fill={paint("shine")} opacity=".3" />
                    <path
                        d={shapes[kind]}
                        fill="none"
                        stroke={paint("rim")}
                        strokeWidth="10"
                        opacity=".22"
                        style={{ filter: "blur(3px)" }}
                    />
                    <g className="jelly-shine" fill={paint("shine")}>
                        <ellipse cx="55" cy="64" rx="8" ry="19" transform="rotate(29 55 64)" />
                        <ellipse cx="66" cy="47" rx="4" ry="3" />
                        <ellipse cx="94" cy="71" rx="7" ry="24" opacity=".2" transform="rotate(-12 94 71)" />
                    </g>
                </g>
                <g className="jelly-happy" fill="none" strokeLinecap="round">
                    <g className="jelly-eyes" fill="white">
                        {[60, 100].map((x) => (
                            <g key={x} transform={`translate(${x} 90) rotate(${x === 60 ? 8 : -8})`}>
                                <ellipse rx="5.9" ry="8.4" fill={paint("eye")} />
                                <ellipse cx="-1.7" cy="-3.4" rx="2.1" ry="2.6" opacity=".95" />
                                <circle cx="2" cy="3" r="1.15" opacity=".75" />
                            </g>
                        ))}
                    </g>
                    <g stroke="#211d49" strokeWidth="3.5" strokeLinejoin="round">
                        {kind === "drop" && (
                            <>
                                <path fill="#211d49" d="M71 102Q80 105 89 102C87 117 73 117 71 102Z" />
                                <path fill="#ff9bb8" stroke="none" d="M74 110Q80 106 86 110Q80 117 74 110Z" />
                            </>
                        )}
                        {kind === "orbit" && <path d="M72 104Q80 113 88 104" strokeWidth="3" />}
                        {kind === "sprout" && <path d="M70 105Q75 112 80 105Q85 112 90 105" />}
                        {kind === "flame" && <path d="M73 107Q84 112 90 101M88 100L92 102" />}
                    </g>
                </g>
                <g className="jelly-angry" stroke="#191630" strokeLinecap="round" strokeLinejoin="round">
                    <g className="jelly-eyes" fill="#fff" strokeWidth="2">
                        {kind === "drop" && (
                            <>
                                <path d="M48 83L70 92Q51 104 48 83M112 83L90 92Q109 104 112 83" />
                                <path d="M60 89V93M100 89V93M47 81L70 91M113 81L90 91" strokeWidth="4" />
                            </>
                        )}
                        {kind === "orbit" && (
                            <>
                                <path d="M50 88H69Q62 103 50 88M91 88H110Q98 103 91 88" />
                                <path d="M63 89V92M103 89V92M50 78L69 84M92 83L109 80" strokeWidth="4" />
                            </>
                        )}
                        {kind === "sprout" && (
                            <path fill="none" strokeWidth="4" d="M53 83L68 91L53 95M107 83L92 91L107 95" />
                        )}
                        {kind === "flame" && (
                            <>
                                <path d="M48 79L72 91Q50 108 48 79M112 79L88 91Q110 108 112 79" />
                                <path d="M61 87V94M99 87V94M47 77L72 90M113 77L88 90" strokeWidth="4" />
                            </>
                        )}
                    </g>
                    <g strokeWidth="3" fill="none">
                        {kind === "drop" && <path d="M71 110Q80 100 89 110" />}
                        {kind === "orbit" && <path d="M72 106H85L89 109" />}
                        {kind === "sprout" && <path d="M69 109L75 104L80 109L85 104L91 109" />}
                        {kind === "flame" && (
                            <>
                                <path fill="#3e1937" d="M68 114Q80 91 92 114Q80 119 68 114Z" />
                                <path fill="#ff98a9" stroke="none" d="M72 113Q80 107 88 113Q80 117 72 113Z" />
                            </>
                        )}
                    </g>
                </g>
            </g>
        </svg>
    );
}
