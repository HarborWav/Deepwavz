// src/MusicLibraryScreen_v2_DataLinked.tsx
// 🎶 DeepWavz Music Library — Data Linked v2 (Protocol Stable)
// Loads public/localMusicLibrary.json, sorts by Activity → Journey → All Songs
// Safe integration: routed via /music-library in App.tsx

import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

interface Track {
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;
  mood: {
    activity: string;
    environment: string;
    journey: string;
  };
  modified: string;
  path: string;
}

export default function MusicLibraryScreen_v2_DataLinked() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [viewMode, setViewMode] = useState<"activity" | "journey" | "all">(
    "activity"
  );
  const navigate = useNavigate();

  // Load JSON library file
  useEffect(() => {
    fetch("/localMusicLibrary.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load library data");
        return res.json();
      })
      .then((data) => {
        console.log(`📀 Loaded ${data.length} tracks from localMusicLibrary.json`);
        setTracks(data);
      })
      .catch((err) => console.error("⚠️ Error loading music library:", err));
  }, []);

  // Sort and group data dynamically
  const grouped = useMemo(() => {
    if (viewMode === "activity") {
      const byActivity: Record<string, Track[]> = {};
      for (const t of tracks) {
        const key = t.mood?.activity || "Uncategorized";
        if (!byActivity[key]) byActivity[key] = [];
        byActivity[key].push(t);
      }
      return byActivity;
    }

    if (viewMode === "journey") {
      const byJourney: Record<string, Track[]> = {};
      for (const t of tracks) {
        const key = t.mood?.journey || "Unknown Journey";
        if (!byJourney[key]) byJourney[key] = [];
        byJourney[key].push(t);
      }
      return byJourney;
    }

    return { All: tracks };
  }, [tracks, viewMode]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white p-6">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl font-bold text-center mb-4">
          🎧 Your DeepWavz Library
        </h1>

        <div className="flex justify-center space-x-3 mb-6">
          <button
            onClick={() => setViewMode("activity")}
            className={`px-4 py-2 rounded-full ${
              viewMode === "activity"
                ? "bg-cyan-600"
                : "bg-gray-700 hover:bg-gray-600"
            }`}
          >
            Activity
          </button>
          <button
            onClick={() => setViewMode("journey")}
            className={`px-4 py-2 rounded-full ${
              viewMode === "journey"
                ? "bg-cyan-600"
                : "bg-gray-700 hover:bg-gray-600"
            }`}
          >
            Journey
          </button>
          <button
            onClick={() => setViewMode("all")}
            className={`px-4 py-2 rounded-full ${
              viewMode === "all"
                ? "bg-cyan-600"
                : "bg-gray-700 hover:bg-gray-600"
            }`}
          >
            All Songs
          </button>
        </div>

        <div className="space-y-8">
          {Object.entries(grouped).map(([group, items]) => (
            <motion.div
              key={group}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              <h2 className="text-2xl font-semibold mb-2 text-cyan-400">
                {group} ({items.length})
              </h2>
              <div className="grid md:grid-cols-3 gap-3">
                {items.map((song, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.02 }}
                    className="bg-white/10 p-4 rounded-xl shadow-md hover:bg-white/20 transition"
                  >
                    <p className="font-semibold">{song.title}</p>
                    <p className="text-sm text-gray-300">
                      {song.artist} • {song.album}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {song.genre} • {Math.round(song.duration / 60)}m
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex justify-center mt-10 space-x-4">
          <button
            onClick={() => navigate("/saved-journeys")}
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-full text-white"
          >
            ⤺ Back to Journeys
          </button>
          <button
            onClick={() => navigate("/journey-setup")}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-full text-white"
          >
            🌊 Return to DeepWavz
          </button>
        </div>
      </motion.div>
    </div>
  );
}
