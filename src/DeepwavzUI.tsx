// src/DeepwavzUI.tsx
// 🌊 Deepwavz Journey Setup Screen — Protocol Stable (Oct 19 2025)
// Minimal edit: Added “🎶 View Music Library” navigation button (no other changes)

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

// ✅ Existing imports and hooks preserved


const DeepwavzUI: React.FC = () => {
  const navigate = useNavigate();
  const [currentMood, setCurrentMood] = useState("Calm");
  const [desiredMood, setDesiredMood] = useState("Energized");
  const [activity, setActivity] = useState("Walking");
  const [environment, setEnvironment] = useState("Outdoors");
  const [duration, setDuration] = useState(30);
  const [discovery, setDiscovery] = useState(0.5);

  useEffect(() => {
    const savedGenres = JSON.parse(localStorage.getItem("selectedGenres") || "[]");
    if (savedGenres.length > 0) {
      console.log("🎧 Selected Genres for this Journey:", savedGenres);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800 text-white p-6">
      <h1 className="text-4xl font-bold mb-2">🌊 Build Your Journey</h1>
      <p className="text-gray-400 mb-8 text-center max-w-xl">
        Select your current and desired mood, activity, and environment to create a personalized Deepwavz playlist.
      </p>

      {/* 🎚 Mood Selection */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <MoodWheel label="Current Mood" value={currentMood} onChange={setCurrentMood} />
        <MoodWheel label="Desired Mood" value={desiredMood} onChange={setDesiredMood} />
      </div>

      {/* 🏃 Activity + Environment */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <ActivityWheel label="Activity" value={activity} onChange={setActivity} />
        <ActivityWheel label="Environment" value={environment} onChange={setEnvironment} />
      </div>

      {/* 🕓 Duration + Discovery */}
      <div className="w-full max-w-md mb-6">
        <label className="block text-sm text-gray-400 mb-2">⏱ Duration (min)</label>
        <input
          type="range"
          min="5"
          max="120"
          step="5"
          value={duration}
          onChange={(e) => setDuration(parseInt(e.target.value))}
          className="w-full accent-cyan-400"
        />
        <p className="text-center text-gray-300">{duration} minutes</p>

        <label className="block text-sm text-gray-400 mt-6 mb-2">
          🌐 Discovery Preference (0 = Favorites / 1 = Explore)
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={discovery}
          onChange={(e) => setDiscovery(parseFloat(e.target.value))}
          className="w-full accent-pink-400"
        />
        <p className="text-center text-gray-300">{Math.round(discovery * 100)}% Discovery</p>
      </div>

      {/* 🎛 Library vs Streaming */}
      <div className="flex flex-col sm:flex-row gap-4 mt-8">
        <button
          onClick={() => navigate("/playlist")}
          className="px-8 py-4 bg-green-700 hover:bg-green-800 rounded-full text-white shadow-lg text-lg transition"
        >
          📚 Use My Library
        </button>
        <button
          onClick={() => navigate("/playlist")}
          className="px-8 py-4 bg-indigo-700 hover:bg-indigo-800 rounded-full text-white shadow-lg text-lg transition"
        >
          🌐 Use Streaming
        </button>
      </div>

      {/* 🎶 NEW – View Music Library Button (Safe Insertion per Protocol) */}
      <div className="mt-6">
        <button
          onClick={() => (window.location.href = "/music-library")}
          className="w-full sm:w-auto px-8 py-4 bg-blue-700 hover:bg-blue-800 rounded-full text-white shadow-lg text-lg transition"
        >
          🎶 View Music Library
        </button>
      </div>

      {/* 🚀 Start Journey */}
      <motion.button
        onClick={() => navigate("/playlist")}
        whileTap={{ scale: 0.95 }}
        className="mt-10 px-10 py-4 bg-cyan-600 hover:bg-cyan-700 rounded-full text-white text-xl font-semibold shadow-lg transition"
      >
        🚀 Create My Journey
      </motion.button>
    </div>
  );
};

export default DeepwavzUI;
