"use client";

/**
 * VenomButton - a living WebGL2 liquid-metal symbiote button.
 * Supports obsidian Venom ("dark") and pearl Anti-Venom ("light") appearances,
 * optional body-portal label rendering for fixed navbars, and an auto-dissolve
 * full-viewport flood transition for theme switching.
 */

import { useEffect, useInsertionEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { createPortal } from "react-dom";

export type VenomFloodState = "idle" | "flooding" | "flooded" | "dissolving" | "receding";

export interface VenomButtonProps {
    children?: ReactNode;
    onClick?: (e: ReactMouseEvent<HTMLButtonElement>) => void;
    className?: string;
    style?: CSSProperties;
    ariaLabel?: string;
    captureRadius?: number;
    senseRadius?: number;
    maxTendrils?: number;
    holdRadius?: number;
    flood?: boolean;
    onFloodChange?: (state: VenomFloodState) => void;
    zIndex?: number;
    debug?: boolean;
    appearance?: "dark" | "light";
    borderRadius?: number;
    floodSpeed?: number;
    portalLabel?: boolean;
    plainLabel?: boolean;
    autoDissolveOnFlood?: boolean;
}

const mq = (q: string) => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(q).matches;

const STYLE_ID = "venom-button-styles";
function injectStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    const el = document.createElement("style");
    el.id = STYLE_ID;
    el.textContent = STYLES;
    document.head.appendChild(el);
}

export function VenomButton({
    children,
    onClick,
    className,
    style,
    ariaLabel,
    captureRadius = 100,
    senseRadius = 320,
    maxTendrils = 7,
    holdRadius = 420,
    flood = true,
    onFloodChange,
    zIndex = 1,
    debug = false,
    appearance = "dark",
    borderRadius = 18,
    floodSpeed = 1,
    portalLabel = false,
    plainLabel = false,
    autoDissolveOnFlood = false,
}: VenomButtonProps) {
    const btnRef = useRef<HTMLButtonElement>(null);
    const layerRef = useRef<HTMLDivElement>(null);
    const veilRef = useRef<HTMLDivElement>(null);
    const portalLabelRef = useRef<HTMLSpanElement>(null);
    const engRef = useRef<VenomEngine | null>(null);
    const floodCbRef = useRef(onFloodChange);
    const zRef = useRef(zIndex);
    const [host, setHost] = useState<HTMLElement | null>(null);
    const [fallback, setFallback] = useState(false);

    useInsertionEffect(injectStyles, []);
    useEffect(() => {
        floodCbRef.current = onFloodChange;
        zRef.current = zIndex;
        engRef.current?.setAppearance(appearance);
        engRef.current?.setAutoDissolve(autoDissolveOnFlood);
        engRef.current?.setFloodSpeed(floodSpeed);
        engRef.current?.setBorderRadius(borderRadius);
    });
    useEffect(() => {
        setHost(document.body);
    }, []);

    useEffect(() => {
        const layer = layerRef.current;
        const btn = btnRef.current;
        if (!host || !layer || !btn) return;
        if (mq("(prefers-reduced-motion: reduce)")) {
            setFallback(true);
            return;
        }
        const dbgOn = debug || new URLSearchParams(location.search).get("debug") === "1";
        const canvas = document.createElement("canvas");
        layer.appendChild(canvas);
        const eng = VenomEngine.create(canvas, btn, {
            captureRadius,
            senseRadius,
            maxTendrils,
            holdRadius: Math.max(holdRadius, captureRadius > 0 ? captureRadius + 40 : 0),
            coarse: mq("(pointer: coarse)"),
            debug: dbgOn,
            appearance,
            borderRadius,
            floodSpeed,
            autoDissolveOnFlood,
            portalLabelEl: portalLabel ? portalLabelRef.current : null,
            onFloodChange: (s) => floodCbRef.current?.(s),
        });
        if (!eng) {
            canvas.remove();
            setFallback(true);
            return;
        }
        setFallback(false);
        engRef.current = eng;
        const unmountDbg = dbgOn ? mountDebugOverlay(btn, eng, captureRadius, senseRadius, zRef.current) : null;
        const w = window as unknown as { __venomEngine?: VenomEngine };
        if (dbgOn) w.__venomEngine = eng;
        return () => {
            unmountDbg?.();
            if (w.__venomEngine === eng) delete w.__venomEngine;
            eng.destroy();
            canvas.remove();
            engRef.current = null;
        };
    }, [host, captureRadius, senseRadius, maxTendrils, holdRadius, debug, portalLabel]);

    useEffect(() => {
        if (!portalLabel || !fallback) return;
        const btn = btnRef.current;
        const label = portalLabelRef.current;
        if (!btn || !label) return;
        let raf = 0;
        const sync = () => {
            const r = btn.getBoundingClientRect();
            label.style.width = `${r.width}px`;
            label.style.height = `${r.height}px`;
            label.style.transform = `translate3d(${r.left}px, ${r.top}px, 0)`;
            raf = requestAnimationFrame(sync);
        };
        raf = requestAnimationFrame(sync);
        return () => cancelAnimationFrame(raf);
    }, [portalLabel, fallback]);

    const handleClick = (e: ReactMouseEvent<HTMLButtonElement>) => {
        const eng = engRef.current;
        if (eng) {
            eng.click(e.detail ? e.clientX : undefined, e.detail ? e.clientY : undefined, flood);
        } else if (flood && veilRef.current) {
            const on = veilRef.current.toggleAttribute("data-on");
            onFloodChange?.(on ? "flooded" : "idle");
            if (on && autoDissolveOnFlood) {
                window.setTimeout(() => {
                    veilRef.current?.removeAttribute("data-on");
                    onFloodChange?.("idle");
                }, 260);
            }
        }
        onClick?.(e);
    };

    const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
        if (e.pointerType === "touch") engRef.current?.splash(e.clientX, e.clientY);
    };

    const labelClass = plainLabel ? "venom-label venom-label-plain" : "venom-label";

    return (
        <>
            <button
                ref={btnRef}
                type="button"
                aria-label={ariaLabel}
                className={"venom-btn" + (className ? " " + className : "")}
                data-fallback={fallback ? "" : undefined}
                data-appearance={appearance}
                style={{ "--venom-z": zIndex, ...style } as CSSProperties}
                onClick={handleClick}
                onPointerDown={handlePointerDown}
            >
                {!portalLabel && <span className={labelClass}>{children}</span>}
            </button>
            {host &&
                createPortal(
                    <>
                        <div className="venom-layer" ref={layerRef} aria-hidden="true" style={{ zIndex }}>
                            {fallback && <div className="venom-veil" data-appearance={appearance} ref={veilRef} />}
                        </div>
                        {portalLabel && (
                            <span
                                ref={portalLabelRef}
                                aria-hidden="true"
                                className={plainLabel ? "venom-label-portal venom-label-plain" : "venom-label-portal"}
                                style={{ zIndex: zIndex + 1 }}
                            >
                                {children}
                            </span>
                        )}
                    </>,
                    host
                )}
        </>
    );
}

export default VenomButton;

// ================================================================== styles

const STYLES = `
.venom-layer { position: fixed; inset: 0; pointer-events: none; }
.venom-layer canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none; }

.venom-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 240px; height: 64px; margin: 0; padding: 0;
  border: 0; border-radius: 18px;
  background: transparent; color: #fff;
  font: 600 18px/1 system-ui, -apple-system, 'Segoe UI', sans-serif;
  letter-spacing: 0.08em;
  cursor: pointer; outline: none;
  -webkit-tap-highlight-color: transparent;
}
.venom-label {
  position: relative; z-index: calc(var(--venom-z, 1) + 1);
  display: inline-flex; align-items: center; justify-content: center;
  color: #fff; mix-blend-mode: difference;
  pointer-events: none; user-select: none;
}
.venom-label-portal {
  position: fixed; left: 0; top: 0;
  display: inline-flex; align-items: center; justify-content: center;
  color: #fff; mix-blend-mode: difference;
  pointer-events: none; user-select: none;
  will-change: transform;
}
.venom-label-plain {
  mix-blend-mode: normal;
  color: inherit;
}
.venom-btn:focus-visible::after {
  content: ''; position: absolute; inset: -5px; border-radius: 999px;
  border: 2px solid #7775ac; z-index: calc(var(--venom-z, 1) + 1); pointer-events: none;
}

/* fallback (no WebGL2 / reduced motion) */
.venom-btn[data-fallback] {
  background:
    radial-gradient(120% 90% at 22% 8%, rgba(207, 227, 255, 0.30) 0%, rgba(207, 227, 255, 0) 46%),
    linear-gradient(180deg, #14141a 0%, #050507 55%, #0b0b10 100%);
  box-shadow:
    inset 0 1px 1px rgba(207, 227, 255, 0.45),
    inset 0 -2px 4px rgba(0, 0, 0, 0.6),
    0 5px 12px rgba(0, 0, 0, 0.22);
}
.venom-btn[data-fallback][data-appearance="light"] {
  background:
    radial-gradient(120% 90% at 22% 8%, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0) 48%),
    linear-gradient(180deg, #faf9f6 0%, #dcdaf0 60%, #c6c3e2 100%);
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.95),
    inset 0 -2px 4px rgba(94, 91, 142, 0.32),
    0 5px 12px rgba(0, 0, 0, 0.32);
}
.venom-veil { position: absolute; inset: 0; background: #0d0f18; opacity: 0; transition: opacity 0.24s ease; }
.venom-veil[data-appearance="light"] { background: #faf9f6; }
.venom-veil[data-on] { opacity: 1; }

html.venom-nocursor,
html.venom-nocursor body,
html.venom-nocursor button,
html.venom-nocursor * { cursor: none !important; }

.venom-debug { position: fixed; inset: 0; pointer-events: none; }
.venom-debug-ring { position: absolute; border: 1px dashed #fff; mix-blend-mode: difference; box-sizing: border-box; }
.venom-debug-text {
  position: absolute; left: 12px; top: 10px; color: #fff; mix-blend-mode: difference;
  font: 12px/1.3 ui-monospace, Menlo, monospace;
}
`;

// ================================================================== shaders (GLSL ES 3.00)

const HDR = `#version 300 es
precision highp float;
precision highp int;
`;

const NOISE = `
uint vhash(uint x){ x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
float h21(vec2 i){ ivec2 q = ivec2(i) + ivec2(8192); return float(vhash(uint(q.x) * 1597334677U ^ vhash(uint(q.y)))) * (1.0/4294967296.0); }
vec2 g2(vec2 i){ float a = h21(i) * 6.2831853; return vec2(cos(a), sin(a)); }
vec3 gnd(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*f*(f*(f*6.0-15.0)+10.0);
  vec2 du = 30.0*f*f*(f*(f-2.0)+1.0);
  vec2 ga = g2(i), gb = g2(i+vec2(1,0)), gc = g2(i+vec2(0,1)), gd = g2(i+vec2(1,1));
  float va = dot(ga, f), vb = dot(gb, f-vec2(1,0)), vc = dot(gc, f-vec2(0,1)), vd = dot(gd, f-vec2(1,1));
  float k = va - vb - vc + vd;
  float v = va + u.x*(vb-va) + u.y*(vc-va) + u.x*u.y*k;
  vec2 d = ga + u.x*(gb-ga) + u.y*(gc-ga) + u.x*u.y*(ga-gb-gc+gd) + du*(u.yx*k + vec2(vb,vc) - va);
  return vec3(v, d);
}
float gn(vec2 p){ return gnd(p).x; }
`;

