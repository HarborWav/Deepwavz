// 🌊 DeepWavz Protocol File: FeedbackScreen_vFinalProtocol_Rev5_NavStable.tsx
// 🕓 Timestamp: Oct 17, 2025 – 10:00 AM Central
// 🚀 Starfleet Protocol Rev5 — Navigation Integrated Build
// Includes: autosave + transitions + routing + timestamp header
// Author: DeepWavz Main Bank — Navigation Channel Initiated

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

const FeedbackScreen_vFinalProtocol_Rev5_NavStable: React.FC = () => {
  const [sliderValue, setSliderValue] = useState<number>(5);
  const [choice, setChoice] = useState<string>("resonated");
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const navigate = useNavigate();

  // 🧠 Silent Autosave Logic
  const autoSaveFeedback = async () => {
    setIsSaving(true);
    try {
      const feedbackData = {
        value: sliderValue,
        choice,
        timestamp: new Date().toLocaleString("en-US", { timeZone: "America/Chicago" }),
      };
      localStorage.setItem("deepwavz_feedback", JSON.stringify(feedbackData));
    } catch (error) {
      console.error("❌ Feedback save error:", error);
    } finally {
      setTimeout(() => setIsSaving(false), 800);
    }
  };

  // 🚀 Navigation Protocol (with silent autosave before route change)
  const handleNav = async (destination: string) => {
    await autoSaveFeedback();
    console.log(`🌀 DeepWavz Navigation → ${destination}`);
    switch (destination) {
      case "main":
        navigate("/main"); // Return to Main Setup
        break;
      case "journeys":
        navigate("/saved-journeys"); // View My Journeys
        break;
      case "improve":
        navigate("/journey-setup"); // Improve Journey (redo setup)
        break;
      case "last":
        navigate("/last-journey"); // Revisit Last Journey
        break;
      default:
        navigate("/main");
    }
  };

  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-indigo-950 via-blue-950 to-slate-950 text-white px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2 }}
    >
      <h1 className="text-3xl font-semibold mb-6 text-blue-200 tracking-wide">
        How did your journey feel?
      </h1>

      {/* 🎚️ Feedback Slider */}
      <div className="w-full max-w-md mb-8">
        <Slider
          value={[sliderValue]}
          onValueChange={(value) => setSliderValue(value[0])}
          min={0}
          max={10}
          step={1}
          className="accent-blue-400"
        />
        <p className="text-center mt-2 text-sm text-blue-300">
          {sliderValue <= 3
            ? "Improve Journey"
            : sliderValue <= 7
            ? "It Was Okay"
            : "It Resonated Deeply"}
        </p>
      </div>

      {/* ⚖️ Binary Choice */}
      <div className="flex gap-4 mb-10">
        <Button
          onClick={() => setChoice("resonated")}
          className={`px-6 py-2 rounded-xl transition-all ${
            choice === "resonated"
              ? "bg-blue-600 text-white"
              : "border border-blue-300 text-blue-200"
          }`}
        >
          It Resonated
        </Button>
        <Button
          onClick={() => setChoice("improve")}
          className={`px-6 py-2 rounded-xl transition-all ${
            choice === "improve"
              ? "bg-blue-600 text-white"
              : "border border-blue-300 text-blue-200"
          }`}
        >
          Improve Journey
        </Button>
      </div>

      {/* 🧭 Navigation Buttons */}
      <div className="flex flex-col gap-4">
        <Button
          onClick={() => handleNav("main")}
          className="bg-blue-700 hover:bg-blue-600 w-48 rounded-2xl"
        >
          Return to Main
        </Button>
        <Button
          onClick={() => handleNav("journeys")}
          className="bg-blue-700 hover:bg-blue-600 w-48 rounded-2xl"
        >
          View My Journeys
        </Button>
        <Button
          onClick={() => handleNav("improve")}
          className="bg-blue-700 hover:bg-blue-600 w-48 rounded-2xl"
        >
          Improve Journey
        </Button>
        <Button
          onClick={() => handleNav("last")}
          className="bg-blue-700 hover:bg-blue-600 w-48 rounded-2xl"
        >
          Revisit Last Journey
        </Button>
      </div>

      {/* ✅ Silent Autosave Indicator */}
      {isSaving && (
        <motion.div
          className="fixed bottom-6 right-6 bg-blue-900/60 px-4 py-2 rounded-xl text-sm text-blue-200"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
        >
          Feedback saved ✅
        </motion.div>
      )}
    </motion.div>
  );
};

export default FeedbackScreen_vFinalProtocol_Rev5_NavStable;
