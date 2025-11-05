// SavedPlaylistScreen_Stable_RemixReplayBuild_v2_SortColors_Oct22_2025.tsx
// DeepWavz — Saved Journeys (Remix + Replay + Chain)
// ✅ Sort modes: All | Activity | Environment | Emotion
// ✅ Group sections shown with bold, full-width GRADIENT HEADERS (clear breakers)
// ✅ Items ranked by satisfaction score within each group
// ✅ Remix sends back to Screen 3; Replay sends to Now Playing
// ✅ Multi-select → Create Journey Chain (stores to localStorage for future screen)

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

type SortMode = "all" | "activity" | "environment" | "emotion";

type SavedFeedback = {
  // What we store from Feedback screen (typical)
  currentMood?: string;
  desiredMood?: string;
  environment?: string;
  activity?: string;
  duration?: number;
  discovery?: number;
  sourceMode?: "streaming" | "local";
  // meta
  timestamp?: string;
  satisfaction?: number; // 1..5
  reason?: string[];
  // optional playlist snapshot
  tracks?: Array<{ title: string; artist: string; genre?: string }>;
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
  score: number; // normalized 1..10 (from satisfaction)
  raw: SavedFeedback;
};

// ---------- Color maps (group gradient bands) ----------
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

// Emotion groups (based on desired/end mood)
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

