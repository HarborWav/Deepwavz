// PlaylistScreen_Test_clean.tsx — Deepwavz “Your Journey” Playlist (Test Build)
// Oct 18 2025 — fallback navigation version (link-based Back button)
// ✅ Works inside or outside Router
// ✅ Back button always takes user to /journey-setup

import React, { useState } from "react";

interface Song {
  id: number;
  title: string;
  accepted: boolean;
}

export default function PlaylistScreen_Test_clean() {
  const [songs, setSongs] = useState<Song[]>([
    { id: 1, title: "Morning Drift", accepted: true },
    { id: 2, title: "Ocean Memory", accepted: true },
    { id: 3, title: "Evening Glow", accepted: true },
  ]);

  const [remixNeeded, setRemixNeeded] = useState(false);

  const toggleSong = (id: number) => {
    setSongs((prev) =>
      prev.map((song) =>
        song.id === id ? { ...song, accepted: !song.accepted } : song
      )
    );
    setRemixNeeded(true);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800 text-white p-6">
      <h1 className="text-3xl font-bold mb-4">Your Journey</h1>
      <p className="text-sm text-gray-400 mb-6">
        Current: Calm → Desired: Energized • Activity: Walking • Environment: Outdoors
      </p>

      <div className="space-y-3 w-full max-w-md">
        {songs.map((song) => (
          <button
            key={song.id}
            onClick={() => toggleSong(song.id)}
            className={`w-full flex justify-between items-center px-4 py-3 rounded-lg transition-all ${
              song.accepted
                ? "bg-white/10 hover:bg-white/20"
                : "bg-red-500/20 hover:bg-red-500/30"
            }`}
          >
            <span>{song.title}</span>
            <span className="text-xl">{song.accepted ? "🎵" : "🎶"}</span>
          </button>
        ))}
      </div>

      {remixNeeded && (
        <button
          onClick={() => setRemixNeeded(false)}
          className="mt-6 px-5 py-2 rounded-full bg-pink-600 hover:bg-pink-700 transition"
        >
          Remix Playlist
        </button>
      )}

      {/* ▶ Start Journey */}
      <a
        href="/now-playing"
        className="mt-10 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-full text-white text-center"
      >
        Start Journey
      </a>

      {/* ⬅ Back to Deepwavz */}
      <a
        href="/journey-setup"
        className="mt-4 px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-full text-center transition"
      >
        ⬅ Back to Deepwavz
      </a>
    </div>
  );
}
