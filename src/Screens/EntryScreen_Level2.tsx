import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import videoFile from "../assets/motion2Fast_gentle_water_ripples.mp4";
import fullSail from "../assets/emotions/full_sail.png";

import { interpretJourney } from "@/Foundations/interpretJourney";
import { getJourneyMode, setJourneyMode } from "@/Foundations/journeyMode";
import {
  startSpotifyLogin,
  hasValidSpotifyAccessToken,
} from "@/Integrations/spotifyAuth_PKCE";
import { EMOTION_OPTIONS, EMOTION_MAP } from "@/Foundations/emotionOptions";
import { adaptVoiceInput } from "@/utils/voiceAdapter";
import captainJax from "../assets/emotions/captainjax.png";


const EntryScreen_Level2: React.FC = () => {
  const navigate = useNavigate();

  // ─────────────────────────────────────────────
  // 🌊 BLOCK 1 — ENTRY INIT (SPOTIFY MODE)
  // ─────────────────────────────────────────────
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    console.log("🌊 Entry merged: Spotify mode init");

    localStorage.setItem("dw_source_mode", "spotify");
    setJourneyMode("spotify");

    const hasToken = hasValidSpotifyAccessToken();
    console.log("🌊 hasValidSpotifyAccessToken =", hasToken);

    if (!hasToken) {
      console.log("🌊 Starting Spotify login");
      startSpotifyLogin("deepwavz_login");
    }
  }, []);

  // ─────────────────────────────────────────────
  // 🎛 BLOCK 2 — UI STATE
  // ─────────────────────────────────────────────
  const [fadingOut, setFadingOut] = useState(false);
  const [listening, setListening] = useState(false);
const [showGuide, setShowGuide] = useState(false);
const [showNextStep, setShowNextStep] = useState(false);
const [voiceStart, setVoiceStart] = useState<string | null>(null);
const [voiceEnd, setVoiceEnd] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const lastResultRef = useRef<string>("");

// ─────────────────────────────────────────────
// 🎤 BLOCK 3 — INIT SPEECH (CORE ENGINE)
// ─────────────────────────────────────────────
console.log("🔥 BLOCK 3 RUNNING");

