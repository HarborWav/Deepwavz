// 🎧 MusicLibraryScreen_v12_GenreFirst_FullSelect_Fix.tsx
// ---------------------------------------------------------------------------
// ✅ Restores prefill to Playlist (chips) via dw_library_selectedGenres
// ✅ Persists unified selections to dw_library_userSelections
// ✅ Keeps Artist / Decade / Track + Bias working
// ✅ “Build with these selections” → playlist with chips prefilled (location.state)
// ✅ “Return to DeepWavz” also builds & persists for the normal flow
// ---------------------------------------------------------------------------

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildPlaylist } from "@/Foundations/playlistBuilder_active"; // ✅ simplified import, no alias
type Track = {
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;
  year?: number;
  mood?: { activity?: string; environment?: string; journey?: string } | string;
  modified?: string | Date;
  path?: string;
  rating?: number;
  playCount?: number;
};

type FeedbackEntry = {
  timestamp: string;
  moodMatch?: number;
  resonated?: "yes" | "no";
  comment?: string;
  tracks?: { title: string; artist: string }[];
};

type SortMode = "genre" | "mostPlayed" | "topFeedback" | "recent";

// ---------- Storage Keys ----------
const SELECTED_GENRES_KEY = "dw_library_selectedGenres";
const SOURCE_PREF_KEY = "dw_source_preference";
const INCLUDE_SEASONAL_KEY = "dw_include_seasonal";
const USER_SELECTIONS_KEY = "dw_library_userSelections"; // {genres[], artists[], decades[], tracks[], bias}

// ---------- Canonical Genre Map ----------
const GENRE_MAP: Record<string, string> = {
  // 🎸 Rock Family
  "alt. rock": "Rock",
  "alternative": "Rock",
  "alternative & punk": "Rock",
  "boogie rock": "Rock",
  "classic rock": "Rock",
  "grunge": "Rock",
  "hard rock": "Rock",
  "southern rock": "Rock",
  "adult alternative pop": "Rock",
  rock: "Rock",

  // 🎧 Pop / Electronic
  pop: "Pop / Electronic",
  electronic: "Pop / Electronic",
  "easy listening": "Pop / Electronic",
  "new age": "Pop / Electronic",

  // 🎤 Hip Hop / R&B
  "hip hop": "Hip Hop / R&B",
  "hip-hop": "Hip Hop / R&B",
  hiphop: "Hip Hop / R&B",
  rap: "Hip Hop / R&B",
  "r&b": "Hip Hop / R&B",

  // 🌿 Folk / Country
  country: "Folk / Country",
  folk: "Folk / Country",

  // 🎷 Jazz / Blues
  jazz: "Jazz / Blues",
  blues: "Jazz / Blues",

  // 🤘 Metal
  metal: "Metal",

  // 🎻 Classical / Score
  classical: "Classical / Score",
  soundtrack: "Classical / Score",

  // 🌍 World / Reggae
  reggae: "World / Reggae",
  "nhac anh": "World / Reggae",

  // 🌀 Misc / Unknown
  other: "Other",
  unknown: "Other",
  genre: "Other",
};

