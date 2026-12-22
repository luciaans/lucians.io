import { useId } from "react";
import { LiveOrb } from "./live-orb";
const day = ["#ffe4d8", "#fff3e9", "#f6d1cb"];
const night = ["#f6d8d6", "#ffeae3", "#e3c2cd"];
export default function LuciansMark({ isLight }: { isLight: boolean }) {
    const id = useId();
    return (
        <>
            <svg className="orbit-logo" viewBox="132 72 410 250" aria-hidden="true">
                <defs>
                    <linearGradient id={id} x2=".9" y2=".48">
                        <stop stopColor="#c3bdf6" />
                        <stop offset=".55" stopColor="#a6a1e3" />
                        <stop offset="1" stopColor="#6963ad" />
                    </linearGradient>
                    <path
                        id={id + "-arc"}
                        d="M233 188C130 257 137 339 314 278L318 286C86 372 94 265 233 188ZM359 274L365 260C503 197 564 128 470 129C607 120 521 209 359 274Z"
                    />
                    <clipPath id={id + "-clip"}>
                        <use href={"#" + id + "-arc"} />
                    </clipPath>
                </defs>
                <g className="orbit-ring">
                    <use href={"#" + id + "-arc"} fill={`url(#${id})`} />
                    <g clipPath={`url(#${id}-clip)`}>
                        <path
                            className="orbit-trail"
                            d="M233 188C112 261 112 355 316 282L362 267C512 203 585 124 470 129Q356 127 233 188Z"
                            pathLength="100"
                            fill="none"
                            stroke="#edeaff"
                            strokeOpacity=".65"
                            strokeWidth="30"
                            strokeDasharray="7 93"
                        />
                    </g>
                </g>
                <path
                    fill={`url(#${id})`}
                    d="M340 94C327 169 296 198 220 209C293 215 327 245 340 316C349 243 378 218 447 205C380 197 353 165 340 94Z"
                />
                <path
                    className="orbit-core"
                    fill="#f3f1ff"
                    d="M340 108C335 201 331 205 246 209C332 211 336 217 340 300C342 218 347 213 402 209C348 205 343 200 340 108Z"
                />
                <path
                    className="orbit-spark"
                    fill="#a5a0df"
                    d="M439 77Q444 109 476 114Q444 119 439 151Q434 119 402 114Q434 109 439 77Z"
                />
                <g className="orbit-pixels" fill="#aaa5dd">
                    <rect x="211" y="148" width="19" height="19" rx="2" />
                    <rect x="240" y="123" width="26" height="27" rx="3" />
                    <rect x="232" y="167" width="14" height="14" rx="1" fill="#8681c6" />
                </g>
            </svg>
            <LiveOrb
                size="calc(var(--logo-width) * 0.93)"
                variant="webgl"
                theme={isLight ? "light" : "dark"}
                colors={isLight ? day : night}
                eyeColor="#635aa4"
            />
        </>
    );
}
