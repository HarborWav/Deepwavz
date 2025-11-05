// 🎵 PlaylistScreen_ReviewApprove_v3_5_SelectedSyncRestore_Nov02_2025
// -------------------------------------------------------------
// ✅ Patch 3 — Selected chip sync + dropdown fade-out
// ✅ Only active (selected) genres show as chips above dropdown
// ✅ Click outside dropdown triggers smooth fade-out close (0.4s)
// ✅ No route, import, or UI disruption
// -------------------------------------------------------------
// 🛠️ Huber Protocol — DeepWavz Development Standard
// ⚓ One change per iteration; prior version backed up
// -------------------------------------------------------------

import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  buildPlaylist,
  remixRejectedTracks,
  normalizeGenre,
} from "@/Foundations/playlistBuilder_active";

export default function PlaylistScreen_ReviewApprove() {
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [playlist, setPlaylist] = useState<any[]>([]);
  const [journey, setJourney] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);

  const [activeGenres, setActiveGenres] = useState<string[]>([]);
  const [allGenres, setAllGenres] = useState<string[]>([]);
  const [genreCounts, setGenreCounts] = useState<Record<string, number>>({});
  const [showDropdown, setShowDropdown] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  // 🧭 Load journey + genres
  useEffect(() => {
    const storedJourney = JSON.parse(localStorage.getItem("dw_current_journey") || "null");

    const libSelections = JSON.parse(localStorage.getItem("dw_library_userSelections") || "{}");
    const storedGenres =
      libSelections.genres?.length > 0
        ? libSelections.genres
        : JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");

    const passedGenres = location.state?.selectedGenres || [];
    const finalGenres = passedGenres.length > 0 ? passedGenres : storedGenres;

    setJourney(storedJourney);
    setActiveGenres(finalGenres || []);

    // 🔄 Load all genres + popularity counts (normalized)
    fetch("/localMusicLibrary.json", { cache: "no-cache" })
      .then((res) => res.json())
      .then((data) => {
        const counts: Record<string, number> = {};
        data.forEach((t: any) => {
          const rawGenres = (t.genre || "")
            .split(/[;,|]/)
            .map((g: string) => g.trim())
            .filter(Boolean);

          rawGenres.forEach((g: string) => {
            const norm = normalizeGenre(g);
            counts[norm] = (counts[norm] || 0) + 1;
          });
        });

        setGenreCounts(counts);
        setAllGenres(Object.keys(counts).sort((a, b) => a.localeCompare(b)));
      });
  }, [location.state]);

  // 🎛 Close dropdown on outside click with fade-out
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        if (showDropdown) {
          setFadeOut(true);
          setTimeout(() => {
            setShowDropdown(false);
            setFadeOut(false);
          }, 400);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showDropdown]);

  // Build playlist
  useEffect(() => {
    if (!journey || activeGenres.length === 0) return;

    (async () => {
      setLoading(true);
      try {
        const list = await buildPlaylist({ ...journey, selectedGenres: activeGenres });
        const unique = list.filter(
          (t, i, self) =>
            i === self.findIndex((x) => x.title?.toLowerCase() === t.title?.toLowerCase())
        );
        setPlaylist(unique);
      } catch (err) {
        console.error("Playlist build error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [journey, activeGenres]);

  const toggleGenre = (g: string) =>
    setActiveGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));

  const handleRemix = async () => {
    if (!journey) return;
    setRemixing(true);
    try {
      const rejected = playlist.map((t, i) => (t.rejected ? i : -1)).filter((i) => i !== -1);
      if (rejected.length === 0) return;
      const remixed = await remixRejectedTracks(
        { ...journey, selectedGenres: activeGenres },
        playlist,
        rejected
      );
      setPlaylist(remixed);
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

  // ✅ Only show *active* genres as chips
  const visibleChipGenres = [...activeGenres].slice(0, 6);

  return (
    <div className="min-h-screen bg-[#0a0b16] text-white flex flex-col items-center px-6 py-8">
      <h1 className="text-xl text-cyan-400 mb-1">🎵 Your Journey Playlist</h1>
      <p className="text-sm text-gray-300 mb-3">
        From <span className="text-cyan-400">{journey.currentMood}</span> →{" "}
        <span className="text-amber-400">{journey.desiredMood}</span> ·{" "}
        {journey.activity} in {journey.environment}
      </p>

      {/* 🎛️ Genre Chips */}
      <div className="flex flex-wrap justify-center gap-2 mb-6 relative w-full max-w-2xl">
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

        {/* ✅ Centered Add Genre Button */}
        <div className="w-full flex justify-center mt-2">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-sm hover:bg-white/20 border border-cyan-300/30"
            >
              + Add Genre ({activeGenres.length})
            </button>

            {showDropdown && (
              <div
                className={`absolute left-1/2 transform -translate-x-1/2 mt-2 max-h-48 overflow-y-auto w-48 bg-[#151726] border border-white/10 rounded-lg shadow-lg z-50 transition-opacity duration-400 ${
                  fadeOut ? "opacity-0" : "opacity-100"
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {allGenres.map((g) => (
                  <div
                    key={g}
                    onClick={(e) => {
                      const dropdown = e.currentTarget.parentElement?.parentElement;
                      const scrollPos = dropdown?.scrollTop || 0;
                      setActiveGenres((prev) =>
                        prev.includes(g)
                          ? prev.filter((x) => x !== g)
                          : [...prev, g]
                      );
                      requestAnimationFrame(() => {
                        if (dropdown) dropdown.scrollTop = scrollPos;
                      });
                    }}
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
        Tap 🎵 to reject (pink glow), then Remix to replace.
      </p>
    </div>
  );
}
