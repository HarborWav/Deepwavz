// 🌊 MusicLibraryScreen_v14_PersistStableMount_Nov03_2025.tsx
// -----------------------------------------------------------------------------
// ✅ Fix: Ensures saved genres reload when returning from Playlist or Deepwavz
// ✅ Adds mountedRef + slight async defer after library load
// ✅ No UI, style, or canonical changes
// -----------------------------------------------------------------------------

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { mapToCanonical } from "@/Foundations/playlistBuilder_active";

type Track = {
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;
  year?: number;
  path?: string;
};

const STORAGE_KEY = "dw_library_selectedGenres";

export default function MusicLibraryScreen() {
  const navigate = useNavigate();

  const [library, setLibrary] = useState<Track[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const restoredRef = useRef(false);
  const mountedRef = useRef(false);

  // 🧭 Load the music library
  useEffect(() => {
    mountedRef.current = true;
    fetch("/localMusicLibrary.json", { cache: "no-cache" })
      .then((r) => r.json())
      .then((data) => {
        if (!mountedRef.current) return;
        setLibrary(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("⚠️ Library load failed:", err);
        setLibrary([]);
        setLoading(false);
      });
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // 💾 Restore saved selections AFTER library is ready (deferred tick)
  useEffect(() => {
    if (loading || restoredRef.current) return;
    restoredRef.current = true;
    setTimeout(() => {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setSelectedGenres(parsed);
            console.log("🎯 Restored saved genres (stable mount):", parsed);
          }
        } catch {
          console.warn("⚠️ Failed to parse saved genres");
        }
      } else {
        console.log("🎯 No saved genres found.");
      }
    }, 150); // ⏱️ small delay lets state settle before restore
  }, [loading]);

    // 💾 Persist whenever the user changes a selection (skip first empty mount)
  useEffect(() => {
    if (selectedGenres.length === 0) return; // 🚫 Skip empty initialization write
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedGenres));
    console.log("💾 Saved genres:", selectedGenres);
  }, [selectedGenres]);


  // 🎚️ Canonical genre list
  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    for (const t of library) set.add(mapToCanonical(t?.genre ?? ""));
    const ORDER = [
      "Classic Rock",
      "Classical / Score",
      "Easy Listening",
      "New Age",
      "Other",
      "Pop / Electronic",
      "Rock",
      "World / Reggae",
      "Hip-Hop / R&B",
      "Jazz / Blues",
      "Folk / Country",
      "Seasonal",
    ];
    const list = Array.from(set);
    return ORDER.filter((g) => list.includes(g)).concat(
      list.filter((g) => !ORDER.includes(g)).sort()
    );
  }, [library]);

  // 🟢 Genre toggle
  function toggleGenre(genre: string) {
    const canonical = mapToCanonical(genre);
    setSelectedGenres((prev) =>
      prev.includes(canonical)
        ? prev.filter((g) => g !== canonical)
        : [...prev, canonical]
    );
  }

  // 🧭 Continue forward
  function handleContinue() {
    localStorage.setItem("dw_last_navigation", "library");
    console.log("🌊 Library → Journey Setup with genres:", selectedGenres);
    navigate("/journey-setup");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0b16] text-white flex items-center justify-center">
        <p className="text-gray-400">Loading library…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0b16] text-white p-6 flex flex-col items-center">
      <h1 className="text-2xl font-bold text-cyan-400 mb-2">Music Library</h1>
      <p className="text-sm text-neutral-300 mb-6">
        Choose genres to include in your next journey
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 w-full max-w-[720px] mb-6">
        {availableGenres.map((genre) => {
          const active = selectedGenres.includes(genre);
          return (
            <button
              key={genre}
              onClick={() => toggleGenre(genre)}
              className={`px-3 py-2 rounded-full text-sm font-medium transition-all border ${
                active
                  ? "bg-cyan-600 text-white border-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                  : "bg-white/10 text-gray-300 border-white/10 hover:bg-white/20"
              }`}
              title={genre}
            >
              {genre}
            </button>
          );
        })}
      </div>

      <button
        onClick={handleContinue}
        className="px-6 py-2 rounded-full text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-white transition shadow-[0_0_14px_rgba(255,193,7,0.4)]"
      >
        Continue →
      </button>
    </div>
  );
}
