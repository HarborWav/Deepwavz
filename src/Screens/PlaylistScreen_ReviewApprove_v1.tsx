// 🎵 PlaylistScreen_ReviewApprove_v1.tsx
// ✅ Gold Build Alignment + Voice Journey Integration Patch (Oct 28, 2025)
// -------------------------------------------------------
// • Auto-loads journey from EntryScreen voice interpretation
// • Preserves remix + continue flow
// • 100% backward compatible with manual mood setup
// -------------------------------------------------------

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  buildPlaylist,
  remixRejectedTracks,
} from "@/Foundations/playlistBuilder_v1_ProtocolStable_v2_Backup_Oct22_2025";

export default function PlaylistScreen_ReviewApprove_v1() {
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);
  const [journey, setJourney] = useState({
    currentMood: "Neutral",
    desiredMood: "Calm",
    environment: "Home",
    activity: "Relaxing",
    duration: 20,
  });

  // 🪄 Auto-load Voice-Captured Journey (v17 Integration)
  useEffect(() => {
    const stored = localStorage.getItem("dw_current_journey");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        console.log("🎧 Voice Journey Detected:", parsed);
        setJourney(parsed);
        buildPlaylist(parsed).then((pl) => {
          setPlaylist(pl);
          setLoading(false);
        });
      } catch (err) {
        console.error("❌ Could not parse stored journey:", err);
        setLoading(false);
      }
    } else {
      console.log("ℹ️ No stored voice journey found, fallback to manual setup.");
      loadManualJourney();
    }
  }, []);

  // 🧠 Fallback if no voice input exists
  async function loadManualJourney() {
    try {
      const stored =
        JSON.parse(localStorage.getItem("dw_current_journey") || "null") || journey;
      setJourney(stored);
      const pl = await buildPlaylist(stored);
      setPlaylist(pl);
    } catch (err) {
      console.error("⚠️ Playlist load error:", err);
    } finally {
      setLoading(false);
    }
  }

  // 🔁 Remix handler (no change)
  const handleRemix = async () => {
    if (!playlist.length) return;
    setRemixing(true);
    try {
      const rejectedIndices = []; // Placeholder for UI tracking later
      const remixed = await remixRejectedTracks(journey, playlist, rejectedIndices);
      setPlaylist(remixed);
    } catch (err) {
      console.error("Remix failed:", err);
    } finally {
      setRemixing(false);
    }
  };

  // 🟡 Continue → Now Playing
  const handleContinue = () => navigate("/now-playing");

  // ⤺ Back → Journey Setup
  const handleBack = () => navigate("/journey-setup");

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white px-6">
      {/* 🌀 Header */}
      <h1 className="text-4xl font-bold mb-2 text-blue-200 drop-shadow-lg">
        Your Playlist Journey
      </h1>
      <p className="text-sm text-gray-400 mb-8">
        {journey.currentMood} → {journey.desiredMood} • {journey.activity} at{" "}
        {journey.environment}
      </p>

      {/* ⏳ Loading State */}
      {loading ? (
        <div className="text-gray-400 animate-pulse">Building your playlist...</div>
      ) : (
        <>
          {/* 🎶 Playlist List */}
          <div className="w-full max-w-md bg-white/10 rounded-2xl p-4 mb-8 overflow-y-auto shadow-xl backdrop-blur-lg">
            {playlist.map((track, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center border-b border-white/10 py-2 last:border-none"
              >
                <span className="text-gray-200 text-sm truncate">{track.title}</span>
                <span className="text-gray-400 text-xs">{track.artist}</span>
              </div>
            ))}
          </div>

          {/* 🛠️ Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleRemix}
              disabled={remixing}
              className={`px-5 py-2 rounded-2xl text-sm font-semibold ${
                remixing
                  ? "bg-white/20 text-gray-400"
                  : "bg-cyan-500/90 hover:bg-cyan-400 text-black"
              }`}
            >
              {remixing ? "Remixing..." : "Remix"}
            </button>

            <button
              onClick={handleContinue}
              className="px-5 py-2 rounded-2xl text-sm font-semibold bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-200 text-black hover:scale-105 transition"
            >
              Continue Journey
            </button>
          </div>

          {/* ⤺ Back to Setup */}
          <button
            onClick={handleBack}
            className="mt-6 text-sm text-gray-400 hover:text-yellow-300 transition"
          >
            ⤺ Back to Setup
          </button>
        </>
      )}
    </div>
  );
}
