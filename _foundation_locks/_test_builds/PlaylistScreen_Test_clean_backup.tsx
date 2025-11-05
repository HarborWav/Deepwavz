// 🎶 PlaylistScreen_Test_clean.tsx
// --------------------------------
// Shows generated playlist tracks based on DeepWavz journey parameters.
// Safe with ProtocolStable_v2 builder — Oct 20, 2025 verified.

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildPlaylist } from "../utils/playlistBuilder_v1_ProtocolStable_v2";

export default function PlaylistScreen({
  currentMood,
  desiredMood,
  environment,
  activity,
  duration,
  discovery,
  sourceMode,
  onBack,
  onFinish,
}: any) {
  const [tracks, setTracks] = useState<any[]>([]);
  const navigate = useNavigate();

  // 🧠 Generate playlist
  useEffect(() => {
    const result = buildPlaylist({
      currentMood,
      desiredMood,
      environment,
      activity,
      duration,
      discovery,
    });
    setTracks(result);
  }, [currentMood, desiredMood, environment, activity, duration, discovery]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050510] via-[#101522] to-[#1a1b2e] text-white flex flex-col items-center justify-center px-4 py-10 font-sans">
      <h1 className="text-2xl font-semibold text-cyan-300 mb-1">
        Your DeepWavz Journey
      </h1>
      <p className="text-sm text-neutral-400 mb-6">
        From <span className="text-cyan-400">{currentMood}</span> →{" "}
        <span className="text-pink-400">{desiredMood}</span> | {activity} @{" "}
        {environment}
      </p>

      <div className="w-full max-w-md bg-black/40 border border-white/10 rounded-2xl shadow-lg p-4 backdrop-blur-md">
        {tracks.length > 0 ? (
          <ul className="space-y-2">
            {tracks.map((t, i) => (
              <li
                key={i}
                className="flex justify-between items-center px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
              >
                <div>
                  <p className="text-sm font-semibold text-white/90">
                    {t.title}
                  </p>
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
            Building your playlist...
          </p>
        )}
      </div>

      <div className="flex gap-4 mt-6">
        <button
          onClick={onBack}
          className="px-5 py-2 rounded-full text-sm font-semibold bg-white/10 hover:bg-white/20 transition-all border border-white/10"
        >
          ⬅️ Back
        </button>
        <button
          onClick={() => navigate("/nowplaying")}
          className="px-6 py-2 rounded-full text-sm font-semibold bg-cyan-600 hover:bg-cyan-700 transition-all shadow-md"
        >
          ▶️ Start Journey
        </button>
      </div>

      <p className="text-[11px] text-neutral-400 mt-6 text-center max-w-[340px] leading-tight">
        DeepWavz adapts future playlists using your feedback. After playback,
        rate your journey to help refine your personal flow.
      </p>
    </div>
  );
}
