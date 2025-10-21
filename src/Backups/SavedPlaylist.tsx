import React, { useMemo, useState } from "react";

type SortMode = "overall" | "emotion";
type ViewMode = "tiles" | "list";

type Journey = {
  id: string;
  dateISO: string; // e.g., "2025-10-13T08:30:00Z"
  startMood: string;
  endMood: string;
  activity: string;
  environment: string;
  score: number; // 1..10
  comment: string;
  // optional: array of album cover URLs (when Spotify integrated)
  covers?: string[];
};

const MOCK: Journey[] = [
  {
    id: "j1",
    dateISO: "2025-10-13T08:30:00Z",
    startMood: "Anxious",
    endMood: "Calm",
    activity: "Gym",
    environment: "Gym",
    score: 8,
    comment: "Loved the slow build and soft landing — perfect balance.",
  },
  {
    id: "j2",
    dateISO: "2025-10-12T07:50:00Z",
    startMood: "Tired",
    endMood: "Energized",
    activity: "Commute",
    environment: "Commute",
    score: 9,
    comment: "Pacing lifted me awake without being jarring.",
  },
  {
    id: "j3",
    dateISO: "2025-10-11T22:10:00Z",
    startMood: "Stressed",
    endMood: "Relaxed",
    activity: "Relaxing",
    environment: "Home",
    score: 7,
    comment: "Good vibe overall — a touch too slow mid-journey.",
  },
  {
    id: "j4",
    dateISO: "2025-10-10T10:15:00Z",
    startMood: "Distracted",
    endMood: "Focused",
    activity: "Studying",
    environment: "Office",
    score: 10,
    comment: "Incredible flow — exactly what I needed.",
  },
  {
    id: "j5",
    dateISO: "2025-10-09T17:40:00Z",
    startMood: "Sad",
    endMood: "Inspired",
    activity: "Walking",
    environment: "Outdoors",
    score: 9,
    comment: "Emotionally perfect. World felt bigger again.",
  },
];

function emotionCategory(j: Journey): string {
  // Group by target mood families
  const end = j.endMood.toLowerCase();
  if (["calm", "peaceful", "relaxed"].some((m) => end.includes(m))) return "Calm Journeys 🌊";
  if (["energized", "motivated", "excited"].some((m) => end.includes(m))) return "Energize ☀️";
  if (["focused", "inspired"].some((m) => end.includes(m))) return "Focus & Inspire 💫";
  if (["relaxed", "sleeping", "sleep"].some((m) => end.includes(m))) return "Unwind 🌙";
  return "Other Journeys";
}

function gradientFor(j: Journey): string {
  // Ocean + sunset hues (no harsh red)
  const cat = emotionCategory(j);
  if (cat.startsWith("Calm")) return "from-cyan-500 to-indigo-500";
  if (cat.startsWith("Energize")) return "from-amber-400 to-pink-500";
  if (cat.startsWith("Focus")) return "from-sky-500 to-violet-500";
  if (cat.startsWith("Unwind")) return "from-teal-500 to-purple-500";
  return "from-rose-400 to-fuchsia-500";
}

interface SavedPlaylistProps {
  onBack?: () => void; // back to Feedback
  onHome?: () => void; // back to DeepWavz (later)
  onPlaySelected?: (ids: string[]) => void; // wire to player later
}

