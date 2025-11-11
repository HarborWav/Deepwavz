import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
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
export default function HarborWheel_CircularLayout() {
    const radius = 150; // distance from center
    const center = 200; // container center position
    return (_jsxs("div", { className: "relative w-[400px] h-[400px] flex items-center justify-center", children: [_jsx("div", { className: "absolute inset-0 rounded-full bg-gradient-to-br from-indigo-800/20 to-cyan-700/10 blur-3xl" }), moods.map((mood, i) => {
                const angle = (i / moods.length) * 2 * Math.PI - Math.PI / 2.75;
                const x = center + radius * Math.cos(angle) - 40;
                const y = center + radius * Math.sin(angle) - 40;
                return (_jsxs(motion.div, { className: "absolute w-20 h-20 flex flex-col items-center justify-center text-center", style: { left: x, top: y }, children: [_jsx("div", { className: "w-16 h-16 rounded-full shadow-lg", style: { backgroundColor: mood.color } }), _jsx("div", { className: "mt-1 text-white text-sm font-semibold whitespace-nowrap", children: mood.name })] }, mood.name));
            }), _jsx("p", { className: "absolute bottom-4 text-white/60 text-sm tracking-wide", children: "\u2693 Harbor Wheel Base Render \u2014 v1.6.1 (Locked Text)" })] }));
}
