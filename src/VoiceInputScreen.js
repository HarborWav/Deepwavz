import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// VoiceInputScreen.tsx — Manual start/stop mic test with rich logs
import { useEffect, useRef, useState } from "react";
export default function VoiceInputScreen() {
    const recRef = useRef(null);
    const [supported, setSupported] = useState(true);
    const [listening, setListening] = useState(false);
    const [finalText, setFinalText] = useState("");
    const [interimText, setInterimText] = useState("");
    const [lastErr, setLastErr] = useState("");
    useEffect(() => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
            setSupported(false);
            console.error("❌ SpeechRecognition not supported");
            return;
        }
        const r = new SR();
        r.lang = "en-US";
        r.continuous = true; // keep the session open
        r.interimResults = true; // stream partial words as you speak
        recRef.current = r;
        // verbose event logs to diagnose
        r.onaudiostart = () => console.log("🎧 onaudiostart");
        r.onaudioend = () => console.log("🎧 onaudioend");
        r.onsoundstart = () => console.log("🔊 onsoundstart");
        r.onsoundend = () => console.log("🔊 onsoundend");
        r.onspeechstart = () => console.log("🗣️ onspeechstart");
        r.onspeechend = () => console.log("🗣️ onspeechend");
        r.onstart = () => { console.log("🎤 onstart (session started)"); setListening(true); };
        r.onend = () => { console.log("🛑 onend (session ended)"); setListening(false); };
        r.onresult = (e) => {
            // build interim + final text
            let interim = "";
            let finalChunk = "";
            for (let i = e.resultIndex; i < e.results.length; i++) {
                const res = e.results[i];
                if (res.isFinal) {
                    finalChunk += res[0].transcript;
                }
                else {
                    interim += res[0].transcript;
                }
            }
            if (interim) {
                setInterimText(interim);
                console.log("📝 interim:", interim);
            }
            else {
                setInterimText("");
            }
            if (finalChunk) {
                setFinalText(prev => (prev ? prev + " " : "") + finalChunk.trim());
                console.log("✅ final:", finalChunk.trim());
            }
        };
        r.onnomatch = () => { console.warn("🤷 onnomatch"); };
        r.onerror = (e) => {
            console.error("❌ onerror:", e.error);
            setLastErr(e.error || "unknown");
        };
    }, []);
    const start = () => {
        setLastErr("");
        setFinalText("");
        setInterimText("");
        try {
            recRef.current?.start();
        }
        catch (err) {
            console.error("start() failed (maybe already started):", err);
        }
    };
    const stop = () => {
        try {
            recRef.current?.stop();
        }
        catch { }
    };
    if (!supported) {
        return (_jsx("div", { className: "h-screen flex items-center justify-center bg-gray-900 text-white p-6 text-center", children: _jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold mb-3", children: "SpeechRecognition not supported" }), _jsx("p", { children: "Try Chrome on desktop. Then reload this page." })] }) }));
    }
    return (_jsxs("div", { className: "h-screen flex flex-col items-center justify-center bg-gradient-to-b from-indigo-800 to-blue-700 text-white p-6", children: [_jsx("h1", { className: "text-4xl font-bold mb-4", children: "\uD83C\uDF99 DeepWavz Voice Test" }), _jsxs("div", { className: "flex gap-4 mb-6", children: [_jsx("button", { onClick: start, className: "bg-white text-indigo-700 font-semibold px-5 py-3 rounded-2xl shadow hover:bg-gray-200", children: "Start Listening" }), _jsx("button", { onClick: stop, className: "bg-white/20 border border-white/40 text-white font-semibold px-5 py-3 rounded-2xl hover:bg-white/30", children: "Stop" })] }), _jsxs("div", { className: "w-full max-w-xl bg-indigo-600/60 rounded-xl p-4 mb-3", children: [_jsx("div", { className: "text-sm opacity-80 mb-1", children: "Interim (live):" }), _jsx("div", { className: "min-h-[40px] italic", children: interimText || "—" })] }), _jsxs("div", { className: "w-full max-w-xl bg-indigo-600/60 rounded-xl p-4", children: [_jsx("div", { className: "text-sm opacity-80 mb-1", children: "Final (recognized):" }), _jsx("div", { className: "min-h-[60px]", children: finalText || "—" })] }), lastErr && (_jsxs("div", { className: "mt-4 text-sm bg-red-900/70 px-3 py-2 rounded", children: ["\u26A0\uFE0F Error: ", lastErr] })), _jsx("div", { className: "mt-6 text-xs opacity-80", children: listening ? "Listening…" : "Not listening" })] }));
}
