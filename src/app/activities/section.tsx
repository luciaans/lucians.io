"use client";

import { useGlobal } from "../../context-providers/global-provider";
import Image from "next/image";
import { activities } from "../../data/activities";

export default function Activities() {
    const { t } = useGlobal();
    return (
        <section aria-label={t("Activity timeline")} className="flex flex-col gap-0 font-geistMono">
            {activities.map((activity) => (
                <article key={activity.id} className="entry flex flex-col gap-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <time className="text-[12px] tabular-nums opacity-75">{t(activity.date)}</time>
                        {activity.tags && (
                            <div className="flex gap-2">
                                {activity.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="rounded bg-[color-mix(in_srgb,var(--foreground-color)_8%,transparent)] px-2 py-0.5 text-[11px] uppercase tracking-wide opacity-65"
                                    >
                                        {t(tag)}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    <h3 className="text-[16px] font-medium leading-snug tracking-tight text-foreground">
                        {t(activity.title)}
                    </h3>

                    <p className="max-w-[48rem] font-geistSans text-[14px] leading-relaxed opacity-75">
                        {t(activity.description)}
                    </p>

                    {/* Render photo if available; otherwise omit and leave TODO placeholder */}
                    {activity.photo ? (
                        <div className="mt-2 max-w-[36rem] overflow-hidden rounded-[4px] border border-[color-mix(in_srgb,var(--foreground-color)_10%,transparent)]">
                            <Image
                                src={activity.photo}
                                alt={activity.photoAlt ?? activity.title}
                                width={800}
                                height={500}
                                loading="lazy"
                                className="h-auto w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
                            />
                        </div>
                    ) : /* TODO: Add photo to public/activities/ and reference in src/data/activities.ts */
                    null}
                </article>
            ))}
        </section>
    );
}