const VS_FULL = `${HDR}
in vec2 aPos;
out vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

// ---------- field: instanced tapered capsules ----------
const VS_CAPS = `${HDR}
in vec2 aCorner;
in vec4 iAB;   // a.xy, b.xy
in vec4 iR;    // ra, rb, kI, kT
uniform vec2 uView;
uniform float uTexel;
out vec2 vP;
flat out vec4 vAB;
flat out vec4 vR;
void main(){
  vec2 a = iAB.xy, b = iAB.zw;
  vec2 d = b - a; float L = length(d);
  vec2 dir = L > 1e-4 ? d / L : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  float m = 2.0 * uTexel + 0.75;
  float rmax = max(iR.x, iR.y) + m;
  vec2 p = mix(a - dir * (iR.x + m), b + dir * (iR.y + m), aCorner.x * 0.5 + 0.5) + nrm * aCorner.y * rmax;
  vP = p; vAB = iAB; vR = iR;
  gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
}`;

const FS_CAPS = `${HDR}
in vec2 vP;
flat in vec4 vAB;
flat in vec4 vR;
uniform float uTexel;
uniform float uSigma;
uniform float uIcap;
out vec4 o;
float Phi(float x){ return 1.0 / (1.0 + exp(-1.702 * x)); }
void main(){
  vec2 a = vAB.xy, b = vAB.zw, ba = b - a, pa = vP - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  float r = max(mix(vR.x, vR.y, h), 0.0);
  float d = length(pa - ba * h);
  float cov = clamp(0.5 + (r - d) / uTexel, 0.0, 1.0);
  float kI = vR.z;
  float intensity = 0.0;
  if (kI > 0.0) {
    float mass = max(2.0 * Phi(r / max(uSigma, 0.1)) - 1.0, 0.06);
    intensity = cov * min(uIcap, 1.0 / mass) * kI;
  } else if (kI < 0.0) {
    intensity = cov * (-kI);
  }
  float thick = sqrt(max(r * r - d * d, 0.0)) * vR.w * cov;
  o = vec4(intensity, thick, 0.0, 0.0);
}`;

// ---------- root membrane triangles ----------
const VS_TRI = `${HDR}
in vec4 aV; // x, y, val, thick
uniform vec2 uView;
out vec2 vVT;
void main(){
  vVT = aV.zw;
  gl_Position = vec4(aV.x / uView.x * 2.0 - 1.0, 1.0 - aV.y / uView.y * 2.0, 0.0, 1.0);
}`;

const FS_TRI = `${HDR}
in vec2 vVT;
out vec4 o;
void main(){ o = vec4(vVT.x, vVT.y, 0.0, 0.0); }`;

// ---------- button body rounded box ----------
const VS_QUAD = `${HDR}
in vec2 aCorner;
uniform vec4 uBox; // x0, y0, x1, y1
uniform vec2 uView;
out vec2 vP;
void main(){
  vec2 p = mix(uBox.xy, uBox.zw, aCorner * 0.5 + 0.5);
  vP = p;
  gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
}`;

const FS_BODY = `${HDR}
${NOISE}
in vec2 vP;
uniform vec2 uC;
uniform vec2 uHalf;
uniform float uRad;
uniform float uTime;
uniform float uTexel;
uniform float uHb;
uniform float uBreath;
uniform vec4 uBulge;  // qx, qy, amp, width
uniform vec4 uRipple; // rx, ry, age, amp
out vec4 o;
void main(){
  vec2 halfB = uHalf * uBreath;
  float rB = min(uRad * uBreath, min(halfB.x, halfB.y));
  vec2 q = abs(vP - uC) - (halfB - vec2(rB));
  float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rB;
  float wob = gn(vP * 0.055 + vec2(uTime * 0.7, -uTime * 0.5)) * 1.15
            + gn(vP * 0.11 - vec2(uTime * 1.05, uTime * 0.85)) * 0.5;
  sd += wob;
  vec2 dbv = vP - uBulge.xy;
  float bulge = uBulge.z * exp(-dot(dbv, dbv) / max(2.0 * uBulge.w * uBulge.w, 1.0));
  sd -= bulge;
  float dr = length(vP - uRipple.xy);
  float rip = uRipple.w * sin(dr * 0.16 - uRipple.z * 14.0) * exp(-dr * 0.022);
  sd -= rip * 3.0;
  float cov = clamp(0.5 - sd / uTexel, 0.0, 1.0);
  float thick = uHb * smoothstep(0.0, 16.0, max(-sd, 0.0)) + max(rip, 0.0) * 1.6;
  o = vec4(cov, thick, 0.0, 0.0);
}`;

// ---------- copy ----------
const FS_COPY = `${HDR}
in vec2 vUv;
uniform sampler2D uSrc;
out vec4 o;
void main(){ o = texture(uSrc, vUv); }`;

// ---------- ping-pong symbiote flood ----------
const FS_FLOOD = `${HDR}
${NOISE}
in vec2 vUv;
uniform sampler2D uPrev;
uniform vec2 uTexUv;
uniform vec2 uView;
uniform float uRho;
uniform float uGain;
uniform float uLift;
uniform float uDiff;
uniform float uTime;
uniform float uRecede;
uniform float uFront;
uniform float uWaveFront;
uniform vec2 uC;
uniform vec2 uHalf;
uniform float uRad;
out vec4 o;
void main(){
  vec2 prev = texture(uPrev, vUv).rg;
  float R = prev.r;
  float T = prev.g;
  vec2 p = vec2(vUv.x * uView.x, (1.0 - vUv.y) * uView.y);

  if (uRecede < 0.5) {
    float nbMaxR = 0.0;
    float nbMaxT = 0.0;
    float nbAvgR = 0.0;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.78539816 + gn(p * 0.028 + vec2(uTime * 1.2, float(i))) * 0.45;
      float rad = uRho * (0.75 + 0.5 * h21(floor(p * 0.1) + vec2(float(i), floor(uTime * 6.0))));
      vec2 off = vec2(cos(a), sin(a)) * rad * uTexUv;
      vec2 s = texture(uPrev, clamp(vUv + off, 0.0, 1.0)).rg;
      nbMaxR = max(nbMaxR, s.r);
      nbMaxT = max(nbMaxT, s.g);
      nbAvgR += s.r;
    }
    nbAvgR *= 0.125;
    float wave = 0.85 + 0.35 * gn(p * 0.032 - vec2(0.0, uTime * 2.1));
    float spread = clamp(uGain * 0.28 * wave, 0.0, 0.72);
    float grown = max(R, mix(R, nbMaxR * 1.02, spread));
    grown = mix(grown, max(grown, nbAvgR), uDiff * 0.35);
    grown += uLift;
    T = max(T, nbMaxT * 0.96) + max(0.0, grown - R) * 1.8;
    if (uWaveFront > -50.0) {
      vec2 qw = abs(p - uC) - (uHalf - vec2(uRad));
      float dw = length(max(qw, 0.0)) + min(max(qw.x, qw.y), 0.0) - uRad;
      float warp = gn(p * 0.011 + vec2(uTime * 0.7, -uTime * 0.5)) * 115.0
                 + gn(p * 0.030 - vec2(uTime * 1.1, uTime * 0.8)) * 46.0;
      float waveFill = smoothstep(uWaveFront + 55.0, uWaveFront - 45.0, dw + warp);
      grown = max(grown, waveFill * 1.12);
      T = max(T, waveFill * 8.5);
    }
    R = min(grown, 1.25);
  } else {
    vec2 q = abs(p - uC) - (uHalf - vec2(uRad));
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRad;
    d += gn(p * 0.032 + vec2(uTime * 0.5, -uTime * 0.4)) * 35.0;
    float m = 1.0 - smoothstep(uFront - 80.0, uFront, d);
    R *= m;
    T *= m;
  }
  o = vec4(R, min(T, 14.0), 0.0, 0.0);
}`;

// ---------- separable gaussian ----------
const FS_BLUR = `${HDR}
in vec2 vUv;
uniform sampler2D uSrc;
uniform vec2 uDir;
uniform float uOff[12];
uniform float uW[12];
uniform int uN;
out vec4 o;
void main(){
  vec4 acc = texture(uSrc, vUv) * uW[0];
  for (int i = 1; i < 12; i++) {
    if (i >= uN) break;
    vec2 d = uDir * uOff[i];
    acc += (texture(uSrc, vUv + d) + texture(uSrc, vUv - d)) * uW[i];
  }
  o = acc;
}`;

// ---------- height and normals ----------
const FS_NORMAL = `${HDR}
in vec2 vUv;
uniform sampler2D uSrc;
uniform sampler2D uDet;
uniform vec2 uTexUv;
uniform float uTexel;
uniform float uHm;
out vec4 o;
float H(vec2 uv){
  vec2 v = texture(uSrc, uv).rg;
  float e = clamp((v.r - 0.5) / 0.42, 0.0, 1.0);
  float men = 1.0 - (1.0 - e) * (1.0 - e);
  float hm = uHm * men + v.g * smoothstep(0.0, 1.0, e);
  vec2 w = texture(uDet, uv).rg;
  float ed = clamp((w.r - 0.5) / 0.4, 0.0, 1.0);
  float hd = 1.4 * (1.0 - (1.0 - ed) * (1.0 - ed)) + w.g * ed;
  return max(hm, hd);
}
void main(){
  float hc = H(vUv);
  float hl = H(vUv - vec2(uTexUv.x, 0.0)), hr = H(vUv + vec2(uTexUv.x, 0.0));
  float hd = H(vUv - vec2(0.0, uTexUv.y)), hu = H(vUv + vec2(0.0, uTexUv.y));
  float hl2 = H(vUv - vec2(uTexUv.x * 3.0, 0.0)), hr2 = H(vUv + vec2(uTexUv.x * 3.0, 0.0));
  float hd2 = H(vUv - vec2(0.0, uTexUv.y * 3.0)), hu2 = H(vUv + vec2(0.0, uTexUv.y * 3.0));
  float gx = (hr - hl) / (2.0 * uTexel);
  float gy = (hu - hd) / (2.0 * uTexel);
  float s3 = 3.0 * uTexel;
  float lap = (hl2 + hr2 + hd2 + hu2 - 4.0 * hc) / (s3 * s3);
  o = vec4(gx, gy, hc, lap);
}`;

// ---------- coverage check ----------
const FS_COVER = `${HDR}
in vec2 vUv;
uniform sampler2D uSrc;
out vec4 o;
void main(){ float f = texture(uSrc, vUv).r; o = vec4(f >= 0.5 ? 1.0 : 0.0, 0.0, 0.0, 1.0); }`;

// ---------- composite: Venom obsidian <-> Anti-Venom pearl ----------
const FS_COMP = `${HDR}
${NOISE}
in vec2 vUv;
uniform sampler2D uBlur;
uniform sampler2D uNorm;
uniform sampler2D uDet;
uniform vec2 uView;
uniform vec2 uCanvas;
uniform float uDpr;
uniform float uTime;
uniform float uTexel;
uniform float uFlood;
uniform vec4 uArrow;
uniform float uArrowOn;
uniform float uAppearance; // 0.0 = obsidian Venom, 1.0 = pearl Anti-Venom
uniform float uDissolve;   // 0.0 -> 1.0 melts only flood outside the button body
uniform vec4 uBodyBox;     // cx, cy, hx, hy
uniform float uRad;
out vec4 o;

