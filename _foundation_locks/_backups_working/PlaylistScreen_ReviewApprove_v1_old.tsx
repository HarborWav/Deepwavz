// 🎵 PlaylistScreen_ReviewApprove_v2_Restore_Oct23_2025.tsx
// ✅ Restores Stable_NavBuild_Oct21_2025 behavior
// ✅ Fixes local library load + remix + nav + UI standards
// ✅ Twin-note spin + conditional remix button
// ✅ Button colors: cyan = active, gold = nav, pink = finish

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  buildPlaylist,
  remixRejectedTracks,
} from "@/Foundations/playlistBuilder_v1_ProtocolStable_v2_Backup_Oct22_2025";

export default function PlaylistScreen_ReviewApprove_v1() {
  const [playlist, setPlaylist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);
  const navigate = useNavigate();

  // 🩵 Load playlist from current journey
  useEffect(() => {
    async function load() {
      try {
        const stored =
          JSON.parse(localStorage.getItem("dw_current_journey") || "null") || {};
        const result = await buildPlaylist(stored);
        console.log("🎧 Playlist loaded:", result);
        setPlaylist(result);
      } catch (err) {
        console.error("❌ Playlist load error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // 🌀 Remix only rejected tracks
  const handleRemix = async () => {
    try {
      setRemixing(true);
      const updated = await remixRejectedTracks(playlist);
      setPlaylist(updated);
      console.log("🎲 Remixed playlist:", updated);
    } catch (err) {
      console.error("❌ Remix error:", err);
    } finally {
      setRemixing(false);
    }
  };

  // 🧭 Navigation handlers
  const handleBack = () => navigate("/journey-setup");
  const handleStart = () => {
    localStorage.setItem("dw_last_playlist", JSON.stringify(playlist));
    navigate("/now-playing");
  };
  const handleFinish = () => navigate("/feedback");

  // check if any rejected
  const hasRejected = playlist.some((t) => t.rejected);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white flex flex-col items-center p-6">
      <h1 className="text-2xl font-semibold mb-1">🎵 Your Journey Playlist</h1>
      <p className="text-sm text-gray-400 mb-6">
        From <span className="text-cyan-300">Neutral</span> →{" "}
        <span className="text-amber-300">Calm</span> • Meditating at Home
      </p>

      {loading ? (
        <p className="text-gray-400 animate-pulse">Loading your playlist...</p>
      ) : (
        <>
          {/* Playlist Display */}
          <div className="w-full max-w-md bg-white/10 rounded-2xl shadow-lg divide-y divide-white/10 mb-5 overflow-hidden">
            {playlist.length === 0 ? (
              <div className="text-center text-gray-400 p-6">
                No tracks found in your library.
              </div>
            ) : (
              playlist.map((track, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center px-4 py-3 hover:bg-white/10 transition"
                >
                  {/* Track Info */}
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{track.title}</span>
                    <span className="text-xs text-gray-400">
                      {track.artist} • {track.genre}
                    </span>
                  </div>

                  {/* Note + Toggle */}
                  <div className="flex items-center gap-3">
                    <div
                      className={`transition-transform duration-700 ease-in-out transform ${
                        track.rejected ? "rotate-180" : "rotate-0"
                      }`}
                    >
                      {/* Twin-note vector */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill={track.rejected ? "#fb7185" : "#22d3ee"}
                        className="w-5 h-5 drop-shadow-[0_0_6px_rgba(255,255,255,0.4)]"
                      >
                        <path d="M12 3v4.5a4.5 4.5 0 1 0 2 8.7V7h3V3h-5zM8 10v5a3 3 0 1 0 1 0V10H8z" />
                      </svg>
                    </div>

                    <button
                      onClick={() =>
                        setPlaylist((prev) =>
                          prev.map((t, i) =>
                            i === idx ? { ...t, rejected: !t.rejected } : t
                          )
                        )
                      }
                      className={`text-xs px-3 py-1 rounded-full font-medium transition ${
                        track.rejected
                          ? "bg-pink-500/90 text-white hover:bg-pink-400"
                          : "bg-blue-500/20 text-cyan-300 hover:bg-blue-400/40"
                      }`}
                    >
                      {track.rejected ? "Rejected" : "Keep"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Buttons Row */}
          <div className="flex flex-wrap justify-center gap-3 w-full max-w-md mt-2">
            {/* Back */}
            <button
              onClick={handleBack}
              className="flex-1 min-w-[100px] py-2 text-sm rounded-lg font-medium bg-gradient-to-r from-amber-300/70 to-yellow-500/70 text-black/80 hover:opacity-90"
            >
              ⤺ Back to Setup
            </button>

            {/* Remix - conditional */}
            {hasRejected && (
              <button
                onClick={handleRemix}
                disabled={remixing}
                className={`flex-1 min-w-[120px] py-2 text-sm rounded-lg font-medium transition ${
                  remixing
                    ? "bg-white/10 text-gray-400 cursor-wait"
                    : "bg-cyan-500 hover:bg-cyan-400 text-black"
                }`}
              >
                {remixing ? "Remixing..." : "🎲 Remix"}
              </button>
            )}

            {/* Start */}
            <button
              onClick={handleStart}
              className="flex-1 min-w-[120px] py-2 text-sm rounded-lg font-semibold bg-gradient-to-r from-amber-300 to-yellow-500 text-black shadow-lg hover:opacity-90"
            >
              🚀 Start Journey
            </button>

            {/* Finish (optional placeholder for end flow) */}
            <button
              onClick={handleFinish}
              className="flex-1 min-w-[120px] py-2 text-sm rounded-lg font-semibold bg-pink-600/80 hover:bg-pink-500 text-white"
            >
              ✨ Finish
            </button>
          </div>

          <p className="text-xs text-gray-500 mt-3">
            Tap <span className="text-pink-400">Reject</span> to remove songs,
            then <span className="text-cyan-400">Remix</span> to refill before
            you start.
          </p>
        </>
      )}
    </div>
  );
}
