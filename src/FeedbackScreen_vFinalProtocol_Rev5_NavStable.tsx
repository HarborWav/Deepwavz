// FeedbackScreen_vFinalProtocol_Rev2.tsx
// Date: Oct 17 2025
// ✅ Restored and finalized per Starfleet protocol
// ✅ Auto-saves feedback on any navigation (Main, Journeys, Revisit)
// ✅ Renamed: Back -> Return to Main
// ✅ Preserved: slider + binary buttons + reflection box + transitions

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";


interface FeedbackScreenProps {
  onReturnToMain: () => void;
  onRevisitLastJourney: () => void;
  onSavedPlaylists: () => void;
}

export default function FeedbackScreen({
  onReturnToMain,
  onRevisitLastJourney,
  onSavedPlaylists,
}: FeedbackScreenProps) {
  const [moodMatch, setMoodMatch] = useState(50);
  const [resonated, setResonated] = useState<"yes" | "no" | null>(null);
  const [comment, setComment] = useState("");

  const saveFeedback = () => {
    const feedback = { moodMatch, resonated, comment, timestamp: new Date().toISOString() };
    localStorage.setItem("deepwavzFeedback", JSON.stringify(feedback));
    console.log("🧠 Feedback saved:", feedback);
  };

  const handleNavigate = (callback: () => void) => {
    saveFeedback();
    setTimeout(callback, 200); // slight delay for smooth transition
  };


  return (
    <AnimatePresence>
      <motion.div
        className="flex flex-col items-center justify-center h-screen text-white bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.2 }}
      >
        <h1 className="text-3xl font-bold text-center text-cyan-300 mb-3">
          Reflect on Your Journey
        </h1>
        <p className="text-gray-300 text-center mb-6 max-w-lg">
          Help DeepWavz fine-tune your future playlists by sharing how this
          journey resonated with you.
        </p>

        {/* Slider */}
        <div className="w-full max-w-md mb-8">
          <p className="text-center text-sm text-gray-400 mb-2">
            How close did this playlist bring you to your desired mood?
          </p>
          <input
            type="range"
            min={0}
            max={100}
            value={moodMatch}
            onChange={(e) => setMoodMatch(Number(e.target.value))}
            className="w-full accent-pink-400"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Didn’t quite reach it</span>
            <span>Perfect match</span>
          </div>
        </div>

        {/* Binary resonance */}
        <div className="mb-8 text-center">
          <p className="text-md mb-3 text-gray-300">
            How did the music feel overall?
          </p>
          <div className="flex justify-center gap-4">
            <button
              className={`px-6 py-3 rounded-full border-2 flex items-center gap-2 transition-all ${
                resonated === "yes"
                  ? "border-cyan-400 bg-cyan-600 text-white"
                  : "border-gray-500 hover:border-cyan-400"
              }`}
              onClick={() => setResonated("yes")}
            >
              🎵 It Resonated
            </button>
            <button
              className={`px-6 py-3 rounded-full border-2 flex items-center gap-2 transition-all ${
                resonated === "no"
                  ? "border-amber-400 bg-amber-600 text-white"
                  : "border-gray-500 hover:border-amber-400"
              }`}
              onClick={() => setResonated("no")}
            >
              🎧 Improve Journey
            </button>
          </div>
        </div>

        {/* Text feedback */}
        <div className="flex flex-col items-center mb-10 w-full max-w-md">
          <p className="text-pink-300 mb-2 text-sm font-medium">
            Want to help more?
          </p>
          <textarea
            placeholder="Example: Needed a calmer ending..."
            className="w-full h-24 rounded-xl bg-slate-800 text-gray-200 p-4 text-sm border border-slate-600 focus:outline-none focus:ring-2 focus:ring-pink-400 transition"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={() => handleNavigate(onReturnToMain)}
            className="bg-gray-800 hover:bg-gray-700 px-6 py-3 rounded-full text-gray-200 transition"
          >
            ⤴ Return to Main
          </button>
          <button
            onClick={saveFeedback}
            className="bg-pink-600 hover:bg-pink-700 px-6 py-3 rounded-full text-white shadow-lg transition"
          >
            💾 Save Feedback
          </button>
          <button
            onClick={() => handleNavigate(onSavedPlaylists)}
            className="bg-blue-700 hover:bg-blue-800 px-6 py-3 rounded-full text-white shadow-lg transition"
          >
            📜 View My Journeys
          </button>
          <button
            onClick={() => handleNavigate(onRevisitLastJourney)}
            className="bg-cyan-600 hover:bg-cyan-700 px-6 py-3 rounded-full text-white shadow-lg transition"
          >
            🌀 Revisit Last Journey
          </button>
        </div>

        <p className="text-xs text-gray-500 mt-6 max-w-md text-center">
          Your feedback helps DeepWavz learn how to better match your mood and
          music — thank you for being part of the flow.
        </p>
      </motion.div>
    </AnimatePresence>
  );
}
