// 🎧 DeepWavz Journey Setup Screen — Voice Journey Load Patch Build
// 🕓 Timestamp: Oct 28, 2025 — 9:50 PM Central
// ✅ Reads the most recent interpreted journey from localStorage (dw_current_journey)
// ✅ Fix: prevents default overrides by reading only after mount
// ✅ Safe drop-in — no UI or routing changes

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

interface Journey {
  currentMood: string;
  desiredMood: string;
  activity: string;
  environment: string;
  duration: number;
}

export default function JourneySetupScreen() {
  const navigate = useNavigate();
  const [journey, setJourney] = useState<Journey | null>(null);

  // 🧠 Load journey after mount
  useEffect(() => {
    const saved = localStorage.getItem("dw_current_journey");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        console.log("🎯 Loaded journey:", parsed);
        setJourney(parsed);
      } catch (err) {
        console.error("⚠️ Failed to parse saved journey:", err);
      }
    }
  }, []);

  // 🪄 Continue → Playlist
  const handleContinue = () => {
    navigate("/playlist");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-gray-900 to-black text-white px-6">
      <div className="max-w-md w-full text-center">
        <h1 className="text-2xl font-semibold mb-8">Set Your Journey</h1>

        {journey ? (
          <div className="space-y-3 text-left bg-white/5 p-6 rounded-2xl shadow-lg border border-white/10">
            <p>
              <span className="text-gray-400">Current mood:</span>{" "}
              <span className="text-blue-300">{journey.currentMood}</span>
            </p>
            <p>
              <span className="text-gray-400">Desired mood:</span>{" "}
              <span className="text-blue-300">{journey.desiredMood}</span>
            </p>
            <p>
              <span className="text-gray-400">Activity:</span>{" "}
              <span className="text-blue-300">{journey.activity}</span>
            </p>
            <p>
              <span className="text-gray-400">Environment:</span>{" "}
              <span className="text-blue-300">{journey.environment}</span>
            </p>
            <p>
              <span className="text-gray-400">Duration:</span>{" "}
              <span className="text-blue-300">{journey.duration} min</span>
            </p>
          </div>
        ) : (
          <p className="text-gray-400 italic mt-4">
            Loading your journey...
          </p>
        )}

        <button
          onClick={handleContinue}
          className="mt-10 w-full bg-gradient-to-r from-blue-400 to-cyan-500 hover:from-blue-500 hover:to-cyan-600 text-white py-3 rounded-xl font-medium shadow-md transition-all duration-300"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
