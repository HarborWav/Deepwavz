import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 🌊 DeepWavz — HarborWheel_v1.7_CaptainsHelm_Nov08_2025.tsx
// -----------------------------------------------------------------------------
// Manual Captain’s Helm overlay:
// - Drag to rotate (mouse/touch); snap to nearest mood
// - Neutral “True North” wedge at 12 o’clock (non-interactive start)
// - Two-click intensity: first = "inner" (softer), second = "outer" (stronger)
// - Emits onSelect(mood, intensity)
// - Labels remain upright; ONLY the helm rotates
// -----------------------------------------------------------------------------
// Huber Protocol: additive; does not modify your v1.6.1 circular base
import { useRef, useState } from "react";
const moods = [
    { name: "Echoes of Blue", color: "#29b6f6" }, // left of start
    { name: "Still Waters", color: "#1abc9c" }, // right of start
    { name: "Heart in Stereo", color: "#ff5da2" },
    { name: "Imagine Island", color: "#b495d6" },
    { name: "In the Zone", color: "#9c6cfc" },
    { name: "Full Sail", color: "#00d6a3" },
    { name: "Storm Surge", color: "#e74c3c" },
    { name: "Hurricane Warning", color: "#f1c40f" },
];
// Geometry
const SIZE = 400; // container px (square)
const CENTER = SIZE / 2;
const HELM_RADIUS = 155; // visual radius for helm spokes
const STEP = 360 / moods.length;
// Offset so the 12 o'clock position is a neutral gap BETWEEN index 0 and 1.
// i.e., index 0 ("Echoes of Blue") sits ~10 o'clock and index 1 ("Still Waters") ~2 o'clock
const TRUE_NORTH_GAP_OFFSET = -STEP / 2; // -22.5° for 8 segments
function normalizeDeg(d) {
    let x = d % 360;
    if (x < 0)
        x += 360;
    return x;
}
function nearestIndex(angleDeg) {
    // angleDeg = current helm angle (0° means pointer at True North gap)
    // Pointer "effective angle" relative to first mood center:
    const effective = normalizeDeg(angleDeg - TRUE_NORTH_GAP_OFFSET);
    const idx = Math.round(effective / STEP) % moods.length;
    return idx;
}
export default function HarborWheel_CaptainsHelm({ onSelect, }) {
    const ref = useRef(null);
    // Helm rotation in degrees; 0° means pointer is at the neutral 12 o'clock gap.
    const [angle, setAngle] = useState(0);
    const [dragStartAngle, setDragStartAngle] = useState(null);
    const [angleAtDragStart, setAngleAtDragStart] = useState(0);
    const [selectedIndex, setSelectedIndex] = useState(null);
    const [selectedIntensity, setSelectedIntensity] = useState(null);
    function getPointerAngleFromCenter(e) {
        const el = ref.current;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        // screen Y grows downward -> atan2(-dy, dx) if you want 0° to the right.
        // We want 0° at top (12 o'clock), increasing clockwise.
        const rad = Math.atan2(dx, -dy); // swap to rotate axes
        const deg = (rad * 180) / Math.PI;
        return deg;
    }
    function handlePointerDown(e) {
        e.target.setPointerCapture(e.pointerId);
        const start = getPointerAngleFromCenter(e);
        setDragStartAngle(start);
        setAngleAtDragStart(angle);
    }
    function handlePointerMove(e) {
        if (dragStartAngle == null)
            return;
        const now = getPointerAngleFromCenter(e);
        const delta = now - dragStartAngle;
        setAngle(angleAtDragStart + delta);
    }
    function handlePointerUp(e) {
        if (dragStartAngle == null)
            return;
        const now = getPointerAngleFromCenter(e);
        const delta = now - dragStartAngle;
        const finalAngle = angleAtDragStart + delta;
        // Snap to nearest mood center
        const idx = nearestIndex(finalAngle);
        const snapAngle = idx * STEP + TRUE_NORTH_GAP_OFFSET;
        // We want pointer to end centered on that mood, so set angle = snapAngle
        setAngle(snapAngle);
        // Intensity: first selection -> inner; second click/drag to same -> outer
        if (selectedIndex === idx) {
            const nextIntensity = selectedIntensity === "inner" ? "outer" : "inner";
            setSelectedIntensity(nextIntensity);
            if (onSelect)
                onSelect(moods[idx].name, nextIntensity);
        }
        else {
            setSelectedIndex(idx);
            setSelectedIntensity("inner");
            if (onSelect)
                onSelect(moods[idx].name, "inner");
        }
        setDragStartAngle(null);
    }
    // Keyboard nudge (optional)
    function nudge(dir) {
        const nextAngle = angle + dir * STEP;
        const idx = nearestIndex(nextAngle);
        const snap = idx * STEP + TRUE_NORTH_GAP_OFFSET;
        setAngle(snap);
        // selection update
        if (selectedIndex === idx) {
            const nextIntensity = selectedIntensity === "inner" ? "outer" : "inner";
            setSelectedIntensity(nextIntensity);
            onSelect?.(moods[idx].name, nextIntensity);
        }
        else {
            setSelectedIndex(idx);
            setSelectedIntensity("inner");
            onSelect?.(moods[idx].name, "inner");
        }
    }
    return (_jsxs("div", { ref: ref, className: "absolute inset-0 select-none", onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, onPointerCancel: () => setDragStartAngle(null), onKeyDown: (e) => {
            if (e.key === "ArrowLeft")
                nudge(-1);
            if (e.key === "ArrowRight")
                nudge(1);
        }, role: "application", tabIndex: 0, "aria-label": "Captain's Helm", children: [_jsxs("svg", { width: SIZE, height: SIZE, viewBox: `0 0 ${SIZE} ${SIZE}`, className: "absolute inset-0", children: [_jsx("defs", { children: _jsxs("linearGradient", { id: "neutralHorizon", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: "#cfe0ff", stopOpacity: "0.85" }), _jsx("stop", { offset: "100%", stopColor: "#9fbfff", stopOpacity: "0.25" })] }) }), _jsx("g", { transform: `translate(${CENTER} ${CENTER}) rotate(0)`, children: _jsx("path", { d: describeArc(0, 0, HELM_RADIUS - 18, -12, 12), fill: "none", stroke: "url(#neutralHorizon)", strokeWidth: 12, strokeLinecap: "round", opacity: 0.9 }) })] }), _jsxs("div", { className: "absolute inset-0", style: {
                    transform: `rotate(${angle}deg)`,
                    transition: dragStartAngle == null ? "transform 220ms ease-out" : "none",
                }, children: [_jsx("div", { className: "absolute rounded-full border border-white/20", style: {
                            width: SIZE - 40,
                            height: SIZE - 40,
                            left: 20,
                            top: 20,
                            boxShadow: "inset 0 0 20px rgba(255,255,255,0.06)",
                        } }), [...Array(8)].map((_, i) => (_jsx("div", { className: "absolute left-1/2 top-1/2 origin-bottom", style: {
                            width: 6,
                            height: HELM_RADIUS,
                            transform: `translate(-50%, -100%) rotate(${i * STEP}deg)`,
                            background: "linear-gradient(to bottom, rgba(255,255,255,0.25), rgba(255,255,255,0.05))",
                            borderRadius: 3,
                        } }, i))), _jsx("div", { className: "absolute left-1/2 top-1/2 rounded-full", style: {
                            width: 64,
                            height: 64,
                            transform: "translate(-50%, -50%)",
                            background: "radial-gradient(circle at 35% 35%, rgba(255,255,255,0.4), rgba(255,255,255,0.05))",
                            border: "1px solid rgba(255,255,255,0.2)",
                            boxShadow: "0 0 12px rgba(255,255,255,0.15)",
                        } })] }), selectedIndex != null && (_jsx("svg", { width: SIZE, height: SIZE, viewBox: `0 0 ${SIZE} ${SIZE}`, className: "absolute inset-0 pointer-events-none", children: _jsx("g", { transform: `translate(${CENTER} ${CENTER})`, children: (() => {
                        const centerDeg = selectedIndex * STEP + TRUE_NORTH_GAP_OFFSET;
                        const rInner = HELM_RADIUS - 34;
                        const rOuter = HELM_RADIUS - 14;
                        const arcWidth = 18;
                        // inner selection (soft)
                        const innerPath = describeArc(0, 0, rInner, centerDeg - STEP / 3, centerDeg + STEP / 3);
                        // outer selection (strong)
                        const outerPath = describeArc(0, 0, rOuter, centerDeg - STEP / 3, centerDeg + STEP / 3);
                        const stroke = moods[selectedIndex].color;
                        return (_jsxs(_Fragment, { children: [_jsx("path", { d: innerPath, stroke: stroke, strokeWidth: selectedIntensity === "inner" ? arcWidth : 10, strokeLinecap: "round", fill: "none", opacity: 0.9 }), _jsx("path", { d: outerPath, stroke: stroke, strokeWidth: selectedIntensity === "outer" ? arcWidth : 10, strokeLinecap: "round", fill: "none", opacity: 0.65 })] }));
                    })() }) }))] }));
}
/** SVG arc helper: polar to path for a center (cx,cy), radius r, start/end in degrees */
function describeArc(cx, cy, r, startAngle, endAngle) {
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArcFlag = Math.abs(endAngle - startAngle) <= 180 ? "0" : "1";
    return [
        "M",
        start.x,
        start.y,
        "A",
        r,
        r,
        0,
        largeArcFlag,
        0,
        end.x,
        end.y,
    ].join(" ");
}
function polarToCartesian(cx, cy, r, angleInDegrees) {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
        x: cx + r * Math.cos(angleInRadians),
        y: cy + r * Math.sin(angleInRadians),
    };
}
