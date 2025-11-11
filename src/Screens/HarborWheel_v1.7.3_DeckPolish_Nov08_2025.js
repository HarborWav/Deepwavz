import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 🌊 DeepWavz — HarborWheel_v1.7.3_DeckPolish_Nov08_2025.tsx
// -----------------------------------------------------------------------------
// ⚓️ Deck Polish Build
// • Adds wood bevel depth & metallic rim glow
// • Adds lighting realism (top-left warm light, bottom-right shadow)
// • Adds anchor-lock fade-in after 2s of stillness
// • Enhances LCD hub with refracted glass effect
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Safe overlay update, no routing or dependency changes
// -----------------------------------------------------------------------------
import { useRef, useState, useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
const SPOKES = 8;
const RADIUS = 150;
const WHEEL_SIZE = 400;
export default function HarborWheelDeckPolish() {
    const rotation = useMotionValue(0);
    const [isDragging, setIsDragging] = useState(false);
    const [isAnchored, setIsAnchored] = useState(false);
    const lastRotation = useRef(0);
    const idleTimer = useRef(null);
    // 🔁 Wake-up sway
    useEffect(() => {
        let controls;
        controls = animate(rotation, [0, 5, -5, 0], {
            ease: "easeInOut",
            duration: 6,
            repeat: Infinity,
        });
        return () => controls?.stop();
    }, []);
    // ⚓️ Idle detection (anchor lock)
    useEffect(() => {
        const unsubscribe = rotation.on("change", () => {
            setIsAnchored(false);
            if (idleTimer.current)
                clearTimeout(idleTimer.current);
            idleTimer.current = setTimeout(() => setIsAnchored(true), 2000);
        });
        return () => unsubscribe();
    }, []);
    // 📦 Drag logic
    const handlePointerDown = () => setIsDragging(true);
    const handlePointerUp = () => {
        setIsDragging(false);
        lastRotation.current = rotation.get();
        const snapped = Math.round(lastRotation.current / 45) * 45;
        animate(rotation, snapped, { type: "spring", stiffness: 60, damping: 14 });
    };
    const handlePointerMove = (e) => {
        if (!isDragging)
            return;
        const rect = e.target.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        rotation.set(angle);
    };
    // 🎨 Wood + Brass + Lighting
    const brassRim = "conic-gradient(from 0deg, #c9a34e, #e6d08f, #a77a35, #c9a34e)";
    const woodTexture = "linear-gradient(180deg, #7b4b25 0%, #5a3a1b 100%)";
    const lightOverlay = "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.15), transparent 60%)";
    const pulse = useTransform(rotation, [0, 360], [0.8, 1.15]);
    const glow = useTransform(rotation, [0, 180, 360], ["#0ff", "#5df", "#0ff"]);
    return (_jsxs(motion.div, { className: "absolute inset-0 flex items-center justify-center select-none", style: { width: WHEEL_SIZE, height: WHEEL_SIZE }, onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, children: [_jsx(motion.div, { style: {
                    rotate: rotation,
                    width: WHEEL_SIZE,
                    height: WHEEL_SIZE,
                    borderRadius: "50%",
                    backgroundImage: `${woodTexture}, ${brassRim}, ${lightOverlay}`,
                    backgroundBlendMode: "overlay",
                    boxShadow: "inset 0 3px 6px rgba(255,255,255,0.2), inset 0 -6px 8px rgba(0,0,0,0.4), 0 0 30px rgba(0,0,0,0.6)",
                    position: "relative",
                }, children: [...Array(SPOKES)].map((_, i) => (_jsx("div", { style: {
                        position: "absolute",
                        width: "6px",
                        height: RADIUS,
                        background: "linear-gradient(to bottom, rgba(138,83,36,1), rgba(94,56,22,1))",
                        top: "50%",
                        left: "50%",
                        transformOrigin: "bottom center",
                        transform: `rotate(${(i * 360) / SPOKES}deg) translateY(-50%)`,
                        borderRadius: "3px",
                    } }, i))) }), _jsxs(motion.div, { style: {
                    position: "absolute",
                    width: 120,
                    height: 120,
                    borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(0,255,255,0.25) 0%, rgba(0,100,120,0.08) 80%)",
                    boxShadow: "0 0 40px rgba(0,255,255,0.3), inset 0 0 20px rgba(255,255,255,0.25)",
                    scale: pulse,
                }, children: [_jsx("div", { style: {
                            position: "absolute",
                            inset: 0,
                            borderRadius: "50%",
                            border: "2px solid rgba(200,255,255,0.25)",
                            boxShadow: "inset 0 0 20px rgba(0,255,255,0.15)",
                        } }), _jsx(motion.div, { style: {
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            fontSize: "0.85rem",
                            color: "#c0f7ff",
                            textShadow: "0 0 12px rgba(0,255,255,0.5)",
                        }, children: "\u2693\uFE0F Harbor Helm" }), _jsx(motion.div, { animate: { opacity: isAnchored ? 1 : 0, scale: isAnchored ? 1 : 0.7 }, transition: { duration: 1, ease: "easeOut" }, style: {
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            fontSize: "1.5rem",
                            color: "#7fffd4",
                            textShadow: "0 0 18px rgba(0,255,200,0.7)",
                        }, children: "\u2693\uFE0F" })] })] }));
}
