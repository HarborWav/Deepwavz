// SavedPlaylistScreen.tsx — Stable Navigation + Forward to Music Library
// ✅ Adds “View Music Library” button (navigates to /music-library)
// 🌀 Keeps “Return to Deepwavz” for back navigation
// Updated Oct 18, 2025

import React from "react";
import { useNavigate } from "react-router-dom";

const SavedPlaylistScreen: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800 text-white p-6">
      <h1 className="text-3xl font-bold mb-4">Your Saved Journeys</h1>
      <p className="text-sm text-gray-400 mb-10 text-center max-w-md">
        Here you’ll see playlists ranked by feedback and usage. Select a
        playlist to replay, or explore your music library for new discoveries.
      </p>

      {/* Placeholder content */}
      <div className="flex flex-col gap-3 items-center text-gray-300 mb-10">
        <span className="text-2xl">🎵</span>
        <p className="text-blue-300">
          Here you’ll see playlists ranked by feedback and usage.
        </p>
      </div>

      {/* 🔘 Navigation Buttons */}
      <div className="flex gap-4">
        <button
          onClick={() => navigate("/journey-setup")}
          className="bg-gray-800 hover:bg-gray-700 px-6 py-3 rounded-full text-gray-200 transition"
        >
          ⤺ Return to DeepWavz
        </button>

        <button
          onClick={() => navigate("/music-library")}
          className="bg-cyan-600 hover:bg-cyan-700 px-6 py-3 rounded-full text-white shadow-lg transition"
        >
          🎶 View Music Library
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-8 text-center">
        DeepWavz learns from your journeys — thank you for exploring and sharing
        your vibe.
      </p>
    </div>
  );
};

export default SavedPlaylistScreen;
