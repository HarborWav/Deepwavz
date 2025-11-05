// 🧭 Archived: Pre-Bridge-Async Merge Stable Build — Oct 30 2025
// 🔒 Saved automatically before introducing async mergeJourneyData
// ---------------------------------------------------------------

// 🎧 PlaylistScreen_ReviewApprove_v3_UIRestore_Oct27_2025.tsx
// ---------------------------------------------------------------------------
// ✅ Foundation: v2_RemixVisualFix (Stable NavBuild + Remix + Flip logic)
// ✅ Restores header, gold gradient buttons, genre chips, dropdown placement
// ✅ Retains functional remix cycle and note color flip behavior
// ✅ Aligns to DeepWavz Navigation & Color Protocol (Oct 23 2025)
// ---------------------------------------------------------------------------

import { mergeJourneyData } from "@/Foundations/journeyBridge";
import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  buildPlaylist,
  remixRejectedTracks,
} from "@/Foundations/playlistBuilder_v2_ProtocolStable_v2_5";

export default function PlaylistScreen_ReviewApprove_v3_UIRestore() {
  const navigate = useNavigate();
  const location = useLocation();

  const [playlist, setPlaylist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);
  const [selectedTracks, setSelectedTracks] = useState<number[]>([]);
  const [journey, setJourney] = useState<any | null>(null);
  const [genres, setGenres] = useState<string[]>([]);

  // 🧭 Load merged journey context (moods + genres + artists)
useEffect(() => {
  const merged = mergeJourneyData();
  if (merged) {
    setJourney(merged);
    setGenres(merged.selectedGenres || []);
  }
}, []);


  // 🎶 Build playlist
  useEffect(() => {
    if (!journey || !genres) return;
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

  // 🌀 Handle remix (replace flipped songs)
  const handleRemix = async () => {
    if (!journey) return;
    setRemixing(true);
    const remixed = await remixRejectedTracks(journey, playlist, selectedTracks);
    setPlaylist(remixed);
    setSelectedTracks([]);
    setRemixing(false);
  };

  // 🎚️ Toggle track flip
  const toggleTrack = (index: number) => {
    setSelectedTracks((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  // 🎨 Button style helpers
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

        {/* 🎧 Genre Filter Summary */}
        <div className="flex flex-wrap gap-2 justify-center mb-6">
          {genres.length > 0 ? (
            genres.map((g) => (
              <span
                key={g}
                className="px-3 py-1.5 rounded-full text-xs border border-cyan-400 bg-cyan-800/40"
              >
                {g}
              </span>
            ))
          ) : (
            <p className="text-sm text-neutral-400">
              No genres selected — using full library
            </p>
          )}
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
