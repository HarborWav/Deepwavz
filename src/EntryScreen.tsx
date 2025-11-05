// 🌊 DeepWavz Entry Screen — Dual Button Merge v14
// 🕓 Timestamp: Oct 29, 2025
// ✅ Based on Voice Context Merge v13
// ✅ Adds "Speak Your Journey" + "Begin Your Journey" buttons
// ✅ Prevents mic lock; instant skip to setup allowed
// ✅ Keeps merged-phrase speech logic & rotating prompts

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import videoFile from "./assets/motion2Fast_gentle_water_ripples.mp4";
import { interpretJourney } from "@/Foundations/interpretJourney";

const prompts = [
  "How are you feeling?",
  "How would you like to feel?",
  "Where are you — or where will you be?",
  "What are you doing?",
  "How long is your journey?",
];

const EntryScreen: React.FC = () => {
  const navigate = useNavigate();
  const [fadingOut, setFadingOut] = useState(false);
  const [listening, setListening] = useState(false);
  const [promptIndex, setPromptIndex] = useState(-1);
  const lastResultRef = useRef<string>("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const journeyRef = useRef<Record<string, any>>({});

  // 🌀 Rotate prompts every 3s once active
  const showPrompts = () => {
    setPromptIndex(0);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      if (i < prompts.length) setPromptIndex(i);
      else clearInterval(interval);
    }, 3000);
  };

  // 🎤 Initialize speech recognition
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
    recognitionRef.current = recog;

    let silenceTimer: any = null;

    recog.onresult = (event: SpeechRecognitionEvent) => {
      const spoken = event.results[event.results.length - 1][0].transcript.trim();
      if (spoken === lastResultRef.current) return; // avoid duplicate
      lastResultRef.current = spoken;

      console.log("🎙️ Transcript:", spoken);
      const newJourney = interpretJourney(spoken);
      journeyRef.current = { ...journeyRef.current, ...newJourney };
      localStorage.setItem("dw_current_journey", JSON.stringify(journeyRef.current));

      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => {
        console.log("🕓 Silence detected — stopping recognition...");
        recog.stop();
      }, 5000);
    };

    recog.onend = () => {
      console.log("🎤 Recognition ended — proceeding to setup.");
      setListening(false);
      setTimeout(() => setFadingOut(true), 800);
    };

    recog.onerror = (err: any) => {
      console.error("🎙️ Speech error:", err);
      setListening(false);
      navigate("/journey-setup");
    };

    recog.start();
    setListening(true);
    showPrompts();
    console.log("🎤 Listening started...");
  };

  // ⏳ Fade out to setup
  useEffect(() => {
    if (fadingOut) {
      const timer = setTimeout(() => navigate("/journey-setup"), 1000);
      return () => clearTimeout(timer);
    }
  }, [fadingOut, navigate]);

  // 🚀 Skip to setup manually
  const handleBegin = () => {
    if (recognitionRef.current && listening) {
      recognitionRef.current.stop();
      setListening(false);
    }
    setFadingOut(true);
  };

  return (
    <AnimatePresence mode="wait">
      {!fadingOut && (
        <motion.div
          className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.0 }}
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

          {/* ✨ Content */}
          <motion.div
            className="relative z-20 text-center px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl font-semibold text-blue-100 mb-6 drop-shadow-lg">
              DeepWavz
            </h1>

            {/* 🎤 Status */}
            <p className="text-2xl text-blue-200 mb-8">
              {listening ? "Listening... Speak naturally." : "Begin your journey below"}
            </p>

            {/* 🧭 Prompts */}
            {promptIndex >= 0 && listening && (
              <motion.p
                key={promptIndex}
                className="text-lg text-blue-100/90 mt-2 px-6 max-w-md mx-auto bg-black/40 rounded-2xl py-3 shadow-lg backdrop-blur-sm"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              >
                {prompts[promptIndex]}
              </motion.p>
            )}

            {/* 🚀 Dual Buttons */}
            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-10">
              <button
                onClick={initSpeech}
                disabled={listening}
                className={`px-6 py-3 rounded-full text-lg font-medium transition shadow-lg ${
                  listening
                    ? "bg-blue-900/40 text-blue-300 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white"
                }`}
              >
                🎤 Speak Your Journey
              </button>

              <button
                onClick={handleBegin}
                className="px-6 py-3 rounded-full text-lg font-medium text-white bg-gradient-to-r from-amber-600 to-yellow-500 hover:from-amber-700 hover:to-yellow-600 shadow-lg transition"
              >
                🚀 Begin Your Journey
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EntryScreen;
