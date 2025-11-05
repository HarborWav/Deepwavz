// 🎵 PlaylistScreen_ReviewApprove_v3_9K_CaptainsCabin_StableLogic_Nov06_2025.tsx
// -----------------------------------------------------------------------------
// ✅ Captain’s Cabin (LFEO):
//    • Non-destructive visual layer over Nov 04 stable logic (v3_9D)
//    • Foreground compass overlay (NO glow, 50% transparency)
//    • Gentle rocking (±0.5°, 60s loop); UI remains steady & interactive
//    • Golden header; keeps original genre/artist/track flow + Remix logic
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — LFEO (Leave File, Edits Only). No functional changes.
// -----------------------------------------------------------------------------

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { buildPlaylist } from "@/Foundations/playlistBuilder_active";

const CANONICAL_GENRES = [
  "Rock", "Pop", "Hip-Hop", "Jazz", "Classical", "Country", "R&B", "Electronic",
  "Indie", "Alternative", "Metal", "Folk", "Reggae", "Soul", "Blues",
  "Dance", "Ambient", "Soundtrack", "World", "Punk", "Chill", "Instrumental",
];

type Track = any;

export default function PlaylistScreen_ReviewApprove() {
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [journey, setJourney] = useState<any>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedArtists, setSelectedArtists] = useState<string[]>([]);
  const [selectedTracks, setSelectedTracks] = useState<string[]>([]);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  // 🧭 Load journey (unchanged)
  useEffect(() => {
    const fromNav = (location.state as any)?.journey || null;
    const fromStorage = localStorage.getItem("dw_current_journey");
    const parsed = fromStorage ? safeParse(fromStorage) : null;
    const j =
      fromNav ||
      parsed || {
        currentMood: "Neutral",
        desiredMood: "Calm",
        environment: "Home",
        activity: "Relaxing",
        duration: 30,
        discovery: 50,
        sourceMode: "local",
      };
    setJourney(j);
  }, [location.state]);

  // 🧠 Restore unified selection + auto-sync (unchanged)
  function loadSelections() {
    const unified = localStorage.getItem("dw_current_selection");
    if (unified) {
      const parsed = safeParse(unified);
      if (parsed) {
        setSelectedGenres(parsed.genres || []);
        setSelectedArtists(parsed.artists || []);
        setSelectedTracks(parsed.tracks || []);
        console.log("📦 Synced unified selection →", parsed);
        return;
      }
    }
    const legacy = safeParse(
      localStorage.getItem("dw_library_selectedGenres") || "[]"
    );
    if (Array.isArray(legacy)) setSelectedGenres(legacy);
  }

  useEffect(() => {
    loadSelections();
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "dw_current_selection") {
        console.log("🔔 Selection change detected, reloading...");
        loadSelections();
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // 🎵 Build playlist (unchanged)
  useEffect(() => {
    async function run() {
      if (!journey) return;
      setLoading(true);
      try {
        const j = { ...journey, selectedGenres, selectedArtists, selectedTracks };
        const result = await buildPlaylist(j);
        setPlaylist(Array.isArray(result) ? result : []);
        console.log("🎶 buildPlaylist() →", result?.length || 0, "tracks");
      } catch (e) {
        console.error("⚠️ buildPlaylist failed:", e);
        setPlaylist([]);
      } finally {
        setLoading(false);
      }
    }
    run();
  }, [journey, selectedGenres, selectedArtists, selectedTracks]);

  // 🧩 Available genres list (unchanged)
  const availableToAdd = useMemo(() => {
    const set = new Set(CANONICAL_GENRES);
    selectedGenres.forEach((g) => set.delete(g));
    return Array.from(set);
  }, [selectedGenres]);

  // Dropdown fade (unchanged)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        if (showDropdown) {
          setFadeOut(true);
          setTimeout(() => {
            setShowDropdown(false);
            setFadeOut(false);
          }, 400);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showDropdown]);

  function addGenre(g: string) {
    if (!selectedGenres.includes(g)) {
      const next = [...selectedGenres, g];
      persistSelections(next, selectedArtists, selectedTracks);
      setSelectedGenres(next);
    }
  }

  function removeGenre(g: string) {
    setSelectedGenres((prev) => {
      const next = prev.filter((x) => x !== g);
      persistSelections(next, selectedArtists, selectedTracks);
      return next;
    });
  }

  function persistSelections(genres: string[], artists: string[], tracks: string[]) {
    const payload = { genres, artists, tracks };
    localStorage.setItem("dw_current_selection", JSON.stringify(payload));
    localStorage.setItem("dw_library_selectedGenres", JSON.stringify(genres));
  }

  // 🎧 Remix (selective replacement — LFEO)
