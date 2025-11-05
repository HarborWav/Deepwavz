// 🌊 DeepWavz Entry Screen — VoiceGuidedWave_v8
// 🕓 Timestamp: Oct 28, 2025 — 8:05 PM Central
// ✅ Prompts now visible above video (z-index fix)
// ✅ Extended silence detection (15s)
// ✅ Slower 6s prompt wave timing
// ✅ Fade waits for recognition end — smoother UX

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import videoFile from "./assets/motion2Fast_gentle_water_ripples.mp4";
import { interpretJourney } from "@/Foundations/interpretJourney";

const prompts = [
  "Tell me the journey you want to take...",
  "How do you feel?",
  "How do you want to feel?",
  "Where are you or will you be?",
];

const EntryScreen: React.FC = () => {
  const navigate = useNavigate();
  const [fadingOut, setFadingOut] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [activePrompt, setActivePrompt] = useState(0);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [silenceTimer, setSilenceTimer] = useState<NodeJS.Timeout | null>(null);

  // 🔁 Rotate prompts gently
  useEffect(() => {
    const interval = setInterval(() => {
      setActivePrompt((prev) => (prev + 1) % prompts.length);
    }, 6000); // slower, 6s per line
    return () => clearInterval(interval);
  }, []);

  // 🎤 Initialize mic
  const initSpeech = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      navigate("/journey-setup");
      return;
    }

    const recog = new SpeechRecognition();
    recog.lang = "en-US";
    recog.continuous = true;
    recog.interimResults = false;

    recog.onresult = (event: SpeechRecognitionEvent) => {
      const spoken = event.results[event.results.length - 1][0].transcript;
      console.log("🎙️ Transcript:", spoken);
      setTranscript(spoken);

      const journey = interpretJourney(spoken);
      localStorage.setItem("dw_current_journey", JSON.stringify(journey));

      // 🕓 Reset silence timer
      if (silenceTimer) clearTimeout(silenceTimer);
      const timer = setTimeout(() => {
        console.log("🕓 Silence detected — stopping recognition...");
        recog.stop();
      }, 15000); // 15s of silence allowed
      setSilenceTimer(timer);
    };

    recog.onend = () => {
      console.log("🕓 Speech ended, preparing to fade...");
      setTimeout(() => setFadingOut(true), 2000);
    };

    recog.onerror = (err: any) => {
      console.error("🎙️ Speech error:", err);
      setListening(false);
      navigate("/journey-setup");
    };

    setRecognition(recog);
    recog.start();
    setListening(true);
    console.log("🎤 Listening...");
  };

  // ⏳ Fade transition
  useEffect(() => {
    if (fadingOut) {
      const timer = setTimeout(() => navigate("/journey-setup"), 1200);
      return () => clearTimeout(timer);
    }
  }, [fadingOut, navigate]);

  const handleTap = () => {
    if (listening) return;
    initSpeech();
  };

  return (
    <AnimatePresence mode="wait">
      {!fadingOut && (
        <motion.div
          className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          onClick={handleTap}
        >
          {/* 🎬 Background Video */}
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover z-0"
          >
            <source src={videoFile} type="video/mp4" />
          </video>

          {/* 🌌 Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70 z-10" />

          {/* ✨ Text + Logo Layer (above video) */}
          <div className="relative z-20 text-center select-none cursor-pointer px-4">
            <h1 className="text-5xl font-semibold text-blue-100 mb-8 drop-shadow-lg">
              DeepWavz
            </h1>

            {/* 🌊 Floating prompts under logo */}
            <motion.p
              key={activePrompt}
              className="text-2xl text-blue-200 italic drop-shadow-lg mb-10"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 1.2 }}
            >
              {prompts[activePrompt]}
            </motion.p>

            {/* 🎤 Listening or Tap text */}
            <p className="text-xl text-blue-300 animate-pulse">
              {listening ? "Listening..." : "Tap & Speak"}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EntryScreen;
