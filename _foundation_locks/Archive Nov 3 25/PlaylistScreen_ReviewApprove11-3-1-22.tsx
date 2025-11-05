// 🎵 PlaylistScreen_ReviewApprove_v3_9_AutoSync_Nov03_2025.tsx
// -----------------------------------------------------------------------------
// ✅ Auto-syncs with MusicLibrary unified selections (genres + artists + tracks)
// ✅ Rebuilds playlist dynamically when dw_current_selection changes
// ✅ Preserves full UI and routing logic
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Non-destructive edit; no App import rewrites
// -----------------------------------------------------------------------------

import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  buildPlaylist,
  mapToCanonical,
  CANONICAL_GENRES,
} from "@/Foundations/playlistBuilder_active";

type Track = any;

export default function PlaylistScreen_ReviewApprove() {
  const navigate = useNavigate();
  const location = useLocation();

  const [journey, setJourney] = useState<any>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedArtists, setSelectedArtists] = useState<string[]>([]);
  const [selectedTracks, setSelectedTracks] = useState<string[]>([]);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);

  // 🧭 Load journey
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

  // 🧠 Restore unified selection and auto-sync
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
    // 🔄 Listen for updates from MusicLibrary
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "dw_current_selection") {
        console.log("🔔 Selection change detected, reloading...");
        loadSelections();
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // 🎵 Build playlist when data ready
  useEffect(() => {
    async function run() {
      if (!journey) return;
      setLoading(true);
      try {
        const j = { ...journey, selectedGenres, selectedArtists, selectedTracks };
        const result = await buildPlaylist(j);
        setPlaylist(Array.isArray(result) ? result : []);
        console.log(
          "🎶 buildPlaylist() →",
          Array.isArray(result) ? result.length : 0,
          "tracks"
        );
      } catch (e) {
        console.error("⚠️ buildPlaylist failed:", e);
        setPlaylist([]);
      } finally {
        setLoading(false);
      }
    }
    run();
  }, [journey, selectedGenres, selectedArtists, selectedTracks]);

  const availableToAdd = useMemo(() => {
    const set = new Set(CANONICAL_GENRES);
    selectedGenres.forEach((g) => set.delete(g));
    return Array.from(set);
  }, [selectedGenres]);

  function addGenre(g: string) {
    const c = mapToCanonical(g);
    if (!selectedGenres.includes(c)) {
      const next = [...selectedGenres, c];
      persistSelections(next, selectedArtists, selectedTracks);
      setSelectedGenres(next);
    }
  }

  function removeGenre(g: string) {
    setSelectedGenres((prev) => {
      const next = prev.filter((x) => x !== g);
      persistSelections(next, selectedArtists, selectedTracks);
      console.log("🧹 Removed genre:", g, "→", next);
      return next;
    });
  }

  function persistSelections(genres: string[], artists: string[], tracks: string[]) {
    const payload = { genres, artists, tracks };
    localStorage.setItem("dw_current_selection", JSON.stringify(payload));
    localStorage.setItem("dw_library_selectedGenres", JSON.stringify(genres));
  }

  function handleRemix() {
    setRemixing(true);
    setTimeout(() => setRemixing(false), 300);
    setSelectedGenres((g) => [...g]);
  }

  function handleContinue() {
    localStorage.setItem("dw_current_playlist", JSON.stringify(playlist));
    navigate("/now-playing", { state: { journey, playlist } });
  }

  return (
    <div className="min-h-screen bg-[#0a0b16] text-white p-6">
      <div className="max-w-[960px] mx-auto">
        <h1 className="text-2xl font-bold text-center mb-1">Playlist Review</h1>

        <p className="text-sm text-center text-neutral-300 mb-4">
          From{" "}
          <span className="text-cyan-300">
            {journey?.currentMood ?? "Neutral"}
          </span>
          {" → "}
          <span className="text-cyan-300">
            {journey?.desiredMood ?? "Calm"}
          </span>
          {" · "}
          <span className="text-neutral-400">
            {journey?.activity ?? "Relaxing"}
          </span>
          {" in "}
          <span className="text-neutral-400">
            {journey?.environment ?? "Home"}
          </span>
        </p>

        {/* 🎵 Selected Genres */}
        <div className="flex flex-wrap gap-2 justify-center mb-4">
          {selectedGenres.length > 0 ? (
            selectedGenres.map((g) => (
              <button
                key={"sel-" + g}
                onClick={() => removeGenre(g)}
                className="px-3 py-1.5 rounded-full text-sm bg-amber-400/20 border border-amber-400 text-amber-300 hover:bg-amber-400/40 transition-all cursor-pointer flex items-center gap-1"
                title="Click to remove"
              >
                {g}
                <span className="text-amber-200 text-lg leading-none">×</span>
              </button>
            ))
          ) : (
            <p className="text-sm text-neutral-500 italic">No genres selected.</p>
          )}
        </div>

        {/* Add Genre Dropdown */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <select
            onChange={(e) => {
              if (e.target.value) addGenre(e.target.value);
              e.currentTarget.selectedIndex = 0;
            }}
            className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm"
            defaultValue=""
          >
            <option value="" disabled>
              + Add Genre
            </option>
            {availableToAdd.map((g) => (
              <option key={"opt-" + g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        {/* Playlist Display */}
        <div className="rounded-lg bg-white/5 border border-white/10 p-3 min-h-[56px]">
          {loading ? (
            <p className="text-neutral-400 text-center">Building playlist…</p>
          ) : playlist.length === 0 ? (
            <p className="text-neutral-400 text-center">No tracks found.</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {playlist.map((t: any, idx: number) => (
                <li key={"trk-" + idx} className="py-2 flex items-center justify-between">
                  <span className="text-sm text-neutral-200 truncate">
                    {t.title} — <span className="text-neutral-400">{t.artist}</span>
                  </span>
                  <span className="text-xs text-neutral-400">
                    {mapToCanonical(t.genre)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-3 mt-6">
          <button
            onClick={() => navigate("/journey-setup")}
            className="px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-400 text-black font-semibold"
          >
            ⤺ Back to Setup
          </button>
          <button
            onClick={handleRemix}
            className={`px-4 py-2 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white font-semibold ${
              remixing ? "animate-pulse" : ""
            }`}
          >
            Remix Playlist
          </button>
          <button
            onClick={handleContinue}
            className="px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-400 text-black font-semibold"
          >
            Continue Journey
          </button>
        </div>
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
// 🔏 Huber Protocol Footer Verification
// File Integrity: ✅ Auto-sync enabled · React parser safe
// Compatibility: MusicLibrary_v12C · playlistBuilder_GoldStandard_Nov03
// Tag: v3_9_AutoSync_Nov03_2025
// -----------------------------------------------------------------------------
