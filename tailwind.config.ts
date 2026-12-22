/** @type {import('tailwindcss').Config} */

module.exports = {
    darkMode: ["class"],
    content: ["./src/**/*.{js,jsx,ts,tsx}"],
    prefix: "",

    theme: {
        container: {
            center: true,
            padding: "2rem",
            screens: {
                "2xl": "1400px",
            },
        },
        colors: {
            "light-foreground": "#181921",
            "light-background": "#f6f4f0",
            "dark-foreground": "#f5f4f0",
            "dark-background": "#0d0f17",
            "text-hover": "#5e5b8e",
            background: "var(--background-color)",
            foreground: "var(--foreground-color)",
        },
        extend: {
            keyframes: {
                blink: {
                    "0%, 49%": { opacity: "1" },
                    "50%, 100%": { opacity: "0" },
                },
            },
            animation: {
                blink: "blink 1.1s step-end infinite",
            },
            fontFamily: {
                outfit: "var(--font-outfit)",
                playfairDisplay: "var(--font-playfair-display)",
                geistMono: "var(--font-geist-mono)",
                geistSans: "var(--font-geist-sans)",
            },
        },
    },
    plugins: [
        function ({ addBase, theme }: { addBase: any; theme: any }) {
            addBase({
                // Dark text on a light page needs a heavier mix to read as clearly (both land near 4.5:1).
                ":root": {
                    "--background-color": theme("colors.light-background"),
                    "--foreground-color": theme("colors.light-foreground"),
                    "--muted-color": "color-mix(in srgb, var(--foreground-color) 76%, transparent)",
                },
                ".dark": {
                    "--background-color": theme("colors.dark-background"),
                    "--foreground-color": theme("colors.dark-foreground"),
                    "--muted-color": "color-mix(in srgb, var(--foreground-color) 78%, transparent)",
                },
            });
        },
    ],
};
