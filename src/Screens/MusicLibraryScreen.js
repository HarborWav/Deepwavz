import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 🌊 DeepWavz — MusicLibraryScreen_v12D_SeasonalRevealFix_Nov07_2025.tsx
// -----------------------------------------------------------------------------
// ✅ Derived from v12C_SeasonalFilterRestore_Nov07_2025
// ✅ Fixes seasonal toggle to correctly *show* holiday/Christmas tracks when on
// ✅ Keeps all non-musical/spoken content excluded
// ✅ Non-destructive Huber Protocol merge — only seasonalFiltered logic changed
// -----------------------------------------------------------------------------
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildPlaylist } from "@/Foundations/playlistBuilder_active";
const STORAGE_KEY = "dw_library_userSelections";
const HANDOFF_KEY = "dw_current_selection";
const DRYDOCK_KEY = "dw_drydocked";
const PLAYCOUNT_KEY = "dw_playcounts";
const RATINGS_KEY = "dw_ratings";
// -----------------------------------------------------------------------------
// 🧊 Seasonal + Non-Musical Exclusion Logic
// -----------------------------------------------------------------------------
const SEASONAL_HIDDEN = [
    // 🎄 Seasonal / Holiday
    "christmas",
    "holiday",
    "halloween",
    "easter",
    "valentine",
    "xmas",
    "winter",
    "snow",
    "noel",
    "yuletide",
    // 🗣️ Non-musical / Spoken
    "books & spoken",
    "spoken",
    "audiobook",
    "podcast",
    "news",
];
const GENRE_MAP = {
    "alt. rock": "Rock",
    "alternative & punk": "Rock",
    alternative: "Rock",
    "boogie rock": "Rock",
    grunge: "Rock",
    "hard rock": "Rock",
    "southern rock": "Rock",
    rock: "Rock",
    "classic rock": "Classic Rock",
    pop: "Pop / Electronic",
    "pop / electronic": "Pop / Electronic",
    electronic: "Pop / Electronic",
    edm: "Pop / Electronic",
    dance: "Pop / Electronic",
    synthpop: "Pop / Electronic",
    "easy listening": "Easy Listening",
    "new age": "New Age",
    classical: "Classical / Score",
    soundtrack: "Classical / Score",
    score: "Classical / Score",
    "hip hop": "Hip Hop / R&B",
    "hip-hop": "Hip Hop / R&B",
    hiphop: "Hip Hop / R&B",
    rap: "Hip Hop / R&B",
    "r&b": "Hip Hop / R&B",
    rnb: "Hip Hop / R&B",
    country: "Folk / Country",
    folk: "Folk / Country",
    acoustic: "Folk / Country",
    jazz: "Jazz / Blues",
    blues: "Jazz / Blues",
    metal: "Metal",
    reggae: "World / Reggae",
    "nhac anh": "World / Reggae",
    "books & spoken": "Other",
    spoken: "Other",
    audiobook: "Other",
    podcast: "Other",
    news: "Other",
    holiday: "Other",
    genre: "Other",
    unknown: "Other",
    other: "Other",
};
function normalizeGenre(raw) {
    const key = (raw || "Other").trim().toLowerCase();
    return GENRE_MAP[key] || (raw ? capitalizeFirst(raw) : "Other");
}
function capitalizeFirst(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
function trackKey(t) {
    return t.filePath || `${t.title || "?"}__${t.artist || "?"}__${t.album || "?"}`;
}
// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export default function MusicLibraryScreen() {
    const navigate = useNavigate();
    const [tracks, setTracks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [includeSeasonal, setIncludeSeasonal] = useState(false);
    const [sel, setSel] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
            return {
                genres: saved.genres || [],
                artists: saved.artists || [],
                decades: saved.decades || [],
                tracks: saved.tracks || [],
            };
        }
        catch {
            return { genres: [], artists: [], decades: [], tracks: [] };
        }
    });
    const [mode, setMode] = useState("genre");
    const [playCounts, setPlayCounts] = useState({});
    const [ratings, setRatings] = useState({});
    const [dryDocked, setDryDocked] = useState(new Set());
    // ─────────────────────────────────────────────────────────────────────────────
    // Load library & local data
    // ─────────────────────────────────────────────────────────────────────────────
    useEffect(() => {
        (async () => {
            try {
                const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
                const data = await res.json();
                const norm = (data || []).map((t) => ({
                    title: t.title ?? "Unknown Title",
                    artist: t.artist ?? "Unknown Artist",
                    album: t.album ?? "Unknown Album",
                    genre: normalizeGenre(t.genre || "Other"),
                    duration: t.duration ?? 0,
                    year: t.year ?? 0,
                    filePath: t.path ?? t.filePath,
                    mood: t.mood,
                    energy: t.energy,
                    valence: t.valence,
                }));
                setTracks(norm);
            }
            catch (e) {
                console.error("❌ Failed to load localMusicLibrary.json", e);
                setTracks([]);
            }
            finally {
                setLoading(false);
            }
            try {
                setPlayCounts(JSON.parse(localStorage.getItem(PLAYCOUNT_KEY) || "{}"));
                setRatings(JSON.parse(localStorage.getItem(RATINGS_KEY) || "{}"));
                const dd = JSON.parse(localStorage.getItem(DRYDOCK_KEY) || "[]");
                setDryDocked(new Set(Array.isArray(dd) ? dd : []));
            }
            catch { }
        })();
    }, []);
    // ─────────────────────────────────────────────────────────────────────────────
    // Filters & derived data (Seasonal toggle logic enhanced)
    // ─────────────────────────────────────────────────────────────────────────────
    const seasonalFiltered = useMemo(() => {
        if (includeSeasonal) {
            // ✅ Show all explicitly holiday / seasonal content
            return tracks.filter((t) => {
                const text = `${t.genre || ""} ${t.title || ""} ${t.album || ""}`.toLowerCase();
                return (SEASONAL_HIDDEN.some((kw) => text.includes(kw)) ||
                    (t.genre?.toLowerCase().includes("seasonal") ||
                        t.genre?.toLowerCase().includes("holiday") ||
                        t.genre?.toLowerCase().includes("christmas")));
            });
        }
        // Default → hide seasonal/spoken content
        return tracks.filter((t) => {
            const text = `${t.genre || ""} ${t.title || ""} ${t.album || ""}`.toLowerCase();
            return !SEASONAL_HIDDEN.some((kw) => text.includes(kw));
        });
    }, [tracks, includeSeasonal]);
    const allGenres = useMemo(() => {
        const s = new Set();
        seasonalFiltered.forEach((t) => s.add(t.genre || "Other"));
        return Array.from(s).sort();
    }, [seasonalFiltered]);
    const decadeLabel = (y) => y && y > 1900 ? Math.floor(y / 10) * 10 + "s" : "";
    const allDecades = useMemo(() => {
        const s = new Set();
        seasonalFiltered.forEach((t) => {
            const d = decadeLabel(t.year);
            if (d)
                s.add(d);
        });
        return Array.from(s).sort();
    }, [seasonalFiltered]);
    const libraryFiltered = useMemo(() => {
        return seasonalFiltered.filter((t) => {
            const gOK = sel.genres.length === 0 || sel.genres.includes(t.genre);
            const dLbl = decadeLabel(t.year);
            const dOK = sel.decades.length === 0 || sel.decades.includes(dLbl);
            return gOK && dOK;
        });
    }, [seasonalFiltered, sel.genres, sel.decades]);
    const artistCounts = useMemo(() => {
        const map = {};
        libraryFiltered.forEach((t) => (map[t.artist] = (map[t.artist] || 0) + 1));
        return map;
    }, [libraryFiltered]);
    const artistList = useMemo(() => Object.keys(artistCounts).sort((a, b) => a.localeCompare(b)), [artistCounts]);
    const visibleTracks = useMemo(() => {
        const aOK = (t) => sel.artists.length === 0 || sel.artists.includes(t.artist);
        const base = libraryFiltered.filter(aOK);
        if (mode === "dryDocked")
            return base.filter((t) => dryDocked.has(trackKey(t)));
        if (mode === "mostPlayed")
            return [...base].sort((a, b) => (playCounts[trackKey(b)] || 0) - (playCounts[trackKey(a)] || 0));
        if (mode === "topRated")
            return [...base].sort((a, b) => (ratings[trackKey(b)] || 0) - (ratings[trackKey(a)] || 0));
        return base;
    }, [libraryFiltered, sel.artists, mode, playCounts, ratings, dryDocked]);
    // ─────────────────────────────────────────────────────────────────────────────
    // Interaction helpers
    // ─────────────────────────────────────────────────────────────────────────────
    function persistSelections(nextSel = sel) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSel));
        localStorage.setItem(HANDOFF_KEY, JSON.stringify(nextSel));
    }
    function toggleSel(type, val) {
        setSel((p) => {
            const set = new Set(p[type]);
            set.has(val) ? set.delete(val) : set.add(val);
            const next = { ...p, [type]: Array.from(set) };
            persistSelections(next);
            return next;
        });
    }
    function clearAll() {
        const cleared = { genres: [], artists: [], decades: [], tracks: [] };
        setSel(cleared);
        persistSelections(cleared);
    }
    function selectAllGenres() {
        const next = { ...sel, genres: allGenres };
        setSel(next);
        persistSelections(next);
    }
    function dryDock(t) {
        const key = trackKey(t);
        const next = new Set(dryDocked);
        next.add(key);
        setDryDocked(next);
        localStorage.setItem(DRYDOCK_KEY, JSON.stringify(Array.from(next)));
    }
    function restoreDock(t) {
        const key = trackKey(t);
        const next = new Set(dryDocked);
        next.delete(key);
        setDryDocked(next);
        localStorage.setItem(DRYDOCK_KEY, JSON.stringify(Array.from(next)));
    }
    // ─────────────────────────────────────────────────────────────────────────────
    // Long press + click logic for Dry Dock
    // ─────────────────────────────────────────────────────────────────────────────
    const pressTimerRef = useRef(null);
    const clickCountRef = useRef(0);
    const clickTimerRef = useRef(null);
    const [confirming, setConfirming] = useState(null);
    function onTileMouseDown(t) {
        if (pressTimerRef.current)
            clearTimeout(pressTimerRef.current);
        pressTimerRef.current = setTimeout(() => setConfirming(t), 1500);
    }
    function onTileMouseUp() {
        if (pressTimerRef.current)
            clearTimeout(pressTimerRef.current);
    }
    function onTileClick(t) {
        clickCountRef.current += 1;
        if (clickTimerRef.current)
            clearTimeout(clickTimerRef.current);
        clickTimerRef.current = setTimeout(() => {
            if (clickCountRef.current >= 3)
                setConfirming(t);
            clickCountRef.current = 0;
        }, 1000);
    }
    // ─────────────────────────────────────────────────────────────────────────────
    // Navigation actions
    // ─────────────────────────────────────────────────────────────────────────────
    const handleReturn = async () => {
        persistSelections();
        const j = JSON.parse(localStorage.getItem("dw_current_journey") || "null");
        if (j) {
            const p = await buildPlaylist({ ...j, selectedGenres: sel.genres });
            const filtered = (p || []).filter((tr) => !dryDocked.has(trackKey(tr)));
            localStorage.setItem("dw_current_playlist", JSON.stringify(filtered));
        }
        navigate("/journey-setup");
    };
    const handleBuildToPlaylist = async () => {
        localStorage.removeItem("dw_current_selection");
        persistSelections();
        const j = JSON.parse(localStorage.getItem("dw_current_journey") || "null") || {
            duration: 30,
        };
        let playlist = [];
        if (sel.tracks.length > 0) {
            const selected = visibleTracks.filter((t) => sel.tracks.includes(t.title));
            playlist = selected;
        }
        else {
            const p = await buildPlaylist({ ...j, selectedGenres: sel.genres });
            playlist = p || [];
        }
        const filtered = playlist.filter((t) => !dryDocked.has(trackKey(t)));
        localStorage.setItem("dw_current_playlist", JSON.stringify(filtered));
        navigate("/playlist-review", { state: { selectedGenres: sel.genres } });
    };
    // ─────────────────────────────────────────────────────────────────────────────
    // UI Rendering (unchanged)
    // ─────────────────────────────────────────────────────────────────────────────
    return (_jsx("div", { className: "min-h-screen w-full bg-gradient-to-b from-[#050815] via-[#0a0f20] to-[#080c18] text-white", children: _jsxs("div", { className: "max-w-6xl mx-auto px-4 py-6", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4", children: [_jsx("h1", { className: "text-2xl font-bold bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent", children: "Music Library" }), _jsxs("div", { className: "flex gap-3 mt-3 sm:mt-0", children: [_jsx("button", { onClick: handleReturn, className: "px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold shadow-lg transition", children: "\u293A Return to DeepWavz" }), _jsx("button", { onClick: handleBuildToPlaylist, className: "px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-500 hover:to-yellow-400 text-black font-semibold shadow-lg transition", children: "\uD83D\uDE80 Build with these selections" })] })] }), _jsxs("div", { className: "flex flex-wrap items-center justify-between mb-4 gap-2", children: [_jsxs("p", { className: "text-xs text-cyan-300", children: ["\uD83C\uDFA7 Showing ", visibleTracks.length, " of ", tracks.length, " tracks", " ", !includeSeasonal && "• seasonal/holiday content hidden"] }), _jsxs("div", { className: "flex flex-wrap gap-2 items-center", children: [_jsx("div", { className: "flex gap-2", children: [
                                        ["genre", "Genre"],
                                        ["decade", "Decade"],
                                        ["mostPlayed", "Most Played"],
                                        ["topRated", "Top Rated"],
                                        ["dryDocked", "⚓ Dry Docked"],
                                    ].map(([val, label]) => (_jsx("button", { onClick: () => setMode(val), className: `px-3 py-1.5 text-xs rounded-full border transition ${mode === val
                                            ? "bg-cyan-700/40 border-cyan-400 text-cyan-200"
                                            : "bg-white/5 border-white/10 hover:bg-white/10"}`, children: label }, val))) }), _jsx("button", { onClick: selectAllGenres, className: "px-3 py-1.5 text-xs rounded-full bg-white/10 hover:bg-white/15 border border-white/10", children: "Select All Genres" }), _jsx("button", { onClick: clearAll, className: "px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10", children: "Clear" }), _jsxs("label", { className: "flex items-center gap-1 text-xs text-neutral-300 ml-2", children: [_jsx("input", { type: "checkbox", className: "accent-cyan-400", checked: includeSeasonal, onChange: () => setIncludeSeasonal((p) => !p) }), "Seasonal"] })] })] }), mode !== "dryDocked" && (_jsxs(_Fragment, { children: [_jsx("h2", { className: "text-cyan-300 text-sm mb-2", children: "Genres" }), _jsx("div", { className: "flex overflow-x-auto gap-2 pb-2 mb-6", children: allGenres.map((g) => {
                                const on = sel.genres.includes(g);
                                return (_jsx("button", { onClick: () => toggleSel("genres", g), className: `px-3 py-2 rounded-xl border text-xs min-w-max transition ${on
                                        ? "bg-cyan-700/40 border-cyan-400 text-cyan-200"
                                        : "bg-white/5 border-white/10 hover:bg-white/10"}`, children: g }, g));
                            }) })] })), (mode === "decade" || mode === "genre" || mode === "mostPlayed" || mode === "topRated") && (_jsxs(_Fragment, { children: [_jsx("h2", { className: "text-amber-300 text-sm mb-2", children: "Decades" }), _jsx("div", { className: "flex overflow-x-auto gap-2 pb-2 mb-6", children: allDecades.map((d) => {
                                const on = sel.decades.includes(d);
                                return (_jsx("button", { onClick: () => toggleSel("decades", d), className: `px-3 py-2 rounded-xl border text-xs min-w-max transition ${on
                                        ? "bg-amber-600/40 border-amber-300 text-amber-200"
                                        : "bg-white/5 border-white/10 hover:bg-white/10"}`, children: d }, d));
                            }) })] })), _jsxs("h2", { className: "text-violet-300 text-sm mb-2", children: ["Artists ", mode === "dryDocked" && _jsx("span", { className: "text-white/50", children: "(Dry Dock View)" })] }), _jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 mb-8", children: artistList.map((a) => {
                        const on = sel.artists.includes(a);
                        const count = artistCounts[a] ?? 0;
                        return (_jsx("button", { onClick: () => toggleSel("artists", a), className: `px-3 py-2 rounded-lg border text-xs truncate transition ${on
                                ? "bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] border-[#C084FC] text-white hover:border-[#B794F4]"
                                : "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-200"}`, title: `${a} · ${count} tracks`, children: a }, a));
                    }) }), _jsxs("h2", { className: "text-green-300 text-sm mb-2", children: ["Tracks ", mode === "dryDocked" && _jsx("span", { className: "text-white/50", children: "(Dry Dock View)" })] }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 mb-16", children: visibleTracks.map((t) => {
                        const key = trackKey(t);
                        const isDocked = dryDocked.has(key);
                        const isSel = sel.tracks.includes(t.title);
                        return (_jsxs("div", { onMouseDown: () => onTileMouseDown(t), onMouseUp: onTileMouseUp, onClick: () => onTileClick(t), className: `p-3 rounded-lg border text-xs transition cursor-pointer ${isDocked
                                ? "bg-red-900/30 border-red-600/40 text-red-300"
                                : isSel
                                    ? "bg-cyan-800/40 border-cyan-400 text-cyan-200"
                                    : "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-200"}`, title: `${t.artist} · ${t.title}`, children: [_jsx("p", { className: "font-semibold truncate", children: t.title }), _jsx("p", { className: "text-[10px] text-white/60 truncate", children: t.artist }), _jsxs("p", { className: "text-[10px] text-white/40", children: [t.genre, " \u00B7 ", t.year || "—"] })] }, key));
                    }) }), confirming && (_jsx("div", { className: "fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-[#0a0f20] border border-white/10 rounded-2xl p-6 max-w-sm text-center", children: [_jsx("h3", { className: "text-lg font-semibold mb-2 text-amber-300", children: "\u2693 Dry Dock This Track?" }), _jsxs("p", { className: "text-sm mb-4 text-white/70", children: ["\u201C", confirming.title, "\u201D by ", confirming.artist] }), _jsxs("div", { className: "flex justify-center gap-3", children: [_jsx("button", { onClick: () => {
                                            dryDock(confirming);
                                            setConfirming(null);
                                        }, className: "px-4 py-2 rounded-full bg-red-700 hover:bg-red-600 text-white text-sm", children: "Yes, Dock" }), _jsx("button", { onClick: () => setConfirming(null), className: "px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm", children: "Cancel" })] })] }) }))] }) }));
}
