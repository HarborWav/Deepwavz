// DeepwavzUI.tsx — Stable Mic Integration + Navigation Fix
// Foundation: Stable_NavBuild_Oct21_2025
// Update: Compact layout + Side-by-side buttons

import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PlaylistScreen_Test_clean from "../_test_builds/PlaylistScreen_Test_clean";

const moods = [
  "Happy","Sad","Excited","Calm","Relaxed","Anxious",
  "Focused","Tired","Motivated","Inspired","Neutral","Romantic"
];
const environments = [
  "Home","Office","Gym","Outdoors","In Bed","Car","Airport",
  "Beach","Cafe","Commute","Studio"
];
const activities = [
  "Meditating","Working Out","Walking","Reading","Cooking",
  "Studying","Relaxing","Sleeping","Running"
];
type SourceMode = "streaming" | "local";

export default function DeepwavzUI() {
  const navigate = useNavigate();

  // ----- State -----
  const [currentMood, setCurrentMood] = useState("Neutral");
  const [desiredMood, setDesiredMood] = useState("Calm");
  const [environment, setEnvironment] = useState("Home");
  const [activity, setActivity] = useState("Meditating");
  const [duration, setDuration] = useState(30);
  const [discovery, setDiscovery] = useState(50);
  const [sourceMode, setSourceMode] = useState<SourceMode>("streaming");
  const [screen, setScreen] = useState<"setup" | "playlist">("setup");

  // ----- Mic state -----
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<any>(null);
  const silenceTimer = useRef<NodeJS.Timeout | null>(null);
  const [paused, setPaused] = useState(false);

  // 🔈 Speech setup
  useEffect(() => {
    const SR =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      console.warn("SpeechRecognition not supported");
      return;
    }
    const r = new SR();
    r.continuous = true;
    r.interimResults = true;
    r.lang = "en-US";

    r.onstart = () => {
      console.log("🎤 Mic started");
      setListening(true);
    };
    r.onend = () => {
      console.log("🛑 Mic stopped");
      setListening(false);
    };
    r.onerror = (e: any) => console.error("Speech error:", e.error);

    r.onresult = (e: any) => {
      const text = Array.from(e.results)
        .map((res: any) => res[0]?.transcript ?? "")
        .join(" ");
      console.log("✅ Heard:", text);
      setTranscript(text);
      parseSpeech(text);
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      silenceTimer.current = setTimeout(() => r.stop(), 30000);
    };

    recognitionRef.current = r;
  }, []);

  const toggleMic = () => {
    const r = recognitionRef.current;
    if (!r) return;
    try {
      if (listening) {
        r.stop();
        console.log("🛑 Manual stop");
      } else {
        r.start();
        console.log("🎙️ Start listening");
      }
    } catch (err) {
      console.error("Speech start error:", err);
    }
  };

  // 🧠 Parser (Smart Reset)
  const parseSpeech = (text: string) => {
    if (paused) return;
    let t = text.toLowerCase().trim();
    t = t.replace(/sonora|hey sonora|ok sonora|please|can you|now|would you/g, "").trim();

    if (/\b(i('|’)ve )?changed my mind\b/.test(t) || /\bchange my mind\b/.test(t)) {
      console.log("🌀 Smart Reset Triggered — pausing parsing for 1s");
      setPaused(true);
      setTimeout(() => setPaused(false), 1000);
      return;
    }

    const curMatch = t.match(/\bi am\s+([a-z\s]+)\b/);
    if (curMatch) {
      const seg = curMatch[1];
      const mood = moods.find((m) => seg.includes(m.toLowerCase()));
      if (mood) setCurrentMood(mood);
    }

    const desMatch = t.match(
      /\b(i want to be|i want be|i’d like to be|make me|help me be|i need to be|want to feel)\s+([a-z\s]+)\b/
    );
    if (desMatch) {
      const seg = desMatch[2];
      const mood = moods.find((m) => seg.includes(m.toLowerCase()));
      if (mood) setDesiredMood(mood);
    }

    const env = environments.find((e) => t.includes(e.toLowerCase()));
    if (env) setEnvironment(env);

    const act = activities.find((a) => t.includes(a.toLowerCase()));
    if (act) setActivity(act);
  };

  const handleContinue = () => {
    setScreen("playlist");
  };

  // ---------- Screen Routing ----------
  if (screen === "playlist") {
    return (
      <PlaylistScreen_Test_clean
        currentMood={currentMood}
        desiredMood={desiredMood}
        environment={environment}
        activity={activity}
        duration={duration}
        discovery={discovery}
        sourceMode={sourceMode}
        onBack={() => setScreen("setup")}
      />
    );
  }

  // ---------- Main UI ----------
  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-[#0a0b16] text-white px-4 py-4">
      <div className="max-w-[460px] w-full flex flex-col items-center gap-3">

        {/* 🎙️ Mic Button */}
        <div className="sticky top-0 z-20 flex justify-center py-2 backdrop-blur-sm bg-black/20">
          <button
            onClick={toggleMic}
            title={listening ? "Stop Listening" : "Tap to Speak"}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
              listening
                ? "bg-cyan-500 shadow-[0_0_18px_rgba(34,211,238,0.75)]"
                : "bg-cyan-600 hover:shadow-[0_0_16px_rgba(34,211,238,0.6)]"
            }`}
          >
            🎙️
          </button>
        </div>

        {/* 🪶 Header */}
        <div className="flex flex-col items-center mt-1 mb-1">
          <h1 className="text-2xl font-semibold text-cyan-300">Speak Your Journey</h1>
          <p className="text-[12px] text-neutral-300 mt-[2px] text-center">
            Tap the mic, then speak — or use the selectors below.
          </p>
          <p className="text-
