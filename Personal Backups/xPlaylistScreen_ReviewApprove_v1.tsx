// 🎵 PlaylistScreen_ReviewApprove_v1.tsx
// ✅ Stable_NavBuild_Oct21_2025 — Restored with PlaylistBuilder_v2_ProtocolStable_v2_4 linkage
// ✅ Includes Remix + Reject + Genre display + navigation consistency
// ✅ Reads from localStorage (dw_current_journey + dw_library_selectedGenres)

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildPlaylist, remixRejectedTracks } from "@/Foundations/playlistBuilder_v2_ProtocolStable_v2_4";

export default function PlaylistScreen_ReviewApprove_v1() {
  const [playlist, setPlaylist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);
  const [rejected, setRejected] = useState<number[]>([]);
  const navigate = useNavigate();

  // 🪶 Load current journey + genres
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const journey = JSON.parse(localStorage.getItem("dw_current_journey") || "{}");
        const storedGenres = JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");
        const fullJourney = { ...journey, selectedGenres: storedGenres };

        const result = await buildPlaylist(fullJourney);
        console.log("🎧 Built playlist:", result.length, "tracks");
        setPlaylist(result);
      } catch (err) {
        console.error("Playlist load error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // 💬 Reject / Approve
  const toggleReject = (index: number) => {
    setRejected(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  // 🔁 Remix rejected songs
  const remix = async () => {
    setRemixing(true);
    try {
      const journey = JSON.parse(localStorage.getItem("dw_current_journey") || "{}");
      const storedGenres = JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");
      const fullJourney = { ...journey, selectedGenres: storedGenres };

      const updated = await remixRejectedTracks(fullJourney, playlist, rejected);
      setPlaylist(updated);
      setRejected([]);
    } catch (err) {
      console.error("Remix error:", err);
    } finally {
      setRemixing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-neutral-300">
        <p>🎶 Building your personalized playlist...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0b16] text-white flex flex-col items-center py-8 px-4">
      <h1 className="text-2xl font-semibold text-cyan-300 mb-2">Your Playlist</h1>
      <p className="text-sm text-neutral-400 mb-6">Review, reject, or remix before starting your journey.</p>

      {/* Playlist */}
      <div className="w-full max-w-2xl space-y-2">
        {playlist.map((track, i) => (
          <div
            key={i}
            className={`p-3 rounded-lg border flex justify-between items-center ${
              rejected.includes(i)
                ? "border-pink-500 bg-white/5"
                : "border-white/10 bg-white/5 hover:bg-white/10"
            }`}
          >
            <div>
              <p className="font-semibold text-sm">{track.title}</p>
              <p className="text-xs text-neutral-400">
                {track.artist} — {track.genre || "Unknown"}
              </p>
            </div>
            <button
              onClick={() => toggleReject(i)}
              className={`text-xs px-3 py-1 rounded-full transition ${
                rejected.includes(i)
                  ? "bg-pink-600 hover:bg-pink-500"
                  : "bg-cyan-600 hover:bg-cyan-500"
              }`}
            >
              {rejected.includes(i) ? "Rejected" : "Keep"}
            </button>
          </div>
        ))}
      </div>

      {/* Remix + Continue */}
      <div className="flex gap-3 mt-8">
        <button
          onClick={remix}
          disabled={remixing || rejected.length === 0}
          className={`px-5 py-2 rounded-full text-sm font-semibold ${
            remixing || rejected.length === 0
              ? "bg-white/10 text-gray-400 cursor-not-allowed"
              : "bg-pink-600 hover:bg-pink-500 text-white"
          }`}
        >
          {remixing ? "Remixing..." : "Remix Rejected"}
        </button>

        <button
          onClick={() => navigate("/now-playing")}
          className="px-5 py-2 rounded-full text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-white shadow-md"
        >
          Continue Journey
        </button>
      </div>

      <button
        onClick={() => navigate("/journey-setup")}
        className="mt-6 text-xs text-cyan-400 underline hover:text-cyan-300"
      >
        ⤺ Back to Setup
      </button>
    </div>
  );
}
