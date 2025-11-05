// 🌊 DeepWavz Entry Screen — VoiceGuidedWave_v9
// 🕓 Timestamp: Oct 28, 2025 — 9:10 PM Central
// ✅ Shows visible scrolling prompts (always on top of video)
// ✅ Prevents early fade-out (requires valid transcript)
// ✅ Re-initializes mic if browser cuts off early
// ✅ Allows 15s of speaking, even with short pauses
// -------------------------------------------------------------

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import videoFile from "./assets/motion2Fast_gentle_water_ripples.mp4";
import { interpretJourney } from "@/Foundations/interpretJourney";

const prompts = [
  "Tell me the journey you want to take...",
  "How do you feel?",
  "How do you want to feel?",
  "Where are you or will you be?",
  "How long do you have?",
];

const EntryScreen: React.FC = () => {
  const navigate = useNavigate();
  const [fadingOut, setFadingOut] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [activePrompt, setActivePrompt] = useState(0);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const totalListenTime = useRef(0);
  const listenStartTime = useRef<number | null>(null);
  const silenceTimer = useRef<NodeJS.Timeout | null>(null);
  const [hasValidSpeech, setHasValidSpeech] = useState(false);

  // 🔁 Rotate prompts slowly
  useEffect(() => {
    const interval = setInterval(() => {
      setActivePrompt((prev) => (prev + 1) % prompts.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // 🎤 Initialize speech recognition
  const initSpeech = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      navigate("/journey-setup");
      return;
    }

    const recog: SpeechRecognition = new SpeechRecognition();
    recog.lang = "en-US";
    recog.continuous = false;
    recog.interimResults = false;

    listenStartTime.current = Date.now();
    recog.start();
    recognitionRef.current = recog;
    setListening(true);
    console.log("🎤 Listening started...");

    recog.onresult = (event: SpeechRecognitionEvent) => {
      const spoken = event.results[event.results.length - 1][0].transcript.trim();
      console.log("🎙️ Transcript:", spoken);
      if (spoken.length > 3) setHasValidSpeech(true);
      setTranscript((prev) => (prev ? prev + " " + spoken : spoken));

      const journey = interpretJourney(spoken);
      localStorage.setItem("dw_current_journey", JSON.stringify(journey));

      // Reset silence timer
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      silenceTimer.current = setTimeout(() => {
        console.log("🕓 Silence detected — stopping recognition...");
        recog.stop();
      }, 15000);
    };

    recog.onend = () => {
      totalListenTime.current += listenStartTime.current
        ? (Date.now() - listenStartTime.current) / 1000
        : 0;

      console.log(`🕓 Recognition ended (total ${totalListenTime.current}s)`);

      // 🔁 Restart mic if user spoke < 12s total and hasn’t finished yet
      if (totalListenTime.current < 12 && !fadingOut) {
        console.log("🔁 Restarting mic to extend session...");
        initSpeech();
        return;
      }

      // ✅ Only fade out if we got meaningful input
      if (hasValidSpeech) {
        console.log("✅ Valid speech detected — transitioning...");
        setTimeout(() => setFadingOut(true), 1500);
      } else {
        console.log("⚠️ No meaningful input, navigating manually.");
        navigate("/journey-setup");
      }
    };

    recog.onerror = (err: any) => {
      console.error("🎙️ Speech error:", err);
      setListening(false);
      navigate("/journey-setup");
    };
  };

  // ⏳ Fade navigation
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

          {/* 🌌 Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70 z-10" />

          {/* ✨ Text + Logo */}
          <div className="relative z-30 text-center select-none pointer-events-none px-4">
            <h1 className="text-5xl font-semibold text-blue-100 mb-8 drop-shadow-lg">
              DeepWavz
            </h1>

            {/* 🌊 Animated prompts */}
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

            <p
              className={`text-xl ${
                listening ? "text-blue-400 animate-pulse" : "text-blue-200"
              }`}
            >
              {listening ? "Listening..." : "Tap & Speak Your Journey"}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EntryScreen;