const vec2 AV[7] = vec2[7](
  vec2(0.0,0.0), vec2(0.0,26.4), vec2(6.0,21.0),
  vec2(10.4,30.4), vec2(15.2,28.4), vec2(10.9,19.4), vec2(18.9,18.9)
);
float sdPoly(vec2 p){
  float d = dot(p - AV[0], p - AV[0]); float s = 1.0;
  for (int i = 0, j = 6; i < 7; j = i, i++) {
    vec2 e = AV[j] - AV[i]; vec2 w = p - AV[i];
    vec2 b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    d = min(d, dot(b, b));
    bvec3 c = bvec3(p.y >= AV[i].y, p.y < AV[j].y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s = -s;
  }
  return s * sqrt(d);
}
float arrowD(vec2 p){
  vec2 q = p - uArrow.xy;
  float d = sdPoly(q) - 0.35;
  float far = smoothstep(4.0, 12.0, length(q));
  d -= (gn(p * 0.21 + vec2(uTime * 1.3, -uTime * 0.7)) * 0.75) * far;
  d += uArrow.w * (2.0 + 7.0 * smoothstep(0.0, 34.0, q.y + 6.0)) * far + uArrow.w * uArrow.w * 3.0;
  float g = length(q) - uArrow.z + gn(p * 0.15 + uTime) * 2.0;
  return max(d, g);
}
float arrowMen(vec2 p){ float d = arrowD(p); float e = clamp(-d / 2.1, 0.0, 1.0); return 1.0 - (1.0 - e) * (1.0 - e); }
float arrowH(vec2 p){
  const float k = 1.1;
  return 2.6 * (arrowMen(p) * 0.4 + (arrowMen(p + vec2(k, 0.0)) + arrowMen(p - vec2(k, 0.0)) + arrowMen(p + vec2(0.0, k)) + arrowMen(p - vec2(0.0, k))) * 0.15);
}

float softbox(vec3 R, vec3 dir, vec2 hs, float soft){
  vec3 w = normalize(dir);
  vec3 u = normalize(cross(abs(w.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), w));
  vec3 v = cross(w, u);
  float c = dot(R, w);
  if (c <= 0.0) return 0.0;
  vec2 q = vec2(dot(R, u), dot(R, v)) / c;
  vec2 d = abs(q) - hs;
  float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
  return smoothstep(soft, -soft, sd) * smoothstep(0.0, 0.25, c);
}

vec3 env(vec3 R){
  vec3 darkBg = mix(vec3(0.012, 0.014, 0.024), vec3(0.06, 0.07, 0.12), smoothstep(-0.3, 0.85, R.y));
  vec3 lightBg = mix(vec3(0.32, 0.31, 0.48), vec3(0.95, 0.95, 1.0), smoothstep(-0.3, 0.85, R.y));
  vec3 col = mix(darkBg, lightBg, uAppearance);
  float s1 = softbox(R, vec3(-0.36, 0.62, 0.69), vec2(0.95, 0.24), 0.22);
  float s2 = softbox(R, vec3(0.58, 0.34, 0.74), vec2(0.28, 0.70), 0.24);
  float s3 = softbox(R, vec3(0.08, -0.62, 0.78), vec2(0.85, 0.18), 0.36);
  col += s1 * vec3(1.65, 1.78, 2.05);
  col += s2 * vec3(0.85, 0.92, 1.25);
  col += s3 * vec3(0.32, 0.34, 0.52);
  return col;
}

void main(){
  vec2 p = vec2(vUv.x * uView.x, (1.0 - vUv.y) * uView.y);
  vec2 blur = texture(uBlur, vUv).rg;
  vec2 det = texture(uDet, vUv).rg;
  vec4 nm = texture(uNorm, vUv);

  float fieldR = max(blur.r, det.r);
  float aaW = max(0.035, 0.085 / max(uDpr, 1.0));
  float a = smoothstep(0.5 - aaW, 0.5 + aaW, fieldR);
  float bgA = smoothstep(0.18, 0.495, fieldR) * mix(0.24, 0.18, uAppearance);

  vec2 g = nm.xy;
  if (uFlood > 0.01) {
    vec3 w1 = gnd(p * 0.025 + vec2(uTime * 0.6, -uTime * 0.4));
    vec3 w2 = gnd(p * 0.055 - vec2(uTime * 0.8, uTime * 0.5));
    g += (w1.yz * 0.14 + w2.yz * 0.08) * uFlood * a;
  }

  if (uArrowOn > 0.5) {
    float da = arrowD(p);
    float aaA = smoothstep(1.2, -1.2, da);
    if (aaA > 0.0) {
      const float k = 1.1;
      float agx = (arrowH(p + vec2(k, 0.0)) - arrowH(p - vec2(k, 0.0))) / (2.0 * k);
      float agy = (arrowH(p - vec2(0.0, k)) - arrowH(p + vec2(0.0, k))) / (2.0 * k);
      g = mix(g, vec2(agx, agy), aaA);
      a = max(a, aaA);
    }
  }

  if (uDissolve > 0.001) {
    vec2 qb = abs(p - uBodyBox.xy) - (uBodyBox.zw - vec2(uRad));
    float sdB = length(max(qb, 0.0)) + min(max(qb.x, qb.y), 0.0) - uRad;
    float outside = smoothstep(-2.0, 14.0, sdB);
    float keep = mix(1.0, 1.0 - uDissolve, outside);
    a *= keep;
    bgA *= keep;
  }

  vec3 n = normalize(vec3(-g.x, -g.y, 1.0));
  vec3 V = vec3(0.0, 0.0, 1.0);
  float NdV = max(dot(n, V), 0.0);
  float fres = mix(0.04, 0.14, uAppearance) + (1.0 - mix(0.04, 0.14, uAppearance)) * pow(1.0 - NdV, 5.0);
  vec3 R = reflect(-V, n);
  vec3 col = env(R) * fres;

  vec3 L = normalize(vec3(-0.46, 0.58, 0.67));
  vec3 Hh = normalize(L + V);
  float gm = length(g);
  vec3 tanV = gm > 1e-4 ? vec3(-g.y, g.x, 0.0) / gm : vec3(1.0, 0.0, 0.0);
  tanV = normalize(tanV - n * dot(tanV, n));
  vec3 binV = cross(n, tanV);
  float an = smoothstep(0.03, 0.35, gm);
  float at = mix(0.10, 0.34, an), ab = mix(0.10, 0.045, an);
  float hn = max(dot(Hh, n), 1e-3), ht = dot(Hh, tanV), hb = dot(Hh, binV);
  float spec = exp(-((ht * ht) / (at * at) + (hb * hb) / (ab * ab)) / (hn * hn));
  col += spec * mix(vec3(0.80, 0.89, 1.0) * 0.58, vec3(1.0, 1.0, 1.05) * 0.82, uAppearance);

  float diff = 0.4 + 0.6 * max(dot(n, L), 0.0);
  vec3 darkBase = vec3(0.0012, 0.0014, 0.0024) * diff;
  vec3 lightBase = vec3(0.56, 0.55, 0.72) * (0.62 + 0.48 * diff);
  col += mix(darkBase, lightBase, uAppearance);

  float ao = clamp(max(-nm.w, 0.0) * 0.14, 0.0, mix(0.55, 0.32, uAppearance));
  col *= 1.0 - ao;

  col = 1.0 - exp(-col * mix(1.15, 1.38, uAppearance));
  col = mix(col * 12.92, 1.055 * pow(col, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, col));
  vec3 shadowCol = mix(vec3(0.0), vec3(0.10, 0.11, 0.18), uAppearance);
  vec3 outCol = col * a + shadowCol * (1.0 - a) * bgA;
  o = vec4(outCol, a + (1.0 - a) * bgA);
}`;

// ================================================================== tendril physics

const NODES = 12;
const SEG = NODES - 1;
const PATH_N = 24;
const ITER = 10;
const DAMP = 0.42;
const MAX_STEP = 40;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const smooth = (t: number) => {
    const c = clamp(t, 0, 1);
    return c * c * (3 - 2 * c);
};

interface Pt {
    x: number;
    y: number;
    nx: number;
    ny: number;
}

class Body {
    cx = 0;
    cy = 0;
    hx = 120;
    hy = 32;
    r = 18;
    breath = 1;
    qx = 0;
    qy = 0;
    bulge = 0;
    bulgeW = 38;
    P = 0;

    set(cx: number, cy: number, hx: number, hy: number, r: number) {
        this.cx = cx;
        this.cy = cy;
        this.hx = hx;
        this.hy = hy;
        this.r = Math.min(r, hx, hy);
        this.P = 4 * (hx - this.r) + 4 * (hy - this.r) + 2 * Math.PI * this.r;
    }

    local(s: number, o: Pt) {
        const { hx, hy, r, P } = this;
        if (P <= 0) {
            o.x = 0;
            o.y = 0;
            o.nx = 0;
            o.ny = -1;
            return o;
        }
        s = ((s % P) + P) % P;
        const a = 2 * (hx - r);
        const b = 2 * (hy - r);
        const q = (Math.PI / 2) * r;
        let ang: number;
        let cx: number;
        let cy: number;
        if (s < a) {
            o.x = -hx + r + s;
            o.y = -hy;
            o.nx = 0;
            o.ny = -1;
            return o;
        }
        s -= a;
        if (s < q) {
            ang = -Math.PI / 2 + s / r;
            cx = hx - r;
            cy = -hy + r;
        } else if ((s -= q) < b) {
            o.x = hx;
            o.y = -hy + r + s;
            o.nx = 1;
            o.ny = 0;
            return o;
        } else if ((s -= b) < q) {
            ang = s / r;
            cx = hx - r;
            cy = hy - r;
        } else if ((s -= q) < a) {
            o.x = hx - r - s;
            o.y = hy;
            o.nx = 0;
            o.ny = 1;
            return o;
        } else if ((s -= a) < q) {
            ang = Math.PI / 2 + s / r;
            cx = -hx + r;
            cy = hy - r;
        } else if ((s -= q) < b) {
            o.x = -hx;
            o.y = hy - r - s;
            o.nx = -1;
            o.ny = 0;
            return o;
        } else {
            s -= b;
            ang = Math.PI + s / r;
            cx = -hx + r;
            cy = -hy + r;
        }
        o.nx = Math.cos(ang);
        o.ny = Math.sin(ang);
        o.x = cx + o.nx * r;
        o.y = cy + o.ny * r;
        return o;
    }

    bulgeAt(x: number, y: number) {
        const dx = x - this.qx;
        const dy = y - this.qy;
        return this.bulge * Math.exp(-(dx * dx + dy * dy) / (2 * this.bulgeW * this.bulgeW));
    }

    world(s: number, depth: number, o: Pt) {
        this.local(s, o);
        const x = this.cx + o.x * this.breath;
        const y = this.cy + o.y * this.breath;
        const b = this.bulgeAt(x, y) - depth;
        o.x = x + o.nx * b;
        o.y = y + o.ny * b;
        return o;
    }

    nearestS(x: number, y: number) {
        const tmp: Pt = { x: 0, y: 0, nx: 0, ny: 0 };
        let best = 0;
        let bd = Infinity;
        const n = 128;
        for (let i = 0; i < n; i++) {
            const s = (i / n) * this.P;
            this.world(s, 0, tmp);
            const d = (tmp.x - x) * (tmp.x - x) + (tmp.y - y) * (tmp.y - y);
            if (d < bd) {
                bd = d;
                best = s;
            }
        }
        return best;
    }

    sd(x: number, y: number) {
        const qx = Math.abs(x - this.cx) - (this.hx - this.r);
        const qy = Math.abs(y - this.cy) - (this.hy - this.r);
        const ax = Math.max(qx, 0);
        const ay = Math.max(qy, 0);
        return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - this.r;
    }
}

class PathCurve {
    pts = new Float32Array(PATH_N * 2);
    acc = new Float32Array(PATH_N);
    len = 0;

    build(rx: number, ry: number, rnx: number, rny: number, ax: number, ay: number, bend: number, fan: number) {
        const dx = ax - rx;
        const dy = ay - ry;
        const d = Math.hypot(dx, dy) || 1;
        const tx = dx / d;
        const ty = dy / d;
        const nx = -ty;
        const ny = tx;
        const c1 = d * 0.35;
        const c2 = d * 0.32;
        const x1 = rx + rnx * c1 + nx * bend * d * 0.14;
        const y1 = ry + rny * c1 + ny * bend * d * 0.14;
        const x2 = ax - tx * c2 + nx * fan * d * 0.18;
        const y2 = ay - ty * c2 + ny * fan * d * 0.18;
        let px = rx;
        let py = ry;
        this.acc[0] = 0;
        for (let i = 0; i < PATH_N; i++) {
            const t = i / (PATH_N - 1);
            const it = 1 - t;
            const x = it * it * it * rx + 3 * it * it * t * x1 + 3 * it * t * t * x2 + t * t * t * ax;
            const y = it * it * it * ry + 3 * it * it * t * y1 + 3 * it * t * t * y2 + t * t * t * ay;
            this.pts[i * 2] = x;
            this.pts[i * 2 + 1] = y;
            if (i > 0) this.acc[i] = this.acc[i - 1] + Math.hypot(x - px, y - py);
            px = x;
            py = y;
        }
        this.len = this.acc[PATH_N - 1];
    }

    sample(u: number, out: Pt) {
        const s = clamp(u, 0, 1) * this.len;
        let j = 1;
        while (j < PATH_N - 1 && this.acc[j] < s) j++;
        const span = Math.max(this.acc[j] - this.acc[j - 1], 1e-4);
        const k = clamp((s - this.acc[j - 1]) / span, 0, 1);
        const ax = this.pts[(j - 1) * 2];
        const ay = this.pts[(j - 1) * 2 + 1];
        const bx = this.pts[j * 2];
        const by = this.pts[j * 2 + 1];
        out.x = ax + (bx - ax) * k;
        out.y = ay + (by - ay) * k;
        const tx = bx - ax;
        const ty = by - ay;
        const l = Math.hypot(tx, ty) || 1;
        out.nx = -ty / l;
        out.ny = tx / l;
    }
}

interface SimStats {
    maxSpeed: number;
}

class Tendril {
    st: "grow" | "shoot" | "attached" | "snap" | "retract" | "dead" = "grow";
    rootS: number;
    rootX = 0;
    rootY = 0;
    nX = 0;
    nY = -1;
    aimX = 0;
    aimY = 0;
    x = new Float32Array(NODES * 2);
    p = new Float32Array(NODES * 2);
    L = 0;
    Lf = 0;
    extra = 0;
    Lmax = rand(110, 190);
    tension = 0;
    rRoot = rand(4.5, 7.2);
    rTip = rand(1.1, 1.9);
    seed = rand(0, 100);
    bend = rand(-1, 1);
    fan = rand(-0.6, 0.6);
    waveA = rand(3.5, 7.5);
    waveK = rand(6, 10);
    waveV = rand(3.2, 5.4);
    nf = 2 + Math.floor(Math.random() * 2);
    fib: number[] = [];
    pulses: number[] = [];
    nextPulse = rand(0.4, 1.6);
    lunge = 0;
    lungeT = 0;
    lungeAmp = 24;
    nextLunge = rand(0.6, 1.8);
    shootT = 0;
    shootDur = 0.16;
    sx = 0;
    sy = 0;
    tipX = 0;
    tipY = 0;
    snapT = 0;
    retractT = 0;
    fast = false;
    age = 0;
    justAttached = false;
    broke = false;
    brk: number[] = [];
    private path = new PathCurve();
    private tmp: Pt = { x: 0, y: 0, nx: 0, ny: 0 };

    constructor(body: Body, rootS: number) {
        this.rootS = rootS;
        for (let j = 0; j < this.nf; j++) {
            this.fib.push((j / Math.max(this.nf - 1, 1)) * 2 - 1 + rand(-0.25, 0.25));
        }
        const o = body.world(rootS, 3, this.tmp);
        for (let i = 0; i < NODES; i++) {
            this.x[i * 2] = this.p[i * 2] = o.x;
            this.x[i * 2 + 1] = this.p[i * 2 + 1] = o.y;
        }
        this.aimX = o.x + o.nx * 50;
        this.aimY = o.y + o.ny * 50;
        this.rootX = o.x;
        this.rootY = o.y;
        this.nX = o.nx;
        this.nY = o.ny;
    }

    get active() {
        return this.st === "grow" || this.st === "shoot" || this.st === "attached" || this.st === "snap";
    }
    get pinned() {
        return this.st === "shoot" || this.st === "attached" || this.st === "snap";
    }

    startShoot(delay: number, dur: number) {
        this.st = "shoot";
        this.shootT = -delay;
        this.shootDur = dur;
        this.sx = this.x[SEG * 2];
        this.sy = this.x[SEG * 2 + 1];
        this.tipX = this.sx;
        this.tipY = this.sy;
    }

    startRetract(fast = false) {
        if (this.st === "retract" || this.st === "dead") return;
        this.st = "retract";
        this.retractT = 0;
        this.fast = fast;
        this.extra = 0;
    }

    pulse(amp: number) {
        this.pulses.push(0, amp, rand(1.1, 1.5));
    }

    radius(u: number) {
        const base = this.rTip + (this.rRoot - this.rTip) * Math.pow(1 - u, 0.85);
        const pin = this.st === "shoot" || this.st === "attached" || this.st === "snap";
        const flare = 1 + (pin ? 0.45 : 0.8) * Math.exp(-(u * this.L) / 9);
        const Lr = 110;
        let k = Math.sqrt(Lr / Math.max(this.L, Lr));
        k = clamp(k, 0.4, 1) * (1 - 0.22 * this.tension);
        let pul = 1;
        for (let i = 0; i < this.pulses.length; i += 3) {
            const d = (u - this.pulses[i]) / 0.07;
            pul += this.pulses[i + 1] * Math.exp(-d * d);
        }
        let r = base * k * pul * flare * (pin ? 0.55 : 1);
        if (this.st === "snap") {
            r = r + (0.5 - r) * clamp(this.snapT * 1.3, 0, 1) * smooth((u - 0.35) / 0.25);
        }
        return Math.max(r, 0.3);
    }

    step(dt: number, body: Body, cx: number, cy: number, cvalid: boolean, stats: SimStats) {
        this.age += dt;
        const root = body.world(this.rootS, 3, this.tmp);
        this.rootX = root.x;
        this.rootY = root.y;
        this.nX = root.nx;
        this.nY = root.ny;

        for (let i = 0; i < this.pulses.length; i += 3) this.pulses[i] += this.pulses[i + 2] * dt;
        while (this.pulses.length && this.pulses[0] > 1.15) this.pulses.splice(0, 3);
        this.nextPulse -= dt;
        if (this.nextPulse <= 0 && this.st !== "retract") {
            this.pulse(rand(0.28, 0.45));
            this.nextPulse = rand(1.6, 4.0);
        }

        let pinTip = false;
        let waveAmp = this.waveA;
        let envMode = 0;

        switch (this.st) {
            case "grow": {
                if (cvalid) {
                    this.aimX = cx;
                    this.aimY = cy;
                }
                this.path.build(root.x, root.y, root.nx, root.ny, this.aimX, this.aimY, this.bend, this.fan);
                const want = 0.84 * this.path.len - 10;
                const lim = this.Lmax + 3;
                const goal = clamp(want, 0, lim);
                this.tension += (clamp((want - lim) / 70, 0, 1) - this.tension) * (1 - Math.exp(-dt / 0.25));
                const dl = (goal - this.Lf) * (1 - Math.exp(-dt / 0.16));
                this.Lf += clamp(dl, -700 * dt, 650 * dt);
                this.updateLunge(dt);
                this.L = Math.max(0, this.Lf + this.extra);
                waveAmp = this.waveA * (0.55 + 0.6 * this.tension);
                break;
            }
            case "shoot": {
                this.shootT += dt;
                if (cvalid) {
                    this.aimX = cx;
                    this.aimY = cy;
                }
                const s = clamp(this.shootT / this.shootDur, 0, 1);
                const wx = this.sx - (this.sx - root.x) * 0.1;
                const wy = this.sy - (this.sy - root.y) * 0.1;
                if (this.shootT < 0) {
                    this.tipX = this.sx;
                    this.tipY = this.sy;
                } else if (s < 0.3) {
                    const k = smooth(s / 0.3);
                    this.tipX = this.sx + (wx - this.sx) * k;
                    this.tipY = this.sy + (wy - this.sy) * k;
                } else {
                    const s2 = (s - 0.3) / 0.7;
                    const e = 1 - Math.pow(1 - s2, 3) + 0.22 * Math.sin(Math.PI * s2) * s2 * s2;
                    this.tipX = wx + (this.aimX - wx) * e;
                    this.tipY = wy + (this.aimY - wy) * e;
                }
                pinTip = true;
                envMode = 1;
                waveAmp = this.waveA * 0.35;
                this.L = Math.hypot(this.tipX - root.x, this.tipY - root.y) * 1.03;
                this.path.build(root.x, root.y, root.nx, root.ny, this.tipX, this.tipY, this.bend * 0.4, 0);
                if (s >= 1) {
                    this.st = "attached";
                    this.justAttached = true;
                }
                break;
            }
            case "attached": {
                if (cvalid) {
                    this.aimX = cx;
                    this.aimY = cy;
                }
                this.tipX = this.aimX;
                this.tipY = this.aimY;
                pinTip = true;
                envMode = 1;
                waveAmp = this.waveA * 0.3;
                const direct = Math.hypot(this.tipX - root.x, this.tipY - root.y);
                this.L = Math.max(this.L * 0.92 + direct * 1.04 * 0.08, direct);
                this.path.build(root.x, root.y, root.nx, root.ny, this.tipX, this.tipY, this.bend * 0.35, 0);
                break;
            }
            case "snap": {
                this.snapT += dt;
                if (cvalid) {
                    this.aimX = cx;
                    this.aimY = cy;
                }
                this.tipX = this.aimX;
                this.tipY = this.aimY;
                pinTip = true;
                envMode = 1;
                waveAmp = this.waveA * 0.5;
                this.path.build(root.x, root.y, root.nx, root.ny, this.tipX, this.tipY, this.bend * 0.4, 0);
                if (this.snapT >= 0.22) {
                    this.cutAt(0.45);
                    this.broke = true;
                    this.startRetract(true);
                }
                break;
            }
            case "retract": {
                this.retractT += dt;
                const rate = this.fast ? 950 : 540;
                this.L = Math.max(0, this.L - rate * dt);
                this.Lf = this.L;
                waveAmp = this.waveA * 0.2;
                this.path.build(
                    root.x,
                    root.y,
                    root.nx,
                    root.ny,
                    this.aimX,
                    this.aimY,
                    this.bend * 0.5,
                    this.fan * 0.5
                );
                if (this.L <= 0.6) {
                    this.st = "dead";
                    return;
                }
                break;
            }
            case "dead":
                return;
        }

        const x = this.x;
        const p = this.p;
        const segLen = Math.max(this.L / SEG, 0.05);
        const keep = 1 - DAMP;
        const pull = 0.22;

        for (let i = 1; i < NODES; i++) {
            const ix = i * 2;
            const vx = clamp((x[ix] - p[ix]) * keep, -MAX_STEP, MAX_STEP);
            const vy = clamp((x[ix + 1] - p[ix + 1]) * keep, -MAX_STEP, MAX_STEP);
            p[ix] = x[ix];
            p[ix + 1] = x[ix + 1];
            x[ix] += vx;
            x[ix + 1] += vy;

            const u = i / SEG;
            const pathU = this.path.len > 1 ? Math.min((u * this.L) / this.path.len, 1) : 0;
            this.path.sample(pathU, this.tmp);
            const env = envMode ? Math.sin(Math.PI * u) : smooth(u / 0.28);
            const w = waveAmp * env * Math.sin(u * this.waveK - this.age * this.waveV + this.seed);
            const tx = this.tmp.x + this.tmp.nx * w;
            const ty = this.tmp.y + this.tmp.ny * w;
            x[ix] += (tx - x[ix]) * pull;
            x[ix + 1] += (ty - x[ix + 1]) * pull;
        }

        for (let it = 0; it < ITER; it++) {
            x[0] = root.x;
            x[1] = root.y;
            if (pinTip) {
                x[SEG * 2] = this.tipX;
                x[SEG * 2 + 1] = this.tipY;
            }
            for (let i = 0; i < SEG; i++) {
                const a = i * 2;
                const b = a + 2;
                const dx = x[b] - x[a];
                const dy = x[b + 1] - x[a + 1];
                const d = Math.hypot(dx, dy) || 1e-4;
                const diff = (d - segLen) / d;
                if (i === 0) {
                    x[b] -= dx * diff;
                    x[b + 1] -= dy * diff;
                } else if (pinTip && i === SEG - 1) {
                    x[a] += dx * diff;
                    x[a + 1] += dy * diff;
                } else {
                    x[a] += dx * diff * 0.5;
                    x[a + 1] += dy * diff * 0.5;
                    x[b] -= dx * diff * 0.5;
                    x[b + 1] -= dy * diff * 0.5;
                }
            }
        }

        for (let i = 1; i < NODES; i++) {
            const j = i * 2;
            let dx = x[j] - p[j];
            let dy = x[j + 1] - p[j + 1];
            let d = Math.hypot(dx, dy);
            if (d > MAX_STEP) {
                const k = MAX_STEP / d;
                x[j] = p[j] + dx * k;
                x[j + 1] = p[j + 1] + dy * k;
                dx *= k;
                dy *= k;
                d = MAX_STEP;
            }
            const v = d / dt;
            if (v > stats.maxSpeed) stats.maxSpeed = v;
        }
    }

    private cutAt(frac: number) {
        const x = this.x;
        const p = this.p;
        const acc = new Float32Array(NODES);
        for (let i = 1; i < NODES; i++) {
            acc[i] = acc[i - 1] + Math.hypot(x[i * 2] - x[i * 2 - 2], x[i * 2 + 1] - x[i * 2 - 1]);
        }
        const keep = acc[SEG] * frac;
        this.brk = [];
        for (const i of [SEG - 3, SEG - 1]) {
            this.brk.push(x[i * 2], x[i * 2 + 1], (x[i * 2] - p[i * 2]) * 60, (x[i * 2 + 1] - p[i * 2 + 1]) * 60);
        }
        const nx = new Float32Array(NODES * 2);
        let j = 1;
        for (let i = 0; i < NODES; i++) {
            const s = (keep * i) / SEG;
            while (j < SEG && acc[j] < s) j++;
            const k = (s - acc[j - 1]) / Math.max(acc[j] - acc[j - 1], 1e-4);
            nx[i * 2] = x[j * 2 - 2] + (x[j * 2] - x[j * 2 - 2]) * k;
            nx[i * 2 + 1] = x[j * 2 - 1] + (x[j * 2 + 1] - x[j * 2 - 1]) * k;
        }
        for (let i = 0; i < NODES * 2; i++) {
            x[i] = nx[i];
            p[i] = nx[i];
        }
        this.L = keep;
        this.Lf = keep;
        this.aimX = x[SEG * 2];
        this.aimY = x[SEG * 2 + 1];
    }

    private updateLunge(dt: number) {
        if (this.lunge === 0) {
            if (this.tension > 0.3) this.nextLunge -= dt;
            if (this.nextLunge <= 0) {
                this.lunge = 1;
                this.lungeT = 0;
                this.lungeAmp = rand(20, 40);
            }
            this.extra *= Math.exp(-dt / 0.2);
            return;
        }
        this.lungeT += dt;
        const A = this.lungeAmp;
        if (this.lunge === 1) {
            this.extra = -9 * smooth(this.lungeT / 0.32);
            if (this.lungeT >= 0.32) {
                this.lunge = 2;
                this.lungeT = 0;
            }
        } else if (this.lunge === 2) {
            const k = clamp(this.lungeT / 0.09, 0, 1);
            this.extra = -9 + (A + 9) * (1 - Math.pow(1 - k, 3));
            if (k >= 1) {
                this.lunge = 3;
                this.lungeT = 0;
            }
        } else if (this.lunge === 3) {
            this.extra = A;
            if (this.lungeT >= 0.09) {
                this.lunge = 4;
                this.lungeT = 0;
            }
        } else {
            const k = clamp(this.lungeT / 0.55, 0, 1);
            this.extra = A * (1 - smooth(k));
            if (k >= 1) {
                this.lunge = 0;
                this.nextLunge = rand(1.1, 2.8);
            }
        }
    }
}

// ================================================================== engine

interface EngineOptions {
    captureRadius: number;
    senseRadius: number;
    maxTendrils: number;
    holdRadius: number;
    coarse: boolean;
    debug: boolean;
    appearance: "dark" | "light";
    borderRadius: number;
    floodSpeed: number;
    autoDissolveOnFlood: boolean;
    portalLabelEl: HTMLElement | null;
    onFloodChange?: (state: VenomFloodState) => void;
}

type VenomState = "idle" | "hunting" | "captured" | "released" | "flooding" | "flooded" | "dissolving" | "receding";

interface VenomDebug {
    state: VenomState;
    activeTendrils: number;
    attached: number;
    fps: number;
    coverage: number;
    heads: number;
    floodT: number;
    maxNodeSpeed: number;
    tipDist: number;
    maxTipDist: number;
    cursorHidden: boolean;
    coverageLog: { t: number; c: number }[];
    resetStats: () => void;
}

interface Target {
    tex: WebGLTexture;
    fbo: WebGLFramebuffer;
    w: number;
    h: number;
}

const MAXC = 4096;
const MAXH = 600;
const MAXTRI = 1024;
const COV_W = 64;
const COV_H = 40;
const THIN = 1.6;

function gaussPairs(sig: number, off: Float32Array, wt: Float32Array) {
    const R = Math.min(22, Math.max(1, Math.ceil(sig * 3)));
    const w: number[] = [];
    let sum = 0;
    for (let i = 0; i <= R; i++) {
        const v = Math.exp(-(i * i) / (2 * sig * sig));
        w.push(v);
        sum += i === 0 ? v : 2 * v;
    }
    for (let i = 0; i <= R; i++) w[i] /= sum;
    off.fill(0);
    wt.fill(0);
    wt[0] = w[0];
    let n = 1;
    for (let i = 1; i <= R && n < 12; i += 2) {
        const a = w[i];
        const b = i + 1 <= R ? w[i + 1] : 0;
        wt[n] = a + b;
        off[n] = (i * a + (i + 1) * b) / (a + b);
        n++;
    }
    return n;
}

class Prog {
    p: WebGLProgram;
    private u = new Map<string, WebGLUniformLocation | null>();

    constructor(
        private gl: WebGL2RenderingContext,
        vs: string,
        fs: string,
        attribs: [string, number][]
    ) {
        const sh = (type: number, src: string) => {
            const s = gl.createShader(type)!;
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
                const log = gl.getShaderInfoLog(s);
                gl.deleteShader(s);
                throw new Error(`Shader error: ${log}`);
            }
            return s;
        };
        const vsS = sh(gl.VERTEX_SHADER, vs);
        const fsS = sh(gl.FRAGMENT_SHADER, fs);
        const p = gl.createProgram()!;
        gl.attachShader(p, vsS);
        gl.attachShader(p, fsS);
        for (const [name, loc] of attribs) gl.bindAttribLocation(p, loc, name);
        gl.linkProgram(p);
        gl.deleteShader(vsS);
        gl.deleteShader(fsS);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
            const log = gl.getProgramInfoLog(p);
            gl.deleteProgram(p);
            throw new Error(`Link error: ${log}`);
        }
        this.p = p;
    }

    use() {
        this.gl.useProgram(this.p);
        return this;
    }

    l(name: string) {
        let loc = this.u.get(name);
        if (loc === undefined) {
            loc = this.gl.getUniformLocation(this.p, name);
            this.u.set(name, loc);
        }
        return loc;
    }
}

class VenomEngine {
    private gl: WebGL2RenderingContext;
    private alive = true;
    private raf = 0;
    private last = 0;
    private t = 0;
    private acc = 0;
    private W = 1;
    private H = 1;
    private fw = 1;
    private fh = 1;
    private texel = 1.5;

    private progs: Prog[] = [];
    private bufs: WebGLBuffer[] = [];
    private targets: Target[] = [];

    private pCaps!: Prog;
    private pTri!: Prog;
    private pBody!: Prog;
    private pCopy!: Prog;
    private pFlood!: Prog;
    private pBlur!: Prog;
    private pNorm!: Prog;
    private pComp!: Prog;
    private pCov!: Prog;

    private vaoFull!: WebGLVertexArrayObject;
    private vaoQuad!: WebGLVertexArrayObject;
    private vaoCaps!: WebGLVertexArrayObject;
    private vaoCapsD!: WebGLVertexArrayObject;
    private vaoTrail!: WebGLVertexArrayObject;
    private vaoTri!: WebGLVertexArrayObject;

    private bufCaps!: WebGLBuffer;
    private bufCapsD!: WebGLBuffer;
    private bufTrail!: WebGLBuffer;
    private bufTri!: WebGLBuffer;

    private caps = new Float32Array(MAXC * 8);
    private capsD = new Float32Array(MAXC * 8);
    private trail = new Float32Array(MAXH * 2 * 8);
    private tri = new Float32Array(MAXTRI * 4);
    private nC = 0;
    private nD = 0;
    private nT = 0;
    private nV = 0;

    private field!: Target;
    private tmp!: Target;
    private blur!: Target;
    private det!: Target;
    private detTmp!: Target;
    private detBlur!: Target;
    private norm!: Target;
    private floodA!: Target;
    private floodB!: Target;
    private cov!: Target;
    private covPix = new Uint8Array(COV_W * COV_H * 4);

    private blurOff = new Float32Array(12);
    private blurW = new Float32Array(12);
    private blurN = 1;
    private bdOff = new Float32Array(12);
    private bdW = new Float32Array(12);
    private bdN = 1;

    private body = new Body();
    private ptr = { x: -9999, y: -9999, valid: false };
    private suppress: { x: number; y: number } | null = null;
    private mode: VenomState = "idle";
    private floodState: VenomFloodState = "idle";
    private releasedAt = -10;
    private nextSpawn = 0;
    private nextRetract = 0;
    private bulge = 0;
    private tendrils: Tendril[] = [];
    private strings: { s: number; ph: number; r: number }[] = [];
    private drops: { x: number; y: number; vx: number; vy: number; r: number; life: number; age: number }[] = [];
    private bumps: { s: number; age: number; dur: number; amp: number }[] = [];
    private drips: {
        ax: number;
        ay: number;
        age: number;
        dur: number;
        free: boolean;
        x: number;
        y: number;
        vy: number;
        r: number;
    }[] = [];
    private nextDrip = 0;
    private slime = { on: false, grow: 0, fade: 0, fadeRate: 1 / 0.6 };
    private ripple = { x: 0, y: 0, age: 10, amp: 0 };

    private floodOn = false;
    private floodT = 0;
    private dissolveT = 0;
    private recedeT = 0;
    private liftAcc = 0;
    private hx = new Float32Array(MAXH);
    private hy = new Float32Array(MAXH);
    private hpx = new Float32Array(MAXH);
    private hpy = new Float32Array(MAXH);
    private ha = new Float32Array(MAXH);
    private hr = new Float32Array(MAXH);
    private hs = new Float32Array(MAXH);
    private hseed = new Float32Array(MAXH);
    private hage = new Float32Array(MAXH);
    private nH = 0;
    private floodClear = false;
    private tmpPt: Pt = { x: 0, y: 0, nx: 0, ny: 0 };
    private rn = new Float32Array(NODES * 2);

    private stats: SimStats = { maxSpeed: 0 };
    private frameTimes = new Float32Array(60);
    private fi = 0;
    private fcount = 0;
    private lastDt = 1 / 60;
    private lastCov = -1000;
    private covT = -1;
    private cursorHidden = false;
    private captureCbs: ((c: HTMLCanvasElement) => void)[] = [];

    private appMix: number;
    private appTarget: number;

    private onMove!: (e: PointerEvent) => void;
    private onLeave!: () => void;
    private onOut!: (e: MouseEvent) => void;
    private onLost!: (e: Event) => void;
    private onVis!: () => void;

    readonly dbg: VenomDebug;

    static create(canvas: HTMLCanvasElement, button: HTMLElement, opts: EngineOptions): VenomEngine | null {
        const gl = canvas.getContext("webgl2", {
            alpha: true,
            premultipliedAlpha: true,
            antialias: false,
            depth: false,
            stencil: false,
            preserveDrawingBuffer: false,
            powerPreference: "high-performance",
        });
        if (!gl) return null;
        if (!gl.getExtension("EXT_color_buffer_float")) return null;
        try {
            return new VenomEngine(gl, canvas, button, opts);
        } catch (e) {
            console.warn("[venom] fallback:", e);
            return null;
        }
    }

    private constructor(
        gl: WebGL2RenderingContext,
        private canvas: HTMLCanvasElement,
        private button: HTMLElement,
        private opts: EngineOptions
    ) {
        this.gl = gl;
        this.appMix = opts.appearance === "light" ? 1 : 0;
        this.appTarget = this.appMix;
        const self = this;
        this.dbg = {
            state: "idle",
            activeTendrils: 0,
            attached: 0,
            fps: 0,
            coverage: 0,
            heads: 0,
            floodT: 0,
            maxNodeSpeed: 0,
            tipDist: 0,
            maxTipDist: 0,
            cursorHidden: false,
            coverageLog: [],
            resetStats() {
                self.stats.maxSpeed = 0;
                this.maxNodeSpeed = 0;
                this.maxTipDist = 0;
            },
        };
        this.initGL();

        this.onMove = (e) => {
            if (e.pointerType === "touch") return;
            this.ptr.x = e.clientX;
            this.ptr.y = e.clientY;
            this.ptr.valid = true;
        };
        this.onLeave = () => {
            this.ptr.valid = false;
        };
        this.onOut = (e) => {
            if (!e.relatedTarget) this.ptr.valid = false;
        };
        this.onLost = (e) => {
            e.preventDefault();
            this.alive = false;
            cancelAnimationFrame(this.raf);
            this.setCursorHidden(false);
        };
        this.onVis = () => {
            if (document.hidden) {
                cancelAnimationFrame(this.raf);
                this.raf = 0;
                this.setCursorHidden(false);
            } else if (this.alive && !this.raf) {
                this.last = 0;
                this.raf = requestAnimationFrame(this.frame);
            }
        };

        window.addEventListener("pointermove", this.onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", this.onLeave);
        window.addEventListener("mouseout", this.onOut);
        window.addEventListener("blur", this.onLeave);
        document.addEventListener("visibilitychange", this.onVis);
        canvas.addEventListener("webglcontextlost", this.onLost);
        if (opts.debug) (window as unknown as { __venom: VenomDebug }).__venom = this.dbg;
        this.raf = requestAnimationFrame(this.frame);
    }

    setAppearance(appearance: "dark" | "light") {
        this.appTarget = appearance === "light" ? 1 : 0;
    }

    setAutoDissolve(enabled: boolean) {
        this.opts.autoDissolveOnFlood = enabled;
    }

    setFloodSpeed(speed: number) {
        this.opts.floodSpeed = speed;
    }

    setBorderRadius(r: number) {
        this.opts.borderRadius = r;
    }

    private makeTarget(w: number, h: number, rgba = false): Target {
        const gl = this.gl;
        const tex = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (rgba) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        } else {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, w, h, 0, gl.RG, gl.HALF_FLOAT, null);
        }
        const fbo = gl.createFramebuffer()!;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
            gl.deleteFramebuffer(fbo);
            gl.deleteTexture(tex);
            throw new Error("Incomplete WebGL2 FBO");
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        const t = { tex, fbo, w, h };
        this.targets.push(t);
        return t;
    }

    private freeTarget(t: Target) {
        const gl = this.gl;
        gl.deleteFramebuffer(t.fbo);
        gl.deleteTexture(t.tex);
        const idx = this.targets.indexOf(t);
        if (idx >= 0) this.targets.splice(idx, 1);
    }

    private initGL() {
        const gl = this.gl;
        const P = (vs: string, fs: string, at: [string, number][]) => {
            const p = new Prog(gl, vs, fs, at);
            this.progs.push(p);
            return p;
        };
        this.pCaps = P(VS_CAPS, FS_CAPS, [
            ["aCorner", 0],
            ["iAB", 1],
            ["iR", 2],
        ]);
        this.pTri = P(VS_TRI, FS_TRI, [["aV", 0]]);
        this.pBody = P(VS_QUAD, FS_BODY, [["aCorner", 0]]);
        this.pCopy = P(VS_FULL, FS_COPY, [["aPos", 0]]);
        this.pFlood = P(VS_FULL, FS_FLOOD, [["aPos", 0]]);
        this.pBlur = P(VS_FULL, FS_BLUR, [["aPos", 0]]);
        this.pNorm = P(VS_FULL, FS_NORMAL, [["aPos", 0]]);
        this.pComp = P(VS_FULL, FS_COMP, [["aPos", 0]]);
        this.pCov = P(VS_FULL, FS_COVER, [["aPos", 0]]);

        const buf = (data: Float32Array | number, usage: number) => {
            const b = gl.createBuffer()!;
            this.bufs.push(b);
            gl.bindBuffer(gl.ARRAY_BUFFER, b);
            if (typeof data === "number") gl.bufferData(gl.ARRAY_BUFFER, data, usage);
            else gl.bufferData(gl.ARRAY_BUFFER, data, usage);
            return b;
        };

        const full = buf(new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

        this.vaoFull = gl.createVertexArray()!;
        gl.bindVertexArray(this.vaoFull);
        gl.bindBuffer(gl.ARRAY_BUFFER, full);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        this.vaoQuad = gl.createVertexArray()!;
        gl.bindVertexArray(this.vaoQuad);
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        const setupCapsVao = (bufSize: number) => {
            const vao = gl.createVertexArray()!;
            gl.bindVertexArray(vao);
            gl.bindBuffer(gl.ARRAY_BUFFER, quad);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
            const inst = buf(bufSize * 4, gl.DYNAMIC_DRAW);
            gl.enableVertexAttribArray(1);
            gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0);
            gl.vertexAttribDivisor(1, 1);
            gl.enableVertexAttribArray(2);
            gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
            gl.vertexAttribDivisor(2, 1);
            return { vao, inst };
        };

        ({ vao: this.vaoCaps, inst: this.bufCaps } = setupCapsVao(MAXC * 8));
        ({ vao: this.vaoCapsD, inst: this.bufCapsD } = setupCapsVao(MAXC * 8));
        ({ vao: this.vaoTrail, inst: this.bufTrail } = setupCapsVao(MAXH * 2 * 8));

        this.vaoTri = gl.createVertexArray()!;
        gl.bindVertexArray(this.vaoTri);
        this.bufTri = buf(MAXTRI * 4 * 4, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

        gl.bindVertexArray(null);
        this.cov = this.makeTarget(COV_W, COV_H, true);
        this.resize(true);
    }

    private resize(force = false) {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cw = Math.round(w * dpr);
        const ch = Math.round(h * dpr);
        if (!force && w === this.W && h === this.H && cw === this.canvas.width && ch === this.canvas.height) return;

        this.W = w;
        this.H = h;
        this.canvas.width = cw;
        this.canvas.height = ch;

        this.texel = 1.5;
        const fw = Math.max(64, Math.ceil(w / this.texel));
        const fh = Math.max(64, Math.ceil(h / this.texel));
        if (force || fw !== this.fw || fh !== this.fh) {
            for (const old of [
                this.field,
                this.tmp,
                this.blur,
                this.det,
                this.detTmp,
                this.detBlur,
                this.norm,
                this.floodA,
                this.floodB,
            ]) {
                if (old) this.freeTarget(old);
            }
            this.fw = fw;
            this.fh = fh;
            this.field = this.makeTarget(fw, fh);
            this.tmp = this.makeTarget(fw, fh);
            this.blur = this.makeTarget(fw, fh);
            this.det = this.makeTarget(fw, fh);
            this.detTmp = this.makeTarget(fw, fh);
            this.detBlur = this.makeTarget(fw, fh);
            this.norm = this.makeTarget(fw, fh);
            this.floodA = this.makeTarget(fw, fh);
            this.floodB = this.makeTarget(fw, fh);
            this.blurN = gaussPairs(3.0 / this.texel, this.blurOff, this.blurW);
            this.bdN = gaussPairs(0.95 / this.texel, this.bdOff, this.bdW);
            this.floodClear = true;
        }
    }

    click(cx?: number, cy?: number, flood = true) {
        const r = this.button.getBoundingClientRect();
        this.ripple = {
            x: cx ?? r.left + r.width / 2,
            y: cy ?? r.top + r.height / 2,
            age: 0,
            amp: 1,
        };
        if (this.mode === "flooding" || this.mode === "flooded" || this.mode === "dissolving") {
            if (!this.opts.autoDissolveOnFlood) this.startRecede();
            return;
        }
        if (flood) this.startFlood();
    }

    splash(x: number, y: number) {
        this.ripple = { x, y, age: 0, amp: 1 };
        for (let i = 0; i < 5; i++) {
            const a = rand(0, Math.PI * 2);
            const v = rand(90, 200);
            this.drops.push({
                x,
                y,
                vx: Math.cos(a) * v,
                vy: Math.sin(a) * v,
                r: rand(1.5, 3),
                life: rand(0.25, 0.4),
                age: 0,
            });
        }
    }

    captureNextFrame(cb: (c: HTMLCanvasElement) => void) {
        this.captureCbs.push(cb);
    }

    private notifyFlood() {
        const m = this.mode;
        const s: VenomFloodState =
            m === "flooding" || m === "flooded" || m === "dissolving" || m === "receding" ? m : "idle";
        if (s !== this.floodState) {
            this.floodState = s;
            this.opts.onFloodChange?.(s);
        }
    }

    destroy() {
        this.alive = false;
        cancelAnimationFrame(this.raf);
        window.removeEventListener("pointermove", this.onMove);
        document.documentElement.removeEventListener("pointerleave", this.onLeave);
        window.removeEventListener("mouseout", this.onOut);
        window.removeEventListener("blur", this.onLeave);
        document.removeEventListener("visibilitychange", this.onVis);
        this.canvas.removeEventListener("webglcontextlost", this.onLost);
        this.setCursorHidden(false);
        const gl = this.gl;
        if (!gl.isContextLost()) {
            for (const p of this.progs) gl.deleteProgram(p.p);
            for (const b of this.bufs) gl.deleteBuffer(b);
            for (const t of [...this.targets]) this.freeTarget(t);
            for (const v of [this.vaoFull, this.vaoQuad, this.vaoCaps, this.vaoTrail, this.vaoTri, this.vaoCapsD]) {
                gl.deleteVertexArray(v);
            }
            gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
        const w = window as unknown as { __venom?: VenomDebug };
        if (w.__venom === this.dbg) delete w.__venom;
    }

    private setCursorHidden(h: boolean) {
        if (h === this.cursorHidden) return;
        this.cursorHidden = h;
        document.documentElement.classList.toggle("venom-nocursor", h);
    }

    private startFlood() {
        this.mode = "flooding";
        this.floodOn = true;
        this.floodClear = true;
        this.floodT = 0;
        this.dissolveT = 0;
        this.liftAcc = 0;
        this.dbg.coverage = 0;
        this.dbg.coverageLog = [];
        for (const t of this.tendrils) {
            if (t.pinned) t.st = "snap";
            t.startRetract(true);
        }
        this.strings = [];
        if (this.slime.on) {
            this.slime.fade = Math.max(this.slime.fade, 0.01);
            this.slime.fadeRate = 1 / 0.2;
        }
        this.setCursorHidden(false);
        this.nH = 0;
        const b = this.body;
        const count = Math.round(rand(170, 200));
        const inward = Math.atan2(this.H * 0.55 - b.cy, this.W * 0.42 - b.cx);
        const lobes: number[] = [];
        for (let i = 0; i < 6; i++) lobes.push(inward + rand(-1.05, 1.05));
        for (let i = 0; i < count; i++) {
            let a: number;
            if (Math.random() < 0.8) {
                const l = lobes[Math.floor(Math.random() * lobes.length)];
                a = l + (Math.random() + Math.random() - 1.0) * 0.65;
            } else {
                a = rand(0, Math.PI * 2);
            }
            const dx = Math.cos(a);
            const dy = Math.sin(a);
            const k = Math.min(b.hx / Math.max(Math.abs(dx), 1e-3), b.hy / Math.max(Math.abs(dy), 1e-3));
            const s = b.nearestS(b.cx + dx * k, b.cy + dy * k);
            const pt = b.world(s, 2, this.tmpPt);
            const ang = a + rand(-0.35, 0.35);
            this.addHead(pt.x, pt.y, ang, rand(1.5, 3.4), rand(0.85, 1.45));
        }
    }

    private addHead(x: number, y: number, a: number, r: number, s: number) {
        if (this.nH >= MAXH) return;
        const i = this.nH++;
        this.hx[i] = this.hpx[i] = x;
        this.hy[i] = this.hpy[i] = y;
        this.ha[i] = a;
        this.hr[i] = r;
        this.hs[i] = s;
        this.hseed[i] = rand(0, 100);
        this.hage[i] = 0;
    }

    private startRecede() {
        this.mode = "receding";
        this.recedeT = 0;
        this.nH = 0;
    }

    private update(dt: number, now: number) {
        const o = this.opts;
        const b = this.body;
        const r = this.button.getBoundingClientRect();
        b.set(r.left + r.width / 2, r.top + r.height / 2, r.width / 2, r.height / 2, o.borderRadius);
        b.breath = 1 + 0.015 * Math.sin((this.t * 2 * Math.PI) / 3);

        if (o.portalLabelEl) {
            o.portalLabelEl.style.width = `${r.width}px`;
            o.portalLabelEl.style.height = `${r.height}px`;
            o.portalLabelEl.style.transform = `translate3d(${r.left}px, ${r.top}px, 0)`;
        }

        if (this.mode !== "flooding" && this.mode !== "flooded" && this.mode !== "dissolving") {
            this.appMix += (this.appTarget - this.appMix) * (1 - Math.exp(-dt / 0.14));
        }

        const p = this.ptr;
        if (this.suppress && (!p.valid || Math.hypot(p.x - this.suppress.x, p.y - this.suppress.y) > 24)) {
            this.suppress = null;
        }
        const flood =
            this.mode === "flooding" ||
            this.mode === "flooded" ||
            this.mode === "dissolving" ||
            this.mode === "receding";
        const huntOK = p.valid && !o.coarse && !this.suppress && !flood && o.senseRadius > 0;
        const e = p.valid ? b.sd(p.x, p.y) : Infinity;

        if (!flood) {
            if (this.mode === "captured") {
                if (!p.valid || e > o.holdRadius || o.captureRadius <= 0) this.release(now);
            } else if (huntOK && o.captureRadius > 0 && e < o.captureRadius) {
                this.capture();
            } else if (this.mode === "released") {
                if (this.slime.fade >= 1 && !this.slime.on) {
                    this.mode = huntOK && e < o.senseRadius ? "hunting" : "idle";
                }
            } else {
                this.mode = huntOK && e < o.senseRadius ? "hunting" : "idle";
            }
        }

        const hunting = (this.mode === "hunting" || this.mode === "released") && huntOK && e < o.senseRadius;
        let act = 0;
        let free = 0;
        for (const t of this.tendrils) {
            if (t.active) act++;
            if (t.st === "grow") free++;
        }

        if (hunting) {
            const mid = Math.max(o.captureRadius + 24, Math.min(130, o.senseRadius - 30));
            const raw =
                e >= mid
                    ? 1.5 + ((o.senseRadius - e) / Math.max(o.senseRadius - mid, 1)) * 3.0
                    : 4.5 + ((mid - e) / Math.max(mid - o.captureRadius, 1)) * (o.maxTendrils - 4.5);
            const want = Math.round(clamp(raw, 1, o.maxTendrils));
            if (act < want && this.t >= this.nextSpawn) {
                this.spawn(p.x, p.y, false);
                this.nextSpawn = this.t + rand(0.12, 0.36);
            } else if (free > 0 && act > want && this.t >= this.nextRetract) {
                let far: Tendril | null = null;
                let fd = -1;
                for (const t of this.tendrils) {
                    if (t.st === "grow") {
                        const d = Math.hypot(t.rootX - p.x, t.rootY - p.y);
                        if (d > fd) {
                            fd = d;
                            far = t;
                        }
                    }
                }
                far?.startRetract();
                this.nextRetract = this.t + rand(0.15, 0.3);
            }
            for (const t of this.tendrils) {
                if (t.st !== "grow") continue;
                const dx = p.x - t.rootX;
                const dy = p.y - t.rootY;
                const d = Math.hypot(dx, dy) || 1;
                if ((dx * t.nX + dy * t.nY) / d < -0.15) t.startRetract();
            }
        } else if (this.mode !== "captured") {
            for (const t of this.tendrils) if (t.st === "grow") t.startRetract(flood);
        }

        let bulgeT = 0;
        if (p.valid && !flood && o.senseRadius > 0) {
            const eps = 0.5;
            const gx = b.sd(p.x + eps, p.y) - b.sd(p.x - eps, p.y);
            const gy = b.sd(p.x, p.y + eps) - b.sd(p.x, p.y - eps);
            const gl = Math.hypot(gx, gy) || 1;
            const sd = Math.max(e, 0);
            b.qx = p.x - (gx / gl) * sd;
            b.qy = p.y - (gy / gl) * sd;
            if (this.mode === "captured") bulgeT = 3 + Math.min(9, Math.max(e, 0) * 0.035);
            else if (this.mode === "hunting") {
                bulgeT = 7 * (1 - smooth((e - o.captureRadius) / Math.max(o.senseRadius - o.captureRadius, 1)));
            }
        }
        this.bulge += (bulgeT - this.bulge) * (1 - Math.exp(-dt / 0.18));
        b.bulge = this.bulge;
        b.bulgeW = this.mode === "captured" ? 28 : 24;

        const sl = this.slime;
        let att = 0;
        for (const t of this.tendrils) if (t.st === "attached") att++;
        if (this.mode === "captured" && att > 0) {
            if (!sl.on) {
                sl.on = true;
                sl.grow = 0;
                sl.fade = 0;
                this.nextDrip = this.t + rand(0.5, 1.0);
            }
            sl.fade = Math.max(0, sl.fade - dt / 0.25);
            sl.fadeRate = 1 / 0.6;
            this.setCursorHidden(true);
        }
        if (sl.on) {
            sl.grow = Math.min(1, sl.grow + dt / 0.3);
            const fading =
                (this.mode === "released" && this.t - this.releasedAt > 1.0) ||
                flood ||
                (this.mode !== "captured" && this.mode !== "released");
            if (fading) sl.fade = Math.min(1, sl.fade + dt * sl.fadeRate);
            if (sl.fade >= 1) {
                sl.on = false;
                sl.grow = 0;
                this.drips = [];
            }
            if (sl.fade < 0.3 && this.t >= this.nextDrip && this.drips.length < 2) {
                const anchors = [
                    [1.0, 25.5],
                    [12.6, 29.6],
                    [5.0, 21.5],
                ];
                const a = anchors[Math.floor(Math.random() * anchors.length)];
                this.drips.push({
                    ax: a[0],
                    ay: a[1],
                    age: 0,
                    dur: rand(1.4, 2.2),
                    free: false,
                    x: 0,
                    y: 0,
                    vy: 0,
                    r: rand(2.0, 2.8),
                });
                this.nextDrip = this.t + rand(1.0, 2.2);
            }
        }
        if (!sl.on && !(this.mode === "captured" && att > 0)) this.setCursorHidden(false);
        if (flood) this.setCursorHidden(false);

        const spd = Math.max(0.5, o.floodSpeed || 1);
        if (this.mode === "flooding") {
            this.floodT += dt * spd;
            this.stepHeads(Math.min(dt, 1 / 30), spd);
            if (this.floodT >= 1.75 || (this.floodT >= 1.15 && this.dbg.coverage >= 0.985)) {
                this.mode = "flooded";
            }
        } else if (this.mode === "flooded") {
            this.floodT += dt * spd;
            if (o.autoDissolveOnFlood) {
                this.mode = "dissolving";
                this.dissolveT = 0;
                this.nH = 0;
            }
        } else if (this.mode === "dissolving") {
            this.dissolveT += dt;
            if (this.dissolveT >= 0.36) {
                this.mode = "idle";
                this.floodOn = false;
                this.floodClear = true;
                this.floodT = 0;
                this.dissolveT = 0;
                this.appMix = this.appTarget;
                this.suppress = p.valid ? { x: p.x, y: p.y } : null;
            }
        } else if (this.mode === "receding") {
            this.recedeT += dt * spd;
            if (this.recedeT >= 1.15) {
                this.mode = "idle";
                this.floodOn = false;
                this.floodClear = true;
                this.floodT = 0;
                this.suppress = p.valid ? { x: p.x, y: p.y } : null;
            }
        }

        for (const d of this.drops) {
            d.age += dt;
            const k = Math.exp(-2.6 * dt);
            d.vx *= k;
            d.vy = d.vy * k + 240 * dt;
            d.x += d.vx * dt;
            d.y += d.vy * dt;
        }
        this.drops = this.drops.filter((d) => d.age < d.life);
        for (const bb of this.bumps) bb.age += dt;
        this.bumps = this.bumps.filter((bb) => bb.age < bb.dur);
        for (const d of this.drips) {
            d.age += dt;
            if (!d.free && d.age > d.dur) {
                d.free = true;
                d.x = p.x + d.ax;
                d.y = p.y + d.ay + 16;
                d.vy = 30;
            }
            if (d.free) {
                d.vy += 300 * dt;
                d.y += d.vy * dt;
            }
        }
        this.drips = this.drips.filter((d) => !d.free || d.age < d.dur + 0.45);
        this.ripple.age += dt;
    }

    private spawn(px: number, py: number, shoot: boolean) {
        const b = this.body;
        const s0 = b.nearestS(px, py);
        const spread = shoot ? 65 : 55;
        let s = s0;
        for (let k = 0; k < 8; k++) {
            s = s0 + rand(-spread, spread);
            let ok = true;
            for (const t of this.tendrils) {
                if (!t.active) continue;
                let d = Math.abs(t.rootS - s) % b.P;
                d = Math.min(d, b.P - d);
                if (d < 12) {
                    ok = false;
                    break;
                }
            }
            if (ok) break;
        }
        const t = new Tendril(b, s);
        if (shoot) t.startShoot(rand(0, 0.03), rand(0.14, 0.19));
        this.tendrils.push(t);
        return t;
    }

    private capture() {
        const o = this.opts;
        const p = this.ptr;
        this.mode = "captured";
        const n = Math.min(o.maxTendrils, 3 + Math.floor(Math.random() * 2));
        const cand = this.tendrils
            .filter((t) => t.st === "grow" && t.L > 4)
            .sort(
                (a, b) =>
                    Math.hypot(a.x[SEG * 2] - p.x, a.x[SEG * 2 + 1] - p.y) -
                    Math.hypot(b.x[SEG * 2] - p.x, b.x[SEG * 2 + 1] - p.y)
            );
        let k = 0;
        for (const t of cand) {
            if (k >= n) break;
            t.startShoot(rand(0, 0.04), rand(0.14, 0.19));
            k++;
        }
        for (const t of this.tendrils) if (t.st === "grow") t.startRetract();
        while (k < n) {
            let act = 0;
            for (const t of this.tendrils) if (t.active) act++;
            if (act >= o.maxTendrils) {
                const victim = this.tendrils.find((t) => t.st === "grow");
                if (!victim) break;
                victim.startRetract(true);
            }
            this.spawn(p.x, p.y, true);
            k++;
        }
        this.strings = [];
        const sn = this.body.nearestS(p.x, p.y);
        for (let i = 0; i < 2; i++) {
            this.strings.push({ s: sn + (i === 0 ? -1 : 1) * rand(18, 36), ph: rand(0, 6), r: rand(1.0, 1.3) });
        }
    }

    private release(now: number) {
        this.mode = "released";
        this.releasedAt = this.t;
        void now;
        for (const t of this.tendrils) {
            if (t.st === "attached" || t.st === "shoot") {
                t.st = "snap";
                t.snapT = 0;
            }
        }
        this.strings = [];
    }

    private stepHeads(dt: number, spd: number) {
        const W = this.W;
        const H = this.H;
        const v0 = 380 * Math.exp(1.75 * this.floodT) * spd;
        const pb = 1 - Math.pow(1 - 0.015, dt * 60);
        let n = this.nH;
        for (let i = 0; i < n; i++) {
            this.hage[i] += dt;
            const s = this.hseed[i];
            const a = this.hage[i];
            this.ha[i] += (Math.sin(a * 2.3 + s) * 1.6 + Math.sin(a * 5.1 + s * 1.7) * 0.9) * dt * 2.0;
            const v = Math.min(v0 * this.hs[i], 9600);
            this.hpx[i] = this.hx[i];
            this.hpy[i] = this.hy[i];
            this.hx[i] += Math.cos(this.ha[i]) * v * dt;
            this.hy[i] += Math.sin(this.ha[i]) * v * dt;
            if (Math.random() < pb && this.nH < MAXH && this.hr[i] > 0.7) {
                const j = this.nH;
                this.addHead(
                    this.hx[i],
                    this.hy[i],
                    this.ha[i] + (Math.random() < 0.5 ? -1 : 1) * rand(0.4, 1.0),
                    this.hr[i] * 0.8,
                    this.hs[i] * rand(0.9, 1.1)
                );
                this.hpx[j] = this.hx[i];
                this.hpy[j] = this.hy[i];
                this.hr[i] *= 0.9;
            }
        }
        n = this.nH;
        let w = 0;
        for (let i = 0; i < n; i++) {
            const x = this.hx[i];
            const y = this.hy[i];
            const out = x < -80 || y < -80 || x > W + 80 || y > H + 80 || this.hage[i] > 3.5;
            if (out) {
                this.pushTrail(this.hpx[i], this.hpy[i], x, y, this.hr[i]);
                continue;
            }
            if (w !== i) {
                this.hx[w] = this.hx[i];
                this.hy[w] = this.hy[i];
                this.hpx[w] = this.hpx[i];
                this.hpy[w] = this.hpy[i];
                this.ha[w] = this.ha[i];
                this.hr[w] = this.hr[i];
                this.hs[w] = this.hs[i];
                this.hseed[w] = this.hseed[i];
                this.hage[w] = this.hage[i];
            }
            w++;
        }
        this.nH = w;
        for (let i = 0; i < this.nH; i++) {
            this.pushTrail(this.hpx[i], this.hpy[i], this.hx[i], this.hy[i], this.hr[i]);
        }
    }

    private pushTrail(ax: number, ay: number, bx: number, by: number, r: number) {
        if (this.nT >= MAXH * 2) return;
        const o = this.nT++ * 8;
        const T = this.trail;
        T[o] = ax;
        T[o + 1] = ay;
        T[o + 2] = bx;
        T[o + 3] = by;
        T[o + 4] = r;
        T[o + 5] = r;
        T[o + 6] = 1;
        T[o + 7] = 1.4;
    }

    private cap(ax: number, ay: number, bx: number, by: number, ra: number, rb: number, kI = 1, kT = 1) {
        if (this.nC >= MAXC) return;
        const thin = kI > 0 && Math.max(ra, rb) < THIN;
        let o = this.nC++ * 8;
        let c = this.caps;
        c[o] = ax;
        c[o + 1] = ay;
        c[o + 2] = bx;
        c[o + 3] = by;
        c[o + 4] = ra;
        c[o + 5] = rb;
        c[o + 6] = thin ? -kI : kI;
        c[o + 7] = kT;
        if (thin && this.nD < MAXC) {
            o = this.nD++ * 8;
            c = this.capsD;
            c[o] = ax;
            c[o + 1] = ay;
            c[o + 2] = bx;
            c[o + 3] = by;
            c[o + 4] = ra;
            c[o + 5] = rb;
            c[o + 6] = kI;
            c[o + 7] = kT;
        }
    }

    private vtx(x: number, y: number, v: number, t: number) {
        if (this.nV >= MAXTRI) return;
        const o = this.nV++ * 4;
        this.tri[o] = x;
        this.tri[o + 1] = y;
        this.tri[o + 2] = v;
        this.tri[o + 3] = t;
    }

    private cr(u: number, out: Pt) {
        const rn = this.rn;
        const f = clamp(u, 0, 1) * SEG;
        const i = Math.min(SEG - 1, Math.floor(f));
        const t = f - i;
        const i0 = Math.max(0, i - 1);
        const i2 = i + 1;
        const i3 = Math.min(SEG, i + 2);
        const ax = rn[i0 * 2];
        const ay = rn[i0 * 2 + 1];
        const bx = rn[i * 2];
        const by = rn[i * 2 + 1];
        const cx = rn[i2 * 2];
        const cy = rn[i2 * 2 + 1];
        const dx = rn[i3 * 2];
        const dy = rn[i3 * 2 + 1];
        const t2 = t * t;
        const t3 = t2 * t;
        out.x =
            0.5 * (2 * bx + (-ax + cx) * t + (2 * ax - 5 * bx + 4 * cx - dx) * t2 + (-ax + 3 * bx - 3 * cx + dx) * t3);
        out.y =
            0.5 * (2 * by + (-ay + cy) * t + (2 * ay - 5 * by + 4 * cy - dy) * t2 + (-ay + 3 * by - 3 * cy + dy) * t3);
        let tx = 0.5 * (-ax + cx + 2 * (2 * ax - 5 * bx + 4 * cx - dx) * t + 3 * (-ax + 3 * bx - 3 * cx + dx) * t2);
        let ty = 0.5 * (-ay + cy + 2 * (2 * ay - 5 * by + 4 * cy - dy) * t + 3 * (-ay + 3 * by - 3 * cy + dy) * t2);
        const l = Math.hypot(tx, ty);
        if (l < 1e-5) {
            tx = cx - bx;
            ty = cy - by;
        }
        const l2 = Math.hypot(tx, ty) || 1;
        out.nx = -ty / l2;
        out.ny = tx / l2;
        return out;
    }

    private buildTendril(t: Tendril, alpha: number) {
        if (t.st === "dead" || t.L < 0.8) return;
        const rn = this.rn;
        const x = t.x;
        const p = t.p;
        for (let i = 0; i < NODES * 2; i++) rn[i] = p[i] + (x[i] - p[i]) * alpha;
        if (t.pinned && this.ptr.valid && (t.st === "attached" || t.st === "snap")) {
            const dx = this.ptr.x - rn[SEG * 2];
            const dy = this.ptr.y - rn[SEG * 2 + 1];
            for (let i = SEG - 3; i <= SEG; i++) {
                const w = [0.15, 0.4, 0.75, 1][i - (SEG - 3)];
                rn[i * 2] += dx * w;
                rn[i * 2 + 1] += dy * w;
            }
        }
        if (t.st === "grow" && t.tension > 0.05) {
            const a = this.t;
            for (let i = SEG - 3; i <= SEG; i++) {
                const w = ((i - (SEG - 4)) / 4) * t.tension * 2.6;
                rn[i * 2] += (Math.sin(a * 71 + t.seed) * 0.6 + Math.sin(a * 113 + t.seed * 2) * 0.4) * w;
                rn[i * 2 + 1] += (Math.sin(a * 83 + t.seed * 3) * 0.6 + Math.sin(a * 127 + t.seed) * 0.4) * w;
            }
        }
        const P = this.tmpPt;
        const fibers = t.L > 34;
        const att = t.pinned;
        const u0 = att ? 0.55 : 0.62;
        const uEnd = fibers ? (att ? 0.8 : 0.9) : 1.0;
        const M = 22;
        let pxv = 0;
        let pyv = 0;
        let pr = 0;
        for (let k = 0; k <= M; k++) {
            const u = (k / M) * uEnd;
            this.cr(u, P);
            const r = t.radius(u) * (att ? 1 - 0.7 * smooth((u - 0.45) / 0.35) : 1);
            if (k > 0) this.cap(pxv, pyv, P.x, P.y, pr, r, 1, 1);
            pxv = P.x;
            pyv = P.y;
            pr = r;
        }
        for (let side = -1; side <= 1; side += 2) {
            let qx = 0;
            let qy = 0;
            let qr = 0;
            for (let k = 0; k <= 12; k++) {
                const u = 0.06 + (k / 12) * (uEnd - 0.2);
                this.cr(u, P);
                const r = t.radius(u);
                const off = side * r * (0.38 + 0.1 * Math.sin(u * 9 + t.seed));
                const vx = P.x + P.nx * off;
                const vy = P.y + P.ny * off;
                const vr = r * 0.22;
                if (k > 0) this.cap(qx, qy, vx, vy, qr, vr, 0, 4.9);
                qx = vx;
                qy = vy;
                qr = vr;
            }
        }
        if (!fibers) return;
        this.cr(u0, P);
        const r0 = t.radius(u0);
        const Wd = clamp(t.L * 0.08, 3, 13);
        for (let j = 0; j < t.nf; j++) {
            const sp = t.fib[j];
            let fx = 0;
            let fy = 0;
            let fr = 0;
            for (let m = 0; m <= 6; m++) {
                const up = m / 6;
                const u = u0 + (1 - u0) * up;
                this.cr(u, P);
                const off = att
                    ? sp * Math.sin(Math.PI * up) * 0.22 * Wd
                    : sp * Math.pow(up, 1.4) * Wd * (1 + 0.18 * Math.sin(this.t * 2.3 + j * 1.7 + t.seed)) +
                      Math.sin(this.t * 3.1 + j * 2.1) * 1.2 * up;
                const vx = P.x + P.nx * off;
                const vy = P.y + P.ny * off;
                const vr = att
                    ? Math.max(0.4, r0 * 0.3 * Math.pow(1 - up, 0.9) + 0.42 * up) * (t.st === "snap" ? 0.6 : 1)
                    : Math.max(0.35, r0 * 0.5 * Math.pow(1 - up, 0.8) + 0.35 * up);
                if (m > 0) this.cap(fx, fy, vx, vy, fr, vr, 1, 1);
                fx = vx;
                fy = vy;
                fr = vr;
            }
        }
    }

    private buildWebs() {
        const act = this.tendrils.filter((t) => t.active && t.L > 22).sort((a, b) => a.rootS - b.rootS);
        const webOK = (t: Tendril) => t.st === "grow";
        const P = this.tmpPt;
        const A: number[] = [];
        const B: number[] = [];
        for (let i = 0; i + 1 < act.length; i++) {
            const ta = act[i];
            const tb = act[i + 1];
            const rd = Math.hypot(ta.rootX - tb.rootX, ta.rootY - tb.rootY);
            if (rd > 80) continue;
            const close = 1 - rd / 80;
            const memb = webOK(ta) && webOK(tb);
            const rows = [0, 6, 13, 22];
            const vals = [0.95, 0.8, 0.55, 0.3];
            A.length = 0;
            B.length = 0;
            for (const tt of [ta, tb]) {
                const arr = tt === ta ? A : B;
                const rn = this.rn;
                for (let k = 0; k < NODES * 2; k++) rn[k] = tt.x[k];
                for (const d of rows) {
                    this.cr(Math.min(d / tt.L, 0.5), P);
                    arr.push(P.x, P.y);
                }
            }
            for (let k = 0; k < (memb ? 3 : 0); k++) {
                const v0 = 0.25 + vals[k] * close;
                const v1 = 0.25 + vals[k + 1] * close;
                const m0x = (A[k * 2] + B[k * 2]) / 2;
                const m0y = (A[k * 2 + 1] + B[k * 2 + 1]) / 2;
                const m1x = (A[k * 2 + 2] + B[k * 2 + 2]) / 2;
                const m1y = (A[k * 2 + 3] + B[k * 2 + 3]) / 2;
                const sag = 0.72;
                this.vtx(A[k * 2], A[k * 2 + 1], v0, 2.5);
                this.vtx(m0x, m0y, v0 * sag, 1.6);
                this.vtx(A[k * 2 + 2], A[k * 2 + 3], v1, 2.5);
                this.vtx(m0x, m0y, v0 * sag, 1.6);
                this.vtx(m1x, m1y, v1 * sag, 1.6);
                this.vtx(A[k * 2 + 2], A[k * 2 + 3], v1, 2.5);

                this.vtx(m0x, m0y, v0 * sag, 1.6);
                this.vtx(B[k * 2], B[k * 2 + 1], v0, 2.5);
                this.vtx(m1x, m1y, v1 * sag, 1.6);
                this.vtx(B[k * 2], B[k * 2 + 1], v0, 2.5);
                this.vtx(B[k * 2 + 2], B[k * 2 + 3], v1, 2.5);
                this.vtx(m1x, m1y, v1 * sag, 1.6);
            }
            const rn = this.rn;
            for (let k = 0; k < NODES * 2; k++) rn[k] = ta.x[k];
            this.cr(0.5, P);
            const ax = P.x;
            const ay = P.y;
            for (let k = 0; k < NODES * 2; k++) rn[k] = tb.x[k];
            this.cr(0.42, P);
            const bx = P.x;
            const by = P.y;
            const d = Math.hypot(bx - ax, by - ay);
            if (d < 95 && d > 6) this.thread(ax, ay, bx, by, 0.6 * (1 - d / 95) + 0.95, 0.18 * d, ta.seed);
        }
    }

    private thread(ax: number, ay: number, bx: number, by: number, r: number, sag: number, seed: number) {
        const dx = bx - ax;
        const dy = by - ay;
        const d = Math.hypot(dx, dy) || 1;
        let nx = -dy / d;
        let ny = dx / d;
        if (ny < 0) {
            nx = -nx;
            ny = -ny;
        }
        const sw = Math.sin(this.t * 1.7 + seed) * 0.25;
        const mx = (ax + bx) / 2 + (nx + (sw * dx) / d) * sag;
        const my = (ay + by) / 2 + (ny + (sw * dy) / d) * sag;
        let px = ax;
        let py = ay;
        let pr = r;
        const n = 10;
        for (let i = 1; i <= n; i++) {
            const t = i / n;
            const it = 1 - t;
            const x = it * it * ax + 2 * it * t * mx + t * t * bx;
            const y = it * it * ay + 2 * it * t * my + t * t * by;
            const rr = Math.max(0.9, r * (0.6 + 0.4 * Math.pow(Math.abs(2 * t - 1), 1.5)));
            this.cap(px, py, x, y, pr, rr, 1, 1);
            px = x;
            py = y;
            pr = rr;
        }
    }

    private buildScene(alpha: number) {
        this.nC = 0;
        this.nV = 0;
        this.nD = 0;
        const b = this.body;
        const P = this.tmpPt;
        for (const t of this.tendrils) this.buildTendril(t, alpha);
        this.buildWebs();

        if (this.mode === "captured" && this.ptr.valid && this.slime.on) {
            for (const s of this.strings) {
                const pt = b.world(s.s, 2, P);
                const tx = this.ptr.x + 4;
                const ty = this.ptr.y + 12;
                const d = Math.hypot(tx - pt.x, ty - pt.y);
                this.thread(pt.x, pt.y, tx, ty, s.r * clamp(1.2 - d / 500, 0.45, 1), 0.12 * d, s.ph);
            }
        }
        for (const bb of this.bumps) {
            const k = bb.age / bb.dur;
            const a = bb.amp * Math.sin(Math.PI * Math.min(1, k * 1.6)) * (1 - smooth((k - 0.4) / 0.6));
            const pt = b.world(bb.s, 0, P);
            const rr = 6 + 7 * a;
            this.cap(pt.x - pt.nx * 5, pt.y - pt.ny * 5, pt.x - pt.nx * 5, pt.y - pt.ny * 5, rr, rr, 1, 0.8);
        }
        for (const d of this.drops) {
            const k = 1 - smooth((d.age / d.life - 0.6) / 0.4);
            const r = d.r * k;
            if (r < 0.3) continue;
            this.cap(d.x, d.y, d.x - d.vx * 0.03, d.y - d.vy * 0.03, r, r * 0.55, 1, 1);
        }
        if (this.slime.on && this.ptr.valid) {
            for (const d of this.drips) {
                const k = Math.min(1, d.age / d.dur);
                if (!d.free) {
                    const ax = this.ptr.x + d.ax;
                    const ay = this.ptr.y + d.ay - 1.5;
                    const hang = 2 + 15 * k * k;
                    const r = d.r * smooth(d.age / 0.5);
                    this.cap(ax, ay, ax + 0.4, ay + hang, 1.7, Math.max(0.5, 1.3 - k), 1, 1);
                    this.cap(ax + 0.4, ay + hang, ax + 0.4, ay + hang + r * 0.5, r * 0.85, r, 1, 1.2);
                } else {
                    const f = 1 - smooth((d.age - d.dur) / 0.45);
                    this.cap(d.x, d.y - 3, d.x, d.y, d.r * 0.6 * f, d.r * f, 1, 1.2);
                }
            }
        }
        if (this.mode === "flooding" || this.mode === "flooded") {
            for (let i = 0; i < this.nH; i++) {
                const r = this.hr[i] * 1.5 + 0.6;
                this.cap(
                    this.hpx[i] * 0.3 + this.hx[i] * 0.7,
                    this.hpy[i] * 0.3 + this.hy[i] * 0.7,
                    this.hx[i],
                    this.hy[i],
                    r * 0.7,
                    r,
                    1,
                    1.5
                );
            }
        }
    }

    private frame = (now: number) => {
        if (!this.alive) return;
        this.raf = requestAnimationFrame(this.frame);
        const dtRaw = this.last ? (now - this.last) / 1000 : 1 / 60;
        this.last = now;
        if (dtRaw > 0) {
            this.frameTimes[this.fi] = dtRaw;
            this.fi = (this.fi + 1) % 60;
            this.fcount = Math.min(60, this.fcount + 1);
        }
        const dt = clamp(dtRaw, 0, 0.1);
        this.lastDt = dt;
        this.t += dt;
        this.resize();
        this.update(dt, now);
        this.notifyFlood();

        const STEP = 1 / 60;
        this.acc = Math.min(this.acc + dt, STEP * 5);
        const p = this.ptr;
        while (this.acc >= STEP) {
            this.acc -= STEP;
            for (const t of this.tendrils) {
                const wasRetract = t.st === "retract";
                t.step(STEP, this.body, p.x, p.y, p.valid, this.stats);
                if (t.justAttached) {
                    t.justAttached = false;
                    this.splash(p.x, p.y);
                }
                if (t.broke) {
                    t.broke = false;
                    const n = this.drops.length < 4 ? 1 + (Math.random() < 0.5 ? 1 : 0) : 0;
                    for (let k = 0; k < n && k * 4 < t.brk.length; k++) {
                        const [bx, by, vx, vy] = t.brk.slice(k * 4, k * 4 + 4);
                        this.drops.push({
                            x: bx,
                            y: by,
                            vx: vx * 0.4 + rand(-60, 60),
                            vy: vy * 0.4 + rand(-80, 20),
                            r: rand(2, 3.2),
                            life: rand(0.6, 0.9),
                            age: 0,
                        });
                    }
                }
                if (!wasRetract && t.st === "retract") {
                    this.bumps.push({ s: t.rootS, age: 0, dur: 0.75, amp: clamp(t.L / 160, 0.4, 1) });
                }
            }
        }
        this.tendrils = this.tendrils.filter((t) => t.st !== "dead");
        const alpha = this.acc / STEP;

        let act = 0;
        let att = 0;
        let td = 0;
        for (const t of this.tendrils) {
            if (t.active) act++;
            if (t.st === "attached") {
                att++;
                const d = Math.hypot(t.x[SEG * 2] - p.x, t.x[SEG * 2 + 1] - p.y);
                if (d > td) td = d;
            }
        }
        let ft = 0;
        for (let i = 0; i < this.fcount; i++) ft += this.frameTimes[i];
        const D = this.dbg;
        D.state = this.mode;
        D.activeTendrils = act;
        D.attached = att;
        D.fps = this.fcount ? Math.round((this.fcount / ft) * 10) / 10 : 0;
        D.heads = this.nH;
        D.floodT = this.floodOn ? this.floodT : 0;
        D.maxNodeSpeed = Math.round(this.stats.maxSpeed);
        D.tipDist = Math.round(td * 100) / 100;
        if (td > D.maxTipDist) D.maxTipDist = D.tipDist;
        D.cursorHidden = this.cursorHidden;

        this.buildScene(alpha);
        this.render(now);
        if (this.captureCbs.length) {
            const cbs = this.captureCbs;
            this.captureCbs = [];
            for (const cb of cbs) cb(this.canvas);
        }
    };

    private render(now: number) {
        const gl = this.gl;
        const W = this.W;
        const H = this.H;
        const b = this.body;
        gl.disable(gl.DEPTH_TEST);
        const bindTex = (unit: number, t: Target) => {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, t.tex);
        };
        const toTarget = (t: Target) => {
            gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
            gl.viewport(0, 0, t.w, t.h);
        };
        const sigma = 3.0;

        if (this.floodClear) {
            this.floodClear = false;
            for (const t of [this.floodA, this.floodB]) {
                toTarget(t);
                gl.clearColor(0, 0, 0, 0);
                gl.clear(gl.COLOR_BUFFER_BIT);
            }
        }
        if (this.floodOn && this.mode !== "dissolving") {
            const ft = this.floodT;
            toTarget(this.floodB);
            gl.disable(gl.BLEND);
            const pf = this.pFlood.use();
            bindTex(0, this.floodA);
            gl.uniform1i(pf.l("uPrev"), 0);
            gl.uniform2f(pf.l("uTexUv"), 1 / this.fw, 1 / this.fh);
            gl.uniform2f(pf.l("uView"), W, H);
            const receding = this.mode === "receding";
            const stepScale = clamp(this.lastDt * 60, 0.5, 2.5);
            const rhoCss = (1.4 + 3.6 * smooth((ft - 0.35) / 1.05)) * stepScale;
            gl.uniform1f(pf.l("uRho"), Math.max(0.7, rhoCss / this.texel));
            const gain = receding ? 0 : (ft < 0.25 ? 0.55 : 1.05 + 0.7 * smooth((ft - 0.25) / 1.0)) * stepScale;
            gl.uniform1f(pf.l("uGain"), gain);
            const lift = receding ? 0 : 1.0 * smooth((ft - 1.15) / 0.45) * this.lastDt;
            this.liftAcc += lift;
            gl.uniform1f(pf.l("uLift"), lift);
            gl.uniform1f(pf.l("uDiff"), receding ? 0 : 0.14 * stepScale);
            gl.uniform1f(pf.l("uTime"), this.t);
            gl.uniform1f(pf.l("uRecede"), receding ? 1 : 0);
            const cornerFar = Math.max(b.sd(0, 0), b.sd(W, 0), b.sd(0, H), b.sd(W, H));
            const far = cornerFar + 90;
            const pr = clamp(this.recedeT / 1.1, 0, 1);
            gl.uniform1f(pf.l("uFront"), far * (1 - Math.pow(pr, 1.35)) - 90 * pr);
            const waveProgress = clamp((ft - 0.12) / 1.45, 0, 1);
            const waveFront = receding ? -100 : -60 + (cornerFar + 300) * Math.pow(waveProgress, 1.2);
            gl.uniform1f(pf.l("uWaveFront"), waveFront);
            gl.uniform2f(pf.l("uC"), b.cx, b.cy);
            gl.uniform2f(pf.l("uHalf"), b.hx, b.hy);
            gl.uniform1f(pf.l("uRad"), b.r);
            gl.bindVertexArray(this.vaoFull);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            if (this.nT > 0 && !receding) {
                gl.enable(gl.BLEND);
                gl.blendEquation(gl.MAX);
                const pc = this.pCaps.use();
                gl.uniform2f(pc.l("uView"), W, H);
                gl.uniform1f(pc.l("uTexel"), this.texel);
                gl.uniform1f(pc.l("uSigma"), sigma);
                gl.uniform1f(pc.l("uIcap"), 2.4);
                gl.bindVertexArray(this.vaoTrail);
                gl.bindBuffer(gl.ARRAY_BUFFER, this.bufTrail);
                gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.trail, 0, this.nT * 8);
                gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.nT);
                gl.disable(gl.BLEND);
            }
            const sw = this.floodA;
            this.floodA = this.floodB;
            this.floodB = sw;
        }
        this.nT = 0;

        toTarget(this.field);
        gl.disable(gl.BLEND);
        if (this.floodOn) {
            const pc = this.pCopy.use();
            bindTex(0, this.floodA);
            gl.uniform1i(pc.l("uSrc"), 0);
            gl.bindVertexArray(this.vaoFull);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        } else {
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
        }

        gl.enable(gl.BLEND);
        gl.blendEquation(gl.MAX);
        {
            const pb = this.pBody.use();
            const m = 60 + b.bulge;
            gl.uniform4f(pb.l("uBox"), b.cx - b.hx - m, b.cy - b.hy - m, b.cx + b.hx + m, b.cy + b.hy + m);
            gl.uniform2f(pb.l("uView"), W, H);
            gl.uniform2f(pb.l("uC"), b.cx, b.cy);
            gl.uniform2f(pb.l("uHalf"), b.hx, b.hy);
            gl.uniform1f(pb.l("uRad"), b.r);
            gl.uniform1f(pb.l("uTime"), this.t);
            gl.uniform1f(pb.l("uTexel"), this.texel);
            gl.uniform1f(pb.l("uHb"), 15.0);
            gl.uniform1f(pb.l("uBreath"), b.breath);
            gl.uniform4f(pb.l("uBulge"), b.qx, b.qy, b.bulge, b.bulgeW);
            const ra = this.ripple.age < 1.2 ? this.ripple.amp * Math.exp(-this.ripple.age * 2.2) : 0;
            gl.uniform4f(pb.l("uRipple"), this.ripple.x, this.ripple.y, this.ripple.age, ra);
            gl.bindVertexArray(this.vaoQuad);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        if (this.nC > 0) {
            const pc = this.pCaps.use();
            gl.uniform2f(pc.l("uView"), W, H);
            gl.uniform1f(pc.l("uTexel"), this.texel);
            gl.uniform1f(pc.l("uSigma"), sigma);
            gl.uniform1f(pc.l("uIcap"), 6.0);
            gl.bindVertexArray(this.vaoCaps);
            gl.bindBuffer(gl.ARRAY_BUFFER, this.bufCaps);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.caps, 0, this.nC * 8);
            gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.nC);
        }
        if (this.nV > 0) {
            const pt = this.pTri.use();
            gl.uniform2f(pt.l("uView"), W, H);
            gl.bindVertexArray(this.vaoTri);
            gl.bindBuffer(gl.ARRAY_BUFFER, this.bufTri);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.tri, 0, this.nV * 4);
            gl.drawArrays(gl.TRIANGLES, 0, this.nV);
        }
        gl.disable(gl.BLEND);

        toTarget(this.det);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        if (this.nD > 0) {
            gl.enable(gl.BLEND);
            gl.blendEquation(gl.MAX);
            const pc = this.pCaps.use();
            gl.uniform2f(pc.l("uView"), W, H);
            gl.uniform1f(pc.l("uTexel"), this.texel);
            gl.uniform1f(pc.l("uSigma"), 0.8);
            gl.uniform1f(pc.l("uIcap"), 6.0);
            gl.bindVertexArray(this.vaoCapsD);
            gl.bindBuffer(gl.ARRAY_BUFFER, this.bufCapsD);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.capsD, 0, this.nD * 8);
            gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.nD);
            gl.disable(gl.BLEND);
        }

        const pbl = this.pBlur.use();
        gl.uniform1fv(pbl.l("uOff"), this.blurOff);
        gl.uniform1fv(pbl.l("uW"), this.blurW);
        gl.uniform1i(pbl.l("uN"), this.blurN);
        gl.uniform1i(pbl.l("uSrc"), 0);
        gl.bindVertexArray(this.vaoFull);
        toTarget(this.tmp);
        bindTex(0, this.field);
        gl.uniform2f(pbl.l("uDir"), 1 / this.fw, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        toTarget(this.blur);
        bindTex(0, this.tmp);
        gl.uniform2f(pbl.l("uDir"), 0, 1 / this.fh);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.uniform1fv(pbl.l("uOff"), this.bdOff);
        gl.uniform1fv(pbl.l("uW"), this.bdW);
        gl.uniform1i(pbl.l("uN"), this.bdN);
        toTarget(this.detTmp);
        bindTex(0, this.det);
        gl.uniform2f(pbl.l("uDir"), 1 / this.fw, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        toTarget(this.detBlur);
        bindTex(0, this.detTmp);
        gl.uniform2f(pbl.l("uDir"), 0, 1 / this.fh);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        toTarget(this.norm);
        const pn = this.pNorm.use();
        bindTex(0, this.blur);
        bindTex(1, this.detBlur);
        gl.uniform1i(pn.l("uSrc"), 0);
        gl.uniform1i(pn.l("uDet"), 1);
        gl.uniform2f(pn.l("uTexUv"), 1 / this.fw, 1 / this.fh);
        gl.uniform1f(pn.l("uTexel"), this.texel);
        gl.uniform1f(pn.l("uHm"), 6.0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        const pc = this.pComp.use();
        bindTex(0, this.blur);
        bindTex(1, this.norm);
        bindTex(2, this.detBlur);
        gl.uniform1i(pc.l("uBlur"), 0);
        gl.uniform1i(pc.l("uNorm"), 1);
        gl.uniform1i(pc.l("uDet"), 2);
        gl.uniform2f(pc.l("uView"), W, H);
        gl.uniform2f(pc.l("uCanvas"), this.canvas.width, this.canvas.height);
        gl.uniform1f(pc.l("uDpr"), this.canvas.width / W);
        gl.uniform1f(pc.l("uTime"), this.t);
        gl.uniform1f(pc.l("uTexel"), this.texel);

        let fl = 0;
        if (this.mode === "flooding") fl = smooth((this.floodT - 0.5) / 1.4);
        else if (this.mode === "flooded") fl = 1;
        else if (this.mode === "dissolving") fl = 1 - smooth(this.dissolveT / 0.36);
        else if (this.mode === "receding") fl = 1 - smooth(this.recedeT / 1.0);
        gl.uniform1f(pc.l("uFlood"), fl);

        const sl = this.slime;
        gl.uniform4f(pc.l("uArrow"), this.ptr.x, this.ptr.y, sl.grow * 44, sl.fade);
        gl.uniform1f(pc.l("uArrowOn"), sl.on && this.ptr.valid ? 1 : 0);

        const dissolveProgress = this.mode === "dissolving" ? smooth(this.dissolveT / 0.36) : 0;
        gl.uniform1f(pc.l("uAppearance"), this.appMix);
        gl.uniform1f(pc.l("uDissolve"), dissolveProgress);
        gl.uniform4f(pc.l("uBodyBox"), b.cx, b.cy, b.hx * b.breath, b.hy * b.breath);
        gl.uniform1f(pc.l("uRad"), b.r * b.breath);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        if ((this.floodOn || this.opts.debug) && now - this.lastCov >= 60) {
            this.lastCov = now;
            toTarget(this.cov);
            const pv = this.pCov.use();
            bindTex(0, this.blur);
            gl.uniform1i(pv.l("uSrc"), 0);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            gl.readPixels(0, 0, COV_W, COV_H, gl.RGBA, gl.UNSIGNED_BYTE, this.covPix);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            this.covT = this.floodOn ? this.floodT : -1;
            this.countCoverage();
        }
        gl.bindVertexArray(null);
    }

    private countCoverage() {
        let n = 0;
        for (let i = 0; i < COV_W * COV_H; i++) if (this.covPix[i * 4] > 127) n++;
        const c = n / (COV_W * COV_H);
        this.dbg.coverage = Math.round(c * 10000) / 10000;
        if (this.covT >= 0 || this.mode === "receding") {
            this.dbg.coverageLog.push({
                t: Math.round((this.mode === "receding" ? -this.recedeT : this.covT) * 1000) / 1000,
                c: this.dbg.coverage,
            });
        }
        if (this.dbg.coverageLog.length > 64) this.dbg.coverageLog.shift();
    }
}

// ================================================================== debug overlay

function mountDebugOverlay(btn: HTMLElement, eng: VenomEngine, capture: number, sense: number, z: number) {
    const root = document.createElement("div");
    root.className = "venom-debug";
    root.style.zIndex = String(z + 2);
    const ring = (d: number) => {
        const el = document.createElement("div");
        el.className = "venom-debug-ring";
        el.dataset.d = String(d);
        root.appendChild(el);
        return el;
    };
    const r1 = ring(capture);
    const r2 = ring(sense);
    const txt = document.createElement("div");
    txt.className = "venom-debug-text";
    root.appendChild(txt);
    document.body.appendChild(root);
    let raf = 0;
    let lastTxt = 0;
    const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const r = btn.getBoundingClientRect();
        for (const [el, d] of [
            [r1, capture],
            [r2, sense],
        ] as const) {
            el.style.left = r.left - d + "px";
            el.style.top = r.top - d + "px";
            el.style.width = r.width + 2 * d + "px";
            el.style.height = r.height + 2 * d + "px";
            el.style.borderRadius = 18 + d + "px";
        }
        if (now - lastTxt > 200) {
            lastTxt = now;
            const v = eng.dbg;
            txt.textContent = `${v.state}  fps ${v.fps}  tendrils ${v.activeTendrils}  attached ${v.attached}  cov ${v.coverage}  heads ${v.heads}`;
        }
    };
    raf = requestAnimationFrame(tick);
    return () => {
        cancelAnimationFrame(raf);
        root.remove();
    };
}
