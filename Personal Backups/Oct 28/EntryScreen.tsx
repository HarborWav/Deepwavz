// 🌊 DeepWavz Entry Screen — FadeNavStable Rev5.3
// 🕓 Timestamp: Oct 17, 2025 — 11:22 AM Central
// ✅ Fix: Ensures navigation executes even after fade-out transition

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import videoFile from "./assets/motion2Fast_gentle_water_ripples.mp4";

const EntryScreen: React.FC = () => {
  const navigate = useNavigate();
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (fadingOut) {
      const timer = setTimeout(() => {
        navigate("/journey-setup");
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [fadingOut, navigate]);

  const handleTap = () => {
    setFadingOut(true);
  };

  return (
    <AnimatePresence mode="wait">
      {!fadingOut && (
        <motion.div
          className="relative flex items-center justify-center min-h-screen overflow-hidden bg-black"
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
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src={videoFile} type="video/mp4" />
          </video>

          {/* 🌌 Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />

          {/* ✨ DeepWavz Logo + Tap Text */}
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
              Tap to Begin
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EntryScreen;
