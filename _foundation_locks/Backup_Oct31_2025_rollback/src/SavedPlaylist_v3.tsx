import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function SavedPlaylists({ onBack }: any) {
  const [savedPlaylists, setSavedPlaylists] = useState<any[]>([]);
  const [localMoodMap, setLocalMoodMap] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Load playlists from localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("playlistFeedback") || "[]");
    setSavedPlaylists(stored);
  }, []);

  // Load mood map safely via fetch (Vite compatible)
  useEffect(() => {
    fetch("/localMoodMap.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load localMoodMap.json");
        return res.json();
      })
      .then((data) => setLocalMoodMap(data))
      .catch((err) => {
        console.error("⚠️ Error loading localMoodMap.json:", err);
        setError("Could not load local mood data.");
      });
  }, []);

  const getColorForSatisfaction = (rating: number) => {
    if (rating >= 5) return "shadow-[0_0_14px_rgba(34,211,238,0.9)] text-cyan-300";
    if (rating >= 4) return "shadow-[0_0_10px_rgba(34,211,238,0.7)] text-cyan-400";
    if (rating >= 3) return "shadow-[0_0_8px_rgba(255,255,255,0.4)] text-neutral-300";
    if (rating >= 2) return "shadow-[0_0_10px_rgba(236,72,153,0.5)] text-pink-400";
    return "shadow-[0_0_12px_rgba(236,72,153,0.8)] text-pink-500";
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center text-white px-4 py-8"
      style={{
        background:
          "radial-gradient(circle at 50% 25%, rgba(40,50,90,0.6), rgba(10,10,25,1) 75%)",
      }}
    >
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-2xl font-semibold text-cyan-300 mb-2"
      >
        Saved Playlists
      </motion.h1>
      <p className="text-[13px] text-neutral-400 mb-6 text-center">
        Review your saved journeys, tap to replay, or compare mood progress.
      </p>

      {error && (
        <p className="text-sm text-pink-400 mb-4">{error}</p>
      )}

      <div className="w-full max-w-[640px] space-y-4 overflow-y-auto pb-16">
        {savedPlaylists.length === 0 ? (
          <p className="text-neutral-400 text-center mt-10">
            No playlists saved yet.
          </p>
        ) : (
          savedPlaylists
            .slice()
            .reverse()
            .map((p, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all cursor-pointer ${getColorForSatisfaction(
                  p.satisfaction || 3
                )}`}
                onClick={() => console.log("🎧 Replay:", p)}
              >
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-[15px] font-semibold">
                    {p.activity} → {p.desiredMood}
                  </h2>
                  <span className="text-[12px] text-neutral-400">
                    {p.timestamp}
                  </span>
                </div>
                <p className="text-[13px] text-neutral-300">
                  Started <span className="text-cyan-300">{p.currentMood}</span>{" "}
                  in <span className="text-pink-300">{p.environment}</span>{" "}
                  • {p.duration}m • Discovery {p.discovery}%
                </p>

                {p.satisfaction && (
                  <p className="text-[13px] mt-2">
                    Satisfaction:{" "}
                    <span className="font-semibold">
                      {p.satisfaction}/5{" "}
                      {["😕", "😐", "🙂", "😄", "🤩"][p.satisfaction - 1]}
                    </span>
                  </p>
                )}

                {p.reason?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {p.reason.map((r: string, idx: number) => (
                      <span
                        key={idx}
                        className="text-[11px] bg-white/10 px-2 py-1 rounded-full border border-white/10"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))
        )}
      </div>

      <div className="fixed bottom-8">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onBack}
          className="px-5 py-2 rounded-full text-sm bg-white/10 hover:bg-white/20 text-neutral-300 border border-white/10 shadow-[0_0_12px_rgba(255,255,255,0.2)]"
        >
          ← Back
        </motion.button>
      </div>
    </div>
  );
}
