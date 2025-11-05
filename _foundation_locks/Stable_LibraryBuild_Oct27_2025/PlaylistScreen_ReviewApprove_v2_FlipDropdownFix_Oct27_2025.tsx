// 🌊 HarborWavz Playlist Review
// 🎨 v2_FlipDropdownFix_UIAlign_Oct27_2025 — fixes Add Genre alignment + 2-line wrap

import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { buildPlaylist, remixRejectedTracks } from "@/Foundations/playlistBuilder_v2_ProtocolStable_v2_5";

export default function PlaylistScreen_ReviewApprove_v2_FlipDropdownFix_UIAlign_Oct27_2025() {
  const [playlist, setPlaylist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);
  const [journey, setJourney] = useState<any | null>(null);
  const [activeGenres, setActiveGenres] = useState<string[]>([]);
  const [allGenres, setAllGenres] = useState<string[]>([]);
  const [genreCounts, setGenreCounts] = useState<Record<string, number>>({});
  const [showDropdown, setShowDropdown] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // 🧭 Load journey + genres
  useEffect(() => {
    const storedJourney = JSON.parse(localStorage.getItem("dw_current_journey") || "null");
    const passedGenres = location.state?.selectedGenres || [];
    const storedGenres = JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");
    const finalGenres = passedGenres.length > 0 ? passedGenres : storedGenres;

    setJourney(storedJourney);
    setActiveGenres(finalGenres);

    fetch("/localMusicLibrary.json", { cache: "no-cache" })
      .then((res) => res.json())
      .then((data) => {
        const counts: Record<string, number> = {};
        data.forEach((t: any) => {
          const genres = (t.genre || "")
            .split(/[;,|]/)
            .map((g: string) => g.trim())
            .filter((g: string) => g.length > 0);
          genres.forEach((g: string) => {
            counts[g] = (counts[g] || 0) + 1;
          });
        });
        setGenreCounts(counts);
        setAllGenres(Object.keys(counts).sort((a, b) => a.localeCompare(b)));
      });
  }, [location.state]);

  // 🎶 Build playlist
  useEffect(() => {
    if (!journey || activeGenres.length === 0) return;
    (async () => {
      setLoading(true);
      try {
        const list = await buildPlaylist({ ...journey, selectedGenres: activeGenres });
        const unique = list.filter(
          (t, i, self) =>
            i === self.findIndex((x) => (x.title || "").toLowerCase() === (t.title || "").toLowerCase())
        );
        setPlaylist(unique);
      } catch (err) {
        console.error("Playlist build error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [journey, activeGenres]);

  const toggleGenre = (genre: string) => {
    const next = activeGenres.includes(genre)
      ? activeGenres.filter((g) => g !== genre)
      : [...activeGenres, genre];
    setActiveGenres(next);
  };

  const handleRemix = async () => {
    if (!journey) return;
    setRemixing(true);
    try {
      const rejected = playlist.map((t, i) => (t.rejected ? i : -1)).filter((i) => i !== -1);
      if (rejected.length === 0) return;
      const remixed = await remixRejectedTracks({ ...journey, selectedGenres: activeGenres }, playlist, rejected);
      if (Array.isArray(remixed)) setPlaylist(remixed);
    } catch (err) {
      console.error("Remix failed:", err);
    } finally {
      setRemixing(false);
    }
  };

  if (loading || !journey)
    return (
      <div className="flex items-center justify-center h-screen bg-[#0a0b16] text-white">
        Loading your playlist…
      </div>
    );

  const visibleChipGenres = [...activeGenres]
    .sort((a, b) => {
      const ca = genreCounts[a] ?? 0;
      const cb = genreCounts[b] ?? 0;
      if (cb === ca) return a.localeCompare(b);
      return cb - ca;
    })
    .slice(0, 10);

  return (
    <div className="min-h-screen bg-[#0a0b16] text-white flex flex-col items-center px-6 py-8">
      <h1 className="text-xl text-cyan-400 mb-1">🎵 Your Journey Playlist</h1>
      <p className="text-sm text-gray-300 mb-3">
        From <span className="text-cyan-400">{journey.currentMood}</span> →{" "}
        <span className="text-amber-400">{journey.desiredMood}</span> · {journey.activity} in {journey.environment}
      </p>

      {/* 🎛️ Genre Section */}
      <div className="relative w-full max-w-2xl mb-5">
        {/* Chips wrap to two lines, leaving right padding space */}
        <div className="flex flex-wrap justify-center gap-2 pr-40">
          {visibleChipGenres.map((g) => (
            <button
              key={g}
              onClick={() => toggleGenre(g)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                activeGenres.includes(g)
                  ? "bg-amber-400/20 text-amber-300 border border-amber-400/40 shadow-[0_0_6px_rgba(255,193,7,0.5)]"
                  : "bg-white/10 text-gray-300 border border-white/10 hover:bg-white/20"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Fixed Add Genre on top-right */}
        <div className="absolute top-0 right-0">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-sm hover:bg-white/20 border border-cyan-300/30"
          >
            + Add Genre ({activeGenres.length})
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 max-h-48 overflow-y-auto w-48 bg-[#151726] border border-white/10 rounded-lg shadow-lg z-50">
              {allGenres.map((g) => (
                <div
                  key={g}
                  onClick={() => toggleGenre(g)}
                  className={`px-3 py-2 text-sm cursor-pointer transition-colors ${
                    activeGenres.includes(g)
                      ? "bg-cyan-600/40 text-cyan-200 font-semibold"
                      : "text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {g}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 🎶 Playlist */}
      <div className="w-full max-w-md rounded-xl overflow-hidden shadow-[0_0_10px_rgba(255,255,255,0.05)]">
        {playlist.map((track, i) => (
          <div
            key={i}
            className={`flex justify-between items-center px-4 py-3 ${
              i % 2 === 0 ? "bg-[#0f101c]" : "bg-[#151726]"
            } border-b border-white/5`}
          >
            <div>
              <p className="text-sm font-semibold">{track.title}</p>
              <p className="text-xs text-gray-400">
                {track.artist || "AI Curated"} · {track.mood || "Calm"}
              </p>
            </div>

            <button
              onClick={() =>
                setPlaylist((p) => p.map((t, idx) => (idx === i ? { ...t, rejected: !t.rejected } : t)))
              }
              title={track.rejected ? "Rejected" : "Keep"}
            >
              <span
                style={{
                  fontSize: 22,
                  color: track.rejected ? "#ff6f91" : "#22d3ee",
                  textShadow: track.rejected
                    ? "0 0 10px rgba(255,111,145,0.8)"
                    : "0 0 10px rgba(34,211,238,0.8)",
                  transition: "all 0.3s ease",
                }}
              >
                🎵
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* 🧭 Controls */}
      <div className="flex gap-3 mt-6">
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
        Tap 🎵 to reject (pink), then Remix to replace.
      </p>
    </div>
  );
}
