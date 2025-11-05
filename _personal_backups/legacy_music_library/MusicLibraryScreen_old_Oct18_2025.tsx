// 🎵 MusicLibraryScreen.tsx
// Protocol Edit #1 — Multi-Genre + Persistence Rebuild (Oct 26 2025)
// ✅ Safe for Stable_NavBuild_Oct21_2025
// ---------------------------------------------------------------
// Purpose:
//   • Displays user’s available genres from local library
//   • Allows multi-genre chip selection with persistence
//   • Adapts for local vs streaming library modes
//   • Prepares data for DeepWavzUI → Screen 3 journey integration
// ---------------------------------------------------------------

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// 🧠 Local library JSON lives in /public
// (Vite automatically serves /public at project root)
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

  // 🎚️ Local state
  const [musicLibrary, setMusicLibrary] = useState<Track[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [sourceMode, setSourceMode] = useState<"local" | "streaming">("local");

  // ------------------------------------------------------------
  // 🗂️ Load library from /public/localMusicLibrary.json
  // ------------------------------------------------------------
  useEffect(() => {
    async function loadLibrary() {
      try {
        const res = await fetch("/localMusicLibrary.json");
        const data: Track[] = await res.json();
        setMusicLibrary(data);
      } catch (err) {
        console.error("Could not load local music library:", err);
      }
    }
    loadLibrary();
  }, []);

  // ------------------------------------------------------------
  // 💾 Load previously selected genres
  // ------------------------------------------------------------
  useEffect(() => {
    const saved = localStorage.getItem("dw_library_selectedGenres");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setSelectedGenres(parsed);
      } catch (err) {
        console.warn("Could not parse saved genres:", err);
      }
    }

    const savedSource = localStorage.getItem("dw_library_sourceMode");
    if (savedSource === "streaming" || savedSource === "local")
      setSourceMode(savedSource);
  }, []);

  // ------------------------------------------------------------
  // 💾 Persist whenever genres or mode change
  // ------------------------------------------------------------
  useEffect(() => {
    localStorage.setItem(
      "dw_library_selectedGenres",
      JSON.stringify(selectedGenres)
    );
    localStorage.setItem("dw_library_sourceMode", sourceMode);
  }, [selectedGenres, sourceMode]);

  // ------------------------------------------------------------
  // 🎛️ Toggle functions
  // ------------------------------------------------------------
  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre)
        ? prev.filter((g) => g !== genre)
        : [...prev, genre]
    );
  };

  const toggleSource = () =>
    setSourceMode((prev) => (prev === "local" ? "streaming" : "local"));

  // ------------------------------------------------------------
  // 🎚️ Determine genre list based on source
  // ------------------------------------------------------------
  const allGenres = Array.from(new Set(musicLibrary.map((t) => t.genre))).sort();

  // For local libraries, offer a smaller "core" set if too many genres exist
  const reducedLocalGenres =
    allGenres.length > 20
      ? allGenres.filter((g) =>
          ["Rock", "Pop", "Classical", "Jazz", "Electronic", "Ambient"].includes(
            g
          )
        )
      : allGenres;

  const genresToDisplay =
    sourceMode === "local" ? reducedLocalGenres : allGenres;

  // Filter visible tracks
  const filteredTracks =
    selectedGenres.length === 0
      ? musicLibrary
      : musicLibrary.filter((t) => selectedGenres.includes(t.genre));

  // ------------------------------------------------------------
  // 🚀 Future Spotify Integration
  // ------------------------------------------------------------
  // When sourceMode === "streaming":
  //   • We will later load expanded genre taxonomy via Spotify API
  //   • The UI will still use these same chips, but populate from Spotify’s genre list
  //   • Selected genres will be stored exactly the same way for consistency

  // ------------------------------------------------------------
  // 🎨 UI
  // ------------------------------------------------------------
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col items-center p-6">
      <h1 className="text-3xl font-bold mb-2">🎧 Music Library</h1>

      <p className="text-sm text-gray-400 mb-4 text-center max-w-lg">
        Explore and customize your listening palette.{" "}
        {sourceMode === "local"
          ? "Local libraries show a reduced set of genres for better matching."
          : "Streaming mode will use Spotify’s full genre taxonomy."}
      </p>

      {/* Source Mode Toggle */}
      <div className="mb-6">
        <button
          onClick={toggleSource}
          className="px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 transition-all"
        >
          Mode:{" "}
          <span className="font-semibold text-cyan-400">
            {sourceMode === "local" ? "Local Library" : "Streaming (Spotify)"}
          </span>
        </button>
      </div>

      {/* Genre Chips */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {genresToDisplay.map((g) => (
          <button
            key={g}
            onClick={() => toggleGenre(g)}
            className={`px-4 py-2 rounded-full border text-sm transition-all ${
              selectedGenres.includes(g)
                ? "bg-cyan-600 border-cyan-400"
                : "border-gray-500 hover:border-cyan-400"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Track List */}
      <div className="w-full max-w-2xl space-y-2 overflow-y-auto max-h-[50vh]">
        {filteredTracks.map((track: Track) => (
          <div
            key={track.id}
            className="flex justify-between items-center bg-white/10 hover:bg-white/20 rounded-lg px-4 py-3 transition-all"
          >
            <span>
              <strong>{track.title}</strong> — {track.artist}
              <span className="text-gray-400 text-sm"> ({track.genre})</span>
            </span>
            {track.popularity && (
              <span className="text-sm text-gray-400">⭐ {track.popularity}</span>
            )}
          </div>
        ))}
      </div>

      {/* Navigation */}
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          onClick={() => navigate("/journey-setup")}
          className="bg-cyan-600 hover:bg-cyan-700 px-6 py-3 rounded-full"
        >
          🌊 Back to DeepWavz
        </button>
        <button
          onClick={() => navigate("/saved-journeys")}
          className="bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-full"
        >
          💾 Saved Journeys
        </button>
      </div>
    </div>
  );
}
