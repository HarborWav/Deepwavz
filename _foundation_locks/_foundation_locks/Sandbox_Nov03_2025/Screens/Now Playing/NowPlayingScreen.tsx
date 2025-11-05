// 🎵 NowPlaying_LidoDeck_v3c_MidnightGlow_Transparent_Nov03_2025.tsx
// --------------------------------------------------------------------
// ✅ Huber Protocol: Playback engine from "Playback + Smart Skip Diagnostics (Nov 3, 2025)"
// ✅ Visual update: centered 30%-transparent Midnight Glow bar
// ✅ Added ⏮ Prev button (safe one-line state step-back)
// ✅ Background: /public/assets/lido-deck.png
// --------------------------------------------------------------------

import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

type Track = {
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  year?: number;
  duration?: number;
  filePath?: string;
  codec?: string;
};

// ----------------------
// 🔧 Playback utilities
// ----------------------
function normalizeWebPath(p?: string): string | null {
  if (!p) return null;
  try {
    if (/^https?:\/\//i.test(p)) return p;
    const withSlash = p.startsWith("/") ? p : `/${p}`;
    const enc = withSlash
      .split("/")
      .map((seg, i) => (i === 0 ? seg : encodeURIComponent(seg)))
      .join("/");
    return enc;
  } catch {
    return p;
  }
}

async function headOk(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
}

function browserSupportsAAC(): boolean {
  const a = document.createElement("audio");
  const can = a.canPlayType('audio/mp4; codecs="mp4a.40.2"');
  return can === "probably" || can === "maybe";
}

// -------------------------------------------
// 🎧 NowPlayingScreen (engine preserved)
// -------------------------------------------
export default function NowPlaying_LidoDeck_v3c_MidnightGlow_Transparent_Nov03_2025() {
  const navigate = useNavigate();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [unplayable, setUnplayable] = useState<number>(0);
  const [lastError, setLastError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("dw_current_playlist") || "[]";
      const arr: Track[] = JSON.parse(raw) || [];
      setPlaylist(arr);
    } catch {
      setPlaylist([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const skipToNext = (reason?: string) => {
    const cur = playlist[idx];
    if (reason && cur) {
      console.warn(`⏭️ Skipping → ${cur.title} (${cur.artist ?? "Unknown"})`);
      console.warn(`   Album: ${cur.album ?? "—"}`);
      console.warn(`   Path: ${cur.filePath}`);
      console.warn(`   Reason: ${reason}`);
    }
    setUnplayable((c) => c + 1);
    setIdx((i) => Math.min(i + 1, playlist.length - 1));
  };

  // ⏮ simple one-step back
  const skipToPrev = () => setIdx((i) => Math.max(i - 1, 0));

  const tryPlayCurrent = async () => {
    const a = audioRef.current;
    setLastError(null);
    if (!a) return;

    const cur = playlist[idx];
    if (!cur) return;

    const rawPath = cur.filePath || "";
    const norm = normalizeWebPath(rawPath);

    console.group("🎧 NowPlaying Diagnostic");
    console.log("Track:", cur.title, "Artist:", cur.artist, "filePath:", rawPath);
    console.log("Normalized path:", norm);

    if (!norm) {
      skipToNext("Missing filePath");
      console.groupEnd();
      return;
    }

    const reachable = await headOk(norm);
    if (!reachable) {
      skipToNext("File not found (404)");
      console.groupEnd();
      return;
    }

    const aacSupported = browserSupportsAAC();
    console.log("Browser AAC support:", aacSupported);

    if (rawPath.endsWith(".m4a") || rawPath.endsWith(".mp4")) {
      a.type = "audio/mp4";
    } else if (rawPath.endsWith(".aac")) {
      a.type = "audio/aac";
    } else if (rawPath.endsWith(".mp3")) {
      a.type = "audio/mpeg";
    } else {
      a.removeAttribute("type");
    }

    a.src = norm;
    a.load();

    const onCanPlay = async () => {
      try {
        await a.play();
        setPlaying(true);
        console.log("🎶 Playback started:", norm);
        console.groupEnd();
      } catch (e: any) {
        console.error("play() rejected:", e?.name || e);
        setLastError(`play() rejected: ${e?.name || e}`);
        skipToNext(`Playback rejected: ${e?.name || e}`);
        console.groupEnd();
      }
    };

    const onError = async () => {
      const mediaErr = a.error;
      let msg = "Unknown media error";

      if (mediaErr) {
        switch (mediaErr.code) {
          case mediaErr.MEDIA_ERR_DECODE:
            msg = "MEDIA_ERR_DECODE (unsupported codec)";
            break;
          case mediaErr.MEDIA_ERR_SRC_NOT_SUPPORTED:
            msg = "MEDIA_ERR_SRC_NOT_SUPPORTED (bad URL or codec)";
            break;
          default:
            msg = "MEDIA_ERR_OTHER";
        }
      }

      setLastError(msg);
      console.warn("⚠️ audio error:", msg);
      console.groupEnd();
      skipToNext(msg);
    };

    a.addEventListener("canplay", onCanPlay, { once: true });
    a.addEventListener("error", onError, { once: true });
  };

  useEffect(() => {
    if (!loading && playlist.length > 0 && idx < playlist.length) {
      setPlaying(false);
      tryPlayCurrent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, playlist, loading]);

  const togglePlay = async () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      try {
        await a.play();
        setPlaying(true);
      } catch (e: any) {
        setLastError(`play() rejected: ${e?.name || e}`);
      }
    } else {
      a.pause();
      setPlaying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-white bg-slate-950">
        Loading playlist…
      </div>
    );
  }

  const cur = playlist[idx];

  // -----------------------------------------------------------
  // 🌌 Lido Deck Visual Shell — Midnight Glow (30% Transparent)
  // -----------------------------------------------------------
  return (
    <div
      className="w-screen min-h-[100dvh] text-white flex flex-col"
      style={{
        backgroundImage: "url('/assets/lido-deck.png')",
        backgroundAttachment: "fixed",
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        backgroundPosition: "center",
        paddingTop: "env(safe-area-inset-top, 12px)",
        paddingBottom: "max(env(safe-area-inset-bottom, 0px), 24px)",
      }}
    >
      {/* 🌌 Centered Lido Deck Bar — Midnight Glow (30% Transparent) */}
      <div className="w-full flex justify-center mt-3">
        <div
          className="w-[90%] sm:w-[70%] md:w-[60%] text-center rounded-full py-2.5
                     bg-gradient-to-r from-cyan-300/30 via-indigo-500/30 to-purple-700/30
                     shadow-[0_0_25px_rgba(56,189,248,0.3)]
                     text-white/90 font-semibold tracking-wide
                     backdrop-blur-sm border border-white/10"
        >
          🛥️ Lido Deck —{" "}
          <span className="font-normal text-white/70">Open Air Listening Bay</span>
        </div>
      </div>

      {/* Spacer to keep content below the horizon band on mobile */}
      <div className="flex-1" />

      {/* Core playback content — preserved */}
      <div className="w-full">
        <div className="max-w-4xl mx-auto px-4 py-6 bg-black/0">
          <h2 className="text-sm font-semibold text-white/70 mb-2">Now Playing</h2>

          <div className="text-xs text-white/80 mb-3">
            Track {idx + 1} of {playlist.length} • Skipped: {unplayable}
            {lastError && (
              <div className="mt-1 text-pink-300">Last error: {lastError}</div>
            )}
          </div>

          {cur ? (
            <div className="rounded-xl border border-white/10 bg-black/30 backdrop-blur-sm p-4 mb-4">
              <div className="text-lg font-semibold">{cur.title}</div>
              <div className="text-sm text-white/90">
                {cur.artist} {cur.album ? <>• {cur.album}</> : null}
              </div>
              <div className="text-xs text-white/70 mt-1">
                {cur.genre || "—"} {cur.year ? <>• {cur.year}</> : null}
              </div>
            </div>
          ) : (
            <div className="text-white/80 mb-4">No track selected.</div>
          )}

          <div className="flex gap-3 mb-6 flex-wrap justify-center">
            <button
              onClick={skipToPrev}
              className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10"
            >
              ⏮ Prev
            </button>
            <button
              onClick={togglePlay}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-500 hover:to-yellow-400 text-black font-semibold shadow-lg transition"
            >
              {playing ? "⏸ Pause" : "▶️ Play"}
            </button>
            <button
              onClick={() => skipToNext("Manual skip")}
              className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10"
            >
              ⏭️ Next
            </button>
            <button
              onClick={() => navigate("/playlist")}
              className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10"
            >
              ⤺ Back to Playlist
            </button>
          </div>

          <audio ref={audioRef} onEnded={() => skipToNext("Track ended")} />
        </div>
      </div>
    </div>
  );
}