const initSpeech = async () => {
  console.log("%c🎤 INIT RECORD (MediaRecorder)", "color: cyan");

  // 🔵 RESET UI STATE BEFORE NEW SPEECH SESSION
  setShowNextStep(false);
  setVoiceStart(null);
  setVoiceEnd(null);

  if ((recognitionRef as any).current) {
    try {
      (recognitionRef as any).current.stop();
    } catch {}

    (recognitionRef as any).current = null;
  }

  let stream: MediaStream;

  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    console.error("❌ Mic permission denied", err);
    alert("Microphone access is required.");
    return;
  }

  const recorder = new MediaRecorder(stream);
  (recognitionRef as any).current = recorder;

  const chunks: BlobPart[] = [];

  let silenceTimer: any = null;
  let maxTimer: any = null;

  function stopRecording() {
    try {
      recorder.stop();
    } catch {}

    setListening(false);

    if (silenceTimer) clearTimeout(silenceTimer);
    if (maxTimer) clearTimeout(maxTimer);

    stream.getTracks().forEach((t) => t.stop());
  }

  const resetSilenceTimer = () => {
    if (silenceTimer) clearTimeout(silenceTimer);

    silenceTimer = setTimeout(() => {
      console.log("⏱ Silence detected — stopping");
      stopRecording();
    }, 8000);
  };

  recorder.onstart = () => {
    console.log("🟢 Recording STARTED");

    setListening(true);

    maxTimer = setTimeout(() => {
      console.log("⏱ Max duration reached");
      stopRecording();
    }, 12000);

    resetSilenceTimer();
  };

 recorder.ondataavailable = (e: BlobEvent) => {
  
  if (e.data && e.data.size > 0) {
    chunks.push(e.data);
    resetSilenceTimer();
  }
};

 recorder.onstop = async () => {
  console.log("🏁 Recording STOPPED");

  const audioBlob = new Blob(chunks, { type: "audio/wav" });
  console.log("🎙 final blob:", audioBlob.size, audioBlob.type, "chunks:", chunks.length);

  try {
    const form = new FormData();
    form.append("file", audioBlob, "speech.webm");

    const res = await fetch("/api/transcribe", {
      method: "POST",
      body: form,
    });
      if (!res.ok) throw new Error("Transcribe failed");

      const data = await res.json();
      const text = (data?.text || "").trim();

      console.log("🎙 TRANSCRIBED:", text);

      if (!text) {
        alert("Didn't catch that. Please try again.");
        return;
      }

      let clean = adaptVoiceInput(text);

      localStorage.setItem("dw_force_reset", "1");
      localStorage.removeItem("dw_current_journey");

    let parsed = interpretJourney(clean) as ReturnType<typeof interpretJourney> & {
  discovery?: number;
  isVoice?: boolean;
};
      console.log("🧠 PARSED RESULT:", parsed);

      parsed.environment = "Neutral";
      parsed.activity = "Neutral";

      const normalize = (s: string) =>
        (s || "").toLowerCase().replace(/[^a-z]/g, "");

      const input = normalize(clean);

      const matches = EMOTION_OPTIONS.filter((opt) => {
        const terms = [
          opt.id,
          opt.label,
          ...(opt.aliases || []),
        ].map(normalize);

        return terms.some((term) => input.includes(term));
      });

      if (matches.length === 0) {
        console.log("❌ Speech parse failed — not advancing");
        return;
      }

      if (matches.length === 1) {
        parsed.currentMood = matches[0].id;
        parsed.desiredMood = matches[0].id;

        setVoiceStart(matches[0].id);
        setVoiceEnd(matches[0].id);

      } else {
        parsed.currentMood = matches[0].id;
        parsed.desiredMood = matches[1].id;

        setVoiceStart(matches[0].id);
        setVoiceEnd(matches[1].id);
      }

      const durationMatch = clean.match(
        /(\d+)[- ]?(minute|minutes)?\s*duration/
      );

      const discoveryMatch = clean.match(
        /(\d+)[- ]?(minute|minutes)?\s*discover/
      );

      const nums = (clean.match(/\d+/g) || []).map((n) => Number(n));

      let finalNums = nums;

      if (nums.length >= 2) {
        const combined: number[] = [];

        for (let i = 0; i < nums.length; i++) {
          if (nums[i] % 10 === 0 && nums[i + 1] === 5) {
            combined.push(nums[i] + 5);
            i++;
          } else {
            combined.push(nums[i]);
          }
        }

        finalNums = combined;
      }

      if (durationMatch) {
        parsed.duration = parseInt(durationMatch[1], 10);
      }

      if (discoveryMatch) {
        parsed.discovery = parseInt(discoveryMatch[1], 10);
      }

      if (!durationMatch || !discoveryMatch) {
        if (!durationMatch && finalNums.length >= 1) {
          parsed.duration = finalNums[0];
        }

        if (!discoveryMatch && finalNums.length >= 2) {
          parsed.discovery = Math.min(
            100,
            Math.max(0, finalNums[1])
          );
        }
      }

      parsed.isVoice = true;

      localStorage.setItem(
        "dw_current_journey",
        JSON.stringify(parsed)
      );

      console.log(
        "%c🚨 FINAL SAVE OBJECT",
        "color: red; font-size: 16px;",
        parsed
      );

      setShowNextStep(true);

      const isLite = window.innerWidth < 768;

      const mode = localStorage.getItem("dw_mode");

      if (mode === "lite") {
        setTimeout(() => {
          setFadingOut(true);
        }, 5000);
      }

      if (mode === "mac") {
        setTimeout(() => {
          navigate("/journey-setup");
        }, 1100);
      }

    } catch (err) {
      console.error("❌ Transcription error:", err);
      alert("Voice processing failed. Please try again.");
    }
  };

  recorder.onerror = (e: any) => {
    console.warn("⚠️ Recorder error:", e?.error || e);

    setListening(false);

    if (silenceTimer) clearTimeout(silenceTimer);
    if (maxTimer) clearTimeout(maxTimer);

    stream.getTracks().forEach((t) => t.stop());
  };

  try {
    recorder.start();
  } catch (err) {
    console.error("❌ Failed to start recorder", err);
  }
};

// ─────────────────────────────────────────────
// 🔁 BLOCK 4 — FADE + NAVIGATION CONTROL
// ─────────────────────────────────────────────
useEffect(() => {
  if (fadingOut) {
    if (!getJourneyMode()) {
      console.warn("⚠️ journeyMode missing at fade-out — defaulting to local");
      setJourneyMode("local");
    }

    const t = setTimeout(() => navigate("/journey-setup"), 700);
    return () => clearTimeout(t);
  }
}, [fadingOut]);

