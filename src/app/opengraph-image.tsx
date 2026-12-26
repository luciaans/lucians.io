import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Lucians";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
    const [interBlack, interMedium, serifItalic, mono, logo, starArt] = await Promise.all(
        [
            new URL("../../node_modules/@fontsource/inter/files/inter-latin-900-normal.woff", import.meta.url),
            new URL("../../node_modules/@fontsource/inter/files/inter-latin-500-normal.woff", import.meta.url),
            new URL(
                "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff",
                import.meta.url
            ),
            new URL(
                "../../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff",
                import.meta.url
            ),
            new URL("../../public/orbit.png", import.meta.url),
            new URL("../../public/og-art.png", import.meta.url),
        ].map((asset) => fetch(asset).then((res) => res.arrayBuffer()))
    );

    return new ImageResponse(
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "50px 72px 44px",
                backgroundColor: "#050507",
                color: "#f5f3ef",
                fontFamily: "Mono",
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                }}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo as unknown as string} alt="" width={108} height={66} />
                <div
                    style={{
                        display: "flex",
                        color: "#a9a5c2",
                        fontSize: 14,
                        letterSpacing: "0.1em",
                    }}
                >
                    SOFTWARE ENGINEER / DATA ANALYST / AI SPECIALIST
                </div>
            </div>

            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        maxWidth: 700,
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            fontFamily: "Inter",
                            fontWeight: 900,
                            fontSize: 144,
                            lineHeight: 0.92,
                            letterSpacing: "-0.04em",
                            color: "#a6a1e3",
                        }}
                    >
                        LUCIANS
                    </div>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "baseline",
                            marginTop: 6,
                        }}
                    >
                        <span
                            style={{
                                fontFamily: "InstrumentSerif",
                                fontStyle: "italic",
                                fontWeight: 400,
                                fontSize: 64,
                                lineHeight: 1,
                                color: "#c9c5dc",
                                marginRight: 16,
                            }}
                        >
                            aka
                        </span>
                        <span
                            style={{
                                fontFamily: "Inter",
                                fontWeight: 900,
                                fontSize: 74,
                                lineHeight: 1,
                                letterSpacing: "-0.04em",
                                color: "#f5f3ef",
                            }}
                        >
                            KIKI
                        </span>
                    </div>
                    <div
                        style={{
                            display: "flex",
                            width: 52,
                            height: 2,
                            backgroundColor: "#e04c2e",
                            marginTop: 22,
                            marginBottom: 18,
                        }}
                    />
                    <div
                        style={{
                            display: "flex",
                            fontFamily: "Inter",
                            fontWeight: 500,
                            fontSize: 24,
                            letterSpacing: "-0.015em",
                            color: "#b5b1c8",
                        }}
                    >
                        I build software and make sense of data.
                    </div>
                </div>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 350,
                        height: 350,
                    }}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={starArt as unknown as string} alt="" width={350} height={350} />
                </div>
            </div>

            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    borderTop: "1px solid rgba(255, 255, 255, 0.12)",
                    paddingTop: 18,
                    fontSize: 15,
                    letterSpacing: "0.12em",
                    color: "#9d99b8",
                }}
            >
                <span>WEST BORNEO, INDONESIA</span>
                <span>00°01&apos;S 109°20&apos;E</span>
            </div>
        </div>,
        {
            ...size,
            fonts: [
                { name: "Mono", data: mono, weight: 400 },
                { name: "Inter", data: interMedium, weight: 500 },
                { name: "Inter", data: interBlack, weight: 900 },
                { name: "InstrumentSerif", data: serifItalic, weight: 400, style: "italic" },
            ],
        }
    );
}
