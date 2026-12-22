import { GithubLogoIcon } from "@phosphor-icons/react/dist/csr/GithubLogo";
import { useEffect, useState } from "react";
import { useGlobal } from "../../context-providers/global-provider";

type Day = { date: string; level: number; count: number };

export default function GithubActivity() {
    const { language } = useGlobal();
    const id = language === "id";
    const [days, setDays] = useState<Day[] | null>([]);
    const [hover, setHover] = useState<Day | null>(null);
    useEffect(() => {
        const controller = new AbortController();
        fetch("/api/github", { signal: controller.signal })
            .then((r) => (r.ok ? r.json() : null))
            .then(setDays)
            .catch(() => {
                if (!controller.signal.aborted) setDays(null);
            });
        return () => controller.abort();
    }, []);
    const total = days?.reduce((sum, d) => sum + d.count, 0) ?? 0;
    const latest = days?.filter((d) => d.count > 0).pop();
    const active = hover && days ? days.indexOf(hover) : -1;
    const date = hover ?? latest;
    const count = hover?.count ?? total;
    return (
        <a className="gh-activity" href="https://github.com/luciaans">
            <span className="gh-heading">
                <GithubLogoIcon weight="fill" size="1.45em" />
                @luciaans<span aria-hidden="true">&#8599;</span>
            </span>
            {days?.length ? (
                <>
                    <span className="gh-calendar" aria-hidden="true" onPointerLeave={() => setHover(null)}>
                        {days.map((day, i) => (
                            <span
                                key={day.date}
                                data-level={day.level}
                                data-latest={day === latest || undefined}
                                data-near={
                                    (active >= 0 &&
                                        Math.abs((i % 7) - (active % 7)) <= 1 &&
                                        Math.abs(Math.floor(i / 7) - Math.floor(active / 7)) <= 1) ||
                                    undefined
                                }
                                style={{ animationDelay: Math.floor(i / 7) * 36 + (i % 7) * 28 + "ms" }}
                                onPointerEnter={() => setHover(day)}
                            />
                        ))}
                    </span>
                    <span className="gh-summary">
                        <strong>
                            {count} {id ? "kontribusi" : count === 1 ? "contribution" : "contributions"}
                        </strong>
                        {date && (
                            <span>
                                {!hover && (id ? "Terakhir " : "Last ")}
                                {new Date(date.date).toLocaleDateString(id ? "id-ID" : "en-GB", {
                                    day: "numeric",
                                    month: "short",
                                    timeZone: "UTC",
                                })}
                            </span>
                        )}
                    </span>
                </>
            ) : (
                <span>
                    {days
                        ? id
                            ? "Memuat aktivitas..."
                            : "Loading activity..."
                        : id
                          ? "Lihat aktivitas di GitHub"
                          : "View activity on GitHub"}
                </span>
            )}
        </a>
    );
}
