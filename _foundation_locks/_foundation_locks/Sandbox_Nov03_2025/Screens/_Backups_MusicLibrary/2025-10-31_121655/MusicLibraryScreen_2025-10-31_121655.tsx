// 🌊 DeepWavz — MusicLibraryScreen.tsx
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol Edit Log
// Base File: MusicLibraryScreen_v11F_SafeInit_Fix_Oct29_2025
// Edit Date: Oct 31 2025
// Authorized Change: 🧭 Handshake Persistence Patch v1
// Scope: Ensure selected genres persist for cross-screen navigation
// No UI, layout, or filtering logic modified
// -----------------------------------------------------------------------------


import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildPlaylist } from "@/Foundations/playlistBuilder_v3c_FullSelectMerge_Oct29_2025";

type Track = {
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;
  year?: number;
  path?: string;
};

const STORAGE_KEY = "dw_library_userSelections";
const GENRE_MAP: Record<string, string> = {
  "alt. rock": "Rock",
  alternative: "Rock",
  "alternative & punk": "Rock",
  "boogie rock": "Rock",
  "classic rock": "Rock",
  grunge: "Rock",
  "hard rock": "Rock",
  "southern rock": "Rock",
  "adult alternative pop": "Rock",
  rock: "Rock",
  pop: "Pop / Electronic",
  "pop / electronic": "Pop / Electronic",
  electronic: "Pop / Electronic",
  "easy listening": "Pop / Electronic",
  "new age": "Pop / Electronic",
  "hip hop": "Hip Hop / R&B",
  "hip-hop": "Hip Hop / R&B",
  hiphop: "Hip Hop / R&B",
  rap: "Hip Hop / R&B",
  "r&b": "Hip Hop / R&B",
  country: "Folk / Country",
  folk: "Folk / Country",
  jazz: "Jazz / Blues",
  blues: "Jazz / Blues",
  metal: "Metal",
  classical: "Classical / Score",
  soundtrack: "Classical / Score",
  reggae: "World / Reggae",
  "nhac anh": "World / Reggae",
  other: "Other",
  unknown: "Other",
  genre: "Other",
};

const SEASONAL = [
  "christmas",
  "holiday",
  "halloween",
  "easter",
  "valentine",
  "books & spoken",
  "spoken",
  "audiobook",
  "xmas",
  "winter",
];

