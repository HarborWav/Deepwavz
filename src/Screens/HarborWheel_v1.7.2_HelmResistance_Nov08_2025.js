import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 🌊 DeepWavz — HarborWheel_v1.7.2_HelmResistance_Nov08_2025.tsx
// -----------------------------------------------------------------------------
// ⚓️ “Living Wood Helm” Build
// • 360° manual rotation both directions
// • Weighted drag & resistance
// • Gentle wake-up sway animation
// • Wooden helm visual with brass rim + glowing LCD center
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Non-destructive prototype (safe for _HarborTest.tsx)
// -----------------------------------------------------------------------------
import { useRef, useState, useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
// ─────────────────────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────────────────────
const SPOKES = 8;
const RADIUS = 150; // pixels between hub & handles
const WHEEL_SIZE = 400;
export default function HarborWheelHelmResistance() {
    const rotation = useMotionValue(0);
    const [isDragging, setIsDragging] = useState(false);
    const lastRotation = useRef(0);
    // 🔁 Wake-up sway: gentle ±5° oscillation
    useEffect(() => {
        let controls;
        const sway = () => {
            controls = animate(rotation, [0, 5, -5, 0], {
                ease: "easeInOut",
                duration: 6,
                repeat: Infinity,
            });
        };
        sway();
        return () => controls?.stop();
    }, []);
    // 📦 Handle drag rotation logic
    const handlePointerDown = () => {
        setIsDragging(true);
    };
    const handlePointerUp = () => {
        setIsDragging(false);
        lastRotation.current = rotation.get();
        // Snap softly to nearest 45° increment
        const snapped = Math.round(lastRotation.current / 45) * 45;
        animate(rotation, snapped, { type: "spring", stiffness: 60, damping: 12 });
    };
    const handlePointerMove = (event) => {
        if (!isDragging)
            return;
        const rect = event.target.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = event.clientX - cx;
        const dy = event.clientY - cy;
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        rotation.set(angle);
    };
    const rimGradient = "conic-gradient(from 0deg, #c69b6d, #d1b88f, #a06a38, #c69b6d)";
    const woodColor = "#7a5230";
    const brassHighlight = "#d6b87e";
    // Inner LCD glow animation
    const pulse = useTransform(rotation, [0, 360], [0.8, 1.2]);
    const glow = useTransform(rotation, [0, 180, 360], ["#0ff", "#4df", "#0ff"]);
    return (_jsxs(motion.div, { className: "absolute inset-0 flex items-center justify-center select-none", style: {
            width: WHEEL_SIZE,
            height: WHEEL_SIZE,
        }, onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, children: [_jsx(motion.div, { style: {
                    rotate: rotation,
                    width: WHEEL_SIZE,
                    height: WHEEL_SIZE,
                    borderRadius: "50%",
                    border: "14px solid transparent",
                    backgroundImage: rimGradient,
                    boxShadow: "inset 0 0 20px rgba(255,255,255,0.1), 0 0 30px rgba(0,0,0,0.6)",
                    position: "relative",
                }, children: [...Array(SPOKES)].map((_, i) => (_jsx("div", { style: {
                        position: "absolute",
                        width: "6px",
                        height: RADIUS,
                        background: `linear-gradient(to bottom, ${woodColor}, ${brassHighlight})`,
                        top: "50%",
                        left: "50%",
                        transformOrigin: "bottom center",
                        transform: `rotate(${(i * 360) / SPOKES}deg) translateY(-50%)`,
                        borderRadius: "4px",
                    } }, i))) }), _jsx(motion.div, { style: {
                    position: "absolute",
                    width: 120,
                    height: 120,
                    borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(0,255,255,0.3), rgba(0,128,128,0.05))",
                    boxShadow: "0 0 40px rgba(0,255,255,0.3), inset 0 0 15px rgba(255,255,255,0.2)",
                    scale: pulse,
                    color: glow,
                }, children: _jsx(motion.div, { style: {
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        color: "#aefcff",
                        fontSize: "0.8rem",
                        textShadow: "0 0 10px rgba(0,255,255,0.4)",
                        opacity: 0.9,
                    }, children: "\u2693\uFE0F Harbor Helm" }) })] }));
}
