// 🎵 NowPlaying_LidoDeck_v3k_LoopWrap_Nov03_2025.tsx
// --------------------------------------------------------------------
// ✅ Huber Protocol selective edit
//    - Added wrap-around playback: when Next or End reached, loops to first track
//    - Keeps FlipNote, DryDock, RealTimeProgress, and EndGuard logic intact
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
// 🎧 NowPlayingScreen
// -------------------------------------------
export default function NowPlaying_LidoDeck_v3k_LoopWrap_Nov03_2025() {
  const navigate = useNavigate();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [unplayable, setUnplayable] = useState<number>(0);
  const [lastError, setLastError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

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

  // 🧭 Skip helpers (with loop-around)
  const skipToNext = (reason?: string) => {
    if (playlist.length === 0) return;

    if (idx >= playlist.length - 1) {
      console.log("🔁 End reached — looping back to start.");
      setIdx(0);
      setProgress(0);
      return;
    }

    const cur = playlist[idx];
    if (reason && cur) {
      console.warn(`⏭️ Skipping → ${cur.title} (${cur.artist ?? "Unknown"})`);
      console.warn(`Reason: ${reason}`);
    }
    setUnplayable((c) => c + 1);
    setIdx((i) => Math.min(i + 1, playlist.length - 1));
  };

  const skipToPrev = () => {
    if (playlist.length === 0) return;
    setIdx((i) => (i === 0 ? playlist.length - 1 : i - 1));
    setProgress(0);
  };

  // 🚫 Reject + Dry Dock logic
  const rejectCurrentTrack = () => {
    const cur = playlist[idx];
    if (!cur) return;

    console.warn("🚫 Dry-Docked:", cur.title);
    const dryDocked = JSON.parse(localStorage.getItem("dw_drydocked") || "[]");
    dryDocked.push(cur);
    localStorage.setItem("dw_drydocked", JSON.stringify(dryDocked));

    const updated = playlist.filter((_, i) => i !== idx);
    setPlaylist(updated);
    localStorage.setItem("dw_current_playlist", JSON.stringify(updated));

    if (updated.length > 0) {
      setIdx((i) => Math.min(i, updated.length - 1));
    } else {
      setIdx(0);
    }
    setIsFlipped(false);
  };

  // 🔊 Playback
  const tryPlayCurrent = async () => {
    const a = audioRef.current;
    setLastError(null);
    if (!a) return;

    if (idx >= playlist.length) {
      console.log("🏁 No more tracks — halting playback.");
      setPlaying(false);
      setProgress(0);
      return;
    }

    const cur = playlist[idx];
    if (!cur) return;

    const rawPath = cur.filePath || "";
    const norm = normalizeWebPath(rawPath);

    if (!norm) {
      skipToNext("Missing filePath");
      return;
    }

    const reachable = await headOk(norm);
    if (!reachable) {
      skipToNext("File not found (404)");
      return;
    }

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
      } catch (e: any) {
        setLastError(`play() rejected: ${e?.name || e}`);
        skipToNext(`Playback rejected: ${e?.name || e}`);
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
      setLastError(msg);
      skipToNext(msg);
    };

    a.addEventListener("canplay", onCanPlay, { once: true });
    a.addEventListener("error", onError, { once: true });

    // 🎵 Real-time progress
    a.ontimeupdate = () => {
      if (!a.duration || isNaN(a.duration)) return;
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
  // 🌌 Lido Deck Visual Shell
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
      {/* 🌌 Centered Lido Deck Bar */}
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

      <div className="flex-1" />

      <div className="w-full">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h2 className="text-sm font-semibold text-white/70 mb-2">Now Playing</h2>

          <div className="text-xs text-white/80 mb-3">
            Track {idx + 1} of {playlist.length} • Skipped: {unplayable}
            {lastError && <div className="mt-1 text-pink-300">Last error: {lastError}</div>}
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

          {/* 🎛 Controls */}
          <div className="flex gap-3 mb-4 flex-wrap justify-center">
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

            {/* 🎵 Soft Glowing Note Button */}
            <button
              onClick={() => {
                setIsFlipped(true);
                setTimeout(() => rejectCurrentTrack(), 1000);
              }}
              className="w-12 h-12 flex items-center justify-center rounded-full bg-transparent hover:scale-110 transition-transform duration-500"
              title="Skip this track"
            >
              <span
                className={`text-2xl transition-all duration-500 ${
                  isFlipped
                    ? "rotate-180 text-pink-400 drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]"
                    : "text-white/90"
                }`}
              >
                🎵
              </span>
            </button>

            <button
              onClick={() => navigate("/playlist")}
              className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10"
            >
              ⤺ Back to Playlist
            </button>
          </div>

          {/* 🎚 Progress Bar */}
          <div className="w-64 h-2 bg-white/20 rounded-full overflow-hidden mx-auto mt-2">
            <div
              className="h-full transition-all duration-200 ease-linear"
              style={{
                width: `${progress}%`,
                background:
                  "linear-gradient(90deg, rgba(251,191,36,1) 0%, rgba(245,158,11,1) 100%)",
              }}
            />
          </div>

          <audio
            ref={audioRef}
            onEnded={() => {
              console.log("🎧 Track ended — looping behavior active.");
              skipToNext("Track ended");
            }}
          />
        </div>
      </div>
    </div>
  );
}
