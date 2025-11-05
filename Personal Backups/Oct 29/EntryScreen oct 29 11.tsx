// 🌊 DeepWavz Entry Screen — Final Sync + Long Listen Build (Back-End Timing Fix)
// 🕓 Timestamp: Oct 28, 2025 — 11:05 PM Central
// ✅ Keeps mic open for natural pauses (6s grace) — NO early cut-off
// ✅ Caps post-stop delay: fade starts on onend or after 1.5s watchdog
// ✅ Ensures latest journey transfers to DeepWavz screen
// ⚡ Transition timing optimized without reducing front-end listen time

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import videoFile from "./assets/motion2Fast_gentle_water_ripples.mp4";
import { interpretJourney } from "@/Foundations/interpretJourney";

const EntryScreen: React.FC = () => {
  const navigate = useNavigate();
  const [fadingOut, setFadingOut] = useState(false);
  const [listening, setListening] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [idleTimer, setIdleTimer] = useState<NodeJS.Timeout | null>(null);
  const [latestTranscript, setLatestTranscript] = useState("");

  // ⏱️ New: post-stop watchdog + single-fire guard
  const [watchdogTimer, setWatchdogTimer] = useState<NodeJS.Timeout | null>(null);
  const [transitioned, setTransitioned] = useState(false);

  const triggerFadeOnce = (delayMs = 200) => {
    if (transitioned) return;
    setTransitioned(true);
    setTimeout(() => setFadingOut(true), delayMs);
  };

  const stopRecognition = () => {
    if (recognition) recognition.stop();
    setListening(false);
    if (idleTimer) clearTimeout(idleTimer);
    console.log("🕓 Silence detected — stopping recognition...");

    // 🛡️ Do NOT fade here (preserves full 6s front-end grace).
    // Instead, cap back-end wait with a watchdog in case Chrome delays onend.
    if (watchdogTimer) clearTimeout(watchdogTimer);
    const wd = setTimeout(() => {
      console.log("⏰ Watchdog fired — forcing fade (onend delayed).");
      triggerFadeOnce(0);
    }, 1500); // cap the post-stop delay to ~1.5s if onend is slow
    setWatchdogTimer(wd);
  };

  // 🎤 Initialize speech recognition (continuous listening + sync)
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
      const spoken = event.results[event.results.length - 1][0].transcript.trim();
      console.log("🎙️ Transcript:", spoken);
      setLatestTranscript(spoken);

      // 🕓 Reset silence timer (full 6s grace kept)
      if (idleTimer) clearTimeout(idleTimer);
      const timer = setTimeout(stopRecognition, 6000);
      setIdleTimer(timer);

      // 🌕 Interpret and save
      const journey = interpretJourney(spoken);
      localStorage.setItem("dw_current_journey", JSON.stringify(journey));
    };

    recog.onend = () => {
      console.log("🎤 Recognition ended, ensuring data persisted...");
      const saved = localStorage.getItem("dw_current_journey");
      if (saved) {
        console.log("🧭 Transferring journey:", JSON.parse(saved));
      }
      // Clear watchdog if it’s waiting, then fade normally
      if (watchdogTimer) clearTimeout(watchdogTimer);
      triggerFadeOnce(200);
    };

    recog.onerror = (err: any) => {
      console.error("🎙️ Speech error:", err);
      stopRecognition();
      navigate("/journey-setup");
    };

    setRecognition(recog);
    recog.start();
    setListening(true);
    console.log("🎤 Listening...");
  };

  // ⚡ Faster fade-out → navigation (unchanged visuals, just quicker)
  useEffect(() => {
    if (fadingOut) {
      const timer = setTimeout(() => {
        navigate("/journey-setup");
      }, 400); // kept from prior optimization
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
          className="relative flex items-center justify-center min-h-screen overflow-hidden bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }} // faster fade (was 1.2 s)
          onClick={handleTap}
        >
          {/* 🎬 Background Video */}
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src={videoFile} type="video/mp4" />
          </video>

          {/* 🌌 Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />

          {/* ✨ DeepWavz Logo + Mic Status */}
          <motion.div
            className="relative z-10 text-center select-none cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0 }}
          >
            <h1 className="text-5xl font-semibold text-blue-100 mb-6 drop-shadow-lg">
              DeepWavz
            </h1>
            <p className="text-2xl text-blue-200 animate-pulse">
              {listening ? "Listening..." : "Tap & Speak Your Journey"}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EntryScreen;
