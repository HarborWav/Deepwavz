// 🎵 MusicLibraryScreen.tsx — Restored Data Load (Oct 31 2025)
// ✅ Loads /public/localMusicLibrary.json dynamically
// ✅ Preserves Gold UI layout + navigation
// ✅ Logs total track count for verification

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildPlaylist } from "@/Foundations/playlistBuilder_active";

interface Track {
  id?: string;
  title: string;
  artist: string;
  album?: string;
  genre: string;
  year?: number;
  duration?: number;
  filePath?: string;
  mood?: string;
  energy?: number;
  valence?: number;
}

export default function MusicLibraryScreen() {
  const navigate = useNavigate();
  const [library, setLibrary] = useState<Track[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null);

  // 🧠 Load local JSON library dynamically from /public
  useEffect(() => {
    async function loadLibrary() {
      try {
        const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: Track[] = await res.json();
        setLibrary(data);
        console.log(`🎵 Loaded ${data.length} tracks from localMusicLibrary.json`);
      } catch (err) {
        console.error("❌ Failed to load localMusicLibrary.json", err);
        setLibrary([]);
      }
    }
    loadLibrary();
  }, []);

  // 🧩 Derive unique genres and artists
  const genres = Array.from(new Set(library.map((t) => t.genre).filter(Boolean))).sort();
  const artists = Array.from(new Set(library.map((t) => t.artist).filter(Boolean))).sort();

  // 🎚️ Apply filters
  const filtered = library.filter((t) => {
    if (selectedGenre && t.genre !== selectedGenre) return false;
    if (selectedArtist && t.artist !== selectedArtist) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col">
      <div className="max-w-5xl mx-auto px-4 py-6 flex-grow">
        {/* 🪶 Header */}
        <h1 className="text-3xl font-bold mb-4 text-center">🎧 Music Library</h1>

        {/* 🎚️ Genre Selector */}
        <div className="mb-4 flex flex-wrap gap-2 justify-center">
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g === selectedGenre ? null : g)}
              className={`px-3 py-1 rounded-full border ${
                g === selectedGenre ? "bg-cyan-500 text-black" : "bg-transparent border-cyan-400"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {/* 🎤 Artist Selector */}
        <div className="mb-4 flex flex-wrap gap-2 justify-center">
          {artists.slice(0, 30).map((a) => (
            <button
              key={a}
              onClick={() => setSelectedArtist(a === selectedArtist ? null : a)}
              className={`px-3 py-1 rounded-full border ${
                a === selectedArtist ? "bg-pink-400 text-black" : "bg-transparent border-pink-400"
              }`}
            >
              {a}
            </button>
          ))}
        </div>

        {/* 🎵 Track List */}
        <div className="space-y-2 max-h-[60vh] overflow-y-auto border-t border-white/10 pt-3">
          {filtered.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No tracks match current filters.</p>
          ) : (
            filtered.slice(0, 50).map((t, i) => (
              <div
                key={i}
                className="flex justify-between items-center border-b border-white/10 py-1 px-2"
              >
                <span>{t.title}</span>
                <span className="text-gray-400 text-sm">{t.artist}</span>
              </div>
            ))
          )}
        </div>

        {/* 🟡 Continue Button */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate("/playlist")}
            className="bg-gradient-to-r from-cyan-400 to-amber-400 text-black font-semibold px-6 py-2 rounded-full shadow-lg"
          >
            Continue → Playlist Review
          </button>
        </div>
      </div>
    </div>
  );
}
