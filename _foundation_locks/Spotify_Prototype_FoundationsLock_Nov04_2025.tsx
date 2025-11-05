

// 🪙 DeepWavz — Spotify Prototype Foundations Lock
// -----------------------------------------------------------------------------
// ✅ Captures working state prior to Spotify API integration
// ✅ Includes: MusicLibrary v12C, PlaylistReview v3_9D, PlaylistBuilder v4C_a,
//    NowPlaying LidoDeck HarborShines, and DeepwavzUI Stable UI Consistency
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Immutable Foundation Lock
// 📍 Location: ~/deepwavz-ui/_foundation_locks/
// -----------------------------------------------------------------------------



// 🎶 playlistBuilder_active_v4C_RemixDiversify_Nov04_2025a.ts
// -----------------------------------------------------------------------------
// ✅ Extends v4B with Remix diversity shuffle to avoid repeat replacements
// ✅ Adds optional { remixMode: true } parameter for randomized rebuilds
// ✅ Adds tolerant rejection filter to fully exclude rejected tracks
// ✅ Auto-enables remixMode when rejectedTracks exist
// ✅ Keeps union filtering + AI valence/energy alignment intact
// ✅ Compatible with PlaylistReview_v3_9D_RemixIntegration_Nov04_2025
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Non-destructive evolutionary upgrade (stable foundations)
// -----------------------------------------------------------------------------

export async function buildPlaylist(
  journey: Record<string, any>,
  opts: { rejectedTracks?: string[]; remixMode?: boolean } = {}
) {
  console.group(
    "🎶 DeepWavz Playlist Builder — Unified Engine v4C (Remix Diversify · Nov04_2025a)"
  );

  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
    discovery = 50,
    selectedGenres = [],
    selectedArtists = [],
    selectedTracks = [],
  } = journey;

  let { rejectedTracks = [], remixMode = false } = opts;

  // 💡 Auto-enable remix mode if any rejections provided
  if (rejectedTracks.length > 0 && !remixMode) remixMode = true;

  console.log("🌊 Inputs →", {
    currentMood,
    desiredMood,
    duration,
    discovery,
    selectedGenres,
    selectedArtists,
    selectedTracks,
    rejectedTracks,
    remixMode,
  });

  // 📂 Load local library
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  const library: any[] = await res.json();
  console.log("📚 Library:", library.length, "tracks loaded");

  // ⚓ Exclude dry-docked / invalid entries
  const dryDock = ["spoken word", "audiobook", "podcast"];
  let pool = library.filter(
    (t) =>
      t.title &&
      !dryDock.some((bad) =>
        (t.genre || "").toLowerCase().includes(bad.toLowerCase())
      )
  );
  console.log("⚓ Dry-docked excluded:", dryDock.length, "keys → pool =", pool.length);

  // ---------------------------------------------------------------------------
  // 🧠 UNION-BASED FILTERING LOGIC
  // ---------------------------------------------------------------------------

  const normalize = (s: string) => s.toLowerCase().trim();
  let unionMatches: any[] = [];

  if (selectedTracks?.length > 0) {
    const matches = pool.filter((t) =>
      selectedTracks.some((st: string) =>
        normalize(t.title).includes(normalize(st))
      )
    );
    console.log("🎯 Track selection filter →", matches.length, "matches");
    unionMatches = unionMatches.concat(matches);
  }

  if (selectedArtists?.length > 0) {
    const matches = pool.filter((t) =>
      selectedArtists.some((a: string) =>
        normalize(t.artist).includes(normalize(a))
      )
    );
    console.log("👤 Artist filter →", matches.length, "matches");
    unionMatches = unionMatches.concat(matches);
  }

  if (selectedGenres?.length > 0) {
    const matches = pool.filter((t) => {
      const g = normalize(t.genre || "");
      return selectedGenres.some((sel: string) => g.includes(normalize(sel)));
    });
    console.log("🏷️ Genre filter →", matches.length, "matches");
    unionMatches = unionMatches.concat(matches);
  }

  if (
    selectedTracks.length === 0 &&
    selectedArtists.length === 0 &&
    selectedGenres.length === 0
  ) {
    unionMatches = [...pool];
    console.log("🌐 No selections → using full pool:", unionMatches.length);
  }

  // 🔁 Deduplicate merged list by title+artist
  const deduped = Array.from(
    new Map(
      unionMatches.map((t) => [
        `${normalize(t.title)}-${normalize(t.artist)}`,
        t,
      ])
    ).values()
  );

  console.log("🧩 Combined union pool →", deduped.length, "unique matches");

  // ---------------------------------------------------------------------------
  // 🧹 Exclude rejected tracks (forgiving match)
  // ---------------------------------------------------------------------------
  let usable = deduped;
  if (rejectedTracks.length > 0) {
    usable = deduped.filter((t) => {
      const id = normalize(`${t.title}-${t.artist}`);
      return !rejectedTracks.some(
        (r) => id.includes(normalize(r)) || normalize(r).includes(id)
      );
    });
    console.log("🚫 Excluded rejected tracks →", deduped.length - usable.length);
  }

  // ---------------------------------------------------------------------------
  // 🎚️ MOOD ALIGNMENT LOGIC
  // ---------------------------------------------------------------------------

  function valenceForMood(mood: string) {
    const map: Record<string, number> = {
      Neutral: 0.5,
      Calm: 0.35,
      Relaxed: 0.4,
      Sad: 0.2,
      Excited: 0.8,
      Inspired: 0.75,
      Angry: 0.15,
      Focused: 0.6,
      Motivated: 0.7,
      Peaceful: 0.45,
      Tired: 0.3,
      Grateful: 0.55,
      Romantic: 0.65,
      Nostalgic: 0.45,
      Creative: 0.7,
      Confident: 0.8,
    };
    return map[mood] ?? 0.5;
  }

  const endValence = valenceForMood(desiredMood);

  function scoreToTarget(track: any) {
    const v = typeof track.valence === "number" ? track.valence : 0.5;
    const e = typeof track.energy === "number" ? track.energy : 0.5;
    const valenceScore = 1 - Math.abs(v - endValence);
    const energyScore = 1 - Math.abs(e - endValence);
    return (valenceScore * 0.6 + energyScore * 0.4) * 100;
  }

  // Score + optional remix shuffle
  const scored = usable.map((t) => ({
    ...t,
    score: scoreToTarget(t),
  }));

  // 💫 Shuffle for remix diversity (only when remixMode)
  if (remixMode) {
    console.log("🔀 RemixMode active → shuffling scored pool for diversity");
    for (let i = scored.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [scored[i], scored[j]] = [scored[j], scored[i]];
    }
  } else {
    scored.sort((a, b) => b.score - a.score);
  }

  const targetCount = Math.min(9 + Math.floor((duration / 30) * 3), 30);
  const playlist = scored.slice(0, targetCount);

  console.log(
    `✅ Built playlist: ${playlist.length} tracks (target ~${targetCount}) · remixMode=${remixMode}`
  );
  console.groupEnd();
  return playlist;
}

