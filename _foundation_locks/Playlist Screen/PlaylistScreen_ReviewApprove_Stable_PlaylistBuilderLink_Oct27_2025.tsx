import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom"; // 👈 ADD THIS BACK
import { buildPlaylist, remixRejectedTracks } from "@/Foundations/playlistBuilder_v2_ProtocolStable_v2_5";


// 🌊 HarborWavz Playlist Review (v1 Hybrid Genre Bridge Edition)
// 🪶 Oct 25 2025 — Dropdown alphabetical; chips show most popular first; toggle fix + label count

export default function PlaylistScreen_ReviewApprove_v1() {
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

  // 🧭 Load journey + genres (hybrid: Router → localStorage)
  useEffect(() => {
    const storedJourney = JSON.parse(localStorage.getItem("dw_current_journey") || "null");

    const passedGenres = location.state?.selectedGenres || [];
    const storedGenres = JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");

    const finalGenres = passedGenres.length > 0 ? passedGenres : storedGenres;

    console.log("🧭 Genre source:", passedGenres.length > 0 ? "Router state" : "LocalStorage/Library");
    console.log("🎶 Loaded genres:", finalGenres);

    setJourney(storedJourney);
    setActiveGenres(finalGenres);

    // 🎚️ Load all genres (dropdown alphabetical; also compute counts for chip popularity order)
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

        // Dropdown alphabetical
        const uniqueGenres = Object.keys(counts).sort((a, b) => a.localeCompare(b));

        setGenreCounts(counts);
        setAllGenres(uniqueGenres);
      });
  }, [location.state]);

  useEffect(() => {
    console.log("🧩 Loaded journey from localStorage:", journey);
  }, [journey]);

  useEffect(() => {
    if (!journey || activeGenres.length === 0) {
      console.warn("⏸️ Waiting for journey or genres before building playlist:", {
        journey,
        activeGenres,
      });
      return;
    }

    (async () => {
      setLoading(true);
      try {
        console.log("🚀 Building playlist with genres:", activeGenres);
        const list = await buildPlaylist({ ...journey, selectedGenres: activeGenres });
        const unique = list.filter(
          (t, i, self) =>
            i === self.findIndex(
              (x) => (x.title || "").toLowerCase() === (t.title || "").toLowerCase()
            )
        );
        setPlaylist(unique);
        console.log(`✅ Playlist built (${unique.length} unique tracks).`);
      } catch (err) {
        console.error("❌ Playlist build error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [journey, activeGenres]);

  useEffect(() => {
    if (Array.isArray(activeGenres) && activeGenres.length > 0) {
      localStorage.setItem("dw_library_selectedGenres", JSON.stringify(activeGenres));
    }
  }, [activeGenres]);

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
      const rejected = playlist
        .map((t, i) => (t.rejected ? i : -1))
        .filter((i) => i !== -1);
      if (rejected.length === 0) return;

      const remixed = await remixRejectedTracks(
        { ...journey, selectedGenres: activeGenres },
        playlist,
        rejected
      );

      if (Array.isArray(remixed)) {
        const deduped = remixed.filter(
          (t, i, self) =>
            i === self.findIndex(
              (x) => (x.title || "").toLowerCase() === (t.title || "").toLowerCase()
            )
        );
        setPlaylist(deduped);
      }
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
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[#0a0b16] text-white flex flex-col items-center px-6 py-8">
      <h1 className="text-xl text-cyan-400 mb-1">🎵 Your Journey Playlist</h1>
      <p className="text-sm text-gray-300 mb-3">
        From <span className="text-cyan-400">{journey.currentMood}</span> →{" "}
        <span className="text-amber-400">{journey.desiredMood}</span> ·{" "}
        {journey.activity} in {journey.environment}
      </p>

      {/* 🎛️ Interactive Genre Chips */}
      <div className="flex flex-wrap justify-center gap-2 mb-5">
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

        {/* ➕ Add Genre Dropdown (fixed toggle + label count) */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-sm hover:bg-white/20 border border-cyan-300/30"
          >
            + Add Genre ({activeGenres.length})
          </button>

          {showDropdown && (
            <div className="absolute mt-2 max-h-48 overflow-y-auto w-48 bg-[#151726] border border-white/10 rounded-lg shadow-lg z-50">
              {allGenres.map((g) => (
                <div
                  key={g}
                  onClick={() =>
                    setActiveGenres((prev) =>
                      prev.includes(g)
                        ? prev.filter((x) => x !== g)
                        : [...prev, g]
                    )
                  }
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
                setPlaylist((p) =>
                  p.map((t, idx) =>
                    idx === i ? { ...t, rejected: !t.rejected } : t
                  )
                )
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
