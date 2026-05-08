/* 🌊 DeepWavz Entry Screen — LEVEL 1 (Mode Select)
   🕓 Restored: Dec 6, 2025 — Huber Protocol (Restored Original Sizing)
   --------------------------------------------------------------------------
   Restored sizing to match original November Entry Screen:
     • text-5xl → text-3xl
     • text-2xl → text-base
     • text-lg → text-base
     • px-6/py-3 → px-4/py-2
     • mt-10 → mt-6
     • mb-8 → mb-4
   Layout container + isolation preserved.
   No other screens affected.
   -------------------------------------------------------------------------- */

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import videoFile from "../assets/motion2Fast_gentle_water_ripples.mp4";

import { setJourneyMode } from "@/Foundations/journeyMode";
import {
  startSpotifyLogin,
  hasValidSpotifyAccessToken,
} from "@/Integrations/spotifyAuth_PKCE";

const EntryScreen: React.FC = () => {
  const navigate = useNavigate();
  const [fadingOut, setFadingOut] = useState(false);

  const goToLevel2 = () => {
    setFadingOut(true);
    setTimeout(() => navigate("/entry-journey"), 700);
  };

  const handleChooseLocal = () => {
    console.log("🌊 Entry Level1: My Library selected");

    // 🌊 NEW — store local mode
    localStorage.setItem("dw_source_mode", "local");

    setJourneyMode("local");
    goToLevel2();
  };

  const handleChooseStreaming = async () => {
    console.log("🌊 Entry Level1: Streaming selected");

    // 🌊 NEW — store Spotify mode
    localStorage.setItem("dw_source_mode", "spotify");

    const hasToken = await hasValidSpotifyAccessToken();
    console.log("🌊 hasValidSpotifyAccessToken =", hasToken);

    if (hasToken) {
      // ✅ FIX: use "spotify", NOT "streaming"
      setJourneyMode("spotify");
      goToLevel2();
      return;
    }

    // No token yet → PKCE login flow
    // ✅ FIX: use "spotify", NOT "streaming"
    setJourneyMode("spotify");
    startSpotifyLogin("deepwavz_login");
  };
  return (
    <AnimatePresence mode="wait">
      {!fadingOut && (
        <motion.div
          className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-black isolate"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.0 }}
        >
          {/* Background video */}
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-contain md:object-cover"
          >
            <source src={videoFile} type="video/mp4" />
          </video>

          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />

          {/* MAIN CONTENT — SAFE + RESTORED */}
<motion.div className="relative z-20 flex flex-col items-center text-center mt-20">

  {/* Title (moves WITH button now) */}
  <p className="text-base md:text-lg text-blue-200 mb-6">
    Choose your music source
  </p>

  {/* Button — centered in the curve */}
  <div className="flex justify-center">
    <button
      onClick={() => {
        localStorage.setItem("dw_source_mode", "spotify");
        handleChooseStreaming();
      }}
      className="
        px-5 py-2
        rounded-full
        text-sm font-medium text-cyan-200

        bg-white/[0.04]
        backdrop-blur-lg
        border border-cyan-300/30

        shadow-[0_0_10px_rgba(34,211,238,0.35)]
        hover:shadow-[0_0_18px_rgba(34,211,238,0.6)]
        hover:border-cyan-200/60
        hover:bg-white/[0.08]

        transition-all duration-300
        flex items-center gap-2
        whitespace-nowrap
      "
    >
      <span className="text-green-300">🎧</span>
      <span className="tracking-wide">Stream with Spotify</span>
    </button>
  </div>

  {/* Instruction — closer, cleaner */}
  <p className="mt-5 text-sm text-blue-100/70 max-w-md mx-auto leading-relaxed">
    You’ll compose your course next.
  </p>

</motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EntryScreen;

/* 🌊 End of EntryScreen LEVEL 1 — Restored to original sizing (Huber Protocol) */
