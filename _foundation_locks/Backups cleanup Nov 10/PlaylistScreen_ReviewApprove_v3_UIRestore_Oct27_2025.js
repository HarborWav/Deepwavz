import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 🎧 PlaylistScreen_ReviewApprove_v3_UIRestore_Oct27_2025.tsx
// ---------------------------------------------------------------------------
// ✅ Foundation: v2_RemixVisualFix (Stable NavBuild + Remix + Flip logic)
// ✅ Restores header, gold gradient buttons, genre chips, dropdown placement
// ✅ Retains functional remix cycle and note color flip behavior
// ✅ Aligns to DeepWavz Navigation & Color Protocol (Oct 23 2025)
// ---------------------------------------------------------------------------
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { buildPlaylist, remixRejectedTracks, } from "@/Foundations/playlistBuilder_v2_ProtocolStable_v2_5";
export default function PlaylistScreen_ReviewApprove_v3_UIRestore() {
    const navigate = useNavigate();
    const location = useLocation();
    const [playlist, setPlaylist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [remixing, setRemixing] = useState(false);
    const [selectedTracks, setSelectedTracks] = useState([]);
    const [journey, setJourney] = useState(null);
    const [genres, setGenres] = useState([]);
    // 🧭 Load journey + genre state
    useEffect(() => {
        const storedJourney = JSON.parse(localStorage.getItem("dw_current_journey") || "null") || null;
        const activeGenres = location.state?.genres ||
            JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");
        setJourney(storedJourney);
        setGenres(activeGenres);
    }, [location.state]);
    // 🎶 Build playlist
    useEffect(() => {
        if (!journey || !genres)
            return;
        (async () => {
            console.log("🚀 Building playlist with genres:", genres);
            setLoading(true);
            const list = await buildPlaylist({
                ...journey,
                selectedGenres: genres,
            });
            setPlaylist(list || []);
            setLoading(false);
        })();
    }, [journey, genres]);
    // 🌀 Handle remix (replace flipped songs)
    const handleRemix = async () => {
        if (!journey)
            return;
        setRemixing(true);
        const remixed = await remixRejectedTracks(journey, playlist, selectedTracks);
        setPlaylist(remixed);
        setSelectedTracks([]);
        setRemixing(false);
    };
    // 🎚️ Toggle track flip
    const toggleTrack = (index) => {
        setSelectedTracks((prev) => prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]);
    };
    // 🎨 Button style helpers
    const goldGradient = "bg-gradient-to-r from-yellow-600 via-yellow-500 to-yellow-400 hover:from-yellow-500 hover:to-yellow-300 text-white";
    const cyanButton = "bg-cyan-700 hover:bg-cyan-600 text-white border border-cyan-400";
    return (_jsx("div", { className: "min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col", children: _jsxs("div", { className: "max-w-5xl mx-auto px-4 py-6 flex-grow", children: [_jsxs("div", { className: "flex items-center justify-between mb-6", children: [_jsx("button", { onClick: () => navigate("/journey-setup"), className: `px-5 py-2 rounded-full text-sm font-semibold shadow-md ${goldGradient}`, children: "\u293A Back to Setup" }), _jsx("h1", { className: "text-2xl font-bold text-cyan-300 text-center flex-1", children: "Review Playlist" }), _jsx("button", { onClick: () => navigate("/now-playing"), className: `px-5 py-2 rounded-full text-sm font-semibold shadow-md ${goldGradient}`, children: "Continue Journey" })] }), _jsx("div", { className: "flex flex-wrap gap-2 justify-center mb-6", children: genres.length > 0 ? (genres.map((g) => (_jsx("span", { className: "px-3 py-1.5 rounded-full text-xs border border-cyan-400 bg-cyan-800/40", children: g }, g)))) : (_jsx("p", { className: "text-sm text-neutral-400", children: "No genres selected \u2014 using full library" })) }), loading ? (_jsx("p", { className: "text-center text-neutral-400 mt-10", children: "Generating playlist..." })) : playlist.length === 0 ? (_jsx("p", { className: "text-center text-pink-400 mt-10", children: "No songs found for this journey." })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-4", children: playlist.map((track, idx) => {
                                const flipped = selectedTracks.includes(idx);
                                return (_jsxs("div", { className: `relative rounded-xl border p-4 transition transform ${flipped
                                        ? "rotate-y-180 bg-pink-900/40 border-pink-400"
                                        : "bg-white/5 border-white/10 hover:bg-white/10"}`, onClick: () => toggleTrack(idx), children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-sm", children: track.title }), _jsxs("p", { className: "text-xs text-neutral-400", children: [track.artist, " \u2022 ", track.album] })] }), _jsxs("div", { className: "text-right", children: [_jsx("div", { className: "text-[11px] text-cyan-300", children: track.genre || "Unknown" }), _jsxs("div", { className: "text-[10px] text-neutral-400", children: [Math.round((track.duration || 0) / 60), "m"] })] })] }), flipped && (_jsx("div", { className: "absolute inset-0 bg-pink-600/30 rounded-xl backdrop-blur-[1px] flex items-center justify-center", children: _jsx("span", { className: "text-pink-200 text-sm font-semibold", children: "Marked for Remix" }) }))] }, `${track.artist}-${track.title}-${idx}`));
                            }) }), selectedTracks.length > 0 && (_jsx("div", { className: "flex justify-center mt-8", children: _jsx("button", { onClick: handleRemix, disabled: remixing, className: `px-6 py-3 rounded-full font-semibold text-sm shadow-lg transition ${remixing
                                    ? "bg-white/10 text-gray-400"
                                    : cyanButton + " animate-pulse"}`, children: remixing ? "Remixing…" : "Remix Selected Tracks" }) }))] }))] }) }));
}