// ─────────────────────────────────────────────
// ▶️ BLOCK 5 — BEGIN BUTTON HANDLER
// ─────────────────────────────────────────────
const handleBegin = () => {
  console.log("⏩ Begin Journey pressed");

  localStorage.setItem("dw_force_reset", "1");
  localStorage.removeItem("dw_current_journey");

  // 🔵 NEW — preserve manual/speech mood selections
  if (voiceStart || voiceEnd) {
    try {
      const existing =
        JSON.parse(localStorage.getItem("dw_current_journey") || "{}");

      const updatedJourney = {
        ...existing,
        currentMood: voiceStart || existing.currentMood || null,
        desiredMood: voiceEnd || existing.desiredMood || null,
        startMood: voiceStart || existing.startMood || null,
        endMood: voiceEnd || existing.endMood || null,
      };

      localStorage.setItem(
        "dw_current_journey",
        JSON.stringify(updatedJourney)
      );

      console.log("🌊 Saved manual/speech journey moods", {
        start: voiceStart,
        end: voiceEnd,
      });

    } catch (err) {
      console.warn("⚠️ Failed saving journey moods", err);
    }
  }

  if (recognitionRef.current && listening)
    try {
      recognitionRef.current.stop();
    } catch {}

  const mode = getJourneyMode();

  if (!mode) {
    console.warn(
      "⚠️ journeyMode missing — but NOT defaulting to local. Awaiting user choice."
    );
  }

  setFadingOut(true);
};

