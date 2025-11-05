// 🎧 MusicLibraryScreen.tsx — Stable Restore + Valence Ready
// ------------------------------------------------------------
// ✅ Restores genre chip display + selection
// ✅ Reads /public/localMusicLibrary.json correctly
// ✅ Persists selections in localStorage → dw_library_selectedGenres
// ✅ Bridges DeepWavzUI ↔ Playlist Builder
// ✅ Adds placeholders for valence/energy (future Spotify fields)
// ✅ No rewrites to navigation or foundational code
// ------------------------------------------------------------
// Version: Stable_Restore_Oct26_2025

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// 🎵 Track type includes valence and energy for Spotify prep
interface Track {
  id: string;
  artist: string;
  album: string;
  genre: string;
  title: string;
  year?: number;
  duration?: number;
  mood?: string;
  energy?: number;
  valence?: number;
  filePath?: string;
}

export default function MusicLibraryScreen() {
  const navigate = useNavigate();

  const [tracks, setTracks] = useState<Track[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 🧠 Load library from JSON
  useEffect(() => {
    const loadLibrary = async () => {
      try {
        const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setTracks(data);
      } catch (err: any) {
        setError(`Failed to load music library: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };
    loadLibrary();
  }, []);

  // 🧩 Extract genres
  const genres = Array.from(new Set(tracks.map((t) => t.genre))).sort();

  // 💾 Load saved genre selections
  useEffect(() => {
    const saved = localStorage.getItem("dw_library_selectedGenres");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setSelectedGenres(parsed);
      } catch {
        console.warn("Failed to parse saved genres");
      }
    }
  }, []);

  // 💾 Save selections persistently
  useEffect(() => {
    localStorage.setItem("dw_library_selectedGenres", JSON.stringify(selectedGenres));
  }, [selectedGenres]);

  // 🎚️ Toggle genre chips
  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  // 🎼 Filter tracks based on selected genres
  const filteredTracks =
    selectedGenres.length > 0
      ? tracks.filter((t) => selectedGenres.includes(t.genre))
      : tracks;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col items-center p-6">
      <h1 className="text-3xl font-bold mb-2 text-cyan-300">🎧 Music Library</h1>
      <p className="text-sm text-gray-400 mb-6 text-center">
        Explore your tracks by genre and activity. Selections inform your next journey.
      </p>

      {loading && <p className="text-gray-400 mt-10">Loading library…</p>}
      {error && <p className="text-red-400 mt-10">{error}</p>}

      {!loading && !error && (
        <>
          {/* 🎛️ Genre Filters */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {genres.map((genre) => (
              <button
                key={genre}
                onClick={() => toggleGenre(genre)}
                className={`px-4 py-2 rounded-full border text-sm transition ${
                  selectedGenres.includes(genre)
                    ? "bg-cyan-700 border-cyan-400 text-white"
                    : "border-gray-600 text-gray-300 hover:border-cyan-400"
                }`}
              >
                {genre}
              </button>
            ))}
          </div>

          {/* 🎵 Track List */}
          <div className="w-full max-w-3xl space-y-2">
            {filteredTracks.map((track) => (
              <div
                key={track.id || `${track.artist}-${track.title}`}
                className="flex justify-between items-center bg-white/10 hover:bg-white/20 rounded-lg px-4 py-3 transition-all"
              >
                <span>
                  <strong>{track.title}</strong> — {track.artist}
                  <span className="text-gray-400 text-sm"> ({track.genre})</span>
                </span>
                <span className="text-xs text-gray-400">
                  {track.valence !== undefined
                    ? `💫 ${track.valence}`
                    : track.energy !== undefined
                    ? `⚡ ${track.energy}`
                    : ""}
                </span>
              </div>
            ))}
          </div>

          {/* 🔙 Navigation Buttons */}
          <div className="mt-10 flex gap-4">
            <button
              onClick={() => navigate("/journey-setup")}
              className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 px-6 py-3 rounded-full text-white shadow-lg"
            >
              ⤺ Back to Setup
            </button>
            <button
              onClick={() => navigate("/saved-journeys")}
              className="bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-full text-white"
            >
              💾 Saved Journeys
            </button>
          </div>
        </>
      )}
    </div>
  );
}
