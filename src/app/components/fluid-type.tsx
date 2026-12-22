import { useEffect, useRef } from "react";

import "@fontsource/unbounded/latin-800.css";

const footerFont = '800 300px "Unbounded", sans-serif';
type Point = { x: number; y: number; time: number; angle: number; speed: number; pulse: boolean };

function prismBrush() {
    const brush = document.createElement("canvas");
    brush.width = brush.height = 256;
    const ctx = brush.getContext("2d")!;
    const bands = ctx.createRadialGradient(100, -120, 110, 140, -120, 370);
    for (const [offset, color] of [
        [0, "#17234e00"],
        [0.21, "#354fff"],
        [0.26, "#27dbff"],
        [0.3, "#fff"],
        [0.33, "#825fff"],
        [0.38, "#242a5133"],
        [0.65, "#151a3200"],
        [0.68, "#fb4925"],
        [0.73, "#ffcc47"],
        [0.76, "#fff"],
        [0.8, "#48ddff"],
        [0.82, "#1646d3"],
        [0.89, "#21154200"],
    ] as const)
        bands.addColorStop(offset, color);
    ctx.fillStyle = bands;
    ctx.fillRect(0, 0, 256, 256);
    const fade = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    fade.addColorStop(0, "#fff");
    fade.addColorStop(0.6, "#ffffffaa");
    fade.addColorStop(1, "transparent");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 256, 256);
    return brush;
}

