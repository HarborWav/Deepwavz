// SavedPlaylistScreen_Stable_RemixReplayBuild_v2_SortColors_Oct22_2025.tsx
// DeepWavz — Saved Journeys (Remix + Replay + Chain)
// ✅ Sort modes: All | Activity | Environment | Emotion | Rating
// ✅ Group sections shown with bold, full-width GRADIENT HEADERS (clear breakers)
// ✅ Items ranked by satisfaction score within each group
// ✅ Remix sends back to Screen 3; Replay Selected sends chain to Now Playing
// ✅ Multi-select → Create Journey Chain (stores to localStorage for future screen)
// ✅ Reads from dw_history (Feedback_v2 history entries)
// ✅ Gold star rating (★/☆) based on feedback
// ✅ Selection order preserved → chain plays in the order you selected cards
// ✅ “Main” button returns to EntryScreen ("/")

import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { EMOTION_MAP } from "@/Foundations/emotionOptions";

type SortMode = "all" | "activity" | "environment" | "emotion" | "rating";

// History entry written by PlaylistFeedback_v2
type SavedFeedback = {
  // New structure (Feedback_v2)
  journey?: {
    currentMood?: string;
    desiredMood?: string;
    environment?: string;
    activity?: string;
    duration?: number;
    discovery?: number;
    sourceMode?: "streaming" | "local";
    playlistTitle?: string; // <- Title carried from Review
  };
  playlist?: Array<{ title: string; artist: string; genre?: string; filePath?: string }>;
  feedback?: {
    moodMatch?: number;
    resonated?: "yes" | "no" | null;
    comment?: string;
    timestamp?: string;
  };
    timestamp?: number | string;
  title?: string;

  // Legacy fallback fields
  currentMood?: string;
  desiredMood?: string;
  environment?: string;
  activity?: string;
  duration?: number;
  discovery?: number;
  sourceMode?: "streaming" | "local";
  satisfaction?: number;
  reason?: string[];
  tracks?: Array<{ title: string; artist: string; genre?: string; filePath?: string }>;
};

type JourneyRow = {
  id: string;
  dateISO: string;
  activity: string;
  environment: string;
  startMood: string;
  endMood: string;
  duration: number;
  discovery: number;
  sourceMode: "streaming" | "local";
  score: number;
  raw: SavedFeedback;
};

// ---------- Color maps ----------
const activityGradients: Record<string, string> = {
  Running: "from-amber-400 via-orange-500 to-pink-500",
  Meditating: "from-cyan-500 via-blue-600 to-indigo-600",
  Relaxing: "from-teal-500 via-cyan-400 to-blue-500",
  Working: "from-purple-500 via-violet-500 to-sky-600",
  Sleeping: "from-indigo-800 via-purple-900 to-blue-900",
  Reading: "from-sky-500 via-indigo-600 to-violet-700",
  Studying: "from-sky-500 via-indigo-600 to-violet-700",
  Walking: "from-emerald-400 via-green-500 to-teal-600",
  Cooking: "from-rose-400 via-fuchsia-500 to-violet-600",
  Default: "from-neutral-600 via-neutral-700 to-neutral-800",
};

const environmentGradients: Record<string, string> = {
  Home: "from-blue-400 via-indigo-500 to-violet-600",
  Gym: "from-orange-500 via-red-500 to-pink-500",
  Outdoors: "from-emerald-400 via-green-500 to-teal-600",
  "In Bed": "from-indigo-800 via-purple-900 to-blue-900",
  Office: "from-purple-500 via-fuchsia-500 to-violet-600",
  Car: "from-gray-500 via-slate-500 to-cyan-700",
  Commute: "from-gray-500 via-slate-500 to-cyan-700",
  Beach: "from-amber-300 via-orange-400 to-pink-400",
  Cafe: "from-amber-400 via-rose-400 to-fuchsia-500",
  Airport: "from-slate-500 via-sky-600 to-cyan-700",
  Studio: "from-cyan-500 via-blue-700 to-indigo-700",
  Default: "from-neutral-600 via-neutral-700 to-neutral-800",
};