function handleRemix() {
  const rejectedIndexes = playlist
    .map((t, i) => (t.rejected ? i : -1))
    .filter((i) => i !== -1);

  if (rejectedIndexes.length === 0) return;

  const rejected = rejectedIndexes.map(
    (i) => `${playlist[i].title}-${playlist[i].artist}`
  );

  setRemixing(true);

  (async () => {
    try {
      const j = { ...journey, selectedGenres, selectedArtists, selectedTracks };
      const rebuilt = await buildPlaylist(j, { rejectedTracks: rejected });

      if (Array.isArray(rebuilt) && rebuilt.length > 0) {
        setPlaylist((prev) =>
          prev.map((track, i) =>
            rejectedIndexes.includes(i)
              ? rebuilt[i % rebuilt.length] // only replace rejected tracks
              : track
          )
        );
        console.log(
          "🎧 Selective Remix complete — replaced",
          rejectedIndexes.length,
          "tracks"
        );
      }
    } catch (e) {
      console.error("⚠️ Selective Remix failed:", e);
    } finally {
      setRemixing(false);
    }
  })();
}

  function toggleReject(idx: number) {
    setPlaylist((prev) =>
      prev.map((t, i) => (i === idx ? { ...t, rejected: !t.rejected } : t))
    );
  }

  function handleContinue() {
    localStorage.setItem("dw_current_playlist", JSON.stringify(playlist));
    navigate("/now-playing", { state: { journey, playlist } });
  }

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen bg-[#0a0b16] text-white">
        Building your playlist…
      </div>
    );

  // ---------------------------------------------------------------------------
 // 🌅 Captain’s Cabin Visual Layer (Foreground Compass; LFEO)
