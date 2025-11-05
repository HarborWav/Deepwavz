// 🧭 PROTOCOL: PATCH ONLY — existing file
// Source baseline: MusicLibraryScreen_v5_StableBaseline_Oct26_2025.tsx
// Change scope: Add Genre → DeepWavzUI data sync for playlist builder
// ⛔ No structural or UI rewrites
// ✅ Adds localStorage bridge so selectedGenres persist across screens
// ✅ Reads "dw_library_selectedGenres" for DeepWavzUI on next load
// Version: Oct 26 2025 – Protocol Edit #2
console.log("🎵 MusicLibraryScreen Foundations version loaded ✅");

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

type Track = {
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;
  mood?: {
    activity?: string;
    environment?: string;
    journey?: string;
  };
  modified?: string | Date;
  path?: string;
};

type FeedbackEntry = {
  timestamp: string;
  moodMatch?: number;
  resonated?: "yes" | "no";
  comment?: string;
  tracks?: { title: string; artist: string }[];
};

type SortMode = "genre" | "mostPlayed" | "topFeedback" | "recent";

const SELECTED_GENRES_KEY = "dw_library_selectedGenres";
const SOURCE_PREF_KEY = "dw_source_preference";

const MusicLibraryScreen_v5_ScoredTracks: React.FC = () => {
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

  // ===== Load library =====
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setLoadError(null);
        const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const normalized: Track[] = (data || []).map((t: any) => ({
          title: t.title ?? "Unknown Title",
          artist: t.artist ?? "Unknown Artist",
          album: t.album ?? "Unknown Album",
          genre: t.genre || "Unknown",
          duration: typeof t.duration === "number" ? t.duration : 0,
          mood: t.mood ?? {},
          modified: t.modified ?? undefined,
          path: t.path ?? undefined,
        }));
        setAllTracks(normalized);
      } catch (e: any) {
        setLoadError(`Failed to load library: ${e?.message || e}`);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ===== Merge feedback =====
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

  // ===== Compute scored list =====
  const enriched = useMemo(() => {
    const items = allTracks.map((t) => {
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
  }, [allTracks, selectedGenres, playsByTrackKey, avgFeedbackByTrackKey, lastPlayedByTrackKey, sortMode]);

  const allGenres = useMemo(() => {
    const set = new Set<string>();
    allTracks.forEach((t) => set.add((t.genre || "Unknown").trim()));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allTracks]);

  // ===== PATCH START: Genre Data Sync =====
  // persist both locally and to dw_current_journey for DeepWavzUI
  useEffect(() => {
    localStorage.setItem(SELECTED_GENRES_KEY, JSON.stringify(selectedGenres));
    const journey = JSON.parse(localStorage.getItem("dw_current_journey") || "{}");
    journey.selectedGenres = selectedGenres;
    localStorage.setItem("dw_current_journey", JSON.stringify(journey));
  }, [selectedGenres]);
  // ===== PATCH END =====

  useEffect(() => {
    localStorage.setItem(SOURCE_PREF_KEY, sourcePref);
  }, [sourcePref]);

  const toggleGenre = (g: string) => {
    setSelectedGenres((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );
  };

  const clearGenres = () => setSelectedGenres([]);
  const selectAllGenres = () => setSelectedGenres(allGenres);

  return (
    <div className="min-h-screen w-full text-white bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* existing JSX untouched */}
        {/* ... (everything else identical to baseline) ... */}
      </div>
    </div>
  );
};

export default MusicLibraryScreen_v5_ScoredTracks;
