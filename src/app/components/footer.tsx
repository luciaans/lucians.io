import { useEffect, useState } from "react";
import { useGlobal } from "../../context-providers/global-provider";
import FluidType from "./fluid-type";
import { starPath } from "./monogram";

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

export default function Footer() {
    const { t, isLight } = useGlobal();
    return (
        <footer>
            <div className="footer-contact">
                <span>{t("Have something in mind?")}</span>
                <div className="footer-stars" aria-hidden="true">
                    {[0, 1, 2].map((i) => (
                        <svg key={i} viewBox="129 10 51 52" fill="currentColor">
                            <path d={starPath} />
                        </svg>
                    ))}
                </div>
                <a href="mailto:rizqialqadrie@gmail.com">
                    {t("Let’s talk")} <span aria-hidden="true">&#8599;</span>
                </a>
            </div>
            <div className="footer-art">
                <FluidType isLight={isLight} />
            </div>
            <FooterDetails />
        </footer>
    );
}
