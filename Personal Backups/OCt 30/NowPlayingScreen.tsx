// 🎵 NowPlayingScreen — Robust playback with path+codec diagnostics (Oct 29, 2025)
// - Auto-detects unreachable files (404) vs unsupported codec (ALAC in Chrome)
// - Normalizes /public/audio paths; tries encoded fallback
// - Auto-skips unplayable tracks and continues
// - Clear console logs for each failure reason
// --------------------------------------------------------------------

import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

type Track = {
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  year?: number;
  duration?: number; // seconds
  filePath?: string;  // expected like "/audio/.../file.m4a"
};

function normalizeWebPath(p?: string): string | null {
  if (!p) return null;
  // Ensure it points under /audio (public). If it’s an absolute /Users path, it won’t work in browser.
  // We still return something, but diagnostics will catch it as 404.
  // Encode just the path segments (spaces, apostrophes, etc.)
  try {
    // If it already looks like a URL, leave it:
    if (/^https?:\/\//i.test(p)) return p;
    // Ensure leading slash
    const withSlash = p.startsWith("/") ? p : `/${p}`;
    // Split and encode each segment, preserve leading slash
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

// Quick capability probe for AAC in MP4/M4A containers
function browserSupportsAAC(): boolean {
  const a = document.createElement("audio");
  // Most common: mp4a.40.2 (AAC-LC). “probably” or “maybe” is fine.
  const can = a.canPlayType('audio/mp4; codecs="mp4a.40.2"');
  return can === "probably" || can === "maybe";
}

export default function NowPlayingScreen() {
  const navigate = useNavigate();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [unplayable, setUnplayable] = useState<number>(0);
  const [lastError, setLastError] = useState<string | null>(null);

  useEffect(() => {
    // Load from localStorage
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

  // Try to play current track with diagnostics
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
      console.warn("No filePath provided on track.");
      console.groupEnd();
      skipToNext("Missing filePath");
      return;
    }

    // Quick HEAD check — is the file actually being served?
    const reachable = await headOk(norm);
    console.log("HEAD reachable:", reachable);

    if (!reachable) {
      console.warn("File not served (404/blocked). If this is a local /Users path, browser can’t access it.");
      console.groupEnd();
      skipToNext("Not reachable (404) — ensure file is under /public/audio and path starts with /audio/…");
      return;
    }

    // Codec support check (Chrome can’t play ALAC)
    const aacSupported = browserSupportsAAC();
    console.log("Browser AAC support:", aacSupported);

    // Attempt to play
    a.src = norm;
    a.load();

    // Wire one-shot listeners
    const onCanPlay = async () => {
      console.log("canplay → attempting .play()");
      try {
        await a.play();
        setPlaying(true);
        console.groupEnd();
      } catch (e: any) {
        console.error("play() rejected:", e?.name || e, e?.message || "");
        setLastError(`play() rejected: ${e?.name || e}`);
        setPlaying(false);
        console.groupEnd();
      }
    };

    const onError = () => {
      const mediaErr = a.error;
      let msg = "Unknown media error";
      if (mediaErr) {
        switch (mediaErr.code) {
          case mediaErr.MEDIA_ERR_ABORTED:
            msg = "MEDIA_ERR_ABORTED"; break;
          case mediaErr.MEDIA_ERR_NETWORK:
            msg = "MEDIA_ERR_NETWORK"; break;
          case mediaErr.MEDIA_ERR_DECODE:
            msg = "MEDIA_ERR_DECODE (likely unsupported codec — e.g., ALAC in Chrome)"; break;
          case mediaErr.MEDIA_ERR_SRC_NOT_SUPPORTED:
          default:
            msg = "MEDIA_ERR_SRC_NOT_SUPPORTED (bad URL or codec)"; break;
        }
      }
      console.error("audio error:", msg, mediaErr);
      setLastError(msg);
      console.groupEnd();
      skipToNext(msg);
    };

    a.addEventListener("canplay", onCanPlay, { once: true });
    a.addEventListener("error", onError, { once: true });
  };

  // Auto-advance when a track ends
  const onEnded = () => {
    setIdx((i) => Math.min(i + 1, Math.max(0, playlist.length - 1)));
  };

  // Skip logic with counter
  const skipToNext = (reason?: string) => {
    if (reason) console.warn("⏭️ Skipping track:", reason);
    setUnplayable((c) => c + 1);
    setIdx((i) => Math.min(i + 1, Math.max(0, playlist.length - 1)));
  };

  // Whenever index or playlist changes, attempt playback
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

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-cyan-300 mb-2">Now Playing</h1>

        {/* Diagnostics bar */}
        <div className="text-xs text-neutral-300 mb-3">
          Track {idx + 1} of {playlist.length} • Unplayable skipped: {unplayable}
          {lastError && (
            <div className="mt-1 text-pink-300">
              Last error: {lastError}
            </div>
          )}
        </div>

        {cur ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 mb-4">
            <div className="text-lg font-semibold">{cur.title}</div>
            <div className="text-sm text-neutral-300">
              {cur.artist} {cur.album ? <>• {cur.album}</> : null}
            </div>
            <div className="text-xs text-neutral-400 mt-1">
              {cur.genre || "—"} {cur.year ? <>• {cur.year}</> : null}
            </div>
          </div>
        ) : (
          <div className="text-neutral-400 mb-4">No track selected.</div>
        )}

        <div className="flex gap-3 mb-6">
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

        <audio
          ref={audioRef}
          onEnded={onEnded}
          // controls // uncomment for native controls if you want
        />
      </div>
    </div>
  );
}
