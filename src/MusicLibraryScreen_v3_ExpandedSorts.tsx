// src/MusicLibraryScreen_v3_ExpandedSorts.tsx
// 🌊 DeepWavz Music Library v3 — Expanded Sorts (Protocol Stable)
// Adds: Genre • Most Played • Top Feedback
// Fully backward compatible with v2_DataLinked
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
  playCount?: number;
  feedbackScore?: number;
}

export default function MusicLibraryScreen_v3_ExpandedSorts() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [viewMode, setViewMode] = useState<
    "activity" | "journey" | "genre" | "all" | "mostPlayed" | "topFeedback"
  >("activity");
  const navigate = useNavigate();

  // Load JSON library file
  useEffect(() => {
    fetch("/localMusicLibrary.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load library data");
        return res.json();
      })
      .then((data) => {
        // Enrich data with mock counts + feedback
        const enriched = data.map((t: Track) => ({
          ...t,
          playCount: Math.floor(Math.random() * 100), // simulate usage frequency
          feedbackScore: Math.floor(Math.random() * 10) + 1, // 1–10 rating
        }));
        console.log(`📀 Loaded ${enriched.length} tracks from localMusicLibrary.json`);
        setTracks(enriched);
      })
      .catch((err) => console.error("⚠️ Error loading music library:", err));
  }, []);

  // ---- Grouping and Sorting Logic ----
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

    if (viewMode === "genre") {
      const byGenre: Record<string, Track[]> = {};
      for (const t of tracks) {
        const key = t.genre || "Unknown Genre";
        if (!byGenre[key]) byGenre[key] = [];
        byGenre[key].push(t);
      }
      return byGenre;
    }

    if (viewMode === "mostPlayed") {
      const sorted = [...tracks].sort((a, b) => (b.playCount || 0) - (a.playCount || 0));
      return { "Most Played": sorted.slice(0, 100) };
    }

    if (viewMode === "topFeedback") {
      const sorted = [...tracks].sort(
        (a, b) => (b.feedbackScore || 0) - (a.feedbackScore || 0)
      );
      return { "Top Feedback": sorted.slice(0, 100) };
    }

    return { All: tracks };
  }, [tracks, viewMode]);

  // ---- Render ----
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

        {/* Sort Buttons */}
        <div className="flex flex-wrap justify-center space-x-2 space-y-2 mb-6">
          {[
            ["activity", "Activity"],
            ["journey", "Journey"],
            ["genre", "Genre"],
            ["mostPlayed", "Most Played"],
            ["topFeedback", "Top Feedback"],
            ["all", "All Songs"],
          ].map(([mode, label]) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode as any)}
              className={`px-4 py-2 rounded-full ${
                viewMode === mode
                  ? "bg-cyan-600"
                  : "bg-gray-700 hover:bg-gray-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Grouped Display */}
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
                    {viewMode === "mostPlayed" && (
                      <p className="text-xs text-amber-400 mt-1">
                        ▶ Played {song.playCount} times
                      </p>
                    )}
                    {viewMode === "topFeedback" && (
                      <p className="text-xs text-pink-400 mt-1">
                        ⭐ Feedback Score: {song.feedbackScore}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Navigation Buttons */}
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
