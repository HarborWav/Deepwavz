import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// FeedbackScreen_vFinalProtocol_Rev2.tsx
// Date: Oct 17 2025
// ✅ Restored and finalized per Starfleet protocol
// ✅ Auto-saves feedback on any navigation (Main, Journeys, Revisit)
// ✅ Renamed: Back -> Return to Main
// ✅ Preserved: slider + binary buttons + reflection box + transitions
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
export default function FeedbackScreen({ onReturnToMain, onRevisitLastJourney, onSavedPlaylists, }) {
    const [moodMatch, setMoodMatch] = useState(50);
    const [resonated, setResonated] = useState(null);
    const [comment, setComment] = useState("");
    const saveFeedback = () => {
        const feedback = { moodMatch, resonated, comment, timestamp: new Date().toISOString() };
        localStorage.setItem("deepwavzFeedback", JSON.stringify(feedback));
        console.log("🧠 Feedback saved:", feedback);
    };
    const handleNavigate = (callback) => {
        saveFeedback();
        setTimeout(callback, 200); // slight delay for smooth transition
    };
    return (_jsx(AnimatePresence, { children: _jsxs(motion.div, { className: "flex flex-col items-center justify-center h-screen text-white bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-8", initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 1.2 }, children: [_jsx("h1", { className: "text-3xl font-bold text-center text-cyan-300 mb-3", children: "Reflect on Your Journey" }), _jsx("p", { className: "text-gray-300 text-center mb-6 max-w-lg", children: "Help DeepWavz fine-tune your future playlists by sharing how this journey resonated with you." }), _jsxs("div", { className: "w-full max-w-md mb-8", children: [_jsx("p", { className: "text-center text-sm text-gray-400 mb-2", children: "How close did this playlist bring you to your desired mood?" }), _jsx("input", { type: "range", min: 0, max: 100, value: moodMatch, onChange: (e) => setMoodMatch(Number(e.target.value)), className: "w-full accent-pink-400" }), _jsxs("div", { className: "flex justify-between text-xs text-gray-500 mt-1", children: [_jsx("span", { children: "Didn\u2019t quite reach it" }), _jsx("span", { children: "Perfect match" })] })] }), _jsxs("div", { className: "mb-8 text-center", children: [_jsx("p", { className: "text-md mb-3 text-gray-300", children: "How did the music feel overall?" }), _jsxs("div", { className: "flex justify-center gap-4", children: [_jsx("button", { className: `px-6 py-3 rounded-full border-2 flex items-center gap-2 transition-all ${resonated === "yes"
                                        ? "border-cyan-400 bg-cyan-600 text-white"
                                        : "border-gray-500 hover:border-cyan-400"}`, onClick: () => setResonated("yes"), children: "\uD83C\uDFB5 It Resonated" }), _jsx("button", { className: `px-6 py-3 rounded-full border-2 flex items-center gap-2 transition-all ${resonated === "no"
                                        ? "border-amber-400 bg-amber-600 text-white"
                                        : "border-gray-500 hover:border-amber-400"}`, onClick: () => setResonated("no"), children: "\uD83C\uDFA7 Improve Journey" })] })] }), _jsxs("div", { className: "flex flex-col items-center mb-10 w-full max-w-md", children: [_jsx("p", { className: "text-pink-300 mb-2 text-sm font-medium", children: "Want to help more?" }), _jsx("textarea", { placeholder: "Example: Needed a calmer ending...", className: "w-full h-24 rounded-xl bg-slate-800 text-gray-200 p-4 text-sm border border-slate-600 focus:outline-none focus:ring-2 focus:ring-pink-400 transition", value: comment, onChange: (e) => setComment(e.target.value) })] }), _jsxs("div", { className: "flex flex-wrap justify-center gap-4", children: [_jsx("button", { onClick: () => handleNavigate(onReturnToMain), className: "bg-gray-800 hover:bg-gray-700 px-6 py-3 rounded-full text-gray-200 transition", children: "\u2934 Return to Main" }), _jsx("button", { onClick: saveFeedback, className: "bg-pink-600 hover:bg-pink-700 px-6 py-3 rounded-full text-white shadow-lg transition", children: "\uD83D\uDCBE Save Feedback" }), _jsx("button", { onClick: () => handleNavigate(onSavedPlaylists), className: "bg-blue-700 hover:bg-blue-800 px-6 py-3 rounded-full text-white shadow-lg transition", children: "\uD83D\uDCDC View My Journeys" }), _jsx("button", { onClick: () => handleNavigate(onRevisitLastJourney), className: "bg-cyan-600 hover:bg-cyan-700 px-6 py-3 rounded-full text-white shadow-lg transition", children: "\uD83C\uDF00 Revisit Last Journey" })] }), _jsx("p", { className: "text-xs text-gray-500 mt-6 max-w-md text-center", children: "Your feedback helps DeepWavz learn how to better match your mood and music \u2014 thank you for being part of the flow." })] }) }));
}
