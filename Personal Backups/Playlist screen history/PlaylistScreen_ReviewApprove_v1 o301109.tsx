// 🎵 PlaylistScreen_ReviewApprove_v1.tsx
// ✅ AI-Enhanced Playlist Builder — Stable Path Fix Oct28_2025
// ✅ Uses AI + Remix algorithm, clean import paths for Vite
// ✅ Compatible with Deepwavz “GoldContinue” and cleared state builds

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { aiBuildPlaylist } from "../Foundations/aiPlaylistBuilder_v1.1"; // ✅ fixed path
import { remixRejectedTracks } from "../Foundations/playlistBuilder_v1_ProtocolStable_v2_Backup_Oct22_2025"; // ✅ fixed path

export default function PlaylistScreen_ReviewApprove_v1() {
  const [playlist, setPlaylist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);
  const [journey, setJourney] = useState<any>({});
  const navigate = useNavigate();

  // 🧠 Load journey dynamically so subtitle updates once localStorage is ready
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("dw_current_journey") || "null");
    if (stored) {
      setJourney(stored);
      generatePlaylist(stored);
    } else {
      setLoading(false);
    }
  }, []);

  // 🪄 AI-powered playlist generation
  async function generatePlaylist(j: any) {
    setLoading(true);
    try {
      const aiList = await aiBuildPlaylist(j);
      console.log("🎶 AI playlist generated:", aiList);
      setPlaylist(aiList);
    } catch (err) {
      console.error("❌ AI playlist generation failed:", err);
    } finally {
      setLoading(false);
    }
  }

  // 🔁 Remix handler
  async function handleRemix() {
    if (!playlist.length) return;
    setRemixing(true);
    try {
      const remixed = await remixRejectedTracks(journey, playlist, []);
      console.log("🔁 Remixed playlist:", remixed);
      setPlaylist(remixed);
    } catch (err) {
      console.error("❌ Remix failed:", err);
    } finally {
      setRemixing(false);
    }
  }

  // ---------- UI ----------
  return (
    <div className="min-h-screen w-full bg-[#0a0b16] text-white flex flex-col items-center py-8 px-4">
      <h1 className="text-2xl font-semibold text-cyan-300 mb-3">🎧 Your AI-Curated Playlist</h1>
      <p className="text-sm text-neutral-400 mb-6 text-center">
        Journey:{" "}
        <span className="text-pink-400">
          {journey.currentMood || "--"} → {journey.desiredMood || "--"}
        </span>{" "}
        ({journey.activity || "--"} in {journey.environment || "--"})
      </p>

      {loading ? (
        <p className="text-neutral-400 animate-pulse">Building your playlist...</p>
      ) : playlist.length > 0 ? (
        <div className="w-full max-w-md space-y-2">
          {playlist.map((track, i) => (
            <div
              key={i}
              className="flex justify-between items-center bg-white/10 rounded-md px-3 py-2"
            >
              <div>
                <p className="text-sm font-medium">{track.title}</p>
                <p className="text-xs text-neutral-400">{track.artist}</p>
              </div>
              <p className="text-xs text-cyan-400">{track.genre}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-neutral-500">No tracks found for this journey.</p>
      )}

      {/* Buttons */}
      <div className="flex gap-3 mt-8">
        <button
          onClick={handleRemix}
          disabled={remixing || loading}
          className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
            remixing
              ? "bg-pink-700 text-white opacity-70"
              : "bg-pink-600 hover:bg-pink-500 text-white"
          }`}
        >
          {remixing ? "Remixing..." : "Remix Playlist"}
        </button>

        <button
          onClick={() => navigate("/now-playing")}
          disabled={!playlist.length}
          className="px-6 py-2 rounded-full text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-white transition-all shadow-[0_0_14px_rgba(255,193,7,0.4)] border border-amber-300"
        >
          Start Journey
        </button>
      </div>

      {/* Back to Setup */}
      <button
        onClick={() => navigate("/journey-setup")}
        className="mt-5 text-xs text-cyan-400 hover:text-cyan-300 transition"
      >
        ⤺ Back to Setup
      </button>
    </div>
  );
}
