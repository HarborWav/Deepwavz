console.log("🧩 Loaded: PlaylistScreen_Test_clean.tsx");
// PlaylistScreen_Test_clean.tsx — Deepwavz "Your Journey" Playlist (Test Build)
// ✅ Oct 18, 2025 — Working version w/ Back button + Start Journey
// - Displays mock songs
// - Navigation: Back → DeepwavzUI (/journey-setup)
// - Start Journey → (future NowPlaying route placeholder)

import React, { useState } from "react";
import { motion } from "framer-motion";

export default function PlaylistScreen_Test_clean() {
  const [songs] = useState([
    { id: 1, title: "Morning Drift", accepted: true },
    { id: 2, title: "Ocean Memory", accepted: true },
    { id: 3, title: "Evening Glow", accepted: true },
  ]);

  const startJourney = () => {
    console.log("🎧 Starting journey...");
    window.location.href = "/now-playing"; // or use navigate if using hooks
  };

  return (
    <motion.div
      className="flex flex-col items-center justify-center h-screen bg-slate-900 text-white p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      {/* 🌀 Header */}
      <h1 className="text-3xl font-bold mb-2">Your Journey</h1>
      <p className="text-gray-400 mb-8 text-center text-sm">
        Current: Calm → Desired: Energized · Activity: Walking · Environment: Outdoors
      </p>

      {/* 🎵 Song List */}
      <div className="flex flex-col gap-3 w-full max-w-md mb-8">
        {songs.map((song) => (
          <div
            key={song.id}
            className={`flex justify-between items-center px-4 py-3 rounded-lg bg-slate-800 transition-all ${
              song.accepted ? "opacity-100" : "opacity-50"
            }`}
          >
            <span className="text-base">{song.title}</span>
            <span className="text-lg">🎵</span>
          </div>
        ))}
      </div>

      {/* 🚀 Start Journey Button */}
      <button
        onClick={startJourney}
        className="mt-4 px-8 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-full text-white text-lg shadow-lg transition"
      >
        🌊 Start Journey
      </button>

      {/* ⬅ Back to Journey Setup */}
      <button
        onClick={() => (window.location.href = "/journey-setup")}
        className="mt-4 px-6 py-3 rounded-full bg-gray-700 hover:bg-gray-600 text-gray-200 transition"
      >
        ⬅ Back to Journey Setup
      </button>
    </motion.div>
  );
}
