import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/inter/latin-900.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import localFont from "next/font/local";
import "lenis/dist/lenis.css";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { GlobalProvider } from "../context-providers/global-provider";
import { PostHogInitializer } from "../context-providers/posthog-initializer";

const fontGeistSans = localFont({
    src: [
        { path: "./fonts/geist-sans-latin-400-normal.woff2", weight: "400" },
        { path: "./fonts/geist-sans-latin-500-normal.woff2", weight: "500" },
    ],
    variable: "--font-geist-sans",
});

const fontGeistMono = localFont({
    src: "./fonts/geist-mono-latin-400-normal.woff2",
    variable: "--font-geist-mono",
});

const title = "Lucians";
const description =
    "Explore the portfolio of Lucians, a software engineer based in West Borneo, Indonesia. Discover his work in web and mobile apps, data analysis, and AI.";

export const metadata = {
    metadataBase: new URL("https://lucians.my.id"),
    applicationName: "Lucians",
    authors: [{ name: "Lucians", url: "https://lucians.my.id" }],
    creator: "Lucians",
    publisher: "Lucians",
    title,
    description,
    openGraph: {
        type: "website",
        url: "https://lucians.my.id/",
        siteName: "Lucians",
        title,
        description,
        locale: "en_US",
        images: [
            {
                url: "/opengraph-image.png",
                width: 1200,
                height: 630,
                alt: title,
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title,
        description,
        images: ["/opengraph-image.png"],
    },
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className={`${fontGeistMono.variable} ${fontGeistSans.variable} scroll-smooth overflow-x-clip`}>
                <PostHogInitializer>
                    <GlobalProvider>{children}</GlobalProvider>
                </PostHogInitializer>
            </body>
            <Analytics />
        </html>
    );
}