// ---------- Seasonal / Spoken Keywords ----------
const SEASONAL_GENRE_KEYWORDS = [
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

// ---------- Helpers ----------
function readSelections(): {
  genres?: string[];
  artists?: string[];
  decades?: string[];
  tracks?: string[];
  bias?: "" | "Artist" | "Decade" | "Top Rated" | "Most Played" | "Recent";
} {
  try {
    return JSON.parse(localStorage.getItem(USER_SELECTIONS_KEY) || "{}");
  } catch {
    return {};
  }
}
function writeSelections(next: any) {
  localStorage.setItem(USER_SELECTIONS_KEY, JSON.stringify(next));
}

const MusicLibraryScreen: React.FC = () => {
  const navigate = useNavigate();

  const [allTracks, setAllTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [sortMode, setSortMode] = useState<SortMode>("genre");
  const [selectedGenres, setSelectedGenres] = useState<string[]>(
    () => JSON.parse(localStorage.getItem(SELECTED_GENRES_KEY) || "[]")
  );
  const [sourcePref, setSourcePref] = useState<"local" | "streaming">(
    () => (localStorage.getItem(SOURCE_PREF_KEY) as any) || "local"
  );
  const [includeSeasonal, setIncludeSeasonal] = useState<boolean>(() => {
    const raw = localStorage.getItem(INCLUDE_SEASONAL_KEY);
    return raw ? raw === "true" : false;
  });

  // 🧭 Unified user selections (genres + artists + decades + tracks + bias)
  const [userSel, setUserSel] = useState<{
    genres?: string[];
    artists?: string[];
    decades?: string[];
    tracks?: string[];
    bias?: "" | "Artist" | "Decade" | "Top Rated" | "Most Played" | "Recent";
  }>(() => readSelections());

  // ---------- Load + Normalize ----------
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setLoadError(null);
        const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        const consolidationCounts: Record<string, number> = {};
        const totalBefore = Array.isArray(data) ? data.length : 0;

        const normalized: Track[] = (data || []).map((t: any) => {
          const rawGenre = (t.genre || "Unknown").toString();
          const key = rawGenre.trim().toLowerCase();
          const mapped = GENRE_MAP[key];
          const finalGenre = mapped ? mapped : t.genre || "Unknown";
          if (mapped && mapped !== rawGenre) {
            consolidationCounts[mapped] = (consolidationCounts[mapped] || 0) + 1;
          }
          return {
            title: t.title ?? "Unknown Title",
            artist: t.artist ?? "Unknown Artist",
            album: t.album ?? "Unknown Album",
            genre: finalGenre,
            duration: typeof t.duration === "number" ? t.duration : 0,
            year: typeof t.year === "number" ? t.year : undefined,
            mood: typeof t.mood === "string" ? { journey: t.mood } : t.mood ?? {},
            modified: t.modified ?? undefined,
            path: t.path ?? t.filePath ?? undefined,
            rating: t.rating ?? undefined,
            playCount: t.playCount ?? undefined,
          };
        });

        const consolidatedInto = Object.keys(consolidationCounts).length;
        console.group("🧭 DeepWavz GenreTrim v12 — Consolidation Summary");
        console.log("Total tracks:", totalBefore);
        console.log("Consolidated into canonical genres:", consolidatedInto);
        Object.entries(consolidationCounts).forEach(([g, n]) =>
          console.log(`  • ${g}: +${n} mapped`)
        );
        console.groupEnd();

        setAllTracks(normalized);
      } catch (e: any) {
        setLoadError(`Failed to load library: ${e?.message || e}`);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ---------- Merge Feedback ----------
  const { playsByTrackKey, avgFeedbackByTrackKey, lastPlayedByTrackKey } = useMemo(() => {
    const playsMap = new Map<string, number>();
    const feedbackMap = new Map<string, { sum: number; count: number }>();
    const lastMap = new Map<string, number>();

    const keys = ["playlistFeedback", "deepwavzFeedback", "deepwavz_feedback"];
    const allEntries: FeedbackEntry[] = [];

    for (const k of keys) {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      try {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) allEntries.push(...arr);
      } catch {}
    }

    for (const fb of allEntries) {
      const ts = Date.parse(fb.timestamp || "");
      if (Array.isArray(fb.tracks)) {
        for (const t of fb.tracks) {
          const key = `${t.artist}—${t.title}`.toLowerCase();
          playsMap.set(key, (playsMap.get(key) || 0) + 1);
          if (!isNaN(ts)) {
            const prev = lastMap.get(key) || 0;
            if (ts > prev) lastMap.set(key, ts);
          }
          if (typeof fb.moodMatch === "number") {
            const agg = feedbackMap.get(key) || { sum: 0, count: 0 };
            agg.sum += fb.moodMatch;
            agg.count++;
            feedbackMap.set(key, agg);
          }
        }
      }
    }

    return {
      playsByTrackKey: playsMap,
      avgFeedbackByTrackKey: new Map(
        Array.from(feedbackMap.entries()).map(([k, v]) => [k, v.count ? v.sum / v.count : 0])
      ),
      lastPlayedByTrackKey: lastMap,
    };
  }, []);

  // ---------- Visible (seasonal filter) ----------
  const visibleTracks = useMemo(() => {
    const seasonalOff = !includeSeasonal;
    return allTracks.filter((t) => {
      if (!seasonalOff) return true;
      const g = (t.genre || "").toLowerCase();
      return !SEASONAL_GENRE_KEYWORDS.some((kw) => g.includes(kw));
    });
  }, [allTracks, includeSeasonal]);

  // ---------- Derived lists for chips ----------
  const allGenres = useMemo(() => {
    const set = new Set<string>();
    visibleTracks.forEach((t) => set.add((t.genre || "Unknown").trim()));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [visibleTracks]);

  const artistCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    visibleTracks
      .filter((t) => selectedGenres.length === 0 || selectedGenres.includes((t.genre || "Unknown").trim()))
      .forEach((t) => {
        const a = (t.artist || "Unknown").trim();
        counts[a] = (counts[a] || 0) + 1;
      });
    return counts;
  }, [visibleTracks, selectedGenres]);

  const decadeList = useMemo(() => {
    const set = new Set<string>();
    visibleTracks
      .filter((t) => selectedGenres.length === 0 || selectedGenres.includes((t.genre || "Unknown").trim()))
      .forEach((t) => {
        if (t.year && t.year > 1900) {
          const d = Math.floor(t.year / 10) * 10 + "s";
          set.add(d);
        }
      });
    return Array.from(set).sort();
  }, [visibleTracks, selectedGenres]);

  // ---------- Enriched & primary sort (view only) ----------
  const enriched = useMemo(() => {
    const items = visibleTracks.map((t) => {
      const key = `${t.artist}—${t.title}`.toLowerCase();
      const plays = playsByTrackKey.get(key) || 0;
      const avg = avgFeedbackByTrackKey.get(key) || 0;
      const last = lastPlayedByTrackKey.get(key) || 0;
      const usageScore = Math.min(1, Math.log10(1 + plays) / 2);
      const feedbackScore = avg / 100;
      const score = feedbackScore * 0.7 + usageScore * 0.3;
      return { ...t, _plays: plays, _avg: avg, _last: last, _score: score };
    });

    const filtered =
      selectedGenres.length > 0
        ? items.filter((t) => selectedGenres.includes((t.genre || "Unknown").trim()))
        : items;

    switch (sortMode) {
      case "mostPlayed":
        return filtered.sort((a, b) => (b._plays || 0) - (a._plays || 0));
      case "topFeedback":
        return filtered.sort((a, b) => (b._avg || 0) - (a._avg || 0));
      case "recent":
        return filtered.sort((a, b) => (b._last || 0) - (a._last || 0));
      case "genre":
      default:
        return filtered.sort((a, b) => (a.genre || "").localeCompare(b.genre || ""));
    }
  }, [
    visibleTracks,
    selectedGenres,
    playsByTrackKey,
    avgFeedbackByTrackKey,
    lastPlayedByTrackKey,
    sortMode,
  ]);

  // ---------- Persistence sync ----------
  useEffect(() => {
    // Keep both legacy and unified keys updated so Playlist chips prefill
    localStorage.setItem(SELECTED_GENRES_KEY, JSON.stringify(selectedGenres));
    const next = { ...(userSel || {}), genres: selectedGenres };
    setUserSel(next);
    writeSelections(next);
  }, [selectedGenres]);

  useEffect(() => {
    localStorage.setItem(SOURCE_PREF_KEY, sourcePref);
  }, [sourcePref]);

  useEffect(() => {
    localStorage.setItem(INCLUDE_SEASONAL_KEY, includeSeasonal ? "true" : "false");
  }, [includeSeasonal]);

  // ---------- Actions ----------
  const toggleGenre = (g: string) => {
    setSelectedGenres((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );
  };
  const clearGenres = () => setSelectedGenres([]);
  const selectAllGenres = () => setSelectedGenres(allGenres);

  const toggleArtist = (a: string) => {
    const current = readSelections();
    const set = new Set<string>(current.artists || []);
    set.has(a) ? set.delete(a) : set.add(a);
    const next = { ...current, artists: Array.from(set), genres: selectedGenres };
    setUserSel(next);
    writeSelections(next);
  };

  const toggleDecade = (d: string) => {
    const current = readSelections();
    const set = new Set<string>(current.decades || []);
    set.has(d) ? set.delete(d) : set.add(d);
    const next = { ...current, decades: Array.from(set), genres: selectedGenres };
    setUserSel(next);
    writeSelections(next);
  };

  const toggleTrack = (title: string) => {
    const current = readSelections();
    const set = new Set<string>(current.tracks || []);
    set.has(title) ? set.delete(title) : set.add(title);
    const next = { ...current, tracks: Array.from(set), genres: selectedGenres };
    setUserSel(next);
    writeSelections(next);
  };

  const setBias = (val: "" | "Artist" | "Decade" | "Top Rated" | "Most Played" | "Recent") => {
    const next = { ...(readSelections() || {}), bias: val, genres: selectedGenres };
    setUserSel(next);
    writeSelections(next);
  };

  // Build + persist, then navigate back to setup (existing flow)
  const handleReturn = async () => {
    const storedJourney = JSON.parse(localStorage.getItem("dw_current_journey") || "null");
    if (storedJourney) {
      console.log("🔁 Building playlist before return…");
      const playlist = await buildPlaylist({ ...storedJourney, selectedGenres });
      localStorage.setItem("dw_last_playlist", JSON.stringify(playlist));
      localStorage.setItem("dw_current_playlist", JSON.stringify(playlist));
    }
    // Keep a fresh copy of selected genres for Playlist chips:
    localStorage.setItem(SELECTED_GENRES_KEY, JSON.stringify(selectedGenres));
    navigate("/journey-setup");
  };

  // New: Go straight to Playlist screen with chips prefilled via state
  const goToPlaylist = async () => {
    const storedJourney = JSON.parse(localStorage.getItem("dw_current_journey") || "null");
    if (storedJourney) {
      const playlist = await buildPlaylist({ ...storedJourney, selectedGenres });
      localStorage.setItem("dw_last_playlist", JSON.stringify(playlist));
      localStorage.setItem("dw_current_playlist", JSON.stringify(playlist));
    }
    localStorage.setItem(SELECTED_GENRES_KEY, JSON.stringify(selectedGenres));
    navigate("/playlist", { state: { selectedGenres } });
  };

  if (loading)
    return (
      <div className="min-h-screen grid place-items-center bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
        Loading your library…
      </div>
    );
  if (loadError)
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-red-300">
        {loadError}
      </div>
    );

  const selectedArtists = new Set<string>(userSel?.artists || []);
  const selectedDecades = new Set<string>(userSel?.decades || []);
  const selectedTracks = new Set<string>(userSel?.tracks || []);

  // ---------- Render ----------
  return (
    <div className="min-h-screen w-full text-white bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-cyan-300">Music Library</h1>
            <p className="text-xs text-neutral-400">
              Start with genres, then refine by artist, decade, or specific songs.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSourcePref("local")}
              className={`px-3 py-1.5 rounded-full text-xs border ${
                sourcePref === "local"
                  ? "bg-cyan-700 border-cyan-400"
                  : "bg-white/10 border-white/15 hover:bg-white/15"
              }`}
            >
              My Library
            </button>
            <button
              onClick={() => setSourcePref("streaming")}
              className={`px-3 py-1.5 rounded-full text-xs border ${
                sourcePref === "streaming"
                  ? "bg-amber-700 border-amber-400"
                  : "bg-white/10 border-white/15 hover:bg-white/15"
              }`}
            >
              Streaming
            </button>
          </div>
        </div>

        {/* Top Controls */}
        <div className="flex flex-col lg:flex-row gap-4 mb-4">
          {/* Primary Sort (view only) */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-400">Sort:</span>
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="bg-white/10 border border-white/10 rounded-md px-3 py-1.5 text-sm"
              >
                <option value="genre">By Genre</option>
                <option value="mostPlayed">Most Played</option>
                <option value="topFeedback">Top Feedback</option>
                <option value="recent">Most Recent</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs text-neutral-300">
              <input
                type="checkbox"
                className="accent-cyan-400"
                checked={includeSeasonal}
                onChange={() => setIncludeSeasonal((prev) => !prev)}
              />
              Include Seasonal & Holiday Genres
            </label>
          </div>

          {/* Genre Chips */}
          <div className="flex-1 overflow-x-auto">
            <div className="flex items-center gap-2 min-w-max">
              {allGenres.map((g) => {
                const isOn = selectedGenres.includes(g);
                return (
                  <button
                    key={g}
                    onClick={() => toggleGenre(g)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition ${
                      isOn
                        ? "bg-cyan-700 border-cyan-400"
                        : "bg-white/5 border-white/10 hover:bg-white/10"
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={selectAllGenres}
              className="px-3 py-1.5 rounded-full text-xs bg-white/10 hover:bg-white/15 border border-white/10"
            >
              Select All
            </button>
            <button
              onClick={clearGenres}
              className="px-3 py-1.5 rounded-full text-xs bg-white/10 hover:bg-white/15 border border-white/10"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Secondary bias */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs text-neutral-400">Sort within Genre by:</span>
          <select
            value={userSel?.bias || ""}
            onChange={(e) =>
              setBias(
                (e.target.value ||
                  "") as "" | "Artist" | "Decade" | "Top Rated" | "Most Played" | "Recent"
              )
            }
            className="bg-white/10 border border-white/10 rounded-md px-3 py-1.5 text-sm"
          >
            <option value="">(None)</option>
            <option value="Artist">Artist</option>
            <option value="Decade">Decade</option>
            <option value="Top Rated">Top Rated</option>
            <option value="Most Played">Most Played</option>
            <option value="Recent">Recent</option>
          </select>
        </div>

        {/* Artist + Decade chips */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {/* Artists */}
          <div>
            <h3 className="text-sm text-amber-300 mb-2">Artists</h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(artistCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 60)
                .map(([a, count]) => (
                  <button
                    key={a}
                    onClick={() => toggleArtist(a)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition ${
                      selectedArtists.has(a)
                        ? "bg-amber-700 border-amber-400"
                        : "bg-white/5 border-white/10 hover:bg-white/10"
                    }`}
                    title={`${count} tracks`}
                  >
                    {a} · {count}
                  </button>
                ))}
            </div>
          </div>

          {/* Decades */}
          <div>
            <h3 className="text-sm text-blue-300 mb-2">Decades</h3>
            <div className="flex flex-wrap gap-2">
              {decadeList.map((d) => (
                <button
                  key={d}
                  onClick={() => toggleDecade(d)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition ${
                    selectedDecades.has(d)
                      ? "bg-blue-700 border-blue-400"
                      : "bg-white/5 border-white/10 hover:bg-white/10"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-3 mb-6">
          <button
            onClick={handleReturn}
            className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 px-6 py-3 rounded-full text-white shadow-lg transition"
          >
            ⤺ Return to DeepWavz
          </button>
          <button
            onClick={goToPlaylist}
            className="bg-gradient-to-r from-amber-400 to-amber-300 hover:from-amber-500 hover:to-amber-400 px-6 py-3 rounded-full text-black font-semibold shadow-lg transition"
            title="Build now and open Playlist with these selections"
          >
            🚀 Build with these selections
          </button>
        </div>

        {/* Track grid with per-track selection */}
        <p className="text-xs text-neutral-400 mb-2">
          Showing <span className="text-cyan-300">{enriched.length}</span> tracks
          {selectedGenres.length > 0 && <> in selected genres</>}
          {!includeSeasonal && <> • seasonal/holiday content hidden</>}
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {enriched.map((t, idx) => {
            const selectedTracks = new Set<string>(userSel?.tracks || []);
            const trackOn = selectedTracks.has(t.title);
            return (
              <div
                key={`${t.artist}-${t.title}-${idx}`}
                onClick={() => toggleTrack(t.title)}
                className={`rounded-xl border p-4 transition cursor-pointer ${
                  trackOn
                    ? "bg-blue-900/40 border-blue-400"
                    : "bg-white/5 border-white/10 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-semibold">
                    {t.title}
                    <div
                      className="text-xs text-neutral-400 hover:text-amber-300 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleArtist(t.artist);
                      }}
                      title="Toggle artist selection"
                    >
                      {t.artist} • {t.album}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-pink-300">{t.genre || "Unknown"}</div>
                    <div className="text-[10px] text-neutral-400">
                      {(t.duration ? Math.round(t.duration / 60) : 0)}m
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-neutral-300">
                  <span>Plays: {(t as any)._plays ?? 0}</span>
                  <span>Avg fb: {Math.round((t as any)._avg ?? 0)}</span>
                  <span>Score: {Math.round(((t as any)._score ?? 0) * 100)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MusicLibraryScreen;
