// MusicLibraryScreen.tsx
// Oct 18 2025 — Connected to localMusicLibrary.json
// 🎚️ Oct 26 2025 Patch — Multi-Genre Persistence Alignment with PlaylistScreen
// Displays artists, albums, or genres for discovery tuning

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import musicLibrary from "./localMusicLibrary.json"; // ✅ Local data source

interface Track {
  id: string;
  artist: string;
  album: string;
  genre: string;
  title: string;
  popularity?: number;
}

export default function MusicLibraryScreen() {
  const navigate = useNavigate();

  // 🪶 Multi-genre selection (synced with PlaylistScreen)
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  // 🧠 Load persisted selection
  useEffect(() => {
    const saved = localStorage.getItem("dw_library_selectedGenres");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSelectedGenres(parsed);
        }
      } catch (err) {
        console.warn("Could not parse saved genres:", err);
      }
    }
  }, []);

  // 💾 Persist selection whenever it changes
  useEffect(() => {
    localStorage.setItem(
      "dw_library_selectedGenres",
      JSON.stringify(selectedGenres)
    );
  }, [selectedGenres]);

  // Derive unique genres
  const genres = Array.from(new Set(musicLibrary.map((t: Track) => t.genre)));

  // Filter tracks based on all selected genres
  const filteredTracks =
    selectedGenres.length > 0
      ? musicLibrary.filter((t: Track) => selectedGenres.includes(t.genre))
      : musicLibrary;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col items-center p-6">
      <h1 className="text-3xl font-bold mb-2">🎧 Music Library</h1>
      <p className="text-sm text-gray-400 mb-6">
        Explore your available music by genre, artist, or popularity.
      </p>

      {/* Genre Filter */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {genres.map((g) => (
          <button
            key={g}
            onClick={() =>
              setSelectedGenres((prev) =>
                prev.includes(g)
                  ? prev.filter((x) => x !== g)
                  : [...prev, g]
              )
            }
            className={`px-4 py-2 rounded-full border ${
              selectedGenres.includes(g)
                ? "bg-cyan-600 border-cyan-400"
                : "border-gray-500 hover:border-cyan-400"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Music List */}
      <div className="w-full max-w-2xl space-y-2">
        {filteredTracks.map((track: Track) => (
          <div
            key={track.id}
            className="flex justify-between items-center bg-white/10 hover:bg-white/20 rounded-lg px-4 py-3 transition-all"
          >
            <span>
              <strong>{track.title}</strong> — {track.artist}
              <span className="text-gray-400 text-sm"> ({track.genre})</span>
            </span>
            <span className="text-sm text-gray-400">
              {track.popularity ? `⭐ ${track.popularity}` : ""}
            </span>
          </div>
        ))}
      </div>

      {/* Navigation Buttons */}
      <div className="mt-8 flex gap-4">
        <button
          onClick={() => navigate("/saved-journeys")}
          className="bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-full"
        >
          ⤺ Return to Saved Journeys
        </button>
        <button
          onClick={() => navigate("/journey-setup")}
          className="bg-cyan-600 hover:bg-cyan-700 px-6 py-3 rounded-full"
        >
          🌊 Back to DeepWavz
        </button>
      </div>
    </div>
  );
}
