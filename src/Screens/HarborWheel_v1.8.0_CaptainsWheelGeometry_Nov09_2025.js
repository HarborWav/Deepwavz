import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 🌊 DeepWavz — HarborWheel_v1.8.0_CaptainsWheelGeometry_Nov09_2025.tsx
// -----------------------------------------------------------------------------
// 🪵 Realistic Captain’s Wheel (Geometry Build)
// • 360° manual rotation (mouse/touch), weighted feel
// • Brass + teak rim, carved handles, beveled lighting
// • LCD glass hub with glow
// • AnchorPulse lock-in after 2s of stillness
// -----------------------------------------------------------------------------
// Huber Protocol: additive & non-destructive (safe for _HarborTest)
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, animate, useTransform } from "framer-motion";
const SPOKES = 8;
const SIZE = 400;
const CENTER = SIZE / 2;
// handle geometry
const RIM_OUTER = 180; // total diameter of rim
const RIM = RIM_OUTER - 22; // visible wood/brass ring
const HANDLE_LEN = 56;
const HANDLE_THICK = 12;
export default function HarborWheel_CaptainsGeometry() {
    const rot = useMotionValue(0);
    const [dragging, setDragging] = useState(false);
    const [anchored, setAnchored] = useState(false);
    const idleTimer = useRef(null);
    // Gentle wake-up sway until first interaction
    useEffect(() => {
        const ctrl = animate(rot, [0, 4, -4, 0], {
            ease: "easeInOut",
            duration: 7,
            repeat: Infinity,
        });
        return () => ctrl.stop();
    }, []);
    // Idle (anchor) detector
    useEffect(() => {
        const unsub = rot.on("change", () => {
            setAnchored(false);
            if (idleTimer.current)
                clearTimeout(idleTimer.current);
            idleTimer.current = setTimeout(() => setAnchored(true), 2000);
        });
        return () => unsub();
    }, []);
    function snapToNearest() {
        const current = rot.get();
        const snapped = Math.round(current / 45) * 45;
        animate(rot, snapped, { type: "spring", stiffness: 70, damping: 16 });
    }
    function onDown() {
        setDragging(true);
    }
    function onUp() {
        setDragging(false);
        snapToNearest();
    }
    function onMove(e) {
        if (!dragging)
            return;
        const rect = e.target.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const angle = Math.atan2(dy, dx) * (180 / Math.PI); // 0° at +x
        // rotate so 0° feels like pointing up; also apply resistance (0.45)
        rot.set((angle + 90) * 0.45);
    }
    // LCD subtle pulse tied to rotation
    const lcdScale = useTransform(rot, [0, 360], [0.96, 1.06]);
    return (_jsx("div", { className: "absolute inset-0 flex items-center justify-center select-none", onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp, role: "application", "aria-label": "Captain\u2019s Wheel", children: _jsxs("svg", { width: SIZE, height: SIZE, viewBox: `0 0 ${SIZE} ${SIZE}`, children: [_jsxs("defs", { children: [_jsxs("radialGradient", { id: "brassGlow", cx: "50%", cy: "45%", r: "60%", children: [_jsx("stop", { offset: "0%", stopColor: "#f3e2b3", stopOpacity: "0.35" }), _jsx("stop", { offset: "70%", stopColor: "#b68a3a", stopOpacity: "0.25" }), _jsx("stop", { offset: "100%", stopColor: "#7a541e", stopOpacity: "0.2" })] }), _jsxs("linearGradient", { id: "teak", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: "#7c4b25" }), _jsx("stop", { offset: "45%", stopColor: "#6a3f20" }), _jsx("stop", { offset: "100%", stopColor: "#56351a" })] }), _jsxs("linearGradient", { id: "handleWood", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: "#9a6a39" }), _jsx("stop", { offset: "100%", stopColor: "#5d3a1f" })] }), _jsxs("radialGradient", { id: "lcd", cx: "50%", cy: "50%", r: "60%", children: [_jsx("stop", { offset: "0%", stopColor: "rgba(0,255,255,0.35)" }), _jsx("stop", { offset: "70%", stopColor: "rgba(30,130,150,0.15)" }), _jsx("stop", { offset: "100%", stopColor: "rgba(10,80,100,0.08)" })] }), _jsxs("radialGradient", { id: "anchorPulse", cx: "50%", cy: "50%", r: "55%", children: [_jsx("stop", { offset: "0%", stopColor: "rgba(140,255,240,0.65)" }), _jsx("stop", { offset: "70%", stopColor: "rgba(140,255,240,0.18)" }), _jsx("stop", { offset: "100%", stopColor: "rgba(140,255,240,0.0)" })] })] }), _jsxs(motion.g, { style: { rotate: rot }, transform: `translate(${CENTER} ${CENTER})`, children: [[...Array(SPOKES)].map((_, i) => {
                            const a = (i * 360) / SPOKES;
                            const rad = (Math.PI * a) / 180;
                            const hx = Math.cos(rad) * (RIM_OUTER / 2 + 6);
                            const hy = Math.sin(rad) * (RIM_OUTER / 2 + 6);
                            return (_jsxs("g", { transform: `translate(${hx} ${hy}) rotate(${a})`, style: { filter: "drop-shadow(0px 1px 1px rgba(0,0,0,0.35))" }, children: [_jsx("rect", { x: -HANDLE_THICK / 2, y: -HANDLE_LEN, width: HANDLE_THICK, height: HANDLE_LEN, rx: HANDLE_THICK / 2, fill: "url(#handleWood)" }), _jsx("circle", { cx: 0, cy: -HANDLE_LEN, r: HANDLE_THICK / 1.6, fill: "url(#handleWood)", stroke: "#caa06b", strokeWidth: "0.6" }), _jsx("ellipse", { cx: -2, cy: -HANDLE_LEN - 2, rx: HANDLE_THICK / 3.4, ry: HANDLE_THICK / 5, fill: "rgba(255,255,255,0.35)" })] }, i));
                        }), _jsx("circle", { r: RIM / 2, fill: "url(#teak)", stroke: "url(#brassGlow)", strokeWidth: "14", style: { filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.45))" } }), _jsx("circle", { r: RIM / 2 - 10, fill: "none", stroke: "rgba(255,255,255,0.18)", strokeWidth: "2" }), [...Array(SPOKES)].map((_, i) => (_jsx("rect", { x: -3, y: -RIM / 2 + 18, width: 6, height: RIM / 2 - 18, rx: 3, fill: "url(#handleWood)", transform: `rotate(${(i * 360) / SPOKES})`, opacity: 0.95 }, `spoke-${i}`)))] }), _jsxs("g", { transform: `translate(${CENTER} ${CENTER})`, children: [_jsx("circle", { r: 60, fill: "url(#lcd)", stroke: "rgba(200,255,255,0.25)", strokeWidth: "2", style: {
                                filter: "drop-shadow(0 0 26px rgba(0,255,255,0.25)) drop-shadow(0 0 8px rgba(255,255,255,0.3))",
                            } }), _jsx(motion.circle, { r: anchored ? 62 : 48, fill: "url(#anchorPulse)", initial: false, animate: { opacity: anchored ? 0.8 : 0 }, transition: { duration: 0.9, ease: "easeOut" } }), _jsx(motion.text, { x: "0", y: "6", textAnchor: "middle", fontSize: "12", fill: "#c9fbff", style: {
                                textShadow: "0 0 10px rgba(0,255,255,0.4)",
                            }, children: "\u2693 Harbor Helm" })] })] }) }));
}
