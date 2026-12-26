import { NextResponse } from "next/server";

const ID_PATTERN = /^\d{16,22}$/;
const ICON_HASH_PATTERN = /^[a-zA-Z0-9_-]+$/;

export async function GET(_request: Request, { params }: { params: { id: string } }) {
    const id = params.id;
    if (!ID_PATTERN.test(id)) {
        return new Response(null, { status: 400 });
    }

    try {
        const res = await fetch(`https://discord.com/api/v10/applications/${id}/rpc`, {
            next: { revalidate: 86400 },
        });
        if (!res.ok) {
            return new Response(null, { status: 404 });
        }

        const data = (await res.json()) as { icon?: string | null };
        if (typeof data.icon === "string" && ICON_HASH_PATTERN.test(data.icon)) {
            return NextResponse.redirect(`https://cdn.discordapp.com/app-icons/${id}/${data.icon}.png?size=128`, {
                status: 302,
                headers: {
                    "Cache-Control": "public, max-age=86400, s-maxage=86400",
                },
            });
        }
    } catch {
        // Fall through to 404 so client renders gamepad fallback
    }

    return new Response(null, { status: 404 });
}
