// 🎧 MusicLibraryScreen.tsx — Stable_PlaylistHybrid_Oct27_2025
// ------------------------------------------------------------
// ✅ Restores genre chip display + selection
// ✅ Reads /public/localMusicLibrary.json correctly
// ✅ Persists selections in localStorage → dw_library_selectedGenres
// ✅ Adds Seasonal toggle (Christmas/Holiday/Halloween/etc.)
// ✅ Bridges DeepWavzUI ↔ Playlist Builder
// ✅ No foundational rewrites
// ------------------------------------------------------------
// Version: Stable_PlaylistHybrid_Oct27_2025

import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";

// 🎵 Track type includes valence and energy for Spotify prep
interface Track {
  id?: string;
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
  const [includeSeasonal, setIncludeSeasonal] = useState<boolean>(() => {
    return localStorage.getItem("dw_include_seasonal") === "true";
  });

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

  // 💾 Persist seasonal preference
  useEffect(() => {
    localStorage.setItem("dw_include_seasonal", includeSeasonal.toString());
  }, [includeSeasonal]);

  // 🎚️ Toggle genre chips
  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  // 🌤️ Seasonal filter keywords
  const seasonalKeywords = [
    "christmas",
    "holiday",
    "halloween",
    "easter",
    "valentine",
    "xmas",
    "winter",
    "summer hits",
  ];

  // 🧩 Extract & filter genres dynamically
  const genres = useMemo(() => {
    const all = Array.from(new Set(tracks.map((t) => t.genre))).sort((a, b) =>
      a.localeCompare(b)
    );
    if (includeSeasonal) return all;

    // exclude if any keyword match
    return all.filter(
      (g) =>
        !seasonalKeywords.some((kw) =>
          g.toLowerCase().includes(kw.toLowerCase())
        )
    );
  }, [tracks, includeSeasonal]);

  // 🎼 Filter tracks based on selected genres & seasonal toggle
  const filteredTracks = useMemo(() => {
    const list =
      selectedGenres.length > 0
        ? tracks.filter((t) => selectedGenres.includes(t.genre))
        : tracks;

    if (includeSeasonal) return list;

    // exclude seasonal tracks silently
    return list.filter(
      (t) =>
        !seasonalKeywords.some((kw) =>
          (t.genre || "").toLowerCase().includes(kw.toLowerCase())
        )
    );
  }, [tracks, selectedGenres, includeSeasonal]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col items-center p-6">
      <h1 className="text-3xl font-bold mb-2 text-cyan-300">🎧 Music Library</h1>
      <p className="text-sm text-gray-400 mb-6 text-center">
        Explore your tracks by genre and activity. Selections inform your next journey.
      </p>

      {/* ☀️ Seasonal toggle */}
      <div className="flex items-center gap-2 mb-6">
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={includeSeasonal}
            onChange={() => setIncludeSeasonal((prev) => !prev)}
            className="mr-2 accent-cyan-400"
          />
          <span className="text-sm text-gray-300">
            Include Seasonal / Holiday Genres
          </span>
        </label>
      </div>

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
                  <span class