// ---------------------------------------------------------------------------
return (
  <div className="relative min-h-screen text-white overflow-hidden flex flex-col items-center justify-start">
    {/* Rocking BACKGROUND (subtle navy gradient) */}
    <motion.div
      className="absolute inset-0 z-0 bg-gradient-to-b from-[#070b1b] to-[#0b1025]"
      animate={{ rotate: [0, 0.5, 0, -0.5, 0] }}
      transition={{ duration: 60, repeat: Infinity, ease: "easeInOut" }}
    />

    {/* Golden-glow header */}
    <div className="relative z-20 mt-6 mb-2 text-center">
      <motion.h1
        className="text-2xl font-bold text-amber-300 drop-shadow-[0_0_10px_rgba(255,200,120,0.6)]"
        style={{
          textShadow:
            "0 0 8px rgba(255,200,100,0.8), 0 0 20px rgba(255,180,60,0.4)",
          opacity: 0.9,
        }}
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      >
        Captain’s Cabin
      </motion.h1>
    </div>

    {/* Foreground Compass Overlay — 25% glow, 50% transparency */}
    <motion.div
      className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none"
      animate={{ rotate: [0, 0.5, 0, -0.5, 0] }}
      transition={{ duration: 60, repeat: Infinity, ease: "easeInOut" }}
    >
   <motion.img
  src="/assets/Compass Raw.png"
  alt="Captain's Compass"
  className="w-[52%] max-w-2xl"
  style={{
    opacity: 0.25, // 25% visible → 75% transparent
    filter: "drop-shadow(0 0 60px rgba(255,200,80,0.6))",
    mixBlendMode: "normal",
  }}
  animate={{ scale: [1, 1.008, 1] }}
  transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
/>

    </motion.div>


      {/* Foreground UI (original content; logic untouched) */}
      <div className="relative z-30 w-full flex flex-col items-center px-6 py-8">
        <h1 className="text-xl text-cyan-400 mb-1">🎵 Playlist Review</h1>
        <p className="text-sm text-gray-300 mb-3 text-center">
          From <span className="text-cyan-400">{journey?.currentMood}</span> →{" "}
          <span className="text-amber-400">{journey?.desiredMood}</span> ·{" "}
          {journey?.activity} in {journey?.environment}
        </p>

        {/* 🎛️ Genre Chips (unchanged) */}
        <div className="flex flex-wrap justify-center gap-2 mb-6 relative w-full max-w-2xl">
          {selectedGenres.map((g) => (
            <button
              key={g}
              onClick={() => removeGenre(g)}
              className="px-3 py-1 rounded-full text-sm font-medium transition-all bg-gradient-to-r from-[#00e0ff40] to-[#0088ff40] border border-cyan-400/40 text-cyan-200 shadow-[0_0_8px_rgba(0,255,255,0.4)] hover:shadow-[0_0_12px_rgba(0,255,255,0.7)]"
              title="Click to remove"
            >
              🎵 {g}
            </button>
          ))}

          {/* Add Genre Dropdown */}
          <div className="w-full flex justify-center mt-2" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-sm hover:bg-white/20 border border-cyan-300/30"
            >
              + Add Genre ({selectedGenres.length})
            </button>

            {showDropdown && (
              <div
                className={`absolute left-1/2 transform -translate-x-1/2 mt-2 max-h-48 overflow-y-auto w-48 bg-[#151726] border border-white/10 rounded-lg shadow-lg z-50 transition-opacity duration-400 ${
                  fadeOut ? "opacity-0" : "opacity-100"
                }`}
              >
                {availableToAdd.map((g) => (
                  <div
                    key={g}
                    onClick={() => addGenre(g)}
                    className="px-3 py-2 text-sm cursor-pointer text-gray-300 hover:bg-cyan-600/20 hover:text-cyan-200 transition-all"
                  >
                    {g}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 🎶 Playlist (unchanged) */}
        <div className="w-full max-w-md rounded-xl overflow-hidden shadow-[0_0_10px_rgba(255,255,255,0.05)] backdrop-blur-md bg-white/5">
          {playlist.map((t, idx) => (
  <div
    key={idx}
    className={`flex justify-between items-center px-4 py-3 ${
      idx % 2 === 0 ? "bg-[#0f101c]/60" : "bg-[#151726]/60"
    } border-b border-white/10`}
  >
    <div className="flex-1 min-w-0 pr-3">
      <p className="text-sm font-semibold text-neutral-100 truncate max-w-[80%]">
        {t.title}
      </p>
      <p className="text-xs text-gray-400 truncate max-w-[80%]">
        {t.artist || "AI Curated"} · {t.genre || "Unknown"}
      </p>
    </div>
    <button
      onClick={() => toggleReject(idx)}
      className={`w-8 h-8 rounded-full flex items-center justify-center transform transition-transform duration-500 ${
        t.rejected ? "rotate-180" : ""
      }`}
      style={{
        background: t.rejected
          ? "radial-gradient(circle, rgba(255,130,180,0.6) 0%, rgba(255,130,180,0.3) 60%, rgba(255,255,255,0.15) 100%)"
          : "radial-gradient(circle, rgba(0,255,255,0.5) 0%, rgba(0,255,255,0.25) 60%, rgba(255,255,255,0.15) 100%)",
        boxShadow: t.rejected
          ? "0 0 16px rgba(255,130,180,0.8)"
          : "0 0 16px rgba(0,255,255,0.8)",
      }}
      title={t.rejected ? "Rejected" : "Keep"}
    >
      <span
        style={{
          fontSize: 18,
          color: "black",
          transition: "transform 0.5s ease",
          transform: t.rejected ? "rotate(180deg)" : "rotate(0deg)",
        }}
      >
        🎵
      </span>
    </button>
  </div>
))}

        </div>

        {/* 🧭 Controls (unchanged) */}
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          <button
            onClick={() => {
              persistSelections(selectedGenres, selectedArtists, selectedTracks);
              navigate("/music-library");
            }}
            className="bg-gradient-to-r from-cyan-400 to-blue-400 text-white font-semibold px-5 py-2 rounded-full shadow-[0_0_8px_rgba(0,255,255,0.5)]"
          >
            ⤺ Back to Library
          </button>

          <button
            onClick={() => navigate("/journey-setup")}
            className="bg-gradient-to-r from-amber-400 to-amber-200 text-white font-semibold px-5 py-2 rounded-full shadow-[0_0_8px_rgba(255,193,7,0.5)]"
          >
            ⤺ Back to Setup
          </button>

          <button
            disabled={!playlist.some((t) => t.rejected) || remixing}
            onClick={handleRemix}
            className={`px-5 py-2 rounded-full font-semibold transition-all ${
              playlist.some((t) => t.rejected)
                ? "bg-cyan-400 text-white shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                : "bg-white/10 text-gray-500"
            }`}
          >
            {remixing ? "Remixing..." : "🎧 Remix"}
          </button>

          <button
            onClick={handleContinue}
            className="bg-amber-400 text-white font-semibold px-5 py-2 rounded-full shadow-[0_0_8px_rgba(255,193,7,0.5)]"
          >
            🚀 Continue Journey
          </button>
        </div>

        <p className="text-xs text-gray-500 mt-3">
          Tap 🎵 to reject (pink glow), then Remix to replace.
        </p>
      </div>
    </div>
  );
}

function safeParse(s: string) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

// -----------------------------------------------------------------------------
// 🔏 Huber Protocol Footer Verification — LFEO
// File Integrity: ✅ Visual layer added; logic unchanged from v3_9D (Nov 04 2025)
// Compatibility: MusicLibrary_v12C · playlistBuilder_v4B_UnionRemix
// Tag: v3_9K_CaptainsCabin_StableLogic_Nov06_2025 (LFEO)
// -----------------------------------------------------------------------------
