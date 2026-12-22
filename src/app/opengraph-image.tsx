import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Lucians";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
    const [inter, mono, logo] = await Promise.all(
        [
            new URL("../../node_modules/@fontsource/inter/files/inter-latin-900-normal.woff", import.meta.url),
            new URL(
                "../../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff",
                import.meta.url
            ),
            new URL("../../public/orbit.png", import.meta.url),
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
                padding: "60px 72px",
                background: "#f6f4f0",
                color: "#191923",
                fontFamily: "Mono",
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: 24,
                    letterSpacing: "0.1em",
                }}
            >
                <img src={logo as unknown as string} alt="" width={128} height={78} />
                <span>LUCIANS.MY.ID</span>
            </div>
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    fontFamily: "Inter",
                    fontWeight: 900,
                    letterSpacing: "-0.025em",
                    fontSize: 228,
                    lineHeight: 1,
                }}
            >
                <span style={{ color: "#8987bf" }}>LUCIANS</span>
            </div>
            <div
                style={{
                    display: "flex",
                    borderTop: "1px solid #c7c5d3",
                    paddingTop: 24,
                    fontSize: 25,
                    letterSpacing: "0.06em",
                    color: "#5e5b8e",
                }}
            >
                Software Engineering, Data Analysis and AI
            </div>
        </div>,
        {
            ...size,
            fonts: [
                { name: "Mono", data: mono },
                { name: "Inter", data: inter, weight: 900 },
            ],
        }
    );
}