// ─────────────────────────────────────────────
// 🎨 BLOCK 6 — UI RENDER
// ─────────────────────────────────────────────
return (
  <AnimatePresence mode="wait">
    {!fadingOut && (
      <motion.div
        className="relative flex flex-col items-center justify-between min-h-screen overflow-hidden bg-black px-6 py-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.0 }}
      >

        {/* 🌊 STATIC BACKGROUND (replaces video) */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-blue-900/40 to-black" />

        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />

        {/* 🧭 Captain Guide Toggle */}
        <button
          onClick={() => setShowGuide(!showGuide)}
          className="absolute top-6 right-6 z-30 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full p-3 transition"
        >
          <span className="text-amber-300 text-xl">⎈</span>
        </button>

        {/* 🌑 Overlay */}
        {showGuide && (
          <div
            onClick={() => setShowGuide(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm z-20"
          />
        )}

{/* 🧭 Guide Content */}
<div className="relative z-20 w-full flex flex-col px-3 md:px-6 text-center">

  {/* 🔵 DEEPWAVZ HEADER — STRONG NEON */}
  <div className="w-full flex justify-center pt-2 pb-1">
    <div className="relative flex flex-col items-center">

      <div className="absolute w-48 h-20 bg-blue-500/40 blur-3xl rounded-full" />

      <div className="relative flex flex-col items-center">

        <div className="text-2xl md:text-3xl font-bold tracking-widest text-cyan-300
          drop-shadow-[0_0_8px_rgba(34,211,238,0.9)]
          drop-shadow-[0_0_20px_rgba(59,130,246,0.9)]
          drop-shadow-[0_0_40px_rgba(37,99,235,0.8)]">
          DEEPWAVZ
        </div>

        <div className="mt-1 text-xs md:text-sm tracking-[0.25em] text-cyan-200/80
          drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]">
          COMPOSITION
        </div>

      </div>

      <div className="mt-2 w-28 h-[3px] rounded-full
        bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-500
        shadow-[0_0_10px_rgba(59,130,246,0.8)]" />

    </div>
  </div>

  {/* 🌊 GRID */}
<div className="max-w-xl w-full mx-auto mt-1">

  <div className="grid grid-cols-3 items-center gap-y-2 md:gap-y-4">

    {/* HEADERS */}
    <div className="text-right pr-2 md:pr-4">
      <div className="text-xs md:text-base text-blue-300 font-semibold">
        Start with
      </div>

      <div className="text-[10px] md:text-sm text-blue-200">
        First State
      </div>
    </div>

    <div />

    <div className="text-left pl-2 md:pl-4">
      <div className="text-xs md:text-base text-amber-300 font-semibold">
        End with
      </div>

      <div className="text-[10px] md:text-sm text-amber-200">
        Final State
      </div>
    </div>

    {/* ROWS */}
    {EMOTION_OPTIONS.map((opt) => {
      const normalize = (s: string) =>
        (s || "").toLowerCase().replace(/[^a-z]/g, "");

      const isStart = normalize(opt.id) === normalize(voiceStart || "");
      const isEnd = normalize(opt.id) === normalize(voiceEnd || "");

      return (
        <React.Fragment key={opt.id}>

          {/* START SIDE */}
          <div
            onClick={() => setVoiceStart(opt.id)}
            className="flex flex-col items-end pr-2 md:pr-4 leading-tight cursor-pointer select-none"
          >
            <div
              className={`text-xs md:text-base ${
                isStart
                  ? "text-blue-300 font-bold"
                  : "text-white/80 font-semibold hover:text-blue-200"
              }`}
            >
              {opt.label}
            </div>

            <div
              className={`text-sm md:text-base ${
                isStart
                  ? "text-blue-200 font-semibold"
                  : "text-blue-200/70 hover:text-blue-200"
              }`}
            >
              {opt.descriptor}
            </div>
          </div>

          {/* CENTER ICON */}
          <div className="flex justify-center py-[2px]">
            <div
              className={`w-14 h-14 md:w-20 md:h-20 rounded-full flex items-center justify-center overflow-hidden transition-all duration-300 ${
                isStart
                  ? "bg-blue-500/60 ring-2 md:ring-4 ring-blue-200 shadow-[0_0_40px_rgba(59,130,246,1)] scale-105 md:scale-125"
                  : isEnd
                  ? "bg-amber-400/60 ring-2 md:ring-4 ring-amber-200 shadow-[0_0_40px_rgba(251,191,36,1)] scale-105 md:scale-125"
                  : "bg-white/10 ring-1 ring-white/30 shadow-[0_0_25px_rgba(59,130,246,0.7)]"
              }`}
            >
              <img
                src={opt.icon}
                className={`w-full h-full object-cover brightness-125 contrast-125 saturate-110 ${
                  opt.id === "ChoppyWaters"
                    ? "scale-[0.78]"
                    : "scale-95"
                }`}
              />
            </div>
          </div>

          {/* END SIDE */}
          <div
            onClick={() => setVoiceEnd(opt.id)}
            className="flex flex-col items-start pl-2 md:pl-4 leading-tight cursor-pointer select-none"
          >
            <div
              className={`text-xs md:text-base ${
                isEnd
                  ? "text-amber-300 font-bold"
                  : "text-white/80 font-semibold hover:text-amber-200"
              }`}
            >
              {opt.label}
            </div>

            <div
              className={`text-sm md:text-base ${
                isEnd
                  ? "text-amber-200 font-semibold"
                  : "text-blue-200/70 hover:text-amber-200"
              }`}
            >
              {opt.descriptor}
            </div>
          </div>

        </React.Fragment>
      );
    })}
  </div>

</div>

</div>

{/* MAIN CONTENT */}
<motion.div
  className="relative z-20 w-full flex flex-col items-center px-6 pt-1 pb-1 pointer-events-none"
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.7 }}
>
  <p className="text-base md:text-lg text-blue-200 mb-1">
    {listening ? "Listening…" : ""}
  </p>
</motion.div>

{/* BUTTONS */}
<div className="w-full flex justify-center gap-3 md:gap-4 pb-10 md:pb-6 px-3 max-w-md mx-auto z-40 pointer-events-none">

  {!showNextStep ? (
    <>
      <button
        onClick={initSpeech}
        className="pointer-events-auto px-4 md:px-6 py-2 rounded-full text-sm md:text-base font-medium
          bg-white/5 text-cyan-300 hover:bg-white/10 backdrop-blur-md shadow-md transition
          min-w-[150px] md:min-w-[200px]"
      >
        <span className="flex items-center justify-center gap-2 md:gap-3">
          <img
            src={captainJax}
            className="w-10 md:w-10 object-contain"
          />

          <span className="whitespace-nowrap text-sm md:text-base">
            Speak Journey
          </span>
        </span>
      </button>

      <button
        onClick={handleBegin}
        className="pointer-events-auto px-4 md:px-6 py-2 rounded-full text-sm md:text-base font-medium
          bg-white/5 text-amber-300 hover:bg-white/10 backdrop-blur-md shadow-md transition
          min-w-[150px] md:min-w-[200px]"
      >
        <span className="flex items-center justify-center gap-2 whitespace-nowrap">
          <img
            src={fullSail}
            className="w-10 md:w-10 object-contain"
          />

          <span className="text-sm md:text-base">
            Begin Journey
          </span>
        </span>
      </button>
    </>
  ) : (
    <>
      <button
        onClick={() => setFadingOut(true)}
        className="pointer-events-auto px-4 md:px-6 py-2 rounded-full text-sm md:text-base font-medium
          bg-green-500/80 text-white hover:bg-green-400 backdrop-blur-md shadow-lg transition
          min-w-[150px] md:min-w-[200px]"
      >
        ▶ Speak Again
      </button>

      <button
        onClick={() => setFadingOut(true)}
        className="pointer-events-auto px-4 md:px-6 py-2 rounded-full text-sm md:text-base font-medium
          bg-amber-400/80 text-black hover:bg-amber-300 backdrop-blur-md shadow-lg transition
          min-w-[150px] md:min-w-[200px]"
      >
        ✏ Edit Journey
      </button>
    </>
  )}

</div>

</motion.div>
)}
</AnimatePresence>
);
};

export default EntryScreen_Level2;