// -----------------------------------------------------------------------------
// 🔏 Huber Protocol Footer Verification
// File Integrity: ✅ Remix diversity + tolerant rejection filter integrated
// Compatibility: PlaylistReview_v3_9D · MusicLibrary_v12C
// Tag: v4C_RemixDiversify_Nov04_2025a (Harbor Final Remix Foundation)
// -----------------------------------------------------------------------------
// 🌊 DeepWavz — MusicLibraryScreen_v12B_Cleaned_DryDockReady_Nov04_2025.tsx
// -----------------------------------------------------------------------------
// ✅ Clean verified version of v12A (no JSX bleed, stable DryDock + Library logic)
// ✅ Compatible with playlistBuilder_active_v4B_UnionRemix_Nov04_2025
// ✅ Includes unified genre normalization + return/build navigation
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Non-destructive refinement (Safe merge build)
// -----------------------------------------------------------------------------

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildPlaylist } from "@/Foundations/playlistBuilder_active";

// ─────────────────────────────────────────────────────────────────────────────
// Types & constants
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

type SortMode = "genre" | "decade" | "mostPlayed" | "topRated" | "dryDocked";

const STORAGE_KEY = "dw_library_userSelections";
const HANDOFF_KEY = "dw_current_selection";
const DRYDOCK_KEY = "dw_drydocked";
const PLAYCOUNT_KEY = "dw_playcounts";
const RATINGS_KEY = "dw_ratings";

const SEASONAL_HIDDEN = [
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
  "podcast",
  "news",
];

