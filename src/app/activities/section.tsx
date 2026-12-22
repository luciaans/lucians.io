"use client";

import { useGlobal } from "../../context-providers/global-provider";
import Image from "next/image";
import { activities } from "../../data/activities";

export default function Activities() {
    const { t } = useGlobal();
    return (
        <section aria-label={t("Activity timeline")} className="activity-list">
            {activities.map((activity) => (
                <article key={activity.id}>
                    <time>{t(activity.date)}</time>
                    <div>
                        <h3>{t(activity.title)}</h3>
                        <p>{t(activity.description)}</p>
                        {activity.tags && (
                            <ul>
                                {activity.tags.map((tag) => (
                                    <li key={tag}>{t(tag)}</li>
                                ))}
                            </ul>
                        )}
                        {/* TODO: Add photo to public/activities/ and reference in src/data/activities.ts */}
                        {activity.photo && (
                            <Image
                                src={activity.photo}
                                alt={activity.photoAlt ?? t(activity.title)}
                                width={800}
                                height={500}
                                loading="lazy"
                            />
                        )}
                    </div>
                </article>
            ))}
        </section>
    );
}
