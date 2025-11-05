// ===============================================================
// 🎧 DeepWavz Now Playing Screen
// 📄 File: NowPlayingScreen.tsx — Rev6.3_NavStable_SafeStart_ProtocolFix
// 🕓 Timestamp: Oct 17, 2025 — 1:22 PM Central
// ---------------------------------------------------------------
// Purpose:
//   Stabilized Now Playing display integrated with the Unified
//   Navigation Protocol Rev6.3. Eliminates premature navigation,
//   allows manual playback control, and transitions to Feedback
//   only when playback completes or user ends journey manually.
// ---------------------------------------------------------------
// Sequence:
//   Entry → Journey Setup → Now Playing → Feedback → Saved Journeys → Last Journey
// ---------------------------------------------------------------
// Notes:
//   ✅ Builds on previous verified layout (Rev6.2 / Rev6.3_NavStable)
//   ✅ No auto-navigation on mount
//   ✅ Only navigates after full simulated playback or user input
// ===============================================================

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const NowPlayingScreen: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [duration] = useState(10); // Simulated total minutes
  const [isPlaying, setIsPlaying] = useState(false);
  const navigate = useNavigate();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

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
          // ✅ Only route when user actually played
          navigate("/feedback");
        }
        return Math.min(next, 100);
      });
    }, 600); // Adjust playback speed here
  };

  // ⏸️ Pause playback simulation
  const pausePlayback = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsPlaying(false);
  };

  // 🧹 Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // ---------------------------------------------------------------
  // 🖥️ Render UI
  // ---------------------------------------------------------------
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0b0b1f] to-[#091a2f] text-white flex flex-col items-center justify-center p-8 font-sans select-none transition-all">
      <p className="text-center text-sm text-neutral-400 mb-6 leading-tight max-w-[360px]">
        Your journey is in progress. Sit back, breathe, and let DeepWavz guide
        the current toward your destination mood.
      </p>

      {/* Now Playing Display */}
      <div className="bg-black/50 border border-white/10 rounded-2xl p-8 w-full max-w-md text-center shadow-[0_0_25px_rgba(0,0,0,0.6)]">
        <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-tr from-cyan-600 to-pink-600 flex items-center justify-center text-4xl mb-5 animate-pulse">
          🎧
        </div>
        <p className="text-lg font-medium">Now Playing</p>
        <p className="text-sm text-neutral-400 mb-6">
          (Your selected streaming track)
        </p>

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
        mood and activity feedback.
      </p>
    </div>
  );
};

export default NowPlayingScreen;
