import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 🪶 DeepWavz NowPlaying v4B — HarborShines Stable (Nov06_2025)
// -------------------------------------------------------------
// ✅ Selective stability edits
//    - Skip debounce (1s guard)
//    - Error limit (max 5 consecutive skips)
//    - Codec fallback: .m4a → .mp3 if unsupported
//    - Safe path normalization: /audio_m4a/ → /audio/
//    - Enhanced console diagnostics
//    - Added Safari Audio Unlock patch (Nov10_2025)
// -------------------------------------------------------------
// 🔐 Huber Protocol: No UI, layout, or routing edits
// -------------------------------------------------------------
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
function normalizeWebPath(p) {
    if (!p)
        return null;
    try {
        if (/^https?:\/\//i.test(p))
            return p;
        const withSlash = p.startsWith("/") ? p : `/${p}`;
        const enc = withSlash
            .split("/")
            .map((seg, i) => (i === 0 ? seg : encodeURIComponent(seg)))
            .join("/");
        return enc;
    }
    catch {
        return p;
    }
}
async function headOk(url) {
    try {
        const res = await fetch(url, { method: "HEAD" });
        return res.ok;
    }
    catch {
        return false;
    }
}
export default function NowPlaying_LidoDeck_v4B_HarborShines_Stable() {
    const navigate = useNavigate();
    const audioRef = useRef(null);
    const [playlist, setPlaylist] = useState([]);
    const [idx, setIdx] = useState(0);
    const [loading, setLoading] = useState(true);
    const [playing, setPlaying] = useState(false);
    const [unplayable, setUnplayable] = useState(0);
    const [lastError, setLastError] = useState(null);
    const [progress, setProgress] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const skipLock = useRef(false);
    const errorCount = useRef(0);
    useEffect(() => {
        console.log("🪶 DeepWavz NowPlaying v4B — HarborShines Stable loaded.");
        try {
            const raw = localStorage.getItem("dw_current_playlist") || "[]";
            const arr = JSON.parse(raw) || [];
            setPlaylist(arr);
        }
        catch {
            setPlaylist([]);
        }
        finally {
            setLoading(false);
        }
    }, []);
    const skipToNext = (reason) => {
        if (skipLock.current)
            return;
        skipLock.current = true;
        setTimeout(() => (skipLock.current = false), 1000);
        if (playlist.length === 0)
            return;
        const cur = playlist[idx];
        if (reason && cur) {
            console.warn(`⏭️ Skipping → ${cur.title} (${cur.artist ?? "Unknown"}) — ${reason}`);
        }
        setUnplayable((c) => c + 1);
        if (idx >= playlist.length - 1) {
            console.log("🔁 End reached — looping to start");
            setIdx(0);
            setProgress(0);
        }
        else {
            setIdx((i) => Math.min(i + 1, playlist.length - 1));
        }
    };
    const skipToPrev = () => {
        if (playlist.length === 0)
            return;
        setIdx((i) => (i === 0 ? playlist.length - 1 : i - 1));
        setProgress(0);
    };
    const rejectCurrentTrack = () => {
        const cur = playlist[idx];
        if (!cur)
            return;
        console.warn("🚫 Dry-Docked:", cur.title);
        const dryDocked = JSON.parse(localStorage.getItem("dw_drydocked") || "[]");
        dryDocked.push(cur);
        localStorage.setItem("dw_drydocked", JSON.stringify(dryDocked));
        const updated = playlist.filter((_, i) => i !== idx);
        setPlaylist(updated);
        localStorage.setItem("dw_current_playlist", JSON.stringify(updated));
        setIdx((i) => (updated.length > 0 ? Math.min(i, updated.length - 1) : 0));
        setIsFlipped(false);
    };
    const tryPlayCurrent = async () => {
        const a = audioRef.current;
        setLastError(null);
        if (!a)
            return;
        if (idx >= playlist.length) {
            console.log("🏁 No more tracks — halting playback.");
            setPlaying(false);
            setProgress(0);
            return;
        }
        // ─────────────────────────────────────────────────────────────
        // 🎚️ Safari Audio Unlock — ensures playback works on iPhone
        // ─────────────────────────────────────────────────────────────
        try {
            const AudioCtx = window.AudioContext ||
                window.webkitAudioContext ||
                window.audioContext;
            if (AudioCtx) {
                const ctx = new AudioCtx();
                if (ctx.state === "suspended") {
                    await ctx.resume();
                    console.log("🔓 Safari AudioContext resumed before play()");
                }
            }
        }
        catch (err) {
            console.warn("⚠️ Safari audio unlock attempt failed:", err);
        }
        const cur = playlist[idx];
        if (!cur)
            return;
        const rawPath = cur.filePath || "";
        let norm = normalizeWebPath(rawPath);
        // 🩵 Safe path normalization — redirect /audio_m4a/ to /audio/
        if (norm?.includes("/audio_m4a/")) {
            norm = norm.replace("/audio_m4a/", "/audio/");
        }
        if (!norm) {
            skipToNext("Missing filePath");
            return;
        }
        const reachable = await headOk(norm);
        if (!reachable) {
            skipToNext("File not found (404)");
            return;
        }
        const isAAC = rawPath.endsWith(".m4a") || rawPath.endsWith(".mp4");
        const isMP3 = rawPath.endsWith(".mp3");
        a.removeAttribute("type");
        if (isAAC)
            a.type = "audio/mp4";
        else if (isMP3)
            a.type = "audio/mpeg";
        a.src = norm;
        a.load();
        const onCanPlay = async () => {
            try {
                await a.play();
                setPlaying(true);
                errorCount.current = 0;
            }
            catch (e) {
                console.warn("⚠️ play() rejected:", e?.name || e);
                setLastError(e?.name || "play() failed");
                errorCount.current++;
                if (isAAC && errorCount.current <= 1) {
                    const fallback = rawPath.replace(/\.m4a$/i, ".mp3");
                    console.log("🔄 Trying MP3 fallback:", fallback);
                    a.src = fallback;
                    a.load();
                }
                else if (errorCount.current > 5) {
                    console.error("🛑 Too many playback errors — stopping playback.");
                    setPlaying(false);
                }
                else {
                    skipToNext(`Playback rejected: ${e?.name || e}`);
                }
            }
        };
        const onError = async () => {
            const mediaErr = a.error;
            let msg = "Unknown media error";
            if (mediaErr) {
                switch (mediaErr.code) {
                    case mediaErr.MEDIA_ERR_DECODE:
                        msg = "MEDIA_ERR_DECODE";
                        break;
                    case mediaErr.MEDIA_ERR_SRC_NOT_SUPPORTED:
                        msg = "MEDIA_ERR_SRC_NOT_SUPPORTED";
                        break;
                }
            }
            console.warn("⚠️ Audio error:", msg);
            setLastError(msg);
            errorCount.current++;
            if (isAAC && errorCount.current <= 1) {
                const fallback = rawPath.replace(/\.m4a$/i, ".mp3");
                console.log("🔄 Codec fallback triggered:", fallback);
                a.src = fallback;
                a.load();
            }
            else if (errorCount.current > 5) {
                console.error("🛑 Too many media errors — halting.");
                setPlaying(false);
            }
            else {
                skipToNext(msg);
            }
        };
        a.addEventListener("canplay", onCanPlay, { once: true });
        a.addEventListener("error", onError, { once: true });
        a.ontimeupdate = () => {
            if (!a.duration || isNaN(a.duration))
                return;
            setProgress((a.currentTime / a.duration) * 100);
        };
    };
    useEffect(() => {
        if (!loading && playlist.length > 0 && idx < playlist.length) {
            setPlaying(false);
            tryPlayCurrent();
        }
    }, [idx, playlist, loading]);
    const togglePlay = async () => {
        const a = audioRef.current;
        if (!a)
            return;
        if (a.paused) {
            try {
                await a.play();
                setPlaying(true);
            }
            catch (e) {
                setLastError(`play() rejected: ${e?.name || e}`);
            }
        }
        else {
            a.pause();
            setPlaying(false);
        }
    };
    if (loading) {
        return (_jsx("div", { className: "min-h-screen grid place-items-center text-white bg-slate-950", children: "Loading playlist\u2026" }));
    }
    const cur = playlist[idx];
    return (_jsxs("div", { className: "w-screen min-h-[100dvh] text-white flex flex-col", style: {
            backgroundImage: "url('/assets/lido-deck.png')",
            backgroundAttachment: "fixed",
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            backgroundPosition: "center",
            paddingTop: "env(safe-area-inset-top, 12px)",
            paddingBottom: "max(env(safe-area-inset-bottom, 0px), 24px)",
        }, children: [_jsx("div", { className: "w-full flex justify-center mt-3", children: _jsxs("div", { className: "w-[90%] sm:w-[70%] md:w-[60%] text-center rounded-full py-2.5\n                     bg-gradient-to-r from-cyan-300/30 via-indigo-500/30 to-purple-700/30\n                     shadow-[0_0_25px_rgba(56,189,248,0.3)]\n                     text-white/90 font-semibold tracking-wide\n                     backdrop-blur-sm border border-white/10", children: ["\uD83D\uDEE5\uFE0F Lido Deck \u2014", " ", _jsx("span", { className: "font-normal text-white/70", children: "Open Air Listening Bay" })] }) }), _jsx("div", { className: "flex-1" }), _jsx("div", { className: "w-full", children: _jsxs("div", { className: "max-w-4xl mx-auto px-4 py-6", children: [_jsx("h2", { className: "text-sm font-semibold text-white/70 mb-2", children: "Now Playing" }), _jsxs("div", { className: "text-xs text-white/80 mb-3", children: ["Track ", idx + 1, " of ", playlist.length, " \u2022 Skipped: ", unplayable, lastError && _jsxs("div", { className: "mt-1 text-pink-300", children: ["Last error: ", lastError] })] }), cur ? (_jsxs("div", { className: "rounded-xl border border-white/10 bg-black/30 backdrop-blur-sm p-4 mb-4", children: [_jsx("div", { className: "text-lg font-semibold", children: cur.title }), _jsxs("div", { className: "text-sm text-white/90", children: [cur.artist, " ", cur.album ? _jsxs(_Fragment, { children: ["\u2022 ", cur.album] }) : null] }), _jsxs("div", { className: "text-xs text-white/70 mt-1", children: [cur.genre || "—", " ", cur.year ? _jsxs(_Fragment, { children: ["\u2022 ", cur.year] }) : null] })] })) : (_jsx("div", { className: "text-white/80 mb-4", children: "No track selected." })), _jsxs("div", { className: "flex gap-3 mb-4 flex-wrap justify-center", children: [_jsx("button", { onClick: skipToPrev, className: "px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10", children: "\u23EE Prev" }), _jsx("button", { onClick: togglePlay, className: "px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-500 hover:to-yellow-400 text-black font-semibold shadow-lg transition", children: playing ? "⏸ Pause" : "▶️ Play" }), _jsx("button", { onClick: () => skipToNext("Manual skip"), className: "px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10", children: "\u23ED\uFE0F Next" }), _jsx("button", { onClick: () => {
                                        setIsFlipped(true);
                                        setTimeout(() => rejectCurrentTrack(), 1000);
                                    }, className: "w-12 h-12 flex items-center justify-center rounded-full bg-transparent hover:scale-110 transition-transform duration-500", title: "Skip this track", children: _jsx("span", { className: `text-2xl transition-all duration-500 ${isFlipped
                                            ? "rotate-180 text-pink-400 drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]"
                                            : "text-white/90"}`, children: "\uD83C\uDFB5" }) }), _jsx("button", { onClick: () => navigate("/playlist"), className: "px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10", children: "\u293A Back to Playlist" })] }), _jsx("div", { className: "w-64 h-2 bg-white/20 rounded-full overflow-hidden mx-auto mt-2", children: _jsx("div", { className: "h-full transition-all duration-200 ease-linear", style: {
                                    width: `${progress}%`,
                                    background: "linear-gradient(90deg, rgba(251,191,36,1) 0%, rgba(245,158,11,1) 100%)",
                                } }) }), _jsx("audio", { ref: audioRef, onEnded: () => skipToNext("Track ended") })] }) })] }));
}
