// 🎧 PlaylistScreen_ReviewApprove_v3_UIRestorePlusDropdown_Oct30_2025.tsx
// ---------------------------------------------------------------------------
// ✅ Restores clickable genre chips + “Add Genre” dropdown (from GoldContinue Oct27)
// ✅ Retains mergeJourneyData + remix + color/gradient protocol
// ✅ Works with playlistBuilder_v3c_ or newer builds (bridge compatible)
// ---------------------------------------------------------------------------

import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { buildPlaylist } from "@/Foundations/playlistBuilder_v3c_FullSelectMerge_Oct29_2025";
import { remixRejectedTracks } from "@/Foundations/playlistBuilder_v2_ProtocolStable_v2_5";

// 🧭 Local inline journey merge
function mergeJourneyData() {
  const base =
    JSON.parse(localStorage.getItem("dw_current_journey") || "null") || {};

  const selectedGenres =
    JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");
  const selectedArtists =
    JSON.parse(localStorage.getItem("dw_library_selectedArtists") || "[]");
  const includeSeasonal =
    JSON.parse(localStorage.getItem("dw_library_includeSeasonal") || "false");

  const merged = {
    ...base,
    selectedGenres,
    selectedArtists,
    includeSeasonal,
  };

  localStorage.setItem("dw_current_journey", JSON.stringify(merged));
  console.log("🧭 mergeJourneyData (inline) → merged journey saved:", merged);
  return merged;
}

export default function PlaylistScreen_ReviewApprove_v3_UIRestorePlusDropdown() {
  const navigate = useNavigate();
  const location = useLocation();

  const [playlist, setPlaylist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);
  const [selectedTracks, setSelectedTracks] = useState<number[]>([]);
  const [journey, setJourney] = useState<any | null>(null);
  const [genres, setGenres] = useState<string[]>([]);
  const [availableGenres, setAvailableGenres] = useState<string[]>([
    "Pop / Electronic",
    "Hip Hop / R&B",
    "Rock / Metal",
    "Folk / Country",
    "World / Reggae",
    "Classical / Piano",
  ]);

  // 🧭 Merge journey + preload genres
  useEffect(() => {
    const merged = mergeJourneyData();
    if (merged) {
      console.log("🧭 PlaylistScreen — received merged journey:", merged);
      setJourney(merged);
      setGenres(merged.selectedGenres || []);
    }
  }, []);

  // 🎶 Build playlist
  useEffect(() => {
    if (!journey) return;
    (async () => {
      console.log("🚀 Building playlist with genres:", genres);
      setLoading(true);
      const list = await buildPlaylist({
        ...journey,
        selectedGenres: genres,
      });
      setPlaylist(list || []);
      setLoading(false);
    })();
  }, [journey, genres]);

  // 🌀 Handle remix
  const handleRemix = async () => {
    if (!journey) return;
    setRemixing(true);
    const remixed = await remixRejectedTracks(journey, playlist, selectedTracks);
    setPlaylist(remixed);
    setSelectedTracks([]);
    setRemixing(false);
  };

  // 🎚️ Track flip toggle
  const toggleTrack = (index: number) => {
    setSelectedTracks((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  // 🎵 Add/Remove genre chip
  const toggleGenre = (genre: string) => {
    setGenres((prev) => {
      const exists = prev.includes(genre);
      const updated = exists ? prev.filter((g) => g !== genre) : [...prev, genre];
      localStorage.setItem("dw_library_selectedGenres", JSON.stringify(updated));
      return updated;
    });
  };

  const goldGradient =
    "bg-gradient-to-r from-yellow-600 via-yellow-500 to-yellow-400 hover:from-yellow-500 hover:to-yellow-300 text-white";
  const cyanButton =
    "bg-cyan-700 hover:bg-cyan-600 text-white border border-cyan-400";

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col">
      <div className="max-w-5xl mx-auto px-4 py-6 flex-grow">
        {/* 🪶 Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate("/journey-setup")}
            className={`px-5 py-2 rounded-full text-sm font-semibold shadow-md ${goldGradient}`}
          >
            ⤺ Back to Setup
          </button>

          <h1 className="text-2xl font-bold text-cyan-300 text-center flex-1">
            Review Playlist
          </h1>

          <button
            onClick={() => navigate("/now-playing")}
            className={`px-5 py-2 rounded-full text-sm font-semibold shadow-md ${goldGradient}`}
          >
            Continue Journey
          </button>
        </div>

        {/* 🎧 Genre Chips + Add Dropdown */}
        <div className="flex flex-wrap gap-2 justify-center mb-6">
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => toggleGenre(g)}
              className={`px-3 py-1.5 rounded-full text-xs border ${
                genres.includes(g)
                  ? "border-cyan-400 bg-cyan-700/50 text-white"
                  : "border-white/20 bg-white/5 text-gray-400"
              } hover:bg-cyan-800/40 transition`}
            >
              {g}
            </button>
          ))}

          {/* ➕ Add Genre Dropdown */}
          <div className="relative">
            <select
              className="px-3 py-1.5 rounded-full text-xs border border-cyan-400 bg-cyan-900/40 text-cyan-200 cursor-pointer"
              onChange={(e) => {
                const val = e.target.value;
                if (val && !genres.includes(val)) toggleGenre(val);
              }}
              defaultValue=""
            >
              <option value="" disabled>
                + Add Genre
              </option>
              {availableGenres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 💫 Status */}
        {loading ? (
          <p className="text-center text-neutral-400 mt-10">
            Generating playlist...
          </p>
        ) : playlist.length === 0 ? (
          <p className="text-center text-pink-400 mt-10">
            No songs found for this journey.
          </p>
        ) : (
          <>
            {/* 🎵 Playlist Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {playlist.map((track, idx) => {
                const flipped = selectedTracks.includes(idx);
                return (
                  <div
                    key={`${track.artist}-${track.title}-${idx}`}
                    className={`relative rounded-xl border p-4 transition transform ${
                      flipped
                        ? "rotate-y-180 bg-pink-900/40 border-pink-400"
                        : "bg-white/5 border-white/10 hover:bg-white/10"
                    }`}
                    onClick={() => toggleTrack(idx)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-sm">{track.title}</p>
                        <p className="text-xs text-neutral-400">
                          {track.artist} • {track.album}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-cyan-300">
                          {track.genre || "Unknown"}
                        </div>
                        <div className="text-[10px] text-neutral-400">
                          {Math.round((track.duration || 0) / 60)}m
                        </div>
                      </div>
                    </div>
                    {flipped && (
                      <div className="absolute inset-0 bg-pink-600/30 rounded-xl backdrop-blur-[1px] flex items-center justify-center">
                        <span className="text-pink-200 text-sm font-semibold">
                          Marked for Remix
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 🎛️ Remix Button */}
            {selectedTracks.length > 0 && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={handleRemix}
                  disabled={remixing}
                  className={`px-6 py-3 rounded-full font-semibold text-sm shadow-lg transition ${
                    remixing
                      ? "bg-white/10 text-gray-400"
                      : cyanButton + " animate-pulse"
                  }`}
                >
                  {remixing ? "Remixing…" : "Remix Selected Tracks"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
