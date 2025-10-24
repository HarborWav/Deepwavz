// PlaylistFeedback_v2.tsx — Emotion-Aware Feedback Build (linked to SavedPlaylists_v3)
// Oct 15, 2025 @ US Central

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import SavedPlaylist from "./SavedPlaylist_v2";


export default function PlaylistFeedback({
  currentMood,
  desiredMood,
  environment,
  activity,
  duration,
  discovery,
  onBack,
  onReplay,
}: {
  currentMood: string;
  desiredMood: string;
  environment: string;
  activity: string;
  duration: number;
  discovery: number;
  onBack: () => void;
  onReplay: () => void;
}) {
  const [satisfaction, setSatisfaction] = useState<number | null>(null);
  const [reason, setReason] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [screen, setScreen] = useState<"feedback" | "saved">("feedback");

  // Persist feedback when saved is toggled
  useEffect(() => {
    if (!saved) return;
    const existing = JSON.parse(localStorage.getItem("playlistFeedback") || "[]");
    const newFeedback = {
      currentMood,
      desiredMood,
      environment,
      activity,
      duration,
      discovery,
      satisfaction,
      reason,
      timestamp: new Date().toLocaleString(),
    };
    localStorage.setItem("playlistFeedback", JSON.stringify([...(existing || []), newFeedback]));
    console.log("💾 Feedback saved:", newFeedback);
  }, [saved]); // eslint-disable-line react-hooks/exhaustive-deps

  if (screen === "saved") {
  return <SavedPlaylist onBack={() => setScreen("feedback")} />;
}


  const toggleReason = (r: string) => {
    setReason((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));
  };

  const satisfactionEmojis = ["😕", "😐", "🙂", "😄", "🤩"];

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center text-white px-4 py-8"
      style={{
        background:
          "radial-gradient(circle at 50% 25%, rgba(50,60,120,0.6), rgba(10,10,30,1) 75%)",
      }}
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center max-w-md"
      >
        <h1 className="text-2xl font-semibold text-cyan-300 mb-2">How was your journey?</h1>
        <p className="text-sm text-neutral-300">
          You started <span className="text-cyan-400">{currentMood}</span> and aimed to feel{" "}
          <span className="text-pink-400">{desiredMood}</span>.
        </p>
        <p className="text-[13px] text-neutral-400 mt-1">
          {activity} • {environment} • {duration}m • Discovery {discovery}%
        </p>
      </motion.div>

      {/* Satisfaction scale */}
      <div className="mt-8 text-center">
        <p className="text-[13px] text-neutral-400 mb-2">How did this playlist make you feel?</p>
        <div className="flex justify-center gap-4">
          {satisfactionEmojis.map((emo, i) => (
            <motion.button
              whileTap={{ scale: 0.9 }}
              key={i}
              onClick={() => setSatisfaction(i + 1)}
              className={`text-3xl transition-all ${
                satisfaction === i + 1
                  ? "drop-shadow-[0_0_14px_rgba(34,211,238,0.8)]"
                  : "opacity-60 hover:opacity-100"
              }`}
              aria-label={`Satisfaction ${i + 1}`}
            >
              {emo}
            </motion.button>
          ))}
        </div>
        <p className="text-[12px] text-neutral-400 mt-2">
          {satisfaction ? `You rated this ${satisfaction}/5` : "Tap an emoji to rate your experience"}
        </p>
      </div>

      {/* Reason chips */}
      <div className="mt-8">
        <p className="text-[13px] text-neutral-400 text-center mb-2">
          What best describes your experience?
        </p>
        <div className="flex flex-wrap justify-center gap-2 max-w-[380px]">
          {[
            "Too slow",
            "Too upbeat",
            "Perfect flow",
            "Didn’t match my mood",
            "Loved transitions",
            "Liked artist mix",
            "Too short",
            "Too long",
          ].map((r) => (
            <button
              key={r}
              onClick={() => toggleReason(r)}
              className={`px-3 py-1.5 rounded-full text-xs transition-all border border-white/10 ${
                reason.includes(r)
                  ? "bg-cyan-600 text-white shadow-[0_0_10px_rgba(34,211,238,0.6)]"
                  : "bg-white/10 text-neutral-300 hover:bg-white/15"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 mt-10">
        <motion.button
          whileTap={{ scale: 0.96 }}
          disabled={!satisfaction}
          onClick={() => setSaved(true)}
          className={`px-5 py-2 rounded-full text-sm border border-white/10 transition-all ${
            saved
              ? "bg-green-600 text-white shadow-[0_0_14px_rgba(34,197,94,0.5)]"
              : satisfaction
              ? "bg-white/10 hover:bg-white/20 text-white shadow-[0_0_10px_rgba(255,255,255,0.15)]"
              : "bg-white/5 text-neutral-500 cursor-not-allowed"
          }`}
        >
          {saved ? "Feedback Saved ✓" : "Save Feedback"}
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onReplay}
          className="px-5 py-2 rounded-full text-sm bg-white/10 hover:bg-white/20 text-cyan-300 border border-white/10 shadow-[0_0_12px_rgba(34,211,238,0.3)]"
        >
          Replay Journey
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => setScreen("saved")}
          className="px-5 py-2 rounded-full text-sm bg-white/10 hover:bg-white/20 text-pink-300 border border-white/10 shadow-[0_0_12px_rgba(236,72,153,0.3)]"
        >
          View Saved Playlists
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onBack}
          className="px-5 py-2 rounded-full text-sm bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/10 mt-2"
        >
          ← Back to Main
        </motion.button>
      </div>
    </div>
  );
}
