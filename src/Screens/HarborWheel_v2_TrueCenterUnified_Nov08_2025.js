import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 🌊 DeepWavz — HarborWheel_v2_TrueCenterUnified_Nov08_2025.tsx
// -----------------------------------------------------------------------------
// ONE CANVAS, TRUE CENTER:
// - Mood ring + helm rendered in the SAME SVG (400x400), centered at (200, 200)
// - No absolute/relative div positioning — no drift, no offsets
// - 9 mood segments (outer ring) + 2-intensity inner clicks (simple version)
// - Helm spins with inertia and snaps to 45° increments
// - Emits {current, desired, currentIntensity, desiredIntensity} via onCommit()
//   after both choices are set (you can call the builder there).
// -----------------------------------------------------------------------------
import { useRef, useState, useEffect } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
export default function HarborWheel_v2_TrueCenterUnified_Nov08_2025({ onCommit, }) {
    // --- geometry --------------------------------------------------------------
    const SIZE = 400;
    const CENTER = 200;
    const RING_R = 135; // mood node orbit
    const NODE_R = 18; // mood dot radius
    const INNER_R = 85; // inner 2-click ring
    const SPOKES = 8; // helm spokes (45° each)
    // --- data ------------------------------------------------------------------
    const moods = [
        "Hurricane Warning",
        "Echoes of Blue",
        "Still Waters",
        "Heart in Stereo",
        "Imagine Island",
        "In the Zone",
        "Full Sail",
        "Storm Surge",
    ];
    const moodColor = {
        "Storm Surge": "#e85b3f",
        "Hurricane Warning": "#f2c24b",
        "Echoes of Blue": "#22c2ee",
        "Still Waters": "#1bd0a1",
        "Heart in Stereo": "#ff6ea1",
        "Imagine Island": "#b89dc9",
        "In the Zone": "#a78bfa",
        "Full Sail": "#22e2a0",
    };
    // --- selection state -------------------------------------------------------
    const [side, setSide] = useState("current"); // user toggles by helm rotation direction
    const [current, setCurrent] = useState(null);
    const [desired, setDesired] = useState(null);
    const [currentIntensity, setCurrentIntensity] = useState(null);
    const [desiredIntensity, setDesiredIntensity] = useState(null);
    // --- helm rotation with inertia -------------------------------------------
    const rot = useMotionValue(0);
    const dragging = useRef(false);
    const v = useRef(0);
    const friction = 0.92;
    const vmax = 6;
    useEffect(() => {
        let raf = 0;
        const tick = () => {
            if (!dragging.current && Math.abs(v.current) > 0.01) {
                v.current *= friction;
                rot.set(rot.get() + v.current);
                raf = requestAnimationFrame(tick);
            }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, []);
    // decide "left vs right" to choose side = current|desired
    const lastRot = useRef(0);
    useEffect(() => {
        const unsub = rot.on("change", (val) => {
            const dir = val - lastRot.current;
            lastRot.current = val;
            if (Math.abs(dir) > 0.1)
                setSide(dir < 0 ? "current" : "desired"); // CCW = current, CW = desired
        });
        return () => unsub();
    }, []);
    const snapToSpoke = () => {
        const val = rot.get();
        const snapped = Math.round(val / 45) * 45;
        animate(rot, snapped, { type: "spring", stiffness: 70, damping: 16 });
    };
    const onDown = () => {
        dragging.current = true;
    };
    const onUp = () => {
        dragging.current = false;
        snapToSpoke();
    };
    const onMove = (e) => {
        if (!dragging.current)
            return;
        const rect = e.currentTarget.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90; // 0° at 12 o’clock
        const next = angle;
        v.current = Math.max(-vmax, Math.min(vmax, next - rot.get()));
        rot.set(next);
    };
    // --- picking logic ---------------------------------------------------------
    // click a mood node
    const pickMood = (m) => {
        if (side === "current") {
            setCurrent(m);
            if (currentIntensity == null)
                setCurrentIntensity(1);
        }
        else {
            setDesired(m);
            if (desiredIntensity == null)
                setDesiredIntensity(1);
        }
    };
    // click inner ring (two wedges) for intensity
    const pickIntensity = (slot) => {
        if (side === "current")
            setCurrentIntensity(slot);
        else
            setDesiredIntensity(slot);
    };
    // commit automatically when both choices exist
    useEffect(() => {
        if (current && desired && currentIntensity && desiredIntensity) {
            onCommit?.({ current, desired, currentIntensity, desiredIntensity });
        }
    }, [current, desired, currentIntensity, desiredIntensity, onCommit]);
    // --- drawing helpers -------------------------------------------------------
    const nodePos = (i, n, r) => {
        const a = (-90 + (i * 360) / n) * (Math.PI / 180); // start at top
        return { x: CENTER + r * Math.cos(a), y: CENTER + r * Math.sin(a) };
    };
    const wedgePath = (r0, r1, startDeg, sweepDeg) => {
        const a0 = ((startDeg - 90) * Math.PI) / 180;
        const a1 = (((startDeg + sweepDeg) - 90) * Math.PI) / 180;
        const p0 = { x: CENTER + r0 * Math.cos(a0), y: CENTER + r0 * Math.sin(a0) };
        const p1 = { x: CENTER + r1 * Math.cos(a0), y: CENTER + r1 * Math.sin(a0) };
        const p2 = { x: CENTER + r1 * Math.cos(a1), y: CENTER + r1 * Math.sin(a1) };
        const p3 = { x: CENTER + r0 * Math.cos(a1), y: CENTER + r0 * Math.sin(a1) };
        const large = sweepDeg > 180 ? 1 : 0;
        return `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y} A ${r1} ${r1} 0 ${large} 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${r0} ${r0} 0 ${large} 0 ${p0.x} ${p0.y} Z`;
    };
    // inner intensity wedges for the currently active side
    const activeColor = (side === "current" ? current : desired)
        ? moodColor[(side === "current" ? current : desired)]
        : "#8ea0ff";
    const wedge1 = wedgePath(INNER_R - 12, INNER_R + 12, 330, 30); // left click
    const wedge2 = wedgePath(INNER_R - 12, INNER_R + 12, 0, 30); // right click
    // --- render ----------------------------------------------------------------
    return (_jsx("div", { className: "w-[400px] h-[400px] relative", children: _jsxs("svg", { width: SIZE, height: SIZE, viewBox: `0 0 ${SIZE} ${SIZE}`, onPointerDown: onDown, onPointerUp: onUp, onPointerCancel: onUp, onPointerMove: onMove, role: "application", "aria-label": "Harbor Wheel Unified", style: { display: "block" }, children: [_jsxs("defs", { children: [_jsxs("linearGradient", { id: "woodTone", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: "#a46b3c" }), _jsx("stop", { offset: "45%", stopColor: "#70411e" }), _jsx("stop", { offset: "100%", stopColor: "#3c220f" })] }), _jsxs("radialGradient", { id: "brassGlow", cx: "50%", cy: "50%", r: "60%", children: [_jsx("stop", { offset: "0%", stopColor: "#f7e7b0", stopOpacity: "0.35" }), _jsx("stop", { offset: "70%", stopColor: "#b68a3a", stopOpacity: "0.28" }), _jsx("stop", { offset: "100%", stopColor: "#7a541e", stopOpacity: "0.18" })] }), _jsxs("radialGradient", { id: "lcd", cx: "50%", cy: "50%", r: "60%", children: [_jsx("stop", { offset: "0%", stopColor: "rgba(0,255,255,0.35)" }), _jsx("stop", { offset: "70%", stopColor: "rgba(30,130,150,0.15)" }), _jsx("stop", { offset: "100%", stopColor: "rgba(10,80,100,0.08)" })] }), _jsxs("radialGradient", { id: "anchorPulse", cx: "50%", cy: "50%", r: "55%", children: [_jsx("stop", { offset: "0%", stopColor: "rgba(140,255,240,0.65)" }), _jsx("stop", { offset: "70%", stopColor: "rgba(140,255,240,0.18)" }), _jsx("stop", { offset: "100%", stopColor: "rgba(140,255,240,0)" })] })] }), _jsx("ellipse", { cx: CENTER, cy: CENTER + 62, rx: 110, ry: 28, fill: "rgba(0,0,0,0.45)", filter: "blur(6px)", opacity: 0.35 }), moods.map((m, i) => {
                    const { x, y } = nodePos(i, moods.length, RING_R);
                    const selected = m === current || m === desired;
                    return (_jsxs("g", { onPointerUp: () => pickMood(m), style: { cursor: "pointer" }, children: [_jsx("circle", { cx: x, cy: y, r: NODE_R, fill: moodColor[m], stroke: selected ? "#ffffff" : "rgba(255,255,255,0.25)", strokeWidth: selected ? 3 : 1.5, filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.35))" }), _jsx("text", { x: x, y: y + NODE_R + 16, textAnchor: "middle", fontSize: "11", fill: "#eaf2ff", style: { pointerEvents: "none", fontWeight: 700 }, children: m })] }, m));
                }), _jsxs("g", { children: [_jsx("path", { d: wedge1, fill: activeColor, opacity: 0.35, onPointerUp: () => pickIntensity(1), style: { cursor: "pointer" } }), _jsx("path", { d: wedge2, fill: activeColor, opacity: 0.55, onPointerUp: () => pickIntensity(2), style: { cursor: "pointer" } }), _jsx("circle", { cx: CENTER, cy: CENTER, r: INNER_R, fill: "none", stroke: "rgba(255,255,255,0.16)", strokeWidth: 2 })] }), _jsxs("g", { transform: `translate(${CENTER} ${CENTER})`, children: [_jsx("circle", { r: 58, fill: "url(#lcd)", stroke: "rgba(200,255,255,0.25)", strokeWidth: 2 }), _jsx(motion.circle, { r: 62, fill: "url(#anchorPulse)", animate: {
                                opacity: current && desired ? 0.8 : 0,
                            }, transition: { duration: 0.8 } }), _jsx("text", { x: "0", y: "-6", textAnchor: "middle", fontSize: "11", fill: "#c9fbff", children: "\u2693 Harbor Helm" }), _jsx("text", { x: "0", y: "12", textAnchor: "middle", fontSize: "10", fill: "#9fe7ff", children: side === "current" ? "Select CURRENT" : "Select DESIRED" })] }), _jsxs(motion.g, { style: { rotate: rot }, transform: `translate(${CENTER} ${CENTER})`, initial: false, children: [[...Array(SPOKES)].map((_, i) => {
                            const a = (i * 360) / SPOKES;
                            const rad = (Math.PI * a) / 180;
                            const hx = Math.cos(rad) * (INNER_R + 38);
                            const hy = Math.sin(rad) * (INNER_R + 38);
                            return (_jsxs("g", { transform: `translate(${hx} ${hy}) rotate(${a})`, children: [_jsx("rect", { x: -8, y: -44, width: 16, height: 44, rx: 8, fill: "url(#woodTone)" }), _jsx("circle", { cx: 0, cy: -44, r: 10, fill: "url(#woodTone)", stroke: "#caa06b", strokeWidth: 0.6 })] }, i));
                        }), _jsx("circle", { r: INNER_R + 20, fill: "url(#woodTone)", stroke: "url(#brassGlow)", strokeWidth: 14, style: { filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.55))" } }), _jsx("circle", { r: INNER_R + 10, fill: "none", stroke: "rgba(255,255,255,0.14)", strokeWidth: 2 })] })] }) }));
}