const MusicLibraryScreen: React.FC = () => {
  const navigate = useNavigate();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [includeSeasonal, setIncludeSeasonal] = useState(false);

  // ✅ Safe localStorage normalization
  const [sel, setSel] = useState<{
    genres: string[];
    artists: string[];
    decades: string[];
    tracks: string[];
  }>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        genres: saved.genres || [],
        artists: saved.artists || [],
        decades: saved.decades || [],
        tracks: saved.tracks || [],
      };
    } catch {
      return { genres: [], artists: [], decades: [], tracks: [] };
    }
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
        const data = await res.json();
        const normalized = (data || []).map((t: any) => {
          const key = (t.genre || "unknown").toLowerCase().trim();
          const mapped = GENRE_MAP[key] || t.genre || "Other";
          return {
            title: t.title ?? "Unknown Title",
            artist: t.artist ?? "Unknown Artist",
            album: t.album ?? "Unknown Album",
            genre: mapped,
            duration: t.duration ?? 0,
            year: t.year ?? 0,
            path: t.path ?? t.filePath,
          };
        });
        setTracks(normalized);
      } catch (err) {
        console.error("Load failed", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const visibleTracks = useMemo(() => {
    const seasonalOff = !includeSeasonal;
    return tracks.filter((t) => {
      if (seasonalOff && SEASONAL.some((kw) => (t.genre || "").toLowerCase().includes(kw)))
        return false;
      return true;
    });
  }, [tracks, includeSeasonal]);

  const allGenres = useMemo(() => {
    const s = new Set<string>();
    visibleTracks.forEach((t) => s.add(t.genre));
    return Array.from(s).sort();
  }, [visibleTracks]);

  const decades = useMemo(() => {
    const s = new Set<string>();
    visibleTracks
      .filter((t) => sel.genres.length === 0 || sel.genres.includes(t.genre))
      .forEach((t) => {
        if (t.year && t.year > 1900) s.add(Math.floor(t.year / 10) * 10 + "s");
      });
    return Array.from(s).sort();
  }, [visibleTracks, sel.genres]);

  const artists = useMemo(() => {
    const s = new Set<string>();
    visibleTracks
      .filter((t) => {
        const gOK = sel.genres.length === 0 || sel.genres.includes(t.genre);
        const dOK =
          sel.decades.length === 0 ||
          sel.decades.includes(Math.floor(t.year / 10) * 10 + "s");
        return gOK && dOK;
      })
      .forEach((t) => s.add(t.artist));
    return Array.from(s).sort();
  }, [visibleTracks, sel.genres, sel.decades]);

  const artistCounts = useMemo(() => {
    const map: Record<string, number> = {};
    visibleTracks.forEach((t) => {
      const gOK = sel.genres.length === 0 || sel.genres.includes(t.genre);
      const dOK =
        sel.decades.length === 0 ||
        sel.decades.includes(Math.floor(t.year / 10) * 10 + "s");
      if (gOK && dOK) map[t.artist] = (map[t.artist] || 0) + 1;
    });
    return map;
  }, [visibleTracks, sel.genres, sel.decades]);

  const filtered = useMemo(() => {
    return visibleTracks.filter((t) => {
      const gOK = sel.genres.length === 0 || sel.genres.includes(t.genre);
      const aOK = sel.artists.length === 0 || sel.artists.includes(t.artist);
      const decade = t.year ? Math.floor(t.year / 10) * 10 + "s" : "";
      const dOK = sel.decades.length === 0 || sel.decades.includes(decade);
      return gOK && aOK && dOK;
    });
  }, [visibleTracks, sel]);

  const toggle = (type: keyof typeof sel, val: string) => {
    setSel((p) => {
      const set = new Set(p[type]);
      set.has(val) ? set.delete(val) : set.add(val);
      const next = { ...p, [type]: Array.from(set) };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const clearAll = () => {
    const cleared = { genres: [], artists: [], decades: [], tracks: [] };
    setSel(cleared);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleared));
  };

  const selectAllGenres = () => {
    const next = { ...sel, genres: allGenres };
    setSel(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  // 🧭 Huber Patch — explicit handshake persistence
  const persistSelections = () => {
    localStorage.setItem(
      "dw_library_userSelections",
      JSON.stringify({ genres: sel.genres, artists: sel.artists, decades: sel.decades, tracks: sel.tracks })
    );
  };

  const handleReturn = async () => {
    persistSelections(); // 🔐 added
    const j = JSON.parse(localStorage.getItem("dw_current_journey") || "null");
    if (j) {
      const p = await buildPlaylist({ ...j, selectedGenres: sel.genres });
      localStorage.setItem("dw_current_playlist", JSON.stringify(p));
    }
    navigate("/journey-setup");
  };

  const handleBuild = async () => {
    persistSelections(); // 🔐 added
    const j = JSON.parse(localStorage.getItem("dw_current_journey") || "null");
    if (j) {
      const p = await buildPlaylist({ ...j, selectedGenres: sel.genres });
      localStorage.setItem("dw_current_playlist", JSON.stringify(p));
    }
    navigate("/playlist", { state: { selectedGenres: sel.genres } });
  };

  if (loading)
    return (
      <div className="min-h-screen grid place-items-center bg-[#050815] text-white">
        Loading your library…
      </div>
    );

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#050815] via-[#0a0f20] to-[#080c18] text-white">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
            Music Library
          </h1>
          <div className="flex gap-3 mt-3 sm:mt-0">
            <button
              onClick={handleReturn}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold shadow-lg transition"
            >
              ⤺ Return to DeepWavz
            </button>
            <button
              onClick={handleBuild}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-500 hover:to-yellow-400 text-black font-semibold shadow-lg transition"
            >
              🚀 Build with these selections
            </button>
          </div>
        </div>

        {/* Track count + control bar */}
        <div className="flex flex-wrap items-center justify-between mb-4 gap-2">
          <p className="text-xs text-cyan-300">
            🎧 Showing {filtered.length || visibleTracks.length} of {tracks.length} tracks{" "}
            {!includeSeasonal && "• seasonal/holiday content hidden"}
          </p>
          <div className="flex gap-2">
            <button
              onClick={selectAllGenres}
              className="px-3 py-1.5 text-xs rounded-full bg-white/10 hover:bg-white/15 border border-white/10"
            >
              Select All
            </button>
            <button
              onClick={clearAll}
              className="px-3 py-1.5 text-xs rounded-full bg-white/10 hover:bg-white/15 border border-white/10"
            >
              Clear
            </button>
            <label className="flex items-center gap-1 text-xs text-neutral-300 ml-2">
              <input
                type="checkbox"
                className="accent-cyan-400"
                checked={includeSeasonal}
                onChange={() => setIncludeSeasonal((p) => !p)}
              />
              Seasonal
            </label>
          </div>
        </div>

        {/* Genres */}
        <h2 className="text-cyan-300 text-sm mb-2">Genres</h2>
        <div className="flex overflow-x-auto gap-2 pb-2 mb-6">
          {allGenres.map((g) => {
            const on = sel.genres.includes(g);
            return (
              <button
                key={g}
                onClick={() => toggle("genres", g)}
                className={`px-3 py-2 rounded-xl border text-xs min-w-max transition ${
                  on
                    ? "bg-cyan-700/40 border-cyan-400 text-cyan-200"
                    : "bg-white/5 border-white/10 hover:bg-white/10"
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>

        {/* Decades */}
        <h2 className="text-amber-300 text-sm mb-2">Decades</h2>
        <div className="flex overflow-x-auto gap-2 pb-2 mb-6">
          {decades.map((d) => {
            const on = sel.decades.includes(d);
            return (
              <button
                key={d}
                onClick={() => toggle("decades", d)}
                className={`px-3 py-2 rounded-xl border text-xs min-w-max transition ${
                  on
                    ? "bg-amber-600/40 border-amber-300 text-amber-200"
                    : "bg-white/5 border-white/10 hover:bg-white/10"
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>

        {/* Artists */}
        <h2 className="text-violet-300 text-sm mb-2">Artists</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 mb-8">
          {artists.map((a) => {
            const on = sel.artists.includes(a);
            const count = artistCounts[a] ?? 0;
            return (
              <button
                key={a}
                onClick={() => toggle("artists", a)}
                className={`px-3 py-2 rounded-lg border text-xs truncate transition ${
                  on
                    ? "bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] border-[#C084FC] text-white hover:border-[#B794F4]"
                    : "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-200"
                }`}
                title={`${a} · ${count} tracks`}
              >
                {a} · {count}
              </button>
            );
          })}
        </div>

        {/* Track grid */}
        {filtered.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
            {filtered.slice(0, 120).map((t, i) => {
              const on = sel.tracks.includes(t.title);
              return (
                <div
                  key={i}
                  onClick={() => toggle("tracks", t.title)}
                  className={`rounded-xl border p-4 transition cursor-pointer ${
                    on
                      ? "border-cyan-400 bg-cyan-900/30"
                      : "border-white/10 bg-[#0d0f1a] hover:border-cyan-400"
                  }`}
                >
                  <div className="text-sm font-semibold">{t.title}</div>
                  <div className="text-xs text-neutral-400">{t.artist}</div>
                  <div className="text-[10px] text-neutral-500">{t.album}</div>
                  <div className="text-[10px] text-pink-300 mt-1">
                    {t.genre} • {t.year || ""}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MusicLibraryScreen;


// -----------------------------------------------------------------------------
// 🔏 Huber Protocol Footer Verification
// File Integrity: ✅ 1 authorized patch only
// Structural Consistency: 100 % preserved
// Next Step: test return-path genre retention and playlist refresh
// Tag: Stable_MusicLibrary_HandshakePatch_Oct31_2025
// -----------------------------------------------------------------------------
