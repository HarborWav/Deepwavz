// MusicLibraryScreen.tsx — DeepWavz Discovery Library (Build v1)
// Oct 18, 2025 — Select genres/artists to influence playlist creation
// Reads from /localMusicLibrary.json and saves user preferences to localStorage

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Album {
  title: string;
  cover: string;
}
interface Artist {
  name: string;
  albums: Album[];
}
interface Genre {
  genre: string;
  artists: Artist[];
}

export default function MusicLibraryScreen() {
  const [library, setLibrary] = useState<Genre[]>([]);
  const [expandedGenre, setExpandedGenre] = useState<string | null>(null);
  const [activeGenres, setActiveGenres] = useState<string[]>([]);
  const [activeArtists, setActiveArtists] = useState<string[]>([]);

  useEffect(() => {
    fetch("/localMusicLibrary.json")
      .then((r) => r.json())
      .then((data) => setLibrary(data))
      .catch(() => console.warn("⚠️ Could not load localMusicLibrary.json"));

    const savedGenres = JSON.parse(localStorage.getItem("deepwavzActiveGenres") || "[]");
    const savedArtists = JSON.parse(localStorage.getItem("deepwavzActiveArtists") || "[]");
    setActiveGenres(savedGenres);
    setActiveArtists(savedArtists);
  }, []);

  const toggleGenre = (genre: string) => {
    const updated = activeGenres.includes(genre)
      ? activeGenres.filter((g) => g !== genre)
      : [...activeGenres, genre];
    setActiveGenres(updated);
    localStorage.setItem("deepwavzActiveGenres", JSON.stringify(updated));
  };

  const toggleArtist = (artist: string) => {
    const updated = activeArtists.includes(artist)
      ? activeArtists.filter((a) => a !== artist)
      : [...activeArtists, artist];
    setActiveArtists(updated);
    localStorage.setItem("deepwavzActiveArtists", JSON.stringify(updated));
  };

  const handleBack = () => (window.location.href = "/journey-setup");

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white p-6">
      <h1 className="text-3xl font-bold text-center mb-4 text-cyan-300">
        Your Music Library
      </h1>
      <p className="text-center text-gray-400 mb-8">
        Select genres and artists to shape your future playlists.
      </p>

      <div className="space-y-4 max-w-3xl mx-auto">
        <AnimatePresence>
          {library.map((g) => (
            <motion.div
              key={g.genre}
              layout
              className={`p-4 rounded-xl bg-white/10 border ${
                activeGenres.includes(g.genre)
                  ? "border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]"
                  : "border-white/10"
              }`}
            >
              <div
                className="flex justify-between items-center cursor-pointer"
                onClick={() =>
                  setExpandedGenre(expandedGenre === g.genre ? null : g.genre)
                }
              >
                <h2 className="text-xl font-semibold">{g.genre}</h2>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleGenre(g.genre);
                  }}
                  className={`px-3 py-1 rounded-full text-xs border ${
                    activeGenres.includes(g.genre)
                      ? "bg-cyan-600 border-cyan-300"
                      : "bg-transparent border-gray-400 hover:border-cyan-300"
                  }`}
                >
                  {activeGenres.includes(g.genre) ? "Active" : "Activate"}
                </button>
              </div>

              {expandedGenre === g.genre && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-3 pl-4 border-l border-gray-700 space-y-2"
                >
                  {g.artists.map((a) => (
                    <div
                      key={a.name}
                      className={`p-2 rounded-lg cursor-pointer flex justify-between items-center ${
                        activeArtists.includes(a.name)
                          ? "bg-cyan-800/40"
                          : "hover:bg-white/10"
                      }`}
                      onClick={() => toggleArtist(a.name)}
                    >
                      <span>{a.name}</span>
                      <span className="text-xs text-gray-400">
                        {a.albums.length} albums
                      </span>
                    </div>
                  ))}
                </motion.div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Back */}
      <div className="flex justify-center mt-10">
        <button
          onClick={handleBack}
          className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-full text-white transition"
        >
          ⬅ Back to DeepWavz
        </button>
      </div>
    </div>
  );
}