function emotionCategory(endMood: string): string {
  const m = (endMood || "").toLowerCase();
  if (["calm", "peaceful", "relaxed"].some((x) => m.includes(x))) return "Calm Journeys 🌊";
  if (["energized", "motivated", "excited"].some((x) => m.includes(x))) return "Energize ☀️";
  if (["focused", "inspired"].some((x) => m.includes(x))) return "Focus & Inspire 💫";
  if (["sleep", "sleeping", "rested"].some((x) => m.includes(x))) return "Unwind 🌙";
  return "Other Journeys";
}

const emotionGradients: Record<string, string> = {
  "Calm Journeys 🌊": "from-cyan-500 via-sky-600 to-indigo-600",
  "Energize ☀️": "from-amber-400 via-orange-500 to-pink-500",
  "Focus & Inspire 💫": "from-sky-500 via-indigo-600 to-violet-600",
  "Unwind 🌙": "from-teal-500 via-cyan-500 to-purple-700",
  "Other Journeys": "from-neutral-600 via-neutral-700 to-neutral-800",
};

// ---------- Utils ----------
function deriveSatisfaction(p: SavedFeedback): number {
  if (typeof p.satisfaction === "number") return p.satisfaction;

  const fb = p.feedback || {};
  const moodMatch = typeof fb.moodMatch === "number" ? fb.moodMatch : undefined;
  const resonated = fb.resonated;

  let starsFromMood = 0;
  if (typeof moodMatch === "number") {
    if (moodMatch >= 80) starsFromMood = 3;
    else if (moodMatch >= 60) starsFromMood = 2;
    else if (moodMatch >= 30) starsFromMood = 1;
  }

  let adjust = 0;
  if (resonated === "yes") adjust = 2;
  else if (resonated === "no") adjust = -1;

  let stars = starsFromMood + adjust;
  if (!moodMatch && !resonated) stars = 3;

  return Math.max(1, Math.min(5, stars));
}

function toJourneyRows(list: SavedFeedback[]): JourneyRow[] {
  return list.map((p, idx) => {
    const j = p.journey || {};
    const fb = p.feedback || {};

    const startMood = j.currentMood ?? p.currentMood ?? "Neutral";
    const endMood = j.desiredMood ?? p.desiredMood ?? "Calm";
    const activity = j.activity ?? p.activity ?? "Relaxing";
    const environment = j.environment ?? p.environment ?? "Home";
    const duration = j.duration ?? p.duration ?? 30;
    const discovery = j.discovery ?? p.discovery ?? 50;
    const sourceMode = j.sourceMode ?? p.sourceMode ?? "streaming";

    const sat = deriveSatisfaction(p);
    const score = Math.max(1, Math.min(10, Math.round((sat / 5) * 10)));

    let ts: string;
    if (typeof fb.timestamp === "string") ts = fb.timestamp;
    else if (typeof p.timestamp === "number") ts = new Date(p.timestamp).toISOString();
    else if (typeof p.timestamp === "string") ts = p.timestamp;
    else ts = new Date().toISOString();

    return {
      id: `jr_${idx}_${ts}`,
      dateISO: ts,
      activity,
      environment,
      startMood,
      endMood,
      duration,
      discovery,
      sourceMode,
      score,
      raw: p,
    };
  });
}

function groupBy<T>(arr: T[], keyFn: (t: T) => string) {
  return arr.reduce<Record<string, T[]>>((acc, item) => {
    const key = keyFn(item) || "Other";
    (acc[key] ||= []).push(item);
    return acc;
  }, {});
}

function headerGradient(sort: SortMode, key: string): string {
  if (sort === "activity") return activityGradients[key] || activityGradients.Default;
  if (sort === "environment") return environmentGradients[key] || environmentGradients.Default;
  if (sort === "emotion") return emotionGradients[key] || emotionGradients["Other Journeys"];
  if (sort === "rating") return "from-amber-400 via-orange-500 to-pink-500";
  return "from-neutral-600 via-neutral-700 to-neutral-800";
}

