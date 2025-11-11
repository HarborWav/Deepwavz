import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 🌊 DeepwavzUI.tsx — Stable_UI_GoldContinue_Reboot_Oct23_2025 + RenderCheck
// ✅ Restores router-based navigation (no internal screen swap)
// ✅ “Continue Journey” saves journey & navigates to /playlist
// ✅ Retains mic logic, wheels, sliders, and color standards
// ✅ Adds bottom indicator <p> to confirm visible render
console.log("🚀 DeepwavzUI (GoldContinue) loaded successfully");
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
const moods = [
    "Happy", "Sad", "Excited", "Calm", "Relaxed", "Anxious",
    "Focused", "Tired", "Motivated", "Inspired", "Neutral", "Romantic"
];
const environments = [
    "Home", "Office", "Gym", "Outdoors", "In Bed", "Car", "Airport",
    "Beach", "Cafe", "Commute", "Studio"
];
const activities = [
    "Meditating", "Working Out", "Walking", "Reading", "Cooking",
    "Studying", "Relaxing", "Sleeping", "Running"
];
export default function DeepwavzUI() {
    const navigate = useNavigate();
    const [currentMood, setCurrentMood] = useState("Neutral");
    const [desiredMood, setDesiredMood] = useState("Calm");
    const [environment, setEnvironment] = useState("Home");
    const [activity, setActivity] = useState("Meditating");
    const [duration, setDuration] = useState(30);
    const [discovery, setDiscovery] = useState(50);
    const [sourceMode, setSourceMode] = useState("streaming");
    const [listening, setListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const recognitionRef = useRef(null);
    const silenceTimer = useRef(null);
    const [paused, setPaused] = useState(false);
    // 🎤 Setup speech recognition
    useEffect(() => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
            console.warn("SpeechRecognition not supported");
            return;
        }
        const r = new SR();
        r.continuous = true;
        r.interimResults = true;
        r.lang = "en-US";
        r.onstart = () => setListening(true);
        r.onend = () => setListening(false);
        r.onerror = (e) => console.error("Speech error:", e.error);
        r.onresult = (e) => {
            const text = Array.from(e.results)
                .map((res) => res[0]?.transcript ?? "")
                .join(" ");
            setTranscript(text);
            parseSpeech(text);
            if (silenceTimer.current)
                clearTimeout(silenceTimer.current);
            silenceTimer.current = setTimeout(() => r.stop(), 30000);
        };
        recognitionRef.current = r;
    }, []);
    // 🧭 Bridge — Keep library genres persistent between screens
    useEffect(() => {
        try {
            const saved = localStorage.getItem("dw_library_selectedGenres");
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    console.log("🌊 Deepwavz Bridge: found saved genres:", parsed);
                }
                else {
                    console.log("🌊 Deepwavz Bridge: no saved genres or empty array.");
                }
            }
            else {
                console.log("🌊 Deepwavz Bridge: no localStorage key found yet.");
            }
        }
        catch (err) {
            console.warn("⚠️ Deepwavz Bridge parse error:", err);
        }
    }, []);
    const toggleMic = () => {
        const r = recognitionRef.current;
        if (!r)
            return;
        try {
            if (listening)
                r.stop();
            else
                r.start();
        }
        catch (err) {
            console.error("Speech start error:", err);
        }
    };
    const parseSpeech = (text) => {
        if (paused)
            return;
        let t = text.toLowerCase().trim();
        t = t.replace(/sonora|hey sonora|ok sonora|please|can you|now|would you/g, "").trim();
        if (/\b(i('|’)ve )?changed my mind\b/.test(t) || /\bchange my mind\b/.test(t)) {
            setPaused(true);
            setTimeout(() => setPaused(false), 1000);
            return;
        }
        const curMatch = t.match(/\bi am\s+([a-z\s]+)\b/);
        if (curMatch) {
            const seg = curMatch[1];
            const mood = moods.find((m) => seg.includes(m.toLowerCase()));
            if (mood)
                setCurrentMood(mood);
        }
        const desMatch = t.match(/\b(i want to be|i want be|i’d like to be|make me|help me be|i need to be|want to feel)\s+([a-z\s]+)\b/);
        if (desMatch) {
            const seg = desMatch[2];
            const mood = moods.find((m) => seg.includes(m.toLowerCase()));
            if (mood)
                setDesiredMood(mood);
        }
        const env = environments.find((e) => t.includes(e.toLowerCase()));
        if (env)
            setEnvironment(env);
        const act = activities.find((a) => t.includes(a.toLowerCase()));
        if (act)
            setActivity(act);
    };
    // ---------- Main UI ----------
    return (_jsx("div", { className: "min-h-screen w-full flex flex-col items-center justify-between overflow-hidden bg-[#0a0b16] text-white px-4 py-6", children: _jsxs("div", { className: "max-w-[480px] w-full flex flex-col items-center gap-4", children: [_jsx("div", { className: "sticky top-0 z-20 flex justify-center py-2 backdrop-blur-sm bg-black/20", children: _jsx("button", { onClick: toggleMic, title: listening ? "Stop Listening" : "Tap to Speak", className: `w-14 h-14 rounded-full flex items-center justify-center transition-all ${listening
                            ? "bg-cyan-500 shadow-[0_0_18px_rgba(34,211,238,0.75)]"
                            : "bg-cyan-600 hover:shadow-[0_0_16px_rgba(34,211,238,0.6)]"}`, children: "\uD83C\uDF99\uFE0F" }) }), _jsxs("div", { className: "flex flex-col items-center mt-2 mb-1", children: [_jsx("h1", { className: "text-2xl font-semibold text-cyan-300", children: "Speak Your Journey" }), _jsx("p", { className: "text-[12px] text-neutral-300 mt-[1px] text-center", children: "Tap the mic, then speak \u2014 or use the selectors below." }), _jsx("p", { className: "text-[11px] text-neutral-400 mt-1 h-4 text-center", children: listening ? transcript : "" })] }), _jsxs("div", { className: "w-full max-w-[780px] mx-auto px-4 mt-0 space-y-2", children: [_jsx(SelectorRow, { title: "Current Mood", options: moods, selected: currentMood, onSelect: setCurrentMood, activeColor: "pink" }), _jsx(SelectorRow, { title: "Desired Mood", options: moods, selected: desiredMood, onSelect: setDesiredMood, activeColor: "cyan" }), _jsx(SelectorRow, { title: "Environment", options: environments, selected: environment, onSelect: setEnvironment, activeColor: "pink" }), _jsx(SelectorRow, { title: "Activity", options: activities, selected: activity, onSelect: setActivity, activeColor: "cyan" })] }), _jsxs("div", { className: "mt-5 grid grid-cols-[auto_1fr_auto] gap-x-4 items-start justify-items-center w-full max-w-[860px] px-4 flex-grow", children: [_jsx(Slider, { label: "Duration", value: duration, setValue: setDuration, color: "cyan" }), _jsxs("div", { className: "flex flex-col items-center gap-6", children: [_jsx(Wheel, { topLabel: "Current", topValue: currentMood, bottomLabel: "Desired", bottomValue: desiredMood, color1: "pink", color2: "cyan" }), _jsx(Wheel, { topLabel: "Environment", topValue: environment, bottomLabel: "Activity", bottomValue: activity, color1: "pink", color2: "cyan" })] }), _jsx(Slider, { label: "Discovery", value: discovery, setValue: setDiscovery, color: "pink" })] }), _jsxs("div", { className: "mt-4 grid grid-cols-[auto_1fr_auto] items-center w-full max-w-[860px] px-6", children: [_jsx(SourceButton, { label: "My Library", mode: "local", active: sourceMode, setMode: setSourceMode, icon: "\uD83C\uDFB5" }), _jsx("div", {}), _jsx(SourceButton, { label: "Streaming", mode: "streaming", active: sourceMode, setMode: setSourceMode, icon: "\uD83C\uDF10" })] }), _jsxs("div", { className: "flex flex-col items-center justify-center mt-6 pb-[10vh]", children: [_jsxs("div", { className: "flex gap-3", children: [_jsx("button", { onClick: () => {
                                        const journey = {
                                            currentMood,
                                            desiredMood,
                                            environment,
                                            activity,
                                            duration,
                                            discovery,
                                            sourceMode,
                                        };
                                        localStorage.setItem("dw_current_journey", JSON.stringify(journey));
                                        const storedGenres = JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");
                                        navigate("/playlist", { state: { selectedGenres: storedGenres } });
                                    }, className: "px-6 py-2 rounded-full text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-white transition-all shadow-[0_0_14px_rgba(255,193,7,0.4)] border border-amber-300", children: "Continue Journey" }), _jsx("button", { onClick: () => navigate("/music-library"), className: "px-5 py-2 rounded-full text-sm font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg transition", children: "Go To Music Library" })] }), _jsx("p", { className: "text-[10px] text-neutral-400 text-center max-w-[340px] leading-tight mt-3", children: "Tip: Tap the mic to speak (auto-stops after 30s of silence), or tap chips to set your journey." }), _jsx("p", { className: "text-sm text-cyan-300 mt-6", children: "DeepwavzUI screen rendering \u2705" })] })] }) }));
}
// ---------- Subcomponents ----------
function SelectorRow({ title, options, selected, onSelect, activeColor }) {
    return (_jsxs("div", { children: [_jsx("p", { className: "text-xs font-semibold mb-1", children: title }), _jsx("div", { className: "flex gap-2 overflow-x-auto px-1 py-1.5 rounded-md bg-white/5", children: options.map((opt) => (_jsx("button", { onClick: () => onSelect(opt), className: `px-3 py-1.5 rounded-full text-xs ${selected === opt
                        ? activeColor === "pink"
                            ? "bg-pink-600 text-white"
                            : "bg-cyan-600 text-white"
                        : "bg-white/10 text-neutral-300 hover:bg-white/15"}`, children: opt }, opt))) })] }));
}
function Slider({ label, value, setValue, color }) {
    return (_jsxs("div", { className: "flex flex-col items-center translate-y-3", children: [_jsx("p", { className: `text-[11px] mb-1 ${color === "pink" ? "text-pink-200" : "text-cyan-200"}`, children: label }), _jsx("input", { type: "range", min: label === "Duration" ? 5 : 0, max: label === "Duration" ? 180 : 100, step: label === "Duration" ? 5 : 5, value: value, onChange: (e) => setValue(Number(e.target.value)), className: color === "pink" ? "accent-pink-400" : "accent-cyan-400", style: {
                    writingMode: "vertical-lr",
                    direction: "rtl",
                    width: "14px",
                    height: "320px",
                    background: "linear-gradient(180deg,#ffffff24,#ffffff24)",
                    borderRadius: "999px",
                    cursor: "pointer",
                } }), _jsx("p", { className: "text-[11px] mt-1", children: label === "Duration" ? `${value}m` : `${value}%` })] }));
}
function Wheel({ topLabel, topValue, bottomLabel, bottomValue, color1, color2 }) {
    const grad = color1 === "pink" ? "from-pink-500 to-cyan-500" : "from-cyan-500 to-pink-500";
    const topAccent = color1 === "pink" ? "text-pink-400" : "text-cyan-400";
    const bottomAccent = color2 === "pink" ? "text-pink-400" : "text-cyan-400";
    return (_jsxs("div", { className: "flex flex-col items-center", children: [_jsx("div", { className: `relative w-[180px] h-[180px] rounded-full p-[3px] bg-gradient-to-r ${grad}`, children: _jsxs("div", { className: "w-full h-full rounded-full bg-black/80 border border-white/10 flex flex-col items-center justify-center", children: [_jsx("p", { className: "text-[11px] text-neutral-300", children: topLabel }), _jsx("p", { className: `text-lg font-semibold ${topAccent}`, children: topValue }), _jsx("p", { className: "text-[11px] text-neutral-300 mt-1", children: bottomLabel }), _jsx("p", { className: `text-lg font-semibold ${bottomAccent}`, children: bottomValue })] }) }), _jsxs("p", { className: "text-[11px] text-neutral-400 mt-2", children: [topLabel, " \u2192 ", bottomLabel] })] }));
}
function SourceButton({ label, mode, active, setMode, icon }) {
    const isActive = active === mode;
    return (_jsxs("button", { onClick: () => setMode(mode), className: `flex items-center gap-2 text-xs px-4 py-2 rounded-full font-semibold transition-all border ${isActive
            ? "bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_16px_rgba(34,211,238,0.5)] border-cyan-400"
            : "bg-white/10 text-neutral-300 hover:bg-white/20 border-white/10"}`, children: [_jsx("span", { className: "text-base", children: icon }), _jsx("span", { children: label })] }));
}
