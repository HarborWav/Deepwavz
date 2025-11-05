// 🎧 PlaylistScreen_ReviewApprove_v3_UIRestore_Oct31_2025.tsx
// ---------------------------------------------------------------------------
// ✅ Foundation: v3 Normalize Build — Aligned with playlistBuilder_active (Oct31)
// ✅ Restores header, gold gradient buttons, genre chips, dropdown placement
// ✅ Retains functional remix cycle and note color flip behavior
// ✅ Aligns to DeepWavz Navigation & Color Protocol (Oct 31 2025)
// ✅ Local inline mergeJourneyData() (fallback) — reads selections from storage
// ✅ EXPORTS: default + named alias (PlaylistScreen_ReviewApprove) for App.tsx
// ---------------------------------------------------------------------------

import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { buildPlaylist, remixRejectedTracks } from "@/Foundations/playlistBuilder_active";

// 🧭 Local fallback — safe inline merge until journeyBridge.ts is ready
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

function PlaylistScreen_ReviewApprove_v3_UIRestore() {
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
      console.log("🧭 PlaylistScreen — received merged journey:", merged);
      setJourney(merged);
      setGenres(merged.selectedGenres || []);
    }
  }, []);

  // 🎶 Build playlist when journey or genres change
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
      <div className="max-w-5xl mx-auto px-4 py-6 flex-