const GENRE_MAP: Record<string, string> = {
  "alt. rock": "Rock",
  "alternative & punk": "Rock",
  alternative: "Rock",
  "boogie rock": "Rock",
  grunge: "Rock",
  "hard rock": "Rock",
  "southern rock": "Rock",
  rock: "Rock",
  "classic rock": "Classic Rock",
  pop: "Pop / Electronic",
  "pop / electronic": "Pop / Electronic",
  electronic: "Pop / Electronic",
  edm: "Pop / Electronic",
  dance: "Pop / Electronic",
  synthpop: "Pop / Electronic",
  "easy listening": "Easy Listening",
  "new age": "New Age",
  classical: "Classical / Score",
  soundtrack: "Classical / Score",
  score: "Classical / Score",
  "hip hop": "Hip Hop / R&B",
  "hip-hop": "Hip Hop / R&B",
  hiphop: "Hip Hop / R&B",
  rap: "Hip Hop / R&B",
  "r&b": "Hip Hop / R&B",
  rnb: "Hip Hop / R&B",
  country: "Folk / Country",
  folk: "Folk / Country",
  acoustic: "Folk / Country",
  jazz: "Jazz / Blues",
  blues: "Jazz / Blues",
  metal: "Metal",
  reggae: "World / Reggae",
  "nhac anh": "World / Reggae",
  "books & spoken": "Other",
  spoken: "Other",
  audiobook: "Other",
  podcast: "Other",
  news: "Other",
  holiday: "Other",
  genre: "Other",
  unknown: "Other",
  other: "Other",
};

