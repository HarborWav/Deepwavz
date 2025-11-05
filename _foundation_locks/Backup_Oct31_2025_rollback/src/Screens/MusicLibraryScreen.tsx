// 🌊 DeepWavz — MusicLibraryScreen_v12A_DryDockIntegration_Nov03_2025.tsx
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Additive file (no overwrites)
// Purpose: Restore full Library UX + add Dry Dock system + unified genre/deck logic
// - Top sort bar: Genre · Decade · Most Played · Top Rated · ⚓ Dry Docked
// - Genre normalization aligned with playlistBuilder_active
// - Seasonal toggle (hide holiday/spoken, etc.)
// - Artist grid with per-artist track counts (within current filters)
// - Track grid with selection (does not hide others when artist selected)
// - Dry Dock: long-press (1.5s) OR triple-click to “anchor”; confirm modal
// - Dry Dock filter view (restore/undock supported)
// - Build → filters out dry-docked before saving playlist
// -----------------------------------------------------------------------------
// File type: React + Tailwind (TSX)
// Safe storage keys used:
//   dw_library_userSelections
//   dw_drydocked
//   dw_playcounts  (optional; map<string, number>)
//   dw_ratings     (optional; map<string, number>)
// -----------------------------------------------------------------------------

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildPlaylist } from "@/Foundations/playlistBuilder_active";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
type Track = {
  id?: string;
  title: string;
  artist: string;
  album?: string;
  genre: string;
  year?: number;
  duration?: number;
  filePath?: string;
  mood?: string;
  energy?: number;
  valence?: number;
};

// ─────────────────────────────────────────────────────────────────────────────
const STORAGE_KEY = "dw_library_userSelections";
const DRYDOCK_KEY = "dw_drydocked";
const PLAYCOUNT_KEY = "dw_playcounts";
const RATINGS_KEY = "dw_ratings";

// Seasonal categories to hide when the toggle is OFF
const SEASONAL_HIDDEN = [
  "christmas", "holiday", "halloween", "easter", "valentine",
  "books & spoken", "spoken", "audiobook", "xmas", "winter", "podcast", "news"
];

// Consolidated genre map (aligned to late-Oct consolidation & current builder)
const GENRE_MAP: Record<string, string> = {
  "alt. rock": "Rock",
  "alternative & punk": "Rock",
  "alternative": "Rock",
  "boogie rock": "Rock",
  "grunge": "Rock",
  "hard rock": "Rock",
  "southern rock": "Rock",
  "rock": "Rock",

  "classic rock": "Classic Rock",

  "pop": "Pop / Electronic",
  "pop / electronic": "Pop / Electronic",
  "electronic": "Pop / Electronic",
  "edm": "Pop / Electronic",
  "dance": "Pop / Electronic",
  "synthpop": "Pop / Electronic",
  "easy listening": "Easy Listening",
  "new age": "New Age",

  "classical": "Classical / Score",
  "soundtrack": "Classical / Score",
  "score": "Classical / Score",

  "hip hop": "Hip Hop / R&B",
  "hip-hop": "Hip Hop / R&B",
  "hiphop": "Hip Hop / R&B",
  "rap": "Hip Hop / R&B",
  "r&b": "Hip Hop / R&B",
  "rnb": "Hip Hop / R&B",

  "country": "Folk / Country",
  "folk": "Folk / Country",
  "acoustic": "Folk / Country",

  "jazz": "Jazz / Blues",
  "blues": "Jazz / Blues",

  "metal": "Metal",

  "reggae": "World / Reggae",
  "nhac anh": "World / Reggae",

  "books & spoken": "Other",
  "spoken": "Other",
  "audiobook": "Other",
  "podcast": "Other",
  "news": "Other",
  "holiday": "Other",
  "genre": "Other",
  "unknown": "Other",
  "other": "Other",
};