export default function FluidType({ isLight }: { isLight: boolean }) {
    const outlineRef = useRef<HTMLCanvasElement>(null);
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current!;
        const footer = canvas.parentElement!;
        const outline = outlineRef.current!.getContext("2d")!;
        const context = canvas.getContext("2d");
        if (!context) return;
        const ctx = context;
        const ink = document.createElement("canvas");
        const paint = ink.getContext("2d")!;
        const brush = prismBrush();
        const reduced = matchMedia("(prefers-reduced-motion: reduce)");
        const trail: Point[] = [];
        let frame = 0;
        let unit = 0;
        let previous: Point | undefined;
        let originX = 0,
            originY = 0;

        function drawText() {
            cancelAnimationFrame(frame);
            frame = 0;
            previous = undefined;
            trail.length = 0;
            const width = Math.min(2200, Math.round(canvas.clientWidth * devicePixelRatio));
            if (!width) return;
            const scale = width / canvas.clientWidth;
            const height = Math.round(canvas.clientHeight * scale);
            const textWidth = Math.min(1320 * scale, width * 0.92);
            unit = textWidth / 4;
            canvas.width = ink.width = outline.canvas.width = width;
            canvas.height = ink.height = outline.canvas.height = height;
            ctx.font = footerFont;
            ctx.letterSpacing = outline.letterSpacing = paint.letterSpacing = "-5px";
            const textHeight = unit * 0.62;
            const m = ctx.measureText("LUCIANS");
            originX = m.actualBoundingBoxLeft;
            originY = m.actualBoundingBoxAscent;
            ctx.setTransform(
                (textWidth * 0.98) / (originX + m.actualBoundingBoxRight),
                0,
                0,
                textHeight / (originY + m.actualBoundingBoxDescent),
                (width - textWidth * 0.98) / 2,
                height * 0.65 - textHeight / 2
            );
            outline.setTransform(ctx.getTransform());
            outline.font = ctx.font;
            outline.lineWidth = Math.max(3.7, 620 / unit);
            outline.lineJoin = "round";
            outline.strokeStyle = isLight ? "#7775ac" : "#b9b6e6";
            outline.shadowColor = isLight ? "#7775ac80" : "#aaa7dbbb";
            outline.shadowBlur = unit * 0.014;
            outline.strokeText("LUCIANS", originX, originY);
            outline.shadowBlur = 0;
            outline.globalCompositeOperation = "destination-out";
            outline.fillText("LUCIANS", originX, originY);
        }

        function animate(now: number) {
            const { width, height } = canvas;
            while (trail.length && now - trail[0].time >= 1000) trail.shift();
            if (reduced.matches) trail.length = 0;
            paint.clearRect(0, 0, width, height);
            for (const p of trail) {
                const age = Math.max(0, (now - p.time) / 1000);
                const radius =
                    unit * (p.pulse ? 0.28 + 0.52 * Math.sqrt(age) : (0.15 + 0.18 * p.speed) * (1 + age * 0.6));
                paint.save();
                paint.translate(p.x, p.y);
                paint.rotate(p.angle + age * (p.pulse ? 4 : 1.7) + 0.28 * Math.sin(p.time / 68));
                if (!p.pulse) paint.scale(1.1, 0.78);
                paint.globalAlpha = Math.min(1, p.pulse ? 2 * (1 - age) ** 2 : 1.5 * (1 - age) ** 3);
                paint.drawImage(brush, -radius, -radius, 2 * radius, 2 * radius);
                if (p.pulse) {
                    paint.rotate(Math.PI / 2);
                    paint.drawImage(brush, -radius, -radius, 2 * radius, 2 * radius);
                }
                paint.restore();
            }
            // Keep most of the light inside the letters, with a faint spill between strokes.
            ctx.save();
            ctx.resetTransform();
            ctx.clearRect(0, 0, width, height);

            ctx.globalAlpha = isLight ? 0.18 : 0.23;
            ctx.drawImage(ink, 0, 0);
            ctx.restore();
            if (trail.length) {
                paint.save();
                paint.globalCompositeOperation = "destination-in";
                paint.setTransform(ctx.getTransform());
                paint.font = ctx.font;
                paint.fillText("LUCIANS", originX, originY);
                paint.restore();
                ctx.save();
                ctx.resetTransform();
                ctx.shadowColor = isLight ? "rgba(51, 32, 115, .55)" : "rgba(124, 173, 255, .85)";
                ctx.shadowBlur = unit * 0.035;
                ctx.shadowOffsetY = isLight ? unit * 0.022 : 0;
                ctx.drawImage(ink, 0, 0);
                ctx.restore();
            }
            frame = trail.length ? requestAnimationFrame(animate) : 0;
        }

        function move(event: PointerEvent) {
            if (reduced.matches || !unit) return;
            const pulse = event.type === "pointerdown";
            if (pulse) footer.setPointerCapture(event.pointerId);
            const rect = canvas.getBoundingClientRect();
            const x = ((event.clientX - rect.left) * canvas.width) / rect.width;
            const y = ((event.clientY - rect.top) * canvas.height) / rect.height;
            const time = performance.now();
            const last = !pulse && previous && time - previous.time < 140 ? previous : undefined;
            const dx = x - (last?.x ?? x),
                dy = y - (last?.y ?? y);
            const distance = Math.hypot(dx, dy);
            const direction = Math.atan2(dy, dx);
            const turn = last ? direction - last.angle : 0;
            const angle =
                last && !last.pulse ? last.angle + Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.65 : direction;
            const speed = last ? Math.min(1, (distance * 140) / (unit * Math.max(8, time - last.time))) : 0.4;
            const steps = Math.max(1, Math.ceil(distance / (unit * 0.045)));
            for (let i = steps - 1; i >= 0; i--) {
                trail.push({ x: x - (dx * i) / steps, y: y - (dy * i) / steps, time, angle, speed, pulse });
            }
            if (trail.length > 180) trail.splice(0, trail.length - 180);
            previous = trail[trail.length - 1];
            if (!frame) frame = requestAnimationFrame(animate);
        }

        const observer = new ResizeObserver(drawText);
        observer.observe(canvas);
        document.fonts
            .load(footerFont, "LUCIANS")
            .then(() => {
                if (ref.current === canvas) drawText();
            })
            .catch(() => console.warn("Unbounded unavailable, using the fallback font."));
        footer.addEventListener("pointermove", move);
        footer.addEventListener("pointerdown", move);
        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
            footer.removeEventListener("pointermove", move);
            footer.removeEventListener("pointerdown", move);
        };
    }, [isLight]);

    return (
        <>
            <canvas className="fluid-name fluid-outline" ref={outlineRef} role="img" aria-label="Lucians" />
            <canvas className="fluid-name" ref={ref} aria-hidden="true" />
        </>
    );
}
