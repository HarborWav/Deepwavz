// ScreenNavigator.tsx — DeepWavz Visual Router Dashboard
// 🧭 Protocol Rev1.0 — Oct 17 2025
// Quickly preview all major screens in one place.

import React from "react";
import { useNavigate } from "react-router-dom";

export default function ScreenNavigator() {
  const navigate = useNavigate();

  const screens = [
    { path: "/", label: "Entry Screen 🚪" },
    { path: "/journey-setup", label: "DeepwavzUI 🌊 Define Journey" },
    { path: "/playlist", label: "Playlist Builder 🎶" },
    { path: "/now-playing", label: "Now Playing 🎧" },
    { path: "/feedback", label: "Feedback / Reflect 💭" },
    { path: "/saved-journeys", label: "Saved Journeys 💾" },
    { path: "/last-journey", label: "Last Journey ⏮️" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-black text-white flex flex-col items-center justify-center p-8">
      <h1 className="text-2xl font-semibold mb-6 text-cyan-300">
        🧭 DeepWavz Screen Navigator
      </h1>

      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        {screens.map((s) => (
          <button
            key={s.path}
            onClick={() => navigate(s.path)}
            className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 shadow-[0_0_12px_rgba(255,255,255,0.1)] transition-all text-sm font-semibold"
          >
            {s.label}
          </button>
        ))}
      </div>

      <p className="mt-8 text-xs text-neutral-400">
        Click any button to preview a live screen render.
      </p>
    </div>
  );
}