function normalizeGenre(raw?: string): string {
  const key = (raw || "Other").trim().toLowerCase();
  return GENRE_MAP[key] || (raw ? capitalizeFirst(raw) : "Other");
}
function capitalizeFirst(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

// A stable key for a track in localStorage maps
function trackKey(t: Track): string {
  // prefer filePath if present; fall back to title+artist+album
  return (
    t.filePath ||
    `${t.title || "?"}__${t.artist || "?"}__${t.album || "?"}`
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export default function MusicLibraryScreen_v12A_DryDockIntegration_Nov03_2025() {
  const navigate = useNavigate();

  // Raw library
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);

  // Seasonal toggle
  const [includeSeasonal, setIncludeSeasonal] = useState(false);

  // Selection state
  const [sel, setSel] = useState<{
    genres: string[];
    artists: string[];
    decades: string[];
    tracks: string[]; // selected track titles (for manual include)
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

  // Sort mode
  type SortMode = "genre" | "decade" | "mostPlayed" | "topRated" | "dryDocked";
  const [mode, setMode] = useState<SortMode>("genre");

  // Local stats (optional)
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({});
  const [ratings, setRatings] = useState<Record<string, number>>({});

  // Dry dock set
  const [dryDocked, setDryDocked] = useState<Set<string>>(new Set());

  // Load library + local maps
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: any[] = await res.json();

        const norm = (data || []).map((t) => ({
          title: t.title ?? "Unknown Title",
          artist: t.artist ?? "Unknown Artist",
          album: t.album ?? "Unknown Album",
          genre: normalizeGenre(t.genre || "Other"),
          duration: t.duration ?? 0,
          year: t.year ?? 0,
          filePath: t.path ?? t.filePath,
          mood: t.mood,
          energy: t.energy,
          valence: t.valence,
        })) as Track[];

        setTracks(norm);
      } catch (e) {
        console.error("❌ Failed to load localMusicLibrary.json", e);
        setTracks([]);
      } finally {
        setLoading(false);
      }

      // load optional maps
      try {
        const pc = JSON.parse(localStorage.getItem(PLAYCOUNT_KEY) || "{}");
        if (pc && typeof pc === "object") setPlayCounts(pc);
      } catch {}
      try {
        const rt = JSON.parse(localStorage.getItem(RATINGS_KEY) || "{}");
        if (rt && typeof rt === "object") setRatings(rt);
      } catch {}

      try {
        const dd = JSON.parse(localStorage.getItem(DRYDOCK_KEY) || "[]");
        const set = new Set<string>(Array.isArray(dd) ? dd : []);
        setDryDocked(set);
      } catch {}
    })();
  }, []);

  // Derived sets
  const seasonalFiltered = useMemo(() => {
    if (includeSeasonal) return tracks;
    return tracks.filter((t) => {
      const g = (t.genre || "").toLowerCase();
      return !SEASONAL_HIDDEN.some((kw) => g.includes(kw));
    });
  }, [tracks, includeSeasonal]);

  const allGenres = useMemo(() => {
    const s = new Set<string>();
    seasonalFiltered.forEach((t) => s.add(t.genre || "Other"));
    return Array.from(s).sort();
  }, [seasonalFiltered]);

  const decadeLabel = (y?: number) => (y && y > 1900 ? Math.floor(y / 10) * 10 + "s" : "");
  const allDecades = useMemo(() => {
    const s = new Set<string>();
    seasonalFiltered.forEach((t) => {
      const d = decadeLabel(t.year);
      if (d) s.add(d);
    });
    return Array.from(s).sort();
  }, [seasonalFiltered]);

  // Apply high-level filters per selections
  const libraryFiltered = useMemo(() => {
    return seasonalFiltered.filter((t) => {
      const gOK = sel.genres.length === 0 || sel.genres.includes(t.genre);
      const dLbl = decadeLabel(t.year);
      const dOK = sel.decades.length === 0 || sel.decades.includes(dLbl);
      return gOK && dOK;
    });
  }, [seasonalFiltered, sel.genres, sel.decades]);

  // Artists with counts (within filtered)
  const artistCounts = useMemo(() => {
    const map: Record<string, number> = {};
    libraryFiltered.forEach((t) => {
      map[t.artist] = (map[t.artist] || 0) + 1;
    });
    return map;
  }, [libraryFiltered]);

  const artistList = useMemo(() => {
    return Object.keys(artistCounts).sort((a, b) => a.localeCompare(b));
  }, [artistCounts]);

  // Final visible tracks set
  const visibleTracks = useMemo(() => {
    const aOK = (t: Track) => sel.artists.length === 0 || sel.artists.includes(t.artist);
    const base = libraryFiltered.filter((t) => aOK(t));

    if (mode === "dryDocked") {
      // only dry-docked
      return base.filter((t) => dryDocked.has(trackKey(t)));
    }

    // sort helpers
    if (mode === "mostPlayed") {
      return [...base].sort((a, b) => (playCounts[trackKey(b)] || 0) - (playCounts[trackKey(a)] || 0));
    }
    if (mode === "topRated") {
      return [...base].sort((a, b) => (ratings[trackKey(b)] || 0) - (ratings[trackKey(a)] || 0));
    }

    // default keep natural order
    return base;
  }, [libraryFiltered, sel.artists, mode, playCounts, ratings, dryDocked]);

  // Selection helpers
  function toggleSel(type: keyof typeof sel, val: string) {
    setSel((p) => {
      const set = new Set(p[type]);
      set.has(val) ? set.delete(val) : set.add(val);
      const next = { ...p, [type]: Array.from(set) };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }
  function clearAll() {
    const cleared = { genres: [], artists: [], decades: [], tracks: [] };
    setSel(cleared);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleared));
  }
  function selectAllGenres() {
    const next = { ...sel, genres: allGenres };
    setSel(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  function persistSelections() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sel));
  }

  // Dry Dock ops
  function dryDock(t: Track) {
    const key = trackKey(t);
    const next = new Set(dryDocked);
    next.add(key);
    setDryDocked(next);
    localStorage.setItem(DRYDOCK_KEY, JSON.stringify(Array.from(next)));
  }
  function restoreDock(t: Track) {
    const key = trackKey(t);
    const next = new Set(dryDocked);
    next.delete(key);
    setDryDocked(next);
    localStorage.setItem(DRYDOCK_KEY, JSON.stringify(Array.from(next)));
  }

  // Gesture logic (long-press / triple-click)
  const pressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const clickCountRef = useRef<number>(0);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [confirming, setConfirming] = useState<Track | null>(null);

  function onTileMouseDown(t: Track) {
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    // long press: 1500ms (tunable)
    pressTimerRef.current = setTimeout(() => setConfirming(t), 1500);
  }
  function onTileMouseUp() {
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  }
  function onTileClick(t: Track) {
    // triple click within 1s
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => {
      if (clickCountRef.current >= 3) setConfirming(t);
      clickCountRef.current = 0;
    }, 1000);
  }

  // Build/Return
  const handleReturn = async () => {
    persistSelections();
    const j = JSON.parse(localStorage.getItem("dw_current_journey") || "null");
    if (j) {
      const p = await buildPlaylist({ ...j, selectedGenres: sel.genres });
      // filter out dry-docked before save
      const filtered = (p || []).filter((tr: Track) => !dryDocked.has(trackKey(tr)));
      localStorage.setItem("dw_current_playlist", JSON.stringify(filtered));
    }
    navigate("/journey-setup");
  };

  const handleBuildToPlaylist = async () => {
    persistSelections();
    const j = JSON.parse(localStorage.getItem("dw_current_journey") || "null") || {
      duration: 30, // default 30 minutes if jumping directly
    };
    // If specific tracks selected, prefer those; else pass genres to builder
    let playlist: Track[] = [];
    if (sel.tracks.length > 0) {
      const selected = visibleTracks.filter((t) => sel.tracks.includes(t.title));
      playlist = selected;
    } else {
      const p = await buildPlaylist({ ...j, selectedGenres: sel.genres });
      playlist = p || [];
    }
    // Exclude dry-docked
    const filtered = playlist.filter((t) => !dryDocked.has(trackKey(t)));
    localStorage.setItem("dw_current_playlist", JSON.stringify(filtered));
    navigate("/playlist", { state: { selectedGenres: sel.genres } });
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#050815] text-white">
        Loading your library…
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // UI
  // ───────────────────────────────────────────────────────────────────────────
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
              onClick={handleBuildToPlaylist}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-500 hover:to-yellow-400 text-black font-semibold shadow-lg transition"
            >
              🚀 Build with these selections
            </button>
          </div>
        </div>

        {/* Top sort & controls */}
        <div className="flex flex-wrap items-center justify-between mb-4 gap-2">
          <p className="text-xs text-cyan-300">
            🎧 Showing {visibleTracks.length} of {tracks.length} tracks{" "}
            {!includeSeasonal && "• seasonal/holiday content hidden"}
          </p>
          <div className="flex flex-wrap gap-2 items-center">
            {/* Sort bar */}
            <div className="flex gap-2">
              {([
                ["genre", "Genre"],
                ["decade", "Decade"],
                ["mostPlayed", "Most Played"],
                ["topRated", "Top Rated"],
                ["dryDocked", "⚓ Dry Docked"],
              ] as [SortMode, string][]).map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setMode(val)}
                  className={`px-3 py-1.5 text-xs rounded-full border transition ${
                    mode === val
                      ? "bg-cyan-700/40 border-cyan-400 text-cyan-200"
                      : "bg-white/5 border-white/10 hover:bg-white/10"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Utilities */}
            <button
              onClick={selectAllGenres}
              className="px-3 py-1.5 text-xs rounded-full bg-white/10 hover:bg-white/15 border border-white/10"
            >
              Select All Genres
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

        {/* Genres (only meaningful in Genre/Most/Top modes) */}
        {mode !== "dryDocked" && (
          <>
            <h2 className="text-cyan-300 text-sm mb-2">Genres</h2>
            <div className="flex overflow-x-auto gap-2 pb-2 mb-6">
              {allGenres.map((g) => {
                const on = sel.genres.includes(g);
                return (
                  <button
                    key={g}
                    onClick={() => toggleSel("genres", g)}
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
          </>
        )}

        {/* Decades (when Decade mode ON, users likely interact here first) */}
        {(mode === "decade" || mode === "genre" || mode === "mostPlayed" || mode === "topRated") && (
          <>
            <h2 className="text-amber-300 text-sm mb-2">Decades</h2>
            <div className="flex overflow-x-auto gap-2 pb-2 mb-6">
              {allDecades.map((d) => {
                const on = sel.decades.includes(d);
                return (
                  <button
                    key={d}
                    onClick={() => toggleSel("decades", d)}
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
          </>
        )}

        {/* Artists */}
        <h2 className="text-violet-300 text-sm mb-2">
          Artists {mode === "dryDocked" && <span className="text-white/50">(Dry Dock View)</span>}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 mb-8">
          {artistList.map((a) => {
            const on = sel.artists.includes(a);
            const count = artistCounts[a] ?? 0;
            return (
              <button
                key={a}
                onClick={() => toggleSel("artists", a)}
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
        <h2 className="text-cyan-300 text-sm mb-2">Tracks</h2>
        {visibleTracks.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
            {visibleTracks.slice(0, 300).map((t, i) => {
              const selected = sel.tracks.includes(t.title);
              const key = trackKey(t);
              const anchored = dryDocked.has(key);

              return (
                <div
                  key={`${t.title}-${i}`}
                  onMouseDown={() => onTileMouseDown(t)}
                  onMouseUp={onTileMouseUp}
                  onMouseLeave={onTileMouseUp}
                  onClick={() => onTileClick(t)}
                  className={`rounded-xl border p-4 transition cursor-pointer relative ${
                    selected
                      ? "border-cyan-400 bg-cyan-900/30"
                      : "border-white/10 bg-[#0d0f1a] hover:border-cyan-400"
                  } ${anchored ? "opacity-50" : ""}`}
                >
                  {/* tiny anchor indicator if dry-docked */}
                  {anchored && (
                    <div className="absolute right-2 top-2 text-xs text-cyan-200">⚓</div>
                  )}
                  <div className="text-sm font-semibold">{t.title}</div>
                  <div className="text-xs text-neutral-400">{t.artist}</div>
                  <div className="text-[10px] text-neutral-500">{t.album}</div>
                  <div className="text-[10px] text-pink-300 mt-1">
                    {t.genre} • {t.year || ""}
                  </div>

                  {/* manual selection via single tap on left badge */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSel("tracks", t.title);
                    }}
                    className={`mt-2 text-[11px] px-2 py-1 rounded-full border ${
                      selected
                        ? "border-cyan-400 text-cyan-200"
                        : "border-white/10 text-white/70 hover:bg-white/10"
                    }`}
                  >
                    {selected ? "Selected" : "Select"}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-neutral-400 italic mb-8">No tracks match the current filters.</div>
        )}
      </div>

      {/* Confirm modal for Dry Dock */}
      {confirming && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm grid place-items-center z-50">
          <div className="w-[min(90vw,520px)] rounded-2xl border border-white/10 bg-[#0a0f20] p-6 shadow-2xl">
            <div className="text-lg font-semibold mb-1">Dry Dock this track?</div>
            <div className="text-white/70 text-sm mb-4">
              “{confirming.title}” by {confirming.artist}
              <br />
              This will anchor it in Dry Dock and keep it out of future playlists.
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirming(null)}
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/10"
              >
                Cancel
              </button>
              {!dryDocked.has(trackKey(confirming)) ? (
                <button
                  onClick={() => {
                    dryDock(confirming);
                    setConfirming(null);
                  }}
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 text-black font-semibold"
                >
                  ⚓ Dry Dock
                </button>
              ) : (
                <button
                  onClick={() => {
                    restoreDock(confirming);
                    setConfirming(null);
                  }}
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 text-black font-semibold"
                >
                  Restore
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// -----------------------------------------------------------------------------
// 🔏 Huber Protocol Footer Verification
// File Integrity: ✅ Added new file (no overwrites)
// Features Added: Dry Dock system + sort bar + artist counts + seasonal + safe build
// Next Step: (optional) increment playCounts/ratings from Now Playing for richer sorts
// Tag: Stable_MusicLibrary_v12A_DryDockIntegration_Nov03_2025
// -----------------------------------------------------------------------------
