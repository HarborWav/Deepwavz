import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
export default function EmotionActivitySelection() {
    const emotions = [
        "Stressed",
        "Anxious",
        "Tense",
        "Relaxed",
        "Calm",
        "Peaceful",
        "Motivated",
        "Energized",
        "Joyful",
        "Sleepy",
    ];
    const activities = [
        "Home",
        "Office",
        "Commute",
        "Gym",
        "Outdoors",
        "Camping",
        "Bed",
    ];
    const [currentEmotion, setCurrentEmotion] = useState("Stressed");
    const [desiredEmotion, setDesiredEmotion] = useState("Calm");
    const [activity, setActivity] = useState("Home");
    // Handle selections for wheel scroll clicks
    const handleSelect = (setter, value) => {
        setter(value);
    };
    return (_jsxs("div", { className: "flex flex-col items-center justify-center space-y-10", children: [_jsxs("div", { className: "rounded-xl bg-gradient-to-b from-slate-800 to-slate-900 shadow-inner p-6 w-72 h-40 text-center border border-slate-700", children: [_jsx("h2", { className: "text-sm text-gray-300 mb-3", children: "Current Emotion" }), _jsx("div", { className: "overflow-y-auto h-24 no-scrollbar", children: emotions.map((emotion) => (_jsx("div", { onClick: () => handleSelect(setCurrentEmotion, emotion), className: `py-1 text-base cursor-pointer ${currentEmotion === emotion
                                ? "text-cyan-400 font-semibold"
                                : "text-slate-400"}`, children: emotion }, emotion))) })] }), _jsxs("div", { className: "rounded-xl bg-gradient-to-b from-slate-800 to-slate-900 shadow-inner p-6 w-72 h-40 text-center border border-slate-700", children: [_jsx("h2", { className: "text-sm text-gray-300 mb-3", children: "Desired Emotion" }), _jsx("div", { className: "overflow-y-auto h-24 no-scrollbar", children: emotions.map((emotion) => (_jsx("div", { onClick: () => handleSelect(setDesiredEmotion, emotion), className: `py-1 text-base cursor-pointer ${desiredEmotion === emotion
                                ? "text-cyan-400 font-semibold"
                                : "text-slate-400"}`, children: emotion }, emotion))) })] }), _jsxs("div", { className: "rounded-xl bg-gradient-to-b from-slate-800 to-slate-900 shadow-inner p-6 w-72 h-40 text-center border border-slate-700", children: [_jsx("h2", { className: "text-sm text-gray-300 mb-3", children: "Activity" }), _jsx("div", { className: "overflow-y-auto h-24 no-scrollbar", children: activities.map((act) => (_jsx("div", { onClick: () => handleSelect(setActivity, act), className: `py-1 text-base cursor-pointer ${activity === act
                                ? "text-cyan-400 font-semibold"
                                : "text-slate-400"}`, children: act }, act))) })] })] }));
}
