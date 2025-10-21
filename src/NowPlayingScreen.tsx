// 🎧 DeepWavz Now Playing Screen
// 📄 File: NowPlayingScreen.tsx — Rev6.4_PlaylistLinked
// 🕓 Timestamp: Oct 20, 2025 — 2:50 PM Central
// ---------------------------------------------------------------
// Purpose:
//   Displays the playlist generated from PlaylistScreen (saved in localStorage),
//   simulates playback progress, and allows manual navigation.
// ---------------------------------------------------------------

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const NowPlayingScreen: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [duration] = useState(10); // simulated total minutes
  const [isPlaying, setIsPlaying] = useState(false);
  const [playlist, setPlaylist] = useState<any[]>([]);
  const navigate = useNavigate();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // 🧭 Load playlist from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("deepwavzPlaylist");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setPlaylist(Array.isArray(parsed) ? parsed : []);
      } catch {
        console.warn("⚠️ Could not parse stored playlist");
      }
    }
  }, []);

  // 🟢 Start playback simulation
  const startPlayback = () => {
    if (isPlaying) return;
    setIsPlaying(true);
    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 1;
        if (next >= 100) {
          clearInterval(intervalRef.current!);
          setIsPlaying(false);
          navigate("/feedback");
        }
        return Math.min(next, 100);
      });
    }, 600); // Adjust speed
  };

  // ⏸️ Pause playback simulation
  const pausePlayback = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsPlaying(false);
  };

  // 🧹 Cleanup
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // ---------------------------------------------------------------
  // 🖥️ Render
  // ---------------------------------------------------------------
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0b0b1f] to-[#091a2f] text-white flex flex-col items-center justify-center p-8 font-sans select-none transition-all">
      <p className="text-center text-sm text-neutral-400 mb-6 leading-tight max-w-[360px]">
        Your journey is in progress. Sit back, breathe, and let DeepWavz guide
        you toward your destination mood.
      </p>

      {/* Player Display */}
      <div className="bg-black/50 border border-white/10 rounded-2xl p-8 w-full max-w-md text-center shadow-[0_0_25px_rgba(0,0,0,0.6)]">
        <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-tr from-cyan-600 to-pink-600 flex items-center justify-center text-4xl mb-5 animate-pulse">
          🎧
        </div>
        <p className="text-lg font-medium">Now Playing</p>
        <p className="text-sm text-neutral-400 mb-6">(Your curated DeepWavz mix)</p>

        {/* Progress Bar */}
        <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 to-pink-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className="text-[11px] text-neutral-400 mt-2">
          {Math.round((progress / 100) * duration)}m / {duration}m
        </p>

        {/* Track List */}
        <div className="mt-6 text-left max-h-64 overflow-y-auto bg-white/5 rounded-xl p-3 border border-white/10">
          {playlist.length > 0 ? (
            <ul className="space-y-2">
              {playlist.map((t, i) => (
                <li
                  key={i}
                  className="flex justify-between items-center px-3 py-2 rounded-md bg-white/5 hover:bg-white/10"
                >
                  <div>
                    <p className="text-sm font-semibold">{t.title}</p>
                    <p className="text-xs text-neutral-400">{t.artist}</p>
                  </div>
                  <span className="text-[11px] text-cyan-300">
                    {Math.round(t.moodFit * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-neutral-400 text-sm text-center">
              (No playlist found — start a new journey)
            </p>
          )}
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-4 mt-6">
          <button className="text-2xl text-cyan-300 hover:text-cyan-400 transition">
            ⏮️
          </button>
          <button
            onClick={isPlaying ? pausePlayback : startPlayback}
            className="text-3xl text-white hover:scale-110 transition"
          >
            {isPlaying ? "⏸️" : "⏯️"}
          </button>
          <button className="text-2xl text-pink-300 hover:text-pink-400 transition">
            ⏭️
          </button>
        </div>

        {/* End Journey */}
        <div className="flex flex-col gap-3 mt-8">
          <button
            onClick={() => {
              if (intervalRef.current) clearInterval(intervalRef.current);
              setIsPlaying(false);
              navigate("/feedback");
            }}
            className="px-5 py-2 rounded-full text-sm font-semibold bg-white/10 hover:bg-white/20 transition-all shadow-[0_0_12px_rgba(255,255,255,0.15)] border border-white/10"
          >
            End Journey
          </button>

          <button
            onClick={() => navigate("/saved-journeys")}
            className="px-5 py-2 rounded-full text-xs font-medium bg-white/5 hover:bg-white/15 text-neutral-300 border border-white/5 transition-all"
          >
            View Saved Journeys
          </button>
        </div>
      </div>

      <p className="text-[11px] text-neutral-400 mt-8 text-center max-w-[360px] leading-tight">
        DeepWavz adapts as you listen — next time your mix will evolve with your
        feedback.
      </p>
    </div>
  );
};

export default NowPlayingScreen;
