// 🎵 PlaylistScreen_ReviewApprove_v1.tsx
// -----------------------------------------------------------------------------
// ✅ AI + Remix Compatible Build (Oct30_2025)
// ✅ Uses playlistBuilder_active.ts → buildPlaylist() + remixRejectedTracks()
// ✅ Journey-aware, supports rejection glow, safe navigation
// ✅ Fully compatible with App.tsx stable routing
// -----------------------------------------------------------------------------

import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { buildPlaylist, remixRejectedTracks } from "@/Foundations/playlistBuilder_active";

export default function PlaylistScreen_ReviewApprove_v1() {
  const navigate = useNavigate();
  const location = useLocation();

  const [playlist, setPlaylist] = useState<any[]>([]);
  const [journey, setJourney] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);

  // Load journey + initial playlist
  useEffect(() => {
    const storedJourney = JSON.parse(localStorage.getItem("dw_current_journey") || "null");
    const passedGenres = location.state?.selectedGenres || [];
    const storedGenres = JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");
    const finalGenres = passedGenres.length > 0 ? passedGenres : storedGenres;

    setJourney(storedJourney);
    if (storedJourney) {
      (async () => {
        try {
          setLoading(true);
          const list = await buildPlaylist({ ...storedJourney, selectedGenres: finalGenres });
          setPlaylist(list);
        } catch (err) {
          console.error("Playlist build error:", err);
        } finally {
          setLoading(false);
        }
      })();
    } else {
      setLoading(false);
    }
  }, [location.state]);

  // 🎛️ Handle remix
  const handleRemix = async () => {
    if (!journey) return;
    setRemixing(true);
    try {
      const rejected = playlist.map((t, i) => (t.rejected ? i : -1)).filter((i) => i !== -1);
      const remixed = await remixRejectedTracks(journey, playlist, rejected);
      setPlaylist(remixed);
    } catch (err) {
      console.error("Remix failed:", err);
    } finally {
      setRemixing(false);
    }
  };

  // ⏱️ Loading screen
  if (loading || !journey)
    return (
      <div className="flex items-center justify-center h-screen bg-[#0a0b16] text-white">
        Building your AI playlist…
      </div>
    );

  return (
    <div className="min-h-screen bg-[#0a0b16] text-white flex flex-col items-center px-6 py-8">
      {/* 🪶 Header */}
      <h1 className="text-xl text-cyan-400 mb-1">🎵 Your AI-Curated Journey Playlist</h1>
      <p className="text-sm text-gray-300 mb-3 text-center">
        From <span className="text-cyan-400">{journey.currentMood}</span> →{" "}
        <span className="text-amber-400">{journey.desiredMood}</span> ·{" "}
        {journey.activity} in {journey.environment}
      </p>

      {/* 🎶 Playlist Display */}
      <div className="w-full max-w-md rounded-xl overflow-hidden shadow-[0_0_10px_rgba(255,255,255,0.05)] mb-6">
        {playlist.map((track, i) => (
          <div
            key={i}
            className={`flex justify-between items-center px-4 py-3 transition-all ${
              i % 2 === 0 ? "bg-[#0f101c]" : "bg-[#151726]"
            } border-b border-white/5`}
          >
            <div>
              <p className="text-sm font-semibold">{track.title}</p>
              <p className="text-xs text-gray-400">
                {track.artist || "AI Curated"} · {track.mood || "Calm"}
              </p>
            </div>

            {/* 🎵 Note button with glow toggle */}
            <button
              onClick={() =>
                setPlaylist((p) =>
                  p.map((t, idx) =>
                    idx === i ? { ...t, rejected: !t.rejected } : t
                  )
                )
              }
              className={`w-8 h-8 rounded-full flex items-center justify-center transform transition-transform duration-500 ${
                track.rejected ? "rotate-180" : ""
              }`}
              style={{
                background: track.rejected
                  ? "radial-gradient(circle, rgba(255,130,180,0.6) 0%, rgba(255,130,180,0.3) 60%, rgba(255,255,255,0.15) 100%)"
                  : "radial-gradient(circle, rgba(0,255,255,0.5) 0%, rgba(0,255,255,0.25) 60%, rgba(255,255,255,0.15) 100%)",
                boxShadow: track.rejected
                  ? "0 0 16px rgba(255,130,180,0.8), 0 0 4px rgba(255,255,255,0.3)"
                  : "0 0 16px rgba(0,255,255,0.8), 0 0 4px rgba(255,255,255,0.3)",
              }}
              title={track.rejected ? "Rejected" : "Keep"}
            >
              <span
                style={{
                  fontSize: 18,
                  color: "black",
                  transition: "transform 0.5s ease",
                  transform: track.rejected ? "rotate(180deg)" : "rotate(0deg)",
                }}
              >
                🎵
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* 🧭 Controls */}
      <div className="flex gap-3 mt-3">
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
          onClick={() => navigate("/now-playing")}
          className="bg-amber-400 text-white font-semibold px-5 py-2 rounded-full shadow-[0_0_8px_rgba(255,193,7,0.5)]"
        >
          🚀 Start Journey
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-3">
        Tap 🎵 to reject (pink glow), then Remix to replace.
      </p>
    </div>
  );
}
