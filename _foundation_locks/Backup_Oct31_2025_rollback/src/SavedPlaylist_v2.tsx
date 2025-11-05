// SavedPlaylist_v2.tsx — Smooth Drift Build (Oct 14 2025 @ 11:58 PM)
// Calm gradient theme with soft glows, activity-based hues

import React, { useState } from "react";

interface Journey {
  id: number;
  title: string;
  activity: string;
  mood: string;
  emotion: string;
  duration: number;
  cover: string;
}

interface SavedPlaylistProps {
  onBack?: () => void;
  onHome?: () => void;
  onPlaySelected?: (ids: number[]) => void;
}

const activityGradients: Record<string, string> = {
  Running: "from-orange-500 via-pink-500 to-red-500",
  Meditating: "from-cyan-600 via-blue-700 to-purple-700",
  Sleeping: "from-indigo-800 via-purple-800 to-blue-900",
  Working: "from-amber-500 via-orange-500 to-yellow-500",
  Relaxing: "from-teal-500 via-cyan-500 to-indigo-500",
};

export default function SavedPlaylist_v2({
  onBack,
  onHome,
  onPlaySelected,
}: SavedPlaylistProps) {
  const [sortMode, setSortMode] = useState<"best" | "emotion">("best");
  const [selected, setSelected] = useState<number[]>([]);

  const journeys: Journey[] = [
    {
      id: 1,
      title: "Morning Boost",
      activity: "Running",
      mood: "Energized",
      emotion: "Motivated",
      duration: 45,
      cover: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438",
    },
    {
      id: 2,
      title: "Evening Calm",
      activity: "Meditating",
      mood: "Anxious",
      emotion: "Peaceful",
      duration: 20,
      cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
    },
    {
      id: 3,
      title: "Deep Sleep Drift",
      activity: "Sleeping",
      mood: "Restless",
      emotion: "Rested",
      duration: 60,
      cover: "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
    },
    {
      id: 4,
      title: "Focus Flow",
      activity: "Working",
      mood: "Distracted",
      emotion: "Focused",
      duration: 50,
      cover: "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
    },
    {
      id: 5,
      title: "Twilight Unwind",
      activity: "Relaxing",
      mood: "Tense",
      emotion: "Relaxed",
      duration: 30,
      cover: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
    },
  ];

  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const sorted =
    sortMode === "best"
      ? [...journeys].sort((a, b) => b.duration - a.duration)
      : [...journeys].sort((a, b) => a.emotion.localeCompare(b.emotion));

  return (
    <div
      className="min-h-screen w-full text-white overflow-y-auto flex flex-col items-center pb-10"
      style={{
        background:
          "radial-gradient(circle at 50% 18%, rgba(50,60,110,0.55), rgba(10,10,30,1) 70%)",
      }}
    >
      {/* Header */}
      <div className="sticky top-0 w-full backdrop-blur-md bg-black/40 py-4 px-6 flex justify-between items-center z-20">
        <button
          onClick={onBack}
          className="px-3 py-1.5 rounded-full text-xs bg-white/10 hover:bg-white/20 transition"
        >
          ⬅️ Back
        </button>

        <h1 className="text-lg font-semibold text-cyan-300 drop-shadow-md">
          My Saved Journeys
        </h1>

        <div className="flex gap-2">
          <button
            onClick={() =>
              setSortMode(sortMode === "best" ? "emotion" : "best")
            }
            className="px-3 py-1.5 rounded-full text-xs bg-white/10 hover:bg-white/20 transition"
          >
            Sort: {sortMode === "best" ? "⭐ Best" : "💫 Emotion"}
          </button>

          <button
            onClick={onHome}
            className="px-3 py-1.5 rounded-full text-xs bg-white/10 hover:bg-white/20 transition"
          >
            🏠 Home
          </button>
        </div>
      </div>

      {/* Journey Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6 px-6 w-full max-w-6xl">
        {sorted.map((j) => (
          <div
            key={j.id}
            onClick={() => toggleSelect(j.id)}
            className={`relative rounded-2xl overflow-hidden shadow-lg transition-all cursor-pointer ${
              selected.includes(j.id)
                ? "ring-4 ring-cyan-400 scale-[1.02]"
                : "hover:scale-[1.01] ring-1 ring-white/10"
            }`}
          >
            <div
              className={`absolute inset-0 bg-gradient-to-br ${
                activityGradients[j.activity] || "from-cyan-500 to-blue-800"
              } opacity-70`}
            ></div>
            <img
              src={j.cover}
              alt={j.title}
              className="w-full h-48 object-cover opacity-60"
            />
            <div className="absolute bottom-0 w-full p-4 bg-black/40 backdrop-blur-sm">
              <h2 className="text-base font-semibold">{j.title}</h2>
              <p className="text-xs text-neutral-300">
                {j.activity} • {j.mood} → {j.emotion} • {j.duration}m
              </p>
            </div>
            {selected.includes(j.id) && (
              <div className="absolute top-3 right-3 bg-cyan-500/70 text-black px-2 py-1 rounded-full text-xs font-semibold">
                ✓ Selected
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="mt-10 flex gap-4">
        <button
          onClick={() => onPlaySelected?.(selected)}
          disabled={selected.length === 0}
          className={`px-6 py-2 rounded-full font-semibold text-sm transition-all ${
            selected.length === 0
              ? "bg-white/10 text-neutral-400 cursor-not-allowed"
              : "bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_12px_rgba(34,211,238,0.55)]"
          }`}
        >
          ▶️ Play {selected.length > 0 ? selected.length : ""} Journey
          {selected.length === 1 ? "" : "s"}
        </button>
      </div>

      <p className="text-[10px] text-neutral-400 text-center mt-6 px-6 max-w-[400px] leading-tight">
        Tip: Tap any card to select journeys you’d like to replay. You can sort by
        best performance or emotional match.
      </p>
    </div>
  );
}