function renderStars(score: number) {
  const clamped = Math.max(1, Math.min(10, score));
  const stars = Math.max(1, Math.min(5, Math.round((clamped / 10) * 5)));
  return (
    <span className="text-amber-300 drop-shadow-[0_0_6px_rgba(255,200,120,0.6)]">
      {"★".repeat(stars)}
      {"☆".repeat(5 - stars)}
    </span>
  );
}

// ---------- Component ----------
export default function SavedPlaylistScreen_Stable_RemixReplayBuild_v2_SortColors_Oct22_2025() {
  const navigate = useNavigate();

  const [sortMode, setSortMode] = useState<SortMode>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [selectionOrder, setSelectionOrder] = useState<string[]>([]);
  const [rows, setRows] = useState<JourneyRow[]>([]);

// 📝 Edit Title State
const [editingTitle, setEditingTitle] = useState(false);
const [tempTitle, setTempTitle] = useState("");

// ─────────────────────────────────────────────────────────────────────────────
// Long press logic for Journey cards (Dry Dock / Delete)
// ─────────────────────────────────────────────────────────────────────────────

const journeyPressTimerRef = useRef<NodeJS.Timeout | null>(null);
const [confirmingJourney, setConfirmingJourney] = useState<JourneyRow | null>(null);

function onJourneyMouseDown(row: JourneyRow) {
  if (journeyPressTimerRef.current) clearTimeout(journeyPressTimerRef.current);

  journeyPressTimerRef.current = setTimeout(() => {
    setConfirmingJourney(row);
  }, 3000); // 3-second press
}

function onJourneyMouseUp() {
  if (journeyPressTimerRef.current) clearTimeout(journeyPressTimerRef.current);
}

function saveEditedTitle() {
  if (!confirmingJourney) return;

  const raw = localStorage.getItem("dw_history");
  if (!raw) return;

  try {
    const parsed = JSON.parse(raw);

    const updated = parsed.map((item: any) => {
      // 🔑 FIXED MATCH (use timestamp, not id)
      if (item.timestamp === confirmingJourney.raw.timestamp) {
        return {
          ...item,
          title: tempTitle,
        };
      }
      return item;
    });

    localStorage.setItem("dw_history", JSON.stringify(updated));

    // 🔁 rehydrate UI
    const mapped = toJourneyRows(updated);
    setRows(
      mapped.sort(
        (a, b) =>
          new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
      )
    );

    setEditingTitle(false);
    setConfirmingJourney(null);
  } catch (err) {
    console.error("Failed to save title", err);
  }
}

  useEffect(() => {
    const raw = localStorage.getItem("dw_history");
    if (raw) {
      try {
        const parsed: SavedFeedback[] = JSON.parse(raw);
        const mapped = toJourneyRows(parsed);
        setRows(
          mapped.sort(
            (a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
          )
        );
        return;
      } catch {}
    }
    // Mock fallback if nothing in storage
    const mock: SavedFeedback[] = [
      {
        currentMood: "Anxious",
        desiredMood: "Calm",
        activity: "Meditating",
        environment: "Home",
        duration: 20,
        discovery: 40,
        satisfaction: 5,
        timestamp: new Date(Date.now() - 864e5).toISOString(),
      },
      {
        currentMood: "Tired",
        desiredMood: "Energized",
        activity: "Running",
        environment: "Gym",
        duration: 35,
        discovery: 60,
        satisfaction: 4,
        timestamp: new Date(Date.now() - 2 * 864e5).toISOString(),
      },
      {
        currentMood: "Distracted",
        desiredMood: "Focused",
        activity: "Working",
        environment: "Office",
        duration: 50,
        discovery: 30,
        satisfaction: 5,
        timestamp: new Date(Date.now() - 3 * 864e5).toISOString(),
      },
      {
        currentMood: "Stressed",
        desiredMood: "Relaxed",
        activity: "Relaxing",
        environment: "Outdoors",
        duration: 30,
        discovery: 50,
        satisfaction: 3,
        timestamp: new Date(Date.now() - 4 * 864e5).toISOString(),
      },
      {
        currentMood: "Restless",
        desiredMood: "Sleep",
        activity: "Sleeping",
        environment: "In Bed",
        duration: 60,
        discovery: 20,
        satisfaction: 4,
        timestamp: new Date(Date.now() - 5 * 864e5).toISOString(),
      },
    ];
    setRows(toJourneyRows(mock));
  }, []);

  const grouped = useMemo(() => {
    const byScore = (a: JourneyRow, b: JourneyRow) =>
      b.score - a.score ||
      new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime();

    if (sortMode === "all") return { All: [...rows].sort(byScore) };
    if (sortMode === "rating") return { "Top Rated Journeys": [...rows].sort(byScore) };

    if (sortMode === "activity") {
      const g = groupBy(rows, (r) => r.activity || "Other");
      Object.keys(g).forEach((k) => (g[k] = g[k].sort(byScore)));
      return Object.fromEntries(Object.entries(g).sort(([a], [b]) => a.localeCompare(b)));
    }

    if (sortMode === "environment") {
      const g = groupBy(rows, (r) => r.environment || "Other");
      Object.keys(g).forEach((k) => (g[k] = g[k].sort(byScore)));
      return Object.fromEntries(Object.entries(g).sort(([a], [b]) => a.localeCompare(b)));
    }

    const g = groupBy(rows, (r) => emotionCategory(r.endMood));
    Object.keys(g).forEach((k) => (g[k] = g[k].sort(byScore)));
    const order = [
      "Calm Journeys 🌊",
      "Focus & Inspire 💫",
      "Energize ☀️",
      "Unwind 🌙",
      "Other Journeys",
    ];
    return Object.fromEntries(
      Object.entries(g).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
    );
  }, [rows, sortMode]);

  const toggle = (id: string) => {
    const next = new Set(selected);
    let order = [...selectionOrder];
    if (next.has(id)) {
      next.delete(id);
      order = order.filter((x) => x !== id);
    } else {
      next.add(id);
      order.push(id);
    }
    setSelected(next);
    setSelectionOrder(order);
  };

  const remix = (row: JourneyRow) => {

console.log("🧪 REMIX ROW RAW:", row.raw);
console.log("🧪 PLAYLIST:", row.raw.playlist);
console.log("🧪 TRACKS:", row.raw.tracks);

// 🆕 hydrate selected saved playlist
localStorage.setItem(
  "dw_current_playlist",
  JSON.stringify(row.raw.playlist)
);

    localStorage.setItem(
      "deepwavzJourney",
      JSON.stringify({
        currentMood: row.startMood,
        desiredMood: row.endMood,
        environment: row.environment,
        activity: row.activity,
        duration: row.duration,
        discovery: row.discovery,
        sourceMode: row.sourceMode,
      })
    );

    sessionStorage.setItem("dw_remix_from_saved", row.id);

    navigate("/playlist");
};

  const replay = (row: JourneyRow) => {
    localStorage.setItem(
      "deepwavzJourney",
      JSON.stringify({
        currentMood: row.startMood,
        desiredMood: row.endMood,
        environment: row.environment,
        activity: row.activity,
        duration: row.duration,
        discovery: row.discovery,
        sourceMode: row.sourceMode,
      })
    );
    navigate("/now-playing");
  };

  const replaySelected = () => {
    if (selectionOrder.length === 0) return;

    const orderedRows: JourneyRow[] = [];
    selectionOrder.forEach((id) => {
      const found = rows.find((r) => r.id === id);
      if (found) orderedRows.push(found);
    });
    if (orderedRows.length === 0) return;

    const allTracks: any[] = [];
    orderedRows.forEach((row) => {
      const raw = row.raw;
      const tracks =
        (raw.playlist as any[]) ||
        (raw.tracks as any[]) ||
        [];
      if (Array.isArray(tracks)) {
        tracks.forEach((t) => allTracks.push(t));
      }
    });

    if (allTracks.length > 0) {
      localStorage.setItem("dw_current_playlist", JSON.stringify(allTracks));

      const first = orderedRows[0];
      const last = orderedRows[orderedRows.length - 1];

      localStorage.setItem(
        "deepwavzJourney",
        JSON.stringify({
          currentMood: first.startMood,
          desiredMood: last.endMood,
          environment: last.environment,
          activity: last.activity,
          duration: last.duration,
          discovery: last.discovery,
          sourceMode: last.sourceMode,
        })
      );

      navigate("/now-playing");
    } else {
      replay(orderedRows[0]);
    }
  };

  const createChain = () => {
    if (selected.size < 2) return;
    const chain = rows.filter((r) => selected.has(r.id));
    localStorage.setItem(
      "deepwavzJourneyChain",
      JSON.stringify(chain.map((r) => r.raw))
    );
    alert("🔗 Journey Chain created from selected items.");
  };

 return (
  <div className="min-h-screen w-full text-white">
    <div className="sticky top-0 z-30 backdrop-blur-md bg-black/40 border-b border-white/10">
      <div className="max-w-[1100px] mx-auto px-3 sm:px-5 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/")}
            className="text-[11px] sm:text-xs px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-black font-semibold hover:brightness-110 transition border border-amber-300/70"
          >
            🌊 Main
          </button>

          <h1 className="text-xl sm:text-2xl font-semibold text-cyan-300">
            Saved Journeys
          </h1>
        </div>

        <div className="flex items-center gap-2 bg-white/10 border border-white/10 rounded-full text-[11px] p-[3px] overflow-x-auto max-w-full">
          {[
            { key: "all", label: "All" },
            { key: "activity", label: "Activity" },
            { key: "environment", label: "Environment" },
            { key: "emotion", label: "Emotion" },
            { key: "rating", label: "Rating" },
          ].map((b) => (
            <button
              key={b.key}
              onClick={() => setSortMode(b.key as SortMode)}
              className={`px-3 py-1.5 rounded-full transition whitespace-nowrap ${
                sortMode === (b.key as SortMode)
                  ? "bg-cyan-600 text-white shadow-[0_0_12px_rgba(34,211,238,0.55)]"
                  : "hover:bg-white/10 text-neutral-200"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {selected.size > 0 && (
            <button
              onClick={replaySelected}
              className="text-[11px] sm:text-xs px-3 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-semibold shadow-[0_0_12px_rgba(251,191,36,0.65)] border border-amber-300/80 transition"
            >
              ▶ Replay Selected ({selected.size})
            </button>
          )}

          {selected.size >= 2 && (
            <button
              onClick={createChain}
              className="text-[11px] sm:text-xs px-3 py-1.5 rounded-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white shadow-[0_0_12px_rgba(232,121,249,0.55)] border border-fuchsia-400/70 transition"
            >
              🔗 Create Chain ({selected.size})
            </button>
          )}
        </div>
      </div>
    </div>

    <div className="max-w-[1100px] mx-auto px-3 sm:px-5 py-5 sm:py-6 space-y-6">
      {Object.entries(grouped).map(([groupKey, list]) => {
        const grad = headerGradient(sortMode, groupKey);

        return (
          <section
            key={groupKey}
            className="rounded-2xl overflow-hidden border border-white/10"
          >
            <div className={`w-full p-[1px] bg-gradient-to-r ${grad}`}>
              <div className="w-full bg-black/70 px-4 py-3 flex items-center justify-between">
                <p className="text-[13px] sm:text-sm font-semibold tracking-wide">
                  {sortMode === "all" ? "All Journeys" : groupKey}
                </p>

                <span className="text-[11px] text-neutral-300">
                  {list.length} item{list.length === 1 ? "" : "s"}
                </span>
              </div>
            </div>

            <div
              className={`bg-gradient-to-br ${grad.replace(
                "to-",
                "via-"
              )} bg-opacity-10`}
            >
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                {list.map((r) => {
                  const isSelected = selected.has(r.id);

                  return (
                    <div
                      key={r.id}
                      onMouseDown={() => onJourneyMouseDown(r)}
                      onMouseUp={onJourneyMouseUp}
                      onMouseLeave={onJourneyMouseUp}
                      className="rounded-2xl p-[3px] bg-gradient-to-r from-white/10 to-white/5"
                    >
                      <div className="rounded-2xl bg-black/75 border border-white/10 p-3 sm:p-4 h-full">

                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">

                            {/* DATE */}
                            <div className="text-[10px] sm:text-[11px] text-neutral-400">
                              {new Date(r.dateISO).toLocaleString()}
                            </div>

                            {/* TITLE (NEW) */}
                            {(r.raw?.title || r.raw?.journey?.playlistTitle) && (
                              <div className="text-[12px] sm:text-[13px] text-amber-300 font-semibold mt-[2px] truncate">
                                {r.raw.title || r.raw.journey.playlistTitle}
                              </div>
                            )}

                            {/* MOOD */}
                            <div className="text-[14px] sm:text-[15px] font-semibold mt-[2px]">
                              {EMOTION_MAP[r.startMood]?.label || r.startMood} →{" "}
                              <span className="text-pink-300">
                                {EMOTION_MAP[r.endMood]?.label || r.endMood}
                              </span>
                            </div>

                            <div className="text-[11px] sm:text-[12px] text-neutral-300 mt-1">
                              {r.activity} • {r.environment} •{" "}
                              <span className="inline-flex items-center gap-1">
                                {renderStars(r.score)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="text-[10px] sm:text-[11px] text-neutral-400">
                            {r.duration}m • Discovery {Math.round(r.discovery)}%
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => remix(r)}
                              className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-violet-600 hover:bg-violet-500 border border-violet-300/70 shadow-[0_0_10px_rgba(139,92,246,0.45)]"
                            >
                              Select
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}
    </div>

{/* ────────────────────────────────────────────────────────────────────────────
   ⚓ Dry Dock Section
   ──────────────────────────────────────────────────────────────────────────── */}
{sortMode === "all" && (() => {
  const docked: SavedFeedback[] = JSON.parse(
    localStorage.getItem("dw_drydock_journeys") || "[]"
  );

  if (!docked.length) return null;

  const dockRows = toJourneyRows(docked);

  return (
    <section className="rounded-2xl overflow-hidden border border-white/10 mt-6">
      <div className="w-full p-[1px] bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600">
        <div className="w-full bg-black/70 px-4 py-3 flex items-center justify-between">
          <p className="text-[13px] sm:text-sm font-semibold tracking-wide">
            ⚓ Dry Dock
          </p>

          <span className="text-[11px] text-neutral-300">
            {dockRows.length} item{dockRows.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <div className="bg-black/40">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {dockRows.map((r) => (
            <div
              key={`dock_${r.id}`}
              onMouseDown={() => onJourneyMouseDown(r)}
              onMouseUp={onJourneyMouseUp}
              onMouseLeave={onJourneyMouseUp}
              className="rounded-2xl p-[3px] bg-gradient-to-r from-cyan-700/40 to-indigo-700/40"
            >
              <div className="rounded-2xl bg-black/75 border border-white/10 p-3 sm:p-4 h-full">

                <div className="text-[10px] sm:text-[11px] text-neutral-400">
                  {new Date(r.dateISO).toLocaleString()}
                </div>

                {r.raw?.journey?.playlistTitle && (
                  <div className="text-[12px] sm:text-[13px] text-cyan-300 font-semibold mt-[2px] truncate">
                    {r.raw.journey.playlistTitle}
                  </div>
                )}

                <div className="text-[14px] sm:text-[15px] font-semibold mt-[2px]">
                  {r.startMood} →{" "}
                  <span className="text-pink-300">{r.endMood}</span>
                </div>

                <div className="text-[11px] sm:text-[12px] text-neutral-300 mt-1">
                  {r.activity} • {r.environment}
                </div>

                <div className="text-[10px] sm:text-[11px] text-neutral-400 mt-2">
                  {r.duration}m • Discovery {Math.round(r.discovery)}%
                </div>

              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
})()}

{/* ────────────────────────────────────────────────────────────────────────────
   ⚓ Journey Dry Dock (excluded from future journeys)
   ──────────────────────────────────────────────────────────────────────────── */}

<div className="max-w-[1100px] mx-auto px-3 sm:px-5 pb-10">
  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
    <p className="text-[10px] sm:text-[11px] text-neutral-400">
      Tip: Select multiple journeys to build a chain that matches your day, then hit Replay Selected.
    </p>

    <div className="flex gap-2">
    </div>
  </div>
</div>

{/* ────────────────────────────────────────────────────────────────────────────
   Journey Management Modal (Dry Dock / Delete)
   ──────────────────────────────────────────────────────────────────────────── */}
{confirmingJourney && (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
    <div className="bg-neutral-900 border border-white/20 rounded-xl p-5 sm:p-6 text-center w-full max-w-[320px]">

      <div className="text-base sm:text-lg font-semibold mb-2">
        {(() => {
          const docked = JSON.parse(
            localStorage.getItem("dw_drydock_journeys") || "[]"
          );

          const isDocked = docked.some(
            (j: any) => j.timestamp === confirmingJourney.raw.timestamp
          );

          return isDocked
            ? "Restore This Journey From Dry Dock?"
            : "Dry Dock This Journey?";
        })()}
      </div>

      {/* 📝 TITLE (editable) */}
      <div className="text-[13px] sm:text-sm text-neutral-300 mb-4">
        {editingTitle ? (
          <div className="flex flex-col gap-2">

            <input
              value={tempTitle}
              autoFocus
              onChange={(e) => setTempTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveEditedTitle();
              }}
              className="w-full bg-transparent border-b border-white/30 text-white text-center outline-none"
            />

            <button
              onClick={saveEditedTitle}
              className="bg-amber-400 hover:bg-amber-300 text-black text-[13px] sm:text-sm px-3 py-1 rounded"
            >
              Save Title
            </button>

          </div>
        ) : (
          confirmingJourney.raw.title ||
          `${confirmingJourney.startMood} → ${confirmingJourney.endMood}`
        )}
      </div>

      <div className="flex flex-col gap-3">

        {/* ✏️ EDIT TITLE */}
        <button
          onClick={() => {
            setEditingTitle(true);
            setTempTitle(confirmingJourney.raw.title || "");
          }}
          className="bg-blue-500 hover:bg-blue-400 text-white text-[13px] sm:text-sm px-4 py-2 rounded font-semibold"
        >
          ✏️ Edit Title
        </button>

        <button
          onClick={() => {
            const docked = JSON.parse(
              localStorage.getItem("dw_drydock_journeys") || "[]"
            );

            docked.push(confirmingJourney.raw);

            localStorage.setItem(
              "dw_drydock_journeys",
              JSON.stringify(docked)
            );

            const updated = rows.filter(
              (r) => r.id !== confirmingJourney.id
            );

            setRows(updated);

            localStorage.setItem(
              "dw_history",
              JSON.stringify(updated.map(r => r.raw))
            );

            setConfirmingJourney(null);
          }}
          className="bg-yellow-500 hover:bg-yellow-400 text-black text-[13px] sm:text-sm px-4 py-2 rounded font-semibold"
        >
          ⚓ Dry Dock Journey
        </button>

        <button
          onClick={() => {

            const updated = rows.filter(
              (r) => r.id !== confirmingJourney.id
            );

            setRows(updated);

            localStorage.setItem(
              "dw_history",
              JSON.stringify(updated.map(r => r.raw))
            );

            const docked = JSON.parse(
              localStorage.getItem("dw_drydock_journeys") || "[]"
            );

            const dockUpdated = docked.filter(
              (j: any) =>
                j.timestamp !== confirmingJourney.raw.timestamp
            );

            localStorage.setItem(
              "dw_drydock_journeys",
              JSON.stringify(dockUpdated)
            );

            setConfirmingJourney(null);
          }}
          className="bg-red-600 hover:bg-red-500 text-white text-[13px] sm:text-sm px-4 py-2 rounded font-semibold"
        >
          🗑 Delete Journey
        </button>

        <button
          onClick={() => {
            setEditingTitle(false);
            setConfirmingJourney(null);
          }}
          className="bg-neutral-700 hover:bg-neutral-600 text-white text-[13px] sm:text-sm px-4 py-2 rounded"
        >
          Cancel
        </button>

      </div>
    </div>
  </div>
)}

    </div>
  );
}

// -----------------------------------------------------------------------------
// Huber Protocol Footer (unchanged)
// -----------------------------------------------------------------------------