function normalizeGenre(raw?: string): string {
  const key = (raw || "Other").trim().toLowerCase();
  return GENRE_MAP[key] || (raw ? capitalizeFirst(raw) : "Other");
}
function capitalizeFirst(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
function trackKey(t: Track): string {
  return t.filePath || `${t.title || "?"}__${t.artist || "?"}__${t.album || "?"}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export default function MusicLibraryScreen() {
  const navigate = useNavigate();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [includeSeasonal, setIncludeSeasonal] = useState(false);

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

  const [mode, setMode] = useState<SortMode>("genre");
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({});
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [dryDocked, setDryDocked] = useState<Set<string>>(new Set());

  // ─────────────────────────────────────────────────────────────────────────────
  // Load library & local data
  // ─────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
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

      try {
        setPlayCounts(JSON.parse(localStorage.getItem(PLAYCOUNT_KEY) || "{}"));
        setRatings(JSON.parse(localStorage.getItem(RATINGS_KEY) || "{}"));
        const dd = JSON.parse(localStorage.getItem(DRYDOCK_KEY) || "[]");
        setDryDocked(new Set(Array.isArray(dd) ? dd : []));
      } catch {}
    })();
  }, []);

  // ─────────────────────────────────────────────────────────────────────────────
  // Filters & derived data
  // ─────────────────────────────────────────────────────────────────────────────
  const seasonalFiltered = useMemo(() => {
    if (includeSeasonal) return tracks;
    return tracks.filter(
      (t) => !SEASONAL_HIDDEN.some((kw) => (t.genre || "").toLowerCase().includes(kw))
    );
  }, [tracks, includeSeasonal]);

  const allGenres = useMemo(() => {
    const s = new Set<string>();
    seasonalFiltered.forEach((t) => s.add(t.genre || "Other"));
    return Array.from(s).sort();
  }, [seasonalFiltered]);

  const decadeLabel = (y?: number) =>
    y && y > 1900 ? Math.floor(y / 10) * 10 + "s" : "";
  const allDecades = useMemo(() => {
    const s = new Set<string>();
    seasonalFiltered.forEach((t) => {
      const d = decadeLabel(t.year);
      if (d) s.add(d);
    });
    return Array.from(s).sort();
  }, [seasonalFiltered]);

  const libraryFiltered = useMemo(() => {
    return seasonalFiltered.filter((t) => {
      const gOK = sel.genres.length === 0 || sel.genres.includes(t.genre);
      const dLbl = decadeLabel(t.year);
      const dOK = sel.decades.length === 0 || sel.decades.includes(dLbl);
      return gOK && dOK;
    });
  }, [seasonalFiltered, sel.genres, sel.decades]);

  const artistCounts = useMemo(() => {
    const map: Record<string, number> = {};
    libraryFiltered.forEach((t) => (map[t.artist] = (map[t.artist] || 0) + 1));
    return map;
  }, [libraryFiltered]);

  const artistList = useMemo(
    () => Object.keys(artistCounts).sort((a, b) => a.localeCompare(b)),
    [artistCounts]
  );

  const visibleTracks = useMemo(() => {
    const aOK = (t: Track) =>
      sel.artists.length === 0 || sel.artists.includes(t.artist);
    const base = libraryFiltered.filter(aOK);
    if (mode === "dryDocked") return base.filter((t) => dryDocked.has(trackKey(t)));
    if (mode === "mostPlayed")
      return [...base].sort(
        (a, b) => (playCounts[trackKey(b)] || 0) - (playCounts[trackKey(a)] || 0)
      );
    if (mode === "topRated")
      return [...base].sort(
        (a, b) => (ratings[trackKey(b)] || 0) - (ratings[trackKey(a)] || 0)
      );
    return base;
  }, [libraryFiltered, sel.artists, mode, playCounts, ratings, dryDocked]);

  // ─────────────────────────────────────────────────────────────────────────────
  // Interaction helpers
  // ─────────────────────────────────────────────────────────────────────────────
  function persistSelections(nextSel = sel) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSel));
    localStorage.setItem(HANDOFF_KEY, JSON.stringify(nextSel));
  }
  function toggleSel(type: keyof typeof sel, val: string) {
    setSel((p) => {
      const set = new Set(p[type]);
      set.has(val) ? set.delete(val) : set.add(val);
      const next = { ...p, [type]: Array.from(set) };
      persistSelections(next);
      return next;
    });
  }
  function clearAll() {
    const cleared = { genres: [], artists: [], decades: [], tracks: [] };
    setSel(cleared);
    persistSelections(cleared);
  }
  function selectAllGenres() {
    const next = { ...sel, genres: allGenres };
    setSel(next);
    persistSelections(next);
  }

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

  // ─────────────────────────────────────────────────────────────────────────────
  // Long press + click logic for Dry Dock
  // ─────────────────────────────────────────────────────────────────────────────
  const pressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const clickCountRef = useRef<number>(0);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [confirming, setConfirming] = useState<Track | null>(null);

  function onTileMouseDown(t: Track) {
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    pressTimerRef.current = setTimeout(() => setConfirming(t), 1500);
  }
  function onTileMouseUp() {
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
  }
  function onTileClick(t: Track) {
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => {
      if (clickCountRef.current >= 3) setConfirming(t);
      clickCountRef.current = 0;
    }, 1000);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Navigation actions
  // ─────────────────────────────────────────────────────────────────────────────
  const handleReturn = async () => {
    persistSelections();
    const j = JSON.parse(localStorage.getItem("dw_current_journey") || "null");
    if (j) {
      const p = await buildPlaylist({ ...j, selectedGenres: sel.genres });
      const filtered = (p || []).filter((tr: Track) => !dryDocked.has(trackKey(tr)));
      localStorage.setItem("dw_current_playlist", JSON.stringify(filtered));
    }
    navigate("/journey-setup");
  };

  const handleBuildToPlaylist = async () => {
    persistSelections();
    const j =
      JSON.parse(localStorage.getItem("dw_current_journey") || "null") || {
        duration: 30,
      };
    let playlist: Track[] = [];
    if (sel.tracks.length > 0) {
      const selected = visibleTracks.filter((t) => sel.tracks.includes(t.title));
      playlist = selected;
    } else {
      const p = await buildPlaylist({ ...j, selectedGenres: sel.genres });
      playlist = p || [];
    }
    const filtered = playlist.filter((t) => !dryDocked.has(trackKey(t)));
    localStorage.setItem("dw_current_playlist", JSON.stringify(filtered));
    navigate("/playlist-review", { state: { selectedGenres: sel.genres } });
  };

  if (loading)
    return (
      <div className="min-h-screen grid place-items-center bg-[#050815] text-white">
        Loading your library…
      </div>
    );

  // ─────────────────────────────────────────────────────────────────────────────
  // UI Rendering
  // ─────────────────────────────────────────────────────────────────────────────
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

        {/* Sort bar & utilities */}
        <div className="flex flex-wrap items-center justify-between mb-4 gap-2">
          <p className="text-xs text-cyan-300">
            🎧 Showing {visibleTracks.length} of {tracks.length} tracks{" "}
            {!includeSeasonal && "• seasonal/holiday content hidden"}
          </p>
          <div className="flex flex-wrap gap-2 items-center">
            <div className="flex gap-2">
              {(
                [
                  ["genre", "Genre"],
                  ["decade", "Decade"],
                  ["mostPlayed", "Most Played"],
                  ["topRated", "Top Rated"],
                  ["dryDocked", "⚓ Dry Docked"],
                ] as [SortMode, string][]
              ).map(([val, label]) => (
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

        {/* Genres */}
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

        {/* Decades */}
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
                {a}
              </button>
            );
          })}
        </div>

        {/* Tracks */}
        <h2 className="text-green-300 text-sm mb-2">
          Tracks {mode === "dryDocked" && <span className="text-white/50">(Dry Dock View)</span>}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 mb-16">
          {visibleTracks.map((t) => {
            const key = trackKey(t);
            const isDocked = dryDocked.has(key);
            const isSel = sel.tracks.includes(t.title);
            return (
              <div
                key={key}
                onMouseDown={() => onTileMouseDown(t)}
                onMouseUp={onTileMouseUp}
                onClick={() => onTileClick(t)}
                className={`p-3 rounded-lg border text-xs transition cursor-pointer ${
                  isDocked
                    ? "bg-red-900/30 border-red-600/40 text-red-300"
                    : isSel
                    ? "bg-cyan-800/40 border-cyan-400 text-cyan-200"
                    : "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-200"
                }`}
                title={`${t.artist} · ${t.title}`}
              >
                <p className="font-semibold truncate">{t.title}</p>
                <p className="text-[10px] text-white/60 truncate">{t.artist}</p>
                <p className="text-[10px] text-white/40">
                  {t.genre} · {t.year || "—"}
                </p>
              </div>
            );
          })}
        </div>

        {/* Dry Dock Confirmation Modal */}
        {confirming && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-[#0a0f20] border border-white/10 rounded-2xl p-6 max-w-sm text-center">
              <h3 className="text-lg font-semibold mb-2 text-amber-300">
                ⚓ Dry Dock This Track?
              </h3>
              <p className="text-sm mb-4 text-white/70">
                “{confirming.title}” by {confirming.artist}
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => {
                    dryDock(confirming);
                    setConfirming(null);
                  }}
                  className="px-4 py-2 rounded-full bg-red-700 hover:bg-red-600 text-white text-sm"
                >
                  Yes, Dock
                </button>
                <button
                  onClick={() => setConfirming(null)}
                  className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
// 🎵 PlaylistScreen_ReviewApprove_v3_9D_RemixIntegration_Nov04_2025.tsx
// -----------------------------------------------------------------------------
// ✅ Adds full Remix → rebuild logic using rejectedTracks filter
// ✅ Works on any track position (not just last)
// ✅ Retains BlueNotes visuals, dropdown fade, and full routing
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Incremental enhancement, non-destructive merge
// -----------------------------------------------------------------------------

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { buildPlaylist } from "@/Foundations/playlistBuilder_active";

const CANONICAL_GENRES = [
  "Rock", "Pop", "Hip-Hop", "Jazz", "Classical", "Country", "R&B", "Electronic",
  "Indie", "Alternative", "Metal", "Folk", "Reggae", "Soul", "Blues",
  "Dance", "Ambient", "Soundtrack", "World", "Punk", "Chill", "Instrumental",
];

type Track = any;

export default function PlaylistScreen_ReviewApprove() {
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [journey, setJourney] = useState<any>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedArtists, setSelectedArtists] = useState<string[]>([]);
  const [selectedTracks, setSelectedTracks] = useState<string[]>([]);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  // 🧭 Load journey
  useEffect(() => {
    const fromNav = (location.state as any)?.journey || null;
    const fromStorage = localStorage.getItem("dw_current_journey");
    const parsed = fromStorage ? safeParse(fromStorage) : null;
    const j =
      fromNav ||
      parsed || {
        currentMood: "Neutral",
        desiredMood: "Calm",
        environment: "Home",
        activity: "Relaxing",
        duration: 30,
        discovery: 50,
        sourceMode: "local",
      };
    setJourney(j);
  }, [location.state]);

  // 🧠 Restore unified selection and auto-sync
  function loadSelections() {
    const unified = localStorage.getItem("dw_current_selection");
    if (unified) {
      const parsed = safeParse(unified);
      if (parsed) {
        setSelectedGenres(parsed.genres || []);
        setSelectedArtists(parsed.artists || []);
        setSelectedTracks(parsed.tracks || []);
        console.log("📦 Synced unified selection →", parsed);
        return;
      }
    }
    const legacy = safeParse(
      localStorage.getItem("dw_library_selectedGenres") || "[]"
    );
    if (Array.isArray(legacy)) setSelectedGenres(legacy);
  }

  useEffect(() => {
    loadSelections();
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "dw_current_selection") {
        console.log("🔔 Selection change detected, reloading...");
        loadSelections();
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // 🎵 Build playlist when data ready
  useEffect(() => {
    async function run() {
      if (!journey) return;
      setLoading(true);
      try {
        const j = { ...journey, selectedGenres, selectedArtists, selectedTracks };
        const result = await buildPlaylist(j);
        setPlaylist(Array.isArray(result) ? result : []);
        console.log("🎶 buildPlaylist() →", result?.length || 0, "tracks");
      } catch (e) {
        console.error("⚠️ buildPlaylist failed:", e);
        setPlaylist([]);
      } finally {
        setLoading(false);
      }
    }
    run();
  }, [journey, selectedGenres, selectedArtists, selectedTracks]);

  // 🧩 Safely generate available genres list
  const availableToAdd = useMemo(() => {
    const set = new Set(CANONICAL_GENRES);
    selectedGenres.forEach((g) => set.delete(g));
    return Array.from(set);
  }, [selectedGenres]);

  // Fade-out dropdown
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

  function addGenre(g: string) {
    if (!selectedGenres.includes(g)) {
      const next = [...selectedGenres, g];
      persistSelections(next, selectedArtists, selectedTracks);
      setSelectedGenres(next);
    }
  }

  function removeGenre(g: string) {
    setSelectedGenres((prev) => {
      const next = prev.filter((x) => x !== g);
      persistSelections(next, selectedArtists, selectedTracks);
      return next;
    });
  }

  function persistSelections(genres: string[], artists: string[], tracks: string[]) {
    const payload = { genres, artists, tracks };
    localStorage.setItem("dw_current_selection", JSON.stringify(payload));
    localStorage.setItem("dw_library_selectedGenres", JSON.stringify(genres));
  }

  // 🎧 Full remix rebuild integration
  function handleRemix() {
    const rejected = playlist
      .filter((t) => t.rejected)
      .map((t) => `${t.title}-${t.artist}`);

    setRemixing(true);

    (async () => {
      try {
        const j = { ...journey, selectedGenres, selectedArtists, selectedTracks };
        const rebuilt = await buildPlaylist(j, { rejectedTracks: rejected });
        if (Array.isArray(rebuilt)) {
          setPlaylist(rebuilt);
          console.log("🎧 Remix complete — excluded", rejected.length, "tracks");
        }
      } catch (e) {
        console.error("⚠️ Remix failed:", e);
      } finally {
        setRemixing(false);
      }
    })();
  }

  function toggleReject(idx: number) {
    setPlaylist((prev) =>
      prev.map((t, i) => (i === idx ? { ...t, rejected: !t.rejected } : t))
    );
  }

  function handleContinue() {
    localStorage.setItem("dw_current_playlist", JSON.stringify(playlist));
    navigate("/now-playing", { state: { journey, playlist } });
  }

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen bg-[#0a0b16] text-white">
        Building your playlist…
      </div>
    );

  // ---------------------------------------------------------------------------
  // 🎛️ UI
  // ---------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#0a0b16] text-white flex flex-col items-center px-6 py-8">
      <h1 className="text-xl text-cyan-400 mb-1">🎵 Playlist Review</h1>
      <p className="text-sm text-gray-300 mb-3 text-center">
        From <span className="text-cyan-400">{journey?.currentMood}</span> →{" "}
        <span className="text-amber-400">{journey?.desiredMood}</span> ·{" "}
        {journey?.activity} in {journey?.environment}
      </p>

      {/* 🎛️ Genre Chips */}
      <div className="flex flex-wrap justify-center gap-2 mb-6 relative w-full max-w-2xl">
        {selectedGenres.map((g) => (
          <button
            key={g}
            onClick={() => removeGenre(g)}
            className="px-3 py-1 rounded-full text-sm font-medium transition-all bg-gradient-to-r from-[#00e0ff40] to-[#0088ff40] border border-cyan-400/40 text-cyan-200 shadow-[0_0_8px_rgba(0,255,255,0.4)] hover:shadow-[0_0_12px_rgba(0,255,255,0.7)]"
            title="Click to remove"
          >
            🎵 {g}
          </button>
        ))}

        {/* Add Genre Dropdown */}
        <div className="w-full flex justify-center mt-2" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-sm hover:bg-white/20 border border-cyan-300/30"
          >
            + Add Genre ({selectedGenres.length})
          </button>

          {showDropdown && (
            <div
              className={`absolute left-1/2 transform -translate-x-1/2 mt-2 max-h-48 overflow-y-auto w-48 bg-[#151726] border border-white/10 rounded-lg shadow-lg z-50 transition-opacity duration-400 ${
                fadeOut ? "opacity-0" : "opacity-100"
              }`}
            >
              {availableToAdd.map((g) => (
                <div
                  key={g}
                  onClick={() => addGenre(g)}
                  className="px-3 py-2 text-sm cursor-pointer text-gray-300 hover:bg-cyan-600/20 hover:text-cyan-200 transition-all"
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
        {playlist.map((t, idx) => (
          <div
            key={idx}
            className={`flex justify-between items-center px-4 py-3 ${
              idx % 2 === 0 ? "bg-[#0f101c]" : "bg-[#151726]"
            } border-b border-white/5`}
          >
            <div>
              <p className="text-sm font-semibold text-neutral-100 truncate">
                {t.title}
              </p>
              <p className="text-xs text-gray-400">
                {t.artist || "AI Curated"} · {t.genre || "Unknown"}
              </p>
            </div>
            <button
              onClick={() => toggleReject(idx)}
              className={`w-8 h-8 rounded-full flex items-center justify-center transform transition-transform duration-500 ${
                t.rejected ? "rotate-180" : ""
              }`}
              style={{
                background: t.rejected
                  ? "radial-gradient(circle, rgba(255,130,180,0.6) 0%, rgba(255,130,180,0.3) 60%, rgba(255,255,255,0.15) 100%)"
                  : "radial-gradient(circle, rgba(0,255,255,0.5) 0%, rgba(0,255,255,0.25) 60%, rgba(255,255,255,0.15) 100%)",
                boxShadow: t.rejected
                  ? "0 0 16px rgba(255,130,180,0.8), 0 0 4px rgba(255,255,255,0.3)"
                  : "0 0 16px rgba(0,255,255,0.8), 0 0 4px rgba(255,255,255,0.3)",
              }}
              title={t.rejected ? "Rejected" : "Keep"}
            >
              <span
                style={{
                  fontSize: 18,
                  color: "black",
                  transition: "transform 0.5s ease",
                  transform: t.rejected ? "rotate(180deg)" : "rotate(0deg)",
                }}
              >
                🎵
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* 🧭 Controls */}
      <div className="flex flex-wrap justify-center gap-3 mt-6">
        <button
          onClick={() => {
            persistSelections(selectedGenres, selectedArtists, selectedTracks);
            navigate("/music-library");
          }}
          className="bg-gradient-to-r from-cyan-400 to-blue-400 text-white font-semibold px-5 py-2 rounded-full shadow-[0_0_8px_rgba(0,255,255,0.5)]"
        >
          ⤺ Back to Library
        </button>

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
          onClick={handleContinue}
          className="bg-amber-400 text-white font-semibold px-5 py-2 rounded-full shadow-[0_0_8px_rgba(255,193,7,0.5)]"
        >
          🚀 Continue Journey
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-3">
        Tap 🎵 to reject (pink glow), then Remix to replace.
      </p>
    </div>
  );
}

function safeParse(s: string) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

// -----------------------------------------------------------------------------
// 🔏 Huber Protocol Footer Verification
// File Integrity: ✅ Remix integration live (buildPlaylist w/ rejectedTracks)
// Compatibility: MusicLibrary_v12C · playlistBuilder_v4B_UnionRemix
// Tag: v3_9D_RemixIntegration_Nov04_2025
// -----------------------------------------------------------------------------
