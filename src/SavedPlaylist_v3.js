import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
export default function SavedPlaylists({ onBack }) {
    const [savedPlaylists, setSavedPlaylists] = useState([]);
    const [localMoodMap, setLocalMoodMap] = useState(null);
    const [error, setError] = useState(null);
    // Load playlists from localStorage
    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem("playlistFeedback") || "[]");
        setSavedPlaylists(stored);
    }, []);
    // Load mood map safely via fetch (Vite compatible)
    useEffect(() => {
        fetch("/localMoodMap.json")
            .then((res) => {
            if (!res.ok)
                throw new Error("Failed to load localMoodMap.json");
            return res.json();
        })
            .then((data) => setLocalMoodMap(data))
            .catch((err) => {
            console.error("⚠️ Error loading localMoodMap.json:", err);
            setError("Could not load local mood data.");
        });
    }, []);
    const getColorForSatisfaction = (rating) => {
        if (rating >= 5)
            return "shadow-[0_0_14px_rgba(34,211,238,0.9)] text-cyan-300";
        if (rating >= 4)
            return "shadow-[0_0_10px_rgba(34,211,238,0.7)] text-cyan-400";
        if (rating >= 3)
            return "shadow-[0_0_8px_rgba(255,255,255,0.4)] text-neutral-300";
        if (rating >= 2)
            return "shadow-[0_0_10px_rgba(236,72,153,0.5)] text-pink-400";
        return "shadow-[0_0_12px_rgba(236,72,153,0.8)] text-pink-500";
    };
    return (_jsxs("div", { className: "min-h-screen w-full flex flex-col items-center text-white px-4 py-8", style: {
            background: "radial-gradient(circle at 50% 25%, rgba(40,50,90,0.6), rgba(10,10,25,1) 75%)",
        }, children: [_jsx(motion.h1, { initial: { opacity: 0, y: -10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6 }, className: "text-2xl font-semibold text-cyan-300 mb-2", children: "Saved Playlists" }), _jsx("p", { className: "text-[13px] text-neutral-400 mb-6 text-center", children: "Review your saved journeys, tap to replay, or compare mood progress." }), error && (_jsx("p", { className: "text-sm text-pink-400 mb-4", children: error })), _jsx("div", { className: "w-full max-w-[640px] space-y-4 overflow-y-auto pb-16", children: savedPlaylists.length === 0 ? (_jsx("p", { className: "text-neutral-400 text-center mt-10", children: "No playlists saved yet." })) : (savedPlaylists
                    .slice()
                    .reverse()
                    .map((p, i) => (_jsxs(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.05 }, className: `p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all cursor-pointer ${getColorForSatisfaction(p.satisfaction || 3)}`, onClick: () => console.log("🎧 Replay:", p), children: [_jsxs("div", { className: "flex justify-between items-center mb-2", children: [_jsxs("h2", { className: "text-[15px] font-semibold", children: [p.activity, " \u2192 ", p.desiredMood] }), _jsx("span", { className: "text-[12px] text-neutral-400", children: p.timestamp })] }), _jsxs("p", { className: "text-[13px] text-neutral-300", children: ["Started ", _jsx("span", { className: "text-cyan-300", children: p.currentMood }), " ", "in ", _jsx("span", { className: "text-pink-300", children: p.environment }), " ", "\u2022 ", p.duration, "m \u2022 Discovery ", p.discovery, "%"] }), p.satisfaction && (_jsxs("p", { className: "text-[13px] mt-2", children: ["Satisfaction:", " ", _jsxs("span", { className: "font-semibold", children: [p.satisfaction, "/5", " ", ["😕", "😐", "🙂", "😄", "🤩"][p.satisfaction - 1]] })] })), p.reason?.length > 0 && (_jsx("div", { className: "mt-2 flex flex-wrap gap-2", children: p.reason.map((r, idx) => (_jsx("span", { className: "text-[11px] bg-white/10 px-2 py-1 rounded-full border border-white/10", children: r }, idx))) }))] }, i)))) }), _jsx("div", { className: "fixed bottom-8", children: _jsx(motion.button, { whileTap: { scale: 0.96 }, onClick: onBack, className: "px-5 py-2 rounded-full text-sm bg-white/10 hover:bg-white/20 text-neutral-300 border border-white/10 shadow-[0_0_12px_rgba(255,255,255,0.2)]", children: "\u2190 Back" }) })] }));
}
