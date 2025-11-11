import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 🎧 AudioTestHarness.tsx — Minimal music playback diagnostic
// Purpose: Isolate audio codec + filePath issues (Oct 31 2025)
import { useEffect, useState, useRef } from "react";
export default function AudioTestHarness() {
    const [tracks, setTracks] = useState([]);
    const [current, setCurrent] = useState(null);
    const [status, setStatus] = useState("");
    const audioRef = useRef(null);
    useEffect(() => {
        fetch("/localMusicLibrary.json")
            .then((res) => res.json())
            .then((data) => {
            // only show first 20 tracks to keep simple
            setTracks(data.slice(0, 20));
            console.log("🎵 Loaded tracks:", data.length);
        })
            .catch((err) => console.error("❌ Error loading JSON:", err));
    }, []);
    const playTrack = async (track) => {
        const a = audioRef.current;
        if (!a)
            return;
        const path = track.filePath;
        if (!path) {
            setStatus("⚠️ No filePath");
            return;
        }
        const url = path.startsWith("/") ? path : `/${path}`;
        console.log("▶️ Attempting:", url);
        setStatus(`Loading ${track.title}...`);
        a.src = url;
        a.load();
        a.oncanplay = async () => {
            try {
                await a.play();
                setStatus(`✅ Playing ${track.title}`);
            }
            catch (e) {
                setStatus(`❌ play() rejected: ${e?.name || e}`);
            }
        };
        a.onerror = () => {
            console.warn("Audio error for", url, a.error);
            setStatus(`❌ Cannot play: ${a.error?.code} ${a.error?.message || ""}`);
        };
        setCurrent(track);
    };
    return (_jsxs("div", { className: "min-h-screen bg-slate-950 text-white p-6", children: [_jsx("h1", { className: "text-2xl font-bold mb-4 text-cyan-300", children: "\uD83C\uDFA7 DeepWavz Audio Test Harness" }), _jsxs("p", { className: "text-sm text-gray-400 mb-4", children: ["Select a track to test raw playback directly from ", _jsx("code", { children: "public/audio/" }), "."] }), _jsx("div", { className: "space-y-2", children: tracks.map((t, i) => (_jsxs("button", { onClick: () => playTrack(t), className: "w-full text-left px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10", children: [_jsx("div", { className: "font-medium", children: t.title }), _jsx("div", { className: "text-sm text-gray-400", children: t.artist })] }, i))) }), _jsx("div", { className: "mt-6 text-sm text-amber-300", children: status }), _jsx("audio", { ref: audioRef, controls: true, className: "mt-4 w-full" })] }));
}