// ---------- Utilities ----------
function toJourneyRows(list: SavedFeedback[]): JourneyRow[] {
  return list.map((p, idx) => {
    const sat = typeof p.satisfaction === "number" ? p.satisfaction! : 3;
    // map 1..5 → 2..10(ish) to give more separation
    const score = Math.max(1, Math.min(10, Math.round((sat / 5) * 10)));
    const dateISO = p.timestamp || new Date().toISOString();
    return {
      id: `jr_${idx}_${dateISO}`,
      dateISO,
      activity: p.activity || "Relaxing",
      environment: p.environment || "Home",
      startMood: p.currentMood || "Neutral",
      endMood: p.desiredMood || "Calm",
      duration: p.duration ?? 30,
      discovery: p.discovery ?? 50,
      sourceMode: (p.sourceMode as any) || "streaming",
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
  if (sort === "activity") {
    return activityGradients[key] || activityGradients.Default;
  }
  if (sort === "environment") {
    return environmentGradients[key] || environmentGradients.Default;
  }
  if (sort === "emotion") {
    return emotionGradients[key] || emotionGradients["Other Journeys"];
  }
  return "from-neutral-600 via-neutral-700 to-neutral-800";
}

// ---------- Component ----------
export default function SavedPlaylistScreen_Stable_RemixReplayBuild_v2_SortColors_Oct22_2025() {
  const navigate = useNavigate();

  const [sortMode, setSortMode] = useState<SortMode>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [rows, setRows] = useState<JourneyRow[]>([]);

  // Load from localStorage (real data) with mock fallback
  useEffect(() => {
    const raw = localStorage.getItem("playlistFeedback");
    if (raw) {
      try {
        const parsed: SavedFeedback[] = JSON.parse(raw);
        const mapped = toJourneyRows(parsed);
        // Sort newest first by default
        setRows(mapped.sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()));
        return;
      } catch {
        // fall through to mock
      }
    }
    // Mock fallback (nice look)
    const mock: SavedFeedback[] = [
      { currentMood: "Anxious", desiredMood: "Calm", activity: "Meditating", environment: "Home", duration: 20, discovery: 40, satisfaction: 5, timestamp: new Date(Date.now() - 864e5).toISOString() },
      { currentMood: "Tired", desiredMood: "Energized", activity: "Running", environment: "Gym", duration: 35, discovery: 60, satisfaction: 4, timestamp: new Date(Date.now() - 2*864e5).toISOString() },
      { currentMood: "Distracted", desiredMood: "Focused", activity: "Working", environment: "Office", duration: 50, discovery: 30, satisfaction: 5, timestamp: new Date(Date.now() - 3*864e5).toISOString() },
      { currentMood: "Stressed", desiredMood: "Relaxed", activity: "Relaxing", environment: "Outdoors", duration: 30, discovery: 50, satisfaction: 3, timestamp: new Date(Date.now() - 4*864e5).toISOString() },
      { currentMood: "Restless", desiredMood: "Sleep", activity: "Sleeping", environment: "In Bed", duration: 60, discovery: 20, satisfaction: 4, timestamp: new Date(Date.now() - 5*864e5).toISOString() },
    ];
    setRows(toJourneyRows(mock));
  }, []);

  // Sorting / grouping
  const grouped = useMemo(() => {
    // Always rank by score (desc) within the chosen slice
    const byScore = (a: JourneyRow, b: JourneyRow) => b.score - a.score || new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime();

    if (sortMode === "all") {
      const sorted = [...rows].sort(byScore);
      return { All: sorted };
    }
    if (sortMode === "activity") {
      const g = groupBy(rows, (r) => r.activity || "Other");
      Object.keys(g).forEach((k) => (g[k] = g[k].sort(byScore)));
      // alphabetical groups
      return Object.fromEntries(Object.entries(g).sort(([a], [b]) => a.localeCompare(b)));
    }
    if (sortMode === "environment") {
      const g = groupBy(rows, (r) => r.environment || "Other");
      Object.keys(g).forEach((k) => (g[k] = g[k].sort(byScore)));
      return Object.fromEntries(Object.entries(g).sort(([a], [b]) => a.localeCompare(b)));
    }
    // emotion
    const g = groupBy(rows, (r) => emotionCategory(r.endMood));
    Object.keys(g).forEach((k) => (g[k] = g[k].sort(byScore)));
    const order = ["Calm Journeys 🌊", "Focus & Inspire 💫", "Energize ☀️", "Unwind 🌙", "Other Journeys"];
    return Object.fromEntries(
      Object.entries(g).sort(
        ([a], [b]) => order.indexOf(a) - order.indexOf(b)
      )
    );
  }, [rows, sortMode]);

  // Actions
  const toggle = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const remix = (row: JourneyRow) => {
    // Store journey seed so Screen 3 can rebuild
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
    // Route to Screen 3 (playlist review)
    navigate("/playlist");
  };

  const replay = (row: JourneyRow) => {
    // Store the last playlist seed so Now Playing can load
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
    // If a prior playlist snapshot exists, keep it; otherwise Screen 4 can start fresh
    navigate("/now-playing");
  };

  const createChain = () => {
    if (selected.size < 2) return;
    const chain = rows.filter((r) => selected.has(r.id));
    localStorage.setItem("deepwavzJourneyChain", JSON.stringify(chain.map((r) => r.raw)));
    // If you have a JourneyChain screen, navigate there; else simple notice:
    // navigate("/journey-chain");
    alert("🔗 Journey Chain created from selected items (saved to localStorage).");
  };

  return (
    <div className="min-h-screen w-full text-white">
      {/* Header */}
      <div className="sticky top-0 z-30 backdrop-blur-md bg-black/40 border-b border-white/10">
        <div className="max-w-[1100px] mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="text-xs px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-black font-semibold hover:brightness-110 transition border border-amber-300/70"
            >
              ⬅ Back
            </button>
            <h1 className="text-xl font-semibold text-cyan-300">Saved Journeys</h1>
          </div>

          {/* Sort bar */}
          <div className="flex items-center gap-2 bg-white/10 border border-white/10 rounded-full text-[11px] p-[3px]">
            {[
              { key: "all", label: "All" },
              { key: "activity", label: "Activity" },
              { key: "environment", label: "Environment" },
              { key: "emotion", label: "Emotion" },
            ].map((b) => (
              <button
                key={b.key}
                onClick={() => setSortMode(b.key as SortMode)}
                className={`px-3 py-1.5 rounded-full transition ${
                  sortMode === (b.key as SortMode)
                    ? "bg-cyan-600 text-white shadow-[0_0_12px_rgba(34,211,238,0.55)]"
                    : "hover:bg-white/10 text-neutral-200"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          {/* Right cluster */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/music-library")}
              className="text-xs px-3 py-1.5 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_12px_rgba(34,211,238,0.55)] border border-cyan-400/70 transition"
            >
              🎵 Music Library
            </button>
            {selected.size >= 2 && (
              <button
                onClick={createChain}
                className="text-xs px-3 py-1.5 rounded-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white shadow-[0_0_12px_rgba(232,121,249,0.55)] border border-fuchsia-400/70 transition"
              >
                🔗 Create Chain ({selected.size})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[1100px] mx-auto px-5 py-6 space-y-6">
        {Object.entries(grouped).map(([groupKey, list]) => {
          const grad = headerGradient(sortMode, groupKey);

          return (
            <section key={groupKey} className="rounded-2xl overflow-hidden border border-white/10">
              {/* Bold gradient header band */}
              <div className={`w-full p-[1px] bg-gradient-to-r ${grad}`}>
                <div className="w-full bg-black/70 px-4 py-3 flex items-center justify-between">
                  <p className="text-sm font-semibold tracking-wide">
                    {sortMode === "all" ? "All Journeys" : groupKey}
                  </p>
                  <span className="text-[11px] text-neutral-300">{list.length} item{list.length === 1 ? "" : "s"}</span>
                </div>
              </div>

              {/* Group body on a subtle matching band */}
              <div className={`bg-gradient-to-br ${grad.replace("to-", "via-")} bg-opacity-10`}>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                  {list.map((r) => {
                    const isSelected = selected.has(r.id);
                    return (
                      <div
                        key={r.id}
                        className={`rounded-2xl p-[3px] bg-gradient-to-r from-white/10 to-white/5`}
                      >
                        <div className={`rounded-2xl bg-black/75 border border-white/10 p-4 h-full`}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-[11px] text-neutral-400">{new Date(r.dateISO).toLocaleString()}</div>
                              <div className="text-[15px] font-semibold mt-[2px]">
                                {r.startMood} → <span className="text-pink-300">{r.endMood}</span>
                              </div>
                              <div className="text-[12px] text-neutral-300 mt-1">
                                {r.activity} • {r.environment} • <span className="text-cyan-300">{r.score}/10</span>
                              </div>
                            </div>

                            {/* Select toggle */}
                            <button
                              onClick={() => toggle(r.id)}
                              className={`px-2 py-1 rounded-full text-[11px] border transition shrink-0 ${
                                isSelected
                                  ? "bg-cyan-600 border-white/20 shadow-[0_0_12px_rgba(34,211,238,0.55)]"
                                  : "bg-white/10 hover:bg-white/15 border-white/10"
                              }`}
                              title="Select for chain"
                            >
                              {isSelected ? "✨ Selected" : "Select"}
                            </button>
                          </div>

                          {/* Controls */}
                          <div className="flex items-center justify-between mt-3">
                            <div className="text-[11px] text-neutral-400">
                              {r.duration}m • Discovery {Math.round(r.discovery)}%
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => remix(r)}
                                className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-violet-600 hover:bg-violet-500 border border-violet-300/70 shadow-[0_0_10px_rgba(139,92,246,0.45)]"
                                title="Remix in Review Screen"
                              >
                                🎛 Remix
                              </button>
                              <button
                                onClick={() => replay(r)}
                                className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-cyan-600 hover:bg-cyan-500 border border-cyan-300/70 shadow-[0_0_10px_rgba(34,211,238,0.45)]"
                                title="Play now"
                              >
                                ▶ Replay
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

      {/* Footer */}
      <div className="max-w-[1100px] mx-auto px-5 pb-10">
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-neutral-400">
            Tip: Select multiple journeys to build a chain that matches your day.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => navigate("/journey-setup")}
              className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition"
            >
              🌊 DeepWavz Home
            </button>
            <button
              onClick={() => navigate("/music-library")}
              className="text-xs px-3 py-1.5 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white border border-cyan-400/70 shadow-[0_0_10px_rgba(34,211,238,0.45)] transition"
            >
              🎵 Music Library
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
