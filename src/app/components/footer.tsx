import { useEffect, useState } from "react";
import { useGlobal } from "../../context-providers/global-provider";
import FluidType from "./fluid-type";
const starPath = "M155 10C157 28 162 33 180 36C162 39 157 44 155 62C152 44 147 39 129 36C147 33 152 28 155 10Z";
const fluidColors = ["#4f46e5", "#93c5fd", "#7e22ce", "#e879f9"];

const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", timeStyle: "medium" });
const year = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", year: "numeric" });

function FooterDetails() {
    const { t } = useGlobal();
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 1000);
        return () => window.clearInterval(timer);
    }, []);
    return (
        <div className="footer-details">
            <span>&copy; {year.format(now)} Lucians</span>
            <span>
                {t("West Borneo")} <time>{clock.format(now)} WIB</time>
            </span>
        </div>
    );
}

export function StarDivider() {
    return (
        <div className="star-divider" aria-hidden="true">
            {[0, 1, 2].map((i) => (
                <svg key={i} viewBox="129 10 51 52" fill="currentColor">
                    <path d={starPath} />
                </svg>
            ))}
        </div>
    );
}

export default function Footer() {
    const { t, isLight } = useGlobal();
    return (
        <footer>
            <div className="footer-contact">
                <span>{t("Have something in mind?")}</span>
                <StarDivider />
                <a href="mailto:rizqialqadrie@gmail.com">
                    <small aria-hidden="true">{t("Open to collaborate")}</small>
                    {t("Let’s talk")} <span aria-hidden="true">&#8599;</span>
                    <small aria-hidden="true">{t("Drop me an email")}</small>
                    {[0, 1, 2, 3].map((corner) => (
                        <i key={corner} aria-hidden="true" />
                    ))}
                </a>
            </div>
            <div className="footer-art">
                <FluidType
                    lines={["LUCIANS"]}
                    colors={fluidColors}
                    outline={isLight ? "rgba(94, 91, 142, 0.92)" : "rgba(185, 182, 230, 0.48)"}
                    lightMode={isLight}
                    spill={0.16}
                    linger={1}
                    swirl={1}
                    aberration={50}
                    className="fluid-type-host"
                />
            </div>
            <FooterDetails />
        </footer>
    );
}