export default function SavedPlaylist({
  onBack,
  onHome,
  onPlaySelected,
}: SavedPlaylistProps) {
  const [items, setItems] = useState<Journey[]>(MOCK);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sortMode, setSortMode] = useState<SortMode>("overall");
  const [viewMode, setViewMode] = useState<ViewMode>("tiles");

  const sorted = useMemo(() => {
    if (sortMode === "overall") {
      // best → worst by score; stable fallback to date desc
      return [...items].sort((a, b) => (b.score - a.score) || (new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()));
    }
    // emotion mode: group by endMood category then score desc
    return [...items].sort((a, b) => {
      const ca = emotionCategory(a);
      const cb = emotionCategory(b);
      if (ca === cb) return b.score - a.score;
      return ca.localeCompare(cb);
    });
  }, [items, sortMode]);

  const grouped = useMemo(() => {
    if (sortMode !== "emotion") return { All: sorted };
    return sorted.reduce<Record<string, Journey[]>>((acc, j) => {
      const key = emotionCategory(j);
      if (!acc[key]) acc[key] = [];
      acc[key].push(j);
      return acc;
    }, {});
  }, [sorted, sortMode]);

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const moveUp = (id: string) => {
    const idx = items.findIndex((x) => x.id === id);
    if (idx <= 0) return;
    const next = [...items];
    const tmp = next[idx - 1];
    next[idx - 1] = next[idx];
    next[idx] = tmp;
    setItems(next);
  };

  const moveDown = (id: string) => {
    const idx = items.findIndex((x) => x.id === id);
    if (idx < 0 || idx >= items.length - 1) return;
    const next = [...items];
    const tmp = next[idx + 1];
    next[idx + 1] = next[idx];
    next[idx] = tmp;
    setItems(next);
  };

  const playSelected = () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    onPlaySelected?.(ids);
    // stub: you can deep-link to Spotify here later
    alert(`▶️ Play Selected: ${ids.join(", ")}`);
  };

  return (
    <div
      className="min-h-screen w-full text-white"
      style={{
        background:
          "radial-gradient(circle at 50% 18%, rgba(60,70,140,0.55), rgba(15,15,40,1) 70%)",
      }}
    >
      {/* Top bar */}
      <div className="w-full max-w-[1100px] mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition"
          >
            ⬅️ Back
          </button>
          <h1 className="text-xl font-semibold text-cyan-300">Saved Journeys</h1>
        </div>
        <div className="flex items-center gap-2">
          {/* Sort mode */}
          <div className="bg-white/10 border border-white/10 rounded-full text-[11px] overflow-hidden">
            <button
              onClick={() => setSortMode("overall")}
              className={`px-3 py-1.5 transition ${
                sortMode === "overall" ? "bg-cyan-600" : "hover:bg-white/10"
              }`}
            >
              Overall
            </button>
            <button
              onClick={() => setSortMode("emotion")}
              className={`px-3 py-1.5 transition ${
                sortMode === "emotion" ? "bg-pink-600" : "hover:bg-white/10"
              }`}
            >
              Emotion
            </button>
          </div>

          {/* View mode */}
          <div className="bg-white/10 border border-white/10 rounded-full text-[11px] overflow-hidden">
            <button
              onClick={() => setViewMode("tiles")}
              className={`px-3 py-1.5 transition ${
                viewMode === "tiles" ? "bg-white/20" : "hover:bg-white/10"
              }`}
            >
              🔳 Tiles
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 transition ${
                viewMode === "list" ? "bg-white/20" : "hover:bg-white/10"
              }`}
            >
              📋 List
            </button>
          </div>

          {/* Play selected */}
          <button
            onClick={playSelected}
            disabled={selected.size === 0}
            className={`text-xs px-3 py-1.5 rounded-full transition border border-white/10 ${
              selected.size === 0
                ? "bg-cyan-900 text-neutral-400 cursor-default"
                : "bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_12px_rgba(34,211,238,0.55)]"
            }`}
          >
            ▶️ Play Selected ({selected.size})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="w-full max-w-[1100px] mx-auto px-5 pb-12">
        {sortMode === "emotion" ? (
          Object.entries(grouped).map(([group, arr]) => (
            <div key={group} className="mb-6">
              <p className="text-sm text-neutral-300 mb-2">{group}</p>
              {viewMode === "tiles" ? (
                <TileGrid items={arr} selected={selected} onToggle={toggleSelect} onUp={moveUp} onDown={moveDown} />
              ) : (
                <ListView items={arr} selected={selected} onToggle={toggleSelect} onUp={moveUp} onDown={moveDown} />
              )}
            </div>
          ))
        ) : viewMode === "tiles" ? (
          <TileGrid items={sorted} selected={selected} onToggle={toggleSelect} onUp={moveUp} onDown={moveDown} />
        ) : (
          <ListView items={sorted} selected={selected} onToggle={toggleSelect} onUp={moveUp} onDown={moveDown} />
        )}
      </div>

      {/* Footer */}
      <div className="w-full max-w-[1100px] mx-auto px-5 pb-10">
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-neutral-400">
            Tip: Select multiple journeys to replay a sequence that fits your mood.
          </p>
          <button
            onClick={onHome}
            className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition"
          >
            🌊 DeepWavz Home
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Subviews ---------- */

function TileGrid({
  items,
  selected,
  onToggle,
  onUp,
  onDown,
}: {
  items: Journey[];
  selected: Set<string>;
  onToggle: (id: string) => void;
  onUp: (id: string) => void;
  onDown: (id: string) => void;
}) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((j) => (
        <TileCard
          key={j.id}
          j={j}
          selected={selected.has(j.id)}
          onToggle={() => onToggle(j.id)}
          onUp={() => onUp(j.id)}
          onDown={() => onDown(j.id)}
        />
      ))}
    </div>
  );
}

function ListView({
  items,
  selected,
  onToggle,
  onUp,
  onDown,
}: {
  items: Journey[];
  selected: Set<string>;
  onToggle: (id: string) => void;
  onUp: (id: string) => void;
  onDown: (id: string) => void;
}) {
  return (
    <div className="divide-y divide-white/10 rounded-2xl overflow-hidden border border-white/10 bg-black/30">
      {items.map((j) => (
        <RowItem
          key={j.id}
          j={j}
          selected={selected.has(j.id)}
          onToggle={() => onToggle(j.id)}
          onUp={() => onUp(j.id)}
          onDown={() => onDown(j.id)}
        />
      ))}
    </div>
  );
}

/* ---------- Cards / Rows ---------- */

function TileCard({
  j,
  selected,
  onToggle,
  onUp,
  onDown,
}: {
  j: Journey;
  selected: boolean;
  onToggle: () => void;
  onUp: () => void;
  onDown: () => void;
}) {
  const grad = gradientFor(j);
  const date = new Date(j.dateISO).toLocaleString();
  return (
    <div
      className={`relative rounded-2xl p-[3px] bg-gradient-to-r ${grad} shadow-[0_0_28px_rgba(255,255,255,0.08)]`}
    >
      <div className="rounded-2xl bg-black/80 border border-white/10 p-4 h-full">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="text-[11px] text-neutral-400">{date}</div>
            <div className="text-[15px] font-semibold mt-[2px]">
              {j.startMood} → <span className="text-pink-300">{j.endMood}</span>
            </div>
            <div className="text-[12px] text-neutral-300 mt-1">
              {j.activity} • {j.environment} • <span className="text-cyan-300">{j.score}/10</span>
            </div>
            <div className="text-[12px] text-neutral-400 mt-2 line-clamp-2">
              “{j.comment}”
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col items-end gap-2">
            <button
              onClick={onToggle}
              className={`px-2 py-1 rounded-full text-[11px] border transition ${
                selected
                  ? "bg-cyan-600 border-white/20 shadow-[0_0_12px_rgba(34,211,238,0.55)]"
                  : "bg-white/10 hover:bg-white/15 border-white/10"
              }`}
              title="Select for replay"
            >
              {selected ? "✨ Selected" : "Select"}
            </button>
            <div className="flex gap-1">
              <button
                onClick={onUp}
                className="px-2 py-1 rounded-full text-[11px] bg-white/10 hover:bg-white/15 border border-white/10"
                title="Move up"
              >
                ▲
              </button>
              <button
                onClick={onDown}
                className="px-2 py-1 rounded-full text-[11px] bg-white/10 hover:bg-white/15 border border-white/10"
                title="Move down"
              >
                ▼
              </button>
            </div>
          </div>
        </div>

        {/* Optional: covers mosaic when Spotify is wired */}
        {/* <div className="mt-3 grid grid-cols-5 gap-2">
          {j.covers?.slice(0,5).map((url, i) => (
            <img key={i} src={url} alt="" className="rounded-md border border-white/10" />
          ))}
        </div> */}
      </div>
    </div>
  );
}

function RowItem({
  j,
  selected,
  onToggle,
  onUp,
  onDown,
}: {
  j: Journey;
  selected: boolean;
  onToggle: () => void;
  onUp: () => void;
  onDown: () => void;
}) {
  const date = new Date(j.dateISO).toLocaleString();
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <div className="text-[11px] text-neutral-400">{date}</div>
        <div className="text-[14px] font-semibold">
          {j.startMood} → <span className="text-pink-300">{j.endMood}</span>{" "}
          <span className="text-[12px] text-neutral-400">
            • {j.activity} • {j.environment}
          </span>
        </div>
        <div className="text-[12px] text-neutral-400 mt-[2px] line-clamp-1">
          “{j.comment}”
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-cyan-300 text-sm font-semibold">{j.score}/10</span>
        <button
          onClick={onToggle}
          className={`px-2 py-1 rounded-full text-[11px] border transition ${
            selected
              ? "bg-cyan-600 border-white/20 shadow-[0_0_12px_rgba(34,211,238,0.55)]"
              : "bg-white/10 hover:bg-white/15 border-white/10"
          }`}
        >
          {selected ? "✨" : "Select"}
        </button>
        <button
          onClick={onUp}
          className="px-2 py-1 rounded-full text-[11px] bg-white/10 hover:bg-white/15 border border-white/10"
          title="Move up"
        >
          ▲
        </button>
        <button
          onClick={onDown}
          className="px-2 py-1 rounded-full text-[11px] bg-white/10 hover:bg-white/15 border border-white/10"
          title="Move down"
        >
          ▼
        </button>
      </div>
    </div>
  );
}
