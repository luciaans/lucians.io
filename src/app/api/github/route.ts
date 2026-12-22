export const revalidate = 3600;

export async function GET() {
    try {
        const response = await fetch("https://github.com/users/luciaans/contributions", {
            headers: { "Accept-Language": "en" },
            signal: AbortSignal.timeout(6000),
            next: { revalidate: 3600 },
        });
        if (!response.ok) throw new Error("Calendar unavailable");
        const html = await response.text();
        // GitHub puts dates on calendar cells and counts in separate tooltips.
        const counts = new Map<string, number>();
        for (const [, id, count] of Array.from(
            html.matchAll(/<tool-tip[^>]* for="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /g)
        )) {
            counts.set(id, count === "No" ? 0 : Number(count.replace(/,/g, "")));
        }
        const days = Array.from(
            html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*id="([^"]+)"[^>]*data-level="([0-4])"/g),
            ([, date, id, level]) => ({ date, level: Number(level), count: counts.get(id) })
        ).sort((a, b) => a.date.localeCompare(b.date));
        const last = days[days.length - 1];
        const recent = days.slice(-(19 * 7 + new Date(last.date).getUTCDay() + 1));
        if (recent.length < 134 || recent.some((day) => !Number.isInteger(day.count)))
            throw new Error("Incomplete calendar");
        return Response.json(recent);
    } catch {
        return Response.json(null, { status: 503 });
    }
}
