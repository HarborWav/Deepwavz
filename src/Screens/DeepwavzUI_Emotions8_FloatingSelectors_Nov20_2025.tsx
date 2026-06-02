// 🌊 DeepwavzUI_Emotions8_FloatingSelectors_Nov20_2025.tsx
// -----------------------------------------------------------------------------
// 🎯 Eight-Emotion Upgrade + Icon Wheel (Phase 2 Context Wheel & Selectors + Intensity Sliders)
//  • 8 DeepWavZ emotions with icons
//  • Left = Current (Blue), Right = Desired (Gold)
//  • Wider emotion rows (no truncation), lists pulled closer to wheel
//  • Duration / Discovery sliders brought in and slightly shortened
//  • NEW: Env/Activity context wheel + category/detail selectors
//  • UPDATED: Emotions + Env/Activity now imported from Foundations
//  • NEW: Current / Desired intensity sliders under each emotion list
//  • Intensity defaults to 0 (base level) and is saved in dw_current_journey
//  • NEW: Playlist title field centered below intensity sliders, saved in journey
//  • NEW: Forced reset via dw_force_reset for Begin / Speak Your Journey
// -----------------------------------------------------------------------------

import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

// 🌊 Emotions — single source of truth from Foundations
import { EMOTION_OPTIONS, EMOTION_MAP } from "@/Foundations/emotionOptions";

// 🌊 Environment & Activity — single source of truth from Foundations
import {
  ENVIRONMENT_CATEGORIES,
  ACTIVITY_CATEGORIES,
} from "@/Foundations/contextOptions";

console.log(
  "🚀 DeepwavzUI (Emotions8_FloatingSelectors_Nov20_2025 + IntensitySliders + PlaylistTitle + ForceReset) loaded successfully"
);

// ─────────────────────────────────────────────────────────────────────────────
// Types & Constants
// ─────────────────────────────────────────────────────────────────────────────

type SourceMode = "spotify" | "local";

type EmotionOption = {
  id: string;
  label: string;
  icon: string;
};

type EnvCategory = {
  id: string;
  label: string;
  details: string[];
};

type ActivityCategory = {
  id: string;
  label: string;
  details: string[];
};

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

export default function DeepwavzUI_Emotions8_FloatingSelectors_Nov20_2025() {
  
// 🚫 Prevent DeepWavzUI from rendering during Spotify OAuth callback
  if (window.location.pathname.startsWith("/callback")) {
    return null;
  }


const navigate = useNavigate();

 // Core journey state
const [currentIntensity, setCurrentIntensity] = useState(0);
const [desiredIntensity, setDesiredIntensity] = useState(0);

// 🆕 Neutral baseline: no emotion selected until user chooses
const [currentMood, setCurrentMood] = useState<string | null>(null);
const [desiredMood, setDesiredMood] = useState<string | null>(null);

// 🧆 PROTECT USER SELECTION (prevents overwrite flicker)
const hasUserSelectedMood = useRef(false);

// 🆕 Neutral baseline for env/activity
const [environment, setEnvironment] = useState("");
const [activity, setActivity] = useState("");
const [duration, setDuration] = useState(30);
const [discovery, setDiscovery] = useState(50);
const [sourceMode, setSourceMode] = useState<SourceMode>(
  (localStorage.getItem("dw_source_mode") as SourceMode) || "local"
);

// 🧭 Captain Guide
const [showGuide, setShowGuide] = useState(false);

/// ─────────────────────────────────────────────
// 🌊 BLOCK — HYDRATE FROM VOICE (SAFE)
// ─────────────────────────────────────────────
useEffect(() => {
  let t: any = null;

  try {
    const raw = localStorage.getItem("dw_current_journey");
    if (!raw) return;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;

    console.log("🌊 Hydrating from voice:", parsed);

    // 🧠 SAFE ONE-TIME HYDRATION (prevents flicker loop)
    if (currentMood === null && typeof parsed.currentMood === "string" && parsed.currentMood.trim() !== "") {
      setCurrentMood(parsed.currentMood);
    }

    if (desiredMood === null && typeof parsed.desiredMood === "string" && parsed.desiredMood.trim() !== "") {
      setDesiredMood(parsed.desiredMood);
    }

    if (parsed.duration) {
      setDuration(parsed.duration);
    }

  } catch (err) {
    console.warn("⚠️ Hydration failed", err);
  }

  return () => {
    if (t) clearTimeout(t);
  };
}, []); // 🔴 IMPORTANT: REMOVE currentMood, desiredMood from deps
// ─────────────────────────────────────────────
// 🆕 Playlist title
  const [playlistTitle, setPlaylistTitle] = useState("");

  // NEW: context selector state
  const [activeContextSelector, setActiveContextSelector] = useState<
    "environment" | "activity" | null
  >(null);
  const [selectedEnvCategoryId, setSelectedEnvCategoryId] = useState<
    string | null
  >(null);
  const [selectedActivityCategoryId, setSelectedActivityCategoryId] =
    useState<string | null>(null);

  const selectedEnvCategory =
    ENVIRONMENT_CATEGORIES.find((c) => c.id === selectedEnvCategoryId) || null;
  const selectedActivityCategory =
    ACTIVITY_CATEGORIES.find((c) => c.id === selectedActivityCategoryId) || null;

  // Journey hydration guard
const hasHydratedJourney = useRef(false);

useEffect(() => {
  // 🧽 FORCED RESET (from Begin / Speak Your Journey)
const forceReset = localStorage.getItem("dw_force_reset") === "1";
const incoming = localStorage.getItem("dw_current_journey");

if (forceReset && !incoming) {
  console.log("🧽 Forced Reset: Full neutral wipe");

  // Clear flag + stored journey
  localStorage.removeItem("dw_force_reset");
  localStorage.removeItem("dw_current_journey");

  // Zero out everything → true neutral
 if (!localStorage.getItem("dw_current_journey")) {
  setCurrentMood("");
  setDesiredMood("");
  setCurrentIntensity(0);
  setDesiredIntensity(0);

  setEnvironment("");
  setActivity("");
  setDuration(30);
  setDiscovery(50);
  setPlaylistTitle("");

}

  // Reset selectors
  setActiveContextSelector(null);
  setSelectedEnvCategoryId(null);
  setSelectedActivityCategoryId(null);

  // Skip hydration entirely on this mount
  hasHydratedJourney.current = true;
  return;
}

// 🌊 NEW — preserve fresh voice journey, then clear flag safely
if (forceReset && incoming) {
  console.log("🌊 Voice Journey detected — skipping reset");
  localStorage.removeItem("dw_force_reset");
}

// ⭐ NEW FIX — ALWAYS restore correct mode from Entry Screen
const restoredMode = localStorage.getItem("dw_source_mode");
if (restoredMode === "spotify" || restoredMode === "local") {
  console.log("🌊 JourneySetup: Restoring sourceMode =", restoredMode);
  setSourceMode(restoredMode);
}

// (Hydration logic continues below in your file — untouched)

// 🔵 ORIGINAL HYDRATION BLOCK (for normal returns)
if (hasHydratedJourney.current) {
  console.log("⛔ Hydration skipped (already ran)");
  return;
}
hasHydratedJourney.current = true;
console.log("🌊 Hydration START");

try {
  const raw = localStorage.getItem("dw_current_journey");
  console.log("📦 Raw storage:", raw);

  if (!raw) return;
  const parsed = JSON.parse(raw);
  console.log("📦 Parsed object:", parsed);

  if (!parsed || typeof parsed !== "object") return;

// 🧠 SAFE MOOD HYDRATION (prevents broken selection flow)
if (typeof parsed.currentMood === "string" && parsed.currentMood.trim() !== "") {
  setCurrentMood(parsed.currentMood);
}

if (typeof parsed.desiredMood === "string" && parsed.desiredMood.trim() !== "") {
  setDesiredMood(parsed.desiredMood);
}

if (typeof parsed.environment === "string")
  setEnvironment(parsed.environment);
if (typeof parsed.activity === "string") setActivity(parsed.activity);

if (typeof parsed.duration === "number") {
  console.log("🎯 Setting duration:", parsed.duration);
  setDuration(parsed.duration);
}

if (typeof parsed.discovery === "number") {
  console.log("🧭 Setting discovery:", parsed.discovery);
  setDiscovery(parsed.discovery);
}

if (typeof parsed.currentIntensity === "number")
  setCurrentIntensity(parsed.currentIntensity);
if (typeof parsed.desiredIntensity === "number")
  setDesiredIntensity(parsed.desiredIntensity);
if (parsed.sourceMode === "spotify" || parsed.sourceMode === "local")
  setSourceMode(parsed.sourceMode);
if (typeof parsed.playlistTitle === "string")
  setPlaylistTitle(parsed.playlistTitle);

console.log("🌊 DeepwavzUI: restored journey →", parsed);
} catch (err) {
  console.warn("⚠️ DeepwavzUI restore failed", err);
}
}, []);

// ─────────────────────────────────────────────
// 🎯 AUTO CONTINUE (DW Lite — reacts to hydrated + user selection)
// ─────────────────────────────────────────────
useEffect(() => {
  const mode = localStorage.getItem("dw_mode");

  console.log("AUTO CHECK", { mode, currentMood, desiredMood });

  if (mode !== "lite") return;
  if (!currentMood || !desiredMood) return;

  console.log("⏱ Auto Continue armed");

  const t = setTimeout(() => {
    console.log("🚀 Auto Continue firing");
    handleContinueJourney();
  }, 2000);

  return () => clearTimeout(t);
}, [currentMood, desiredMood]);
// ─────────────────────────────────────────────



// Auto-save
  useEffect(() => {
    const journey = {
      currentMood,
      desiredMood,
      currentIntensity,
      desiredIntensity,
      environment,
      activity,
     duration: duration === 30 ? undefined : duration,
      discovery,
      sourceMode,
      playlistTitle,
    };
    try {
      localStorage.setItem("dw_current_journey", JSON.stringify(journey));
    } catch (err) {
      console.warn("⚠️ DeepwavzUI persist failed", err);
    }
  }, [
    currentMood,
    desiredMood,
    currentIntensity,
    desiredIntensity,
    environment,
    activity,
    duration,
    discovery,
    sourceMode,
    playlistTitle,
  ]);

  // Bridge
  useEffect(() => {
    try {
      const saved = localStorage.getItem("dw_library_selectedGenres");
      if (saved) {
        const parsed = JSON.parse(saved);
        console.log("🌊 Deepwavz Bridge: saved genres:", parsed);
      }
    } catch {}
  }, []);

  const handleContinueJourney = () => {
  const dockedArtists = JSON.parse(
    localStorage.getItem("dw_artist_drydock") || "[]"
  );
  const dockedTracks = JSON.parse(
    localStorage.getItem("dw_drydocked") || "[]"
  );

  // 🌊 NEW — pull source mode into journey
  const resolvedSourceMode =
  localStorage.getItem("dw_source_mode") === "spotify"
    ? "spotify"
    : "local";

  const journey = {
    currentMood,
    desiredMood,
    currentIntensity,
    desiredIntensity,
    environment,
    activity,
    duration,
    discovery,
    sourceMode: resolvedSourceMode,
  playlistTitle,
  dryDockArtists: dockedArtists,
  dryDockTracks: dockedTracks,
  };

  localStorage.setItem("dw_current_journey", JSON.stringify(journey));

  const storedGenres = JSON.parse(
    localStorage.getItem("dw_library_selectedGenres") || "[]"
  );

  navigate("/playlist-review", {
    state: { selectedGenres: storedGenres },
  });
};


  const handleSpeakReturn = () => navigate("/");

  const handleContextToggle = (w: "environment" | "activity") =>
    setActiveContextSelector((p) => (p === w ? null : w));

  // 🧠 Wheel now allows "no emotion selected"
  const currentEmotion: EmotionOption | null = currentMood
    ? EMOTION_MAP[currentMood] || EMOTION_OPTIONS[0]
    : null;
  const desiredEmotion: EmotionOption | null = desiredMood
    ? EMOTION_MAP[desiredMood] || EMOTION_OPTIONS[1]
    : null;

  // ───────────────────────────────────────────────────────────────────────────
// Render
// ───────────────────────────────────────────────────────────────────────────

return (
  <div className="relative min-h-screen w-full flex flex-col items-center overflow-hidden bg-[#050712] text-white px-4 py-8">
    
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
{showGuide && (
  <div
    onClick={() => setShowGuide(false)}
    className="absolute inset-0 z-30 flex items-start justify-center pt-16 px-6 text-center cursor-pointer"
  >
    <div className="max-w-2xl w-full text-white">

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-y-4 md:gap-y-6">

        {/* HEADERS */}
        <div className="text-right pr-4">
          <div className="text-base text-blue-200">Start with</div>
          <div className="text-xs text-gray-400">Choose one</div>
        </div>

        <div />

        <div className="text-left pl-4">
          <div className="text-base text-blue-200">End with</div>
          <div className="text-xs text-gray-400">Choose one</div>
        </div>

        {EMOTION_OPTIONS.map((opt) => (
          <React.Fragment key={opt.id}>

            {/* LEFT */}
            <div className="flex flex-col items-end pr-4 leading-tight">
              <div className="text-base font-semibold text-white">
                {opt.label}
              </div>
              <div className="text-sm md:text-base text-blue-200/90">
                {opt.descriptor}
              </div>
            </div>

            {/* ICON */}
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.45)] overflow-hidden">
                <img
                  src={opt.icon}
                  className="w-full h-full object-cover scale-90"
                />
              </div>
            </div>

            {/* RIGHT */}
            <div className="flex flex-col items-start pl-4 leading-tight">
              <div className="text-base font-semibold text-white">
                {opt.label}
              </div>
              <div className="text-sm md:text-base text-blue-200/90">
                {opt.descriptor}
              </div>
            </div>

          </React.Fragment>
        ))}
      </div>

    </div>
  </div>
)}
    <div className="w-full max-w-[960px] flex flex-col gap-6">
      {/* Header */}
      <div className="text-center mb-2">
        <h1 className="text-3xl font-semibold text-sky-300">Guide Your Journey</h1>
        <p className="text-xs text-neutral-300 mt-1">
          Tune your emotions, environment, activity, and time.
        </p>
      </div>

      {/*Journey Composition */}
      <section className="w-full">
        <p className="text-sm font-semibold text-center mb-3">
          Your Journey
        </p>

        <div className="grid grid-cols-[1fr_1fr] sm:grid-cols-[190px_minmax(0,1.3fr)_190px] gap-4 items-center justify-items-center">

          <EmotionRoller
            label="Start"
            side="left"
            options={EMOTION_OPTIONS}
            selectedId={currentMood}
            onSelect={setCurrentMood}
            accent="current"
          />

          {/* Wheel — desktop only */}
          <div className="hidden sm:flex justify-center">
            <EmotionWheel
              currentEmotion={currentEmotion}
              desiredEmotion={desiredEmotion}
            />
          </div>

          <EmotionRoller
            label="End"
            side="right"
            options={EMOTION_OPTIONS}
            selectedId={desiredMood}
            onSelect={setDesiredMood}
            accent="desired"
          />

        </div>
        </section>

        {/* Intensity Sliders */}
        <div className="w-full flex justify-between mt-4 mb-2 px-4">
          <div className="w-[190px] flex justify-center">
            <IntensitySlider
              label="Intensity"
              value={currentIntensity}
              setValue={setCurrentIntensity}
            />
          </div>

          <div className="w-[190px] flex justify-center">
            <IntensitySlider
              label="Intensity"
              value={desiredIntensity}
              setValue={setDesiredIntensity}
            />
          </div>
        </div>

       {/* Playlist Title — wrapper is pointer-transparent, input stays interactive */}
<section className="w-full flex flex-col items-center mt-2 sm:-mt-[6.1rem] mb-0 px-8 pointer-events-none">
  <label className="text-[11px] uppercase tracking-wide text-neutral-300 mb-1">
    Playlist Title
  </label>

  <input
    type="text"
    value={playlistTitle}
    onChange={(e) => setPlaylistTitle(e.target.value)}
    placeholder="Enter Your Playlist Title Here"
    className="w-full max-w-[300px] px-4 py-2 rounded-full bg-black/60 
   border-2 border-amber-300 
   text-xs text-neutral-100 placeholder:text-neutral-500 
   focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-300 
   shadow-[0_0_30px_rgba(251,191,36,0.45)] pointer-events-auto"
  />
</section>
{/* Context Selectors */}
<section className="mt-4 space-y-3">

  {/* NEW — moved here */}
  <p className="text-[11px] text-neutral-400 text-center tracking-wide">
    Journey Enhancements (Optional)
  </p>

  <p className="text-sm font-semibold text-center">
    What you&apos;ll be doing · Where you&apos;ll be 
  </p>

  {/* Toggle buttons */}
<div className="flex justify-center gap-3">
  <button
    onClick={() => handleContextToggle("activity")}
    className={`px-4 py-2 rounded-full text-xs font-semibold border transition flex items-center gap-2 ${
      activeContextSelector === "activity"
        ? "bg-sky-600 border-sky-300 text-white shadow-[0_0_14px_rgba(56,189,248,0.65)]"
        : "bg-white/10 border-white/15 text-neutral-200 hover:bg-white/20"
    }`}
  >
  ⚪ <span>Activity</span>
  </button>

  <button
    onClick={() => handleContextToggle("environment")}
    className={`px-4 py-2 rounded-full text-xs font-semibold border transition flex items-center gap-2 ${
      activeContextSelector === "environment"
        ? "bg-sky-600 border-sky-300 text-white shadow-[0_0_14px_rgba(56,189,248,0.65)]"
        : "bg-white/10 border-white/15 text-neutral-200 hover:bg-white/20"
    }`}
  >
    🌍 <span>Environment</span>
  </button>
</div>
          {/* Environment rows */}
          {activeContextSelector === "environment" && (
            <div className="space-y-2">
              <div className="flex gap-2 overflow-x-auto px-1 py-1.5 rounded-xl bg-white/5 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
                {ENVIRONMENT_CATEGORIES.map((cat) => {
                  const isActive = environment === cat.label;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setEnvironment(cat.label);
                        setSelectedEnvCategoryId(cat.id);
                        setActiveContextSelector(null);
                      }}
                      className={`px-4 py-2 rounded-full text-xs whitespace-nowrap transition ${
                        isActive
                          ? "bg-sky-400 text-white shadow-[0_0_10px_rgba(56,189,248,0.6)]"
                          : "bg-white/10 text-neutral-200 hover:bg-white/15"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Activity rows */}
          {activeContextSelector === "activity" && (
            <div className="space-y-2">
              <div className="flex gap-2 overflow-x-auto px-1 py-1.5 rounded-xl bg-white/5 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
                {ACTIVITY_CATEGORIES.map((cat) => {
                  const isActive = activity === cat.label;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setActivity(cat.label);
                        setSelectedActivityCategoryId(cat.id);
                        setActiveContextSelector(null);
                      }}
                      className={`px-4 py-2 rounded-full text-xs whitespace-nowrap transition ${
                        isActive
                          ? "bg-amber-300 text-slate-900 shadow-[0_0_10px_rgba(251,191,36,0.6)]"
                          : "bg-white/10 text-neutral-200 hover:bg-white/15"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Duration / Context Wheel / Discovery */}
        <section className="mt-4 grid grid-cols-[120px_minmax(0,1.3fr)_120px] gap-4 items-start justify-items-center">
          <VerticalSlider
            label="Duration"
            value={duration}
            setValue={setDuration}
            min={5}
            max={180}
            step={5}
            color="blue"
            formatter={(v) => `${v}m`}
          />

          <EnvActivityWheel environment={environment} activity={activity} />

          <VerticalSlider
            label="Discovery"
            value={discovery}
            setValue={setDiscovery}
            min={0}
            max={100}
            step={5}
            color="gold"
            formatter={(v) => `${v}%`}
          />
        </section>


{/* Continue Buttons */}
        <section className="mt-2 flex flex-col items-center pb-20">
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/entry-journey")}
              className="px-5 py-2 rounded-full text-sm font-semibold bg-sky-600 hover:bg-sky-500 text-white shadow-[0_0_18px_rgba(56,189,248,0.7)] transition flex items-center justify-center gap-1"
            >
              ↩ <span>Return to Speak</span>
            </button>

            <button
              onClick={handleContinueJourney}
              className="px-6 py-2 rounded-full text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-white transition-all shadow-[0_0_14px_rgba(251,191,36,0.5)] border border-amber-300"
            >
              Continue Journey
            </button>
          </div>

          <p className="text-[10px] text-neutral-400 text-center max-w-[360px] leading-tight mt-3">
            Tip: Use the emotion lists and wheels to tune your journey, then
            continue or visit the music library.
          </p>
        </section>

        
      </div>
    </div>
  );
}// ─────────────────────────────────────────────────────────────────────────────
// Intensity Slider Component
// ─────────────────────────────────────────────────────────────────────────────

function IntensitySlider({
  label,
  value,
  setValue,
}: {
  label: string;
  value: number;
  setValue: (v: number) => void;
}) {
  return (
    <div className="w-full flex flex-col items-center mt-2">
      <p className="text-[11px] text-purple-300 mb-1">{label}</p>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none bg-gradient-to-r from-[#5A4CFF] to-[#B28CFF] cursor-pointer"
      />
      <p className="text-[11px] text-neutral-300 mt-1">{value}%</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Subcomponents
// ─────────────────────────────────────────────────────────────────────────────

type EmotionRollerProps = {
  label: string;
  side: "left" | "right";
  options: EmotionOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  accent: "current" | "desired";
};

function EmotionRoller({
  label,
  side,
  options,
  selectedId,
  onSelect,
  accent,
}: EmotionRollerProps) {
  const align = side === "left" ? "items-start" : "items-end";
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const idx = options.findIndex((m) => m.id === selectedId);
    if (idx === -1) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (!child) return;
    const top = child.offsetTop - el.clientHeight / 2 + child.clientHeight / 2;
    el.scrollTo({ top, behavior: "smooth" });
  }, [selectedId, options]);

  const isCurrent = accent === "current";
  const activeClass = isCurrent
    ? "bg-sky-500 text-white shadow-[0_0_12px_rgba(56,189,248,0.7)]"
    : "bg-amber-400 text-slate-900 shadow-[0_0_12px_rgba(251,191,36,0.7)]";

  return (
    <div className={`flex flex-col ${align} gap-2`}>
      <p className="text-sm sm:text-xs text-neutral-300 text-center w-full">
  {label}
</p>
      <div className="relative w-[190px] rounded-[24px] bg-black/60 border border-white/10 py-3">
        <div
          ref={scrollRef}
          className="max-h-[260px] overflow-y-auto flex flex-col gap-2 px-3 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent"
        >
          {options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => onSelect(opt.id)}
              className={`w-full rounded-full px-3 py-2 text-[12px] font-medium tracking-tight text-left transition flex items-center gap-2 ${
                selectedId === opt.id
                  ? activeClass
                  : "bg-white/5 text-neutral-200 hover:bg-white/10"
              }`}
            >
              <span className="w-6 h-6 rounded-full overflow-hidden shrink-0 bg-black/20">
                <img
                  src={opt.icon}
                  alt={opt.label}
                  className="w-full h-full object-contain opacity-90"
                />
              </span>
              <span className="leading-tight whitespace-normal">
                {opt.label}
              </span>
            </button>
          ))}
        </div>
        <div className="absolute top-3 right-1 bottom-3 w-[4px] rounded-full bg-white/10" />
      </div>
    </div>
  );
}

type EmotionWheelProps = {
  currentEmotion: EmotionOption | null;
  desiredEmotion: EmotionOption | null;
};

function EmotionWheel({ currentEmotion, desiredEmotion }: EmotionWheelProps) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[180px] h-[180px] sm:w-[240px] sm:h-[240px] rounded-full p-[3px] bg-gradient-to-r from-sky-500 via-indigo-500 to-amber-400 shadow-[0_0_30px_rgba(56,189,248,0.6)]">
        <div className="w-full h-full rounded-full bg-black/85 border border-white/10 flex items-center justify-center px-4">
          
          {/* HORIZONTAL CONTENT */}
         {currentEmotion || desiredEmotion ? (
            <div className="flex items-center justify-center gap-3 w-full">
              
             {/* CURRENT */}
<div className="flex flex-col items-center">
  <div className="w-[80px] h-[80px] rounded-full overflow-hidden bg-black/20 flex items-center justify-center">
    <img
      src={currentEmotion.icon}
      alt={currentEmotion.label}
      className={`w-full h-full object-cover opacity-95 ${
        currentEmotion.id === "ChoppyWaters"
          ? "object-[60%_50%]"
          : "object-center"
      }`}
    />
  </div>
  <p className="text-[11px] font-medium text-sky-300 text-center mt-1 whitespace-nowrap">
    {currentEmotion.label}
  </p>
</div>

{/* ARROW / FLOW */}
{currentEmotion && desiredEmotion && (
  <div className="text-white/40 text-sm">→</div>
)}

             {/* DESIRED */}
{desiredEmotion && (
  <div className="flex flex-col items-center">
    <div className="w-[80px] h-[80px] rounded-full overflow-hidden bg-black/20 flex items-center justify-center">
      <img
        src={desiredEmotion.icon}
        alt={desiredEmotion.label}
        className="w-full h-full object-cover object-center opacity-95"
      />
    </div>
    <p className="text-[11px] font-medium text-amber-300 text-center mt-1 max-w-[80px] leading-tight">
      {desiredEmotion.label}
    </p>
  </div>
)}

            </div>
          ) : (
            <p className="text-sm font-medium text-neutral-300 text-center">
              Choose your journey
            </p>
          )}

        </div>
      </div>

      <p className="text-[10px] text-neutral-400 mt-2">
        {currentEmotion && desiredEmotion
          ? "Current Blue → Gold Desired"
          : "Choose your current and desired emotion"}
      </p>
    </div>
  );
}
type VerticalSliderProps = {
  label: string;
  value: number;
  setValue: (v: number) => void;
  min: number;
  max: number;
  step: number;
  color: "blue" | "gold";
  formatter: (v: number) => string;
};

function VerticalSlider({
  label,
  value,
  setValue,
  min,
  max,
  step,
  color,
  formatter,
}: VerticalSliderProps) {
  const accent = color === "blue" ? "accent-sky-400" : "accent-amber-400";
  const labelColor = color === "blue" ? "text-sky-200" : "text-amber-200";

  return (
    <div className="flex flex-col items-center translate-y-2">
      <p className={`text-[11px] mb-1 ${labelColor}`}>{label}</p>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className={accent}
        style={{
          writingMode: "vertical-lr" as any,
          direction: "rtl",
          width: "14px",
          height: "280px",
          background: "linear-gradient(180deg,#ffffff24,#ffffff24)",
          borderRadius: "999px",
          cursor: "pointer",
        }}
      />
      <p className="text-[11px] mt-1">{formatter(value)}</p>
    </div>
  );
}

type EnvActivityWheelProps = {
  environment: string;
  activity: string;
};

function EnvActivityWheel({ environment, activity }: EnvActivityWheelProps) {
  const hasActivity = activity && activity.trim().length > 0;
  const hasEnvironment = environment && environment.trim().length > 0;

  let comboText = "Choose an activity and environment";
  if (hasActivity && hasEnvironment) comboText = `${activity} at ${environment}`;
  else if (hasActivity) comboText = activity;
  else if (hasEnvironment) comboText = `At ${environment}`;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[240px] h-[240px] rounded-full p-[3px] bg-gradient-to-r from-sky-500 via-indigo-500 to-amber-400 shadow-[0_0_26px_rgba(56,189,248,0.55)]">
        <div className="w-full h-full rounded-full bg-black/85 border border-white/10 flex flex-col items-center justify-center text-center px-4">
          <p className="text-xs text-neutral-300 mb-1">Activity</p>
          <p className="text-base font-semibold text-amber-300 min-h-[1.5rem]">
            {hasActivity ? activity : "Choose an activity"}
          </p>

          <div className="h-4" />

          <p className="text-xs text-neutral-300 mb-1">Environment</p>
          <p className="text-base font-semibold text-sky-300 min-h-[1.5rem]">
            {hasEnvironment ? environment : "Choose an environment"}
          </p>
        </div>
      </div>

      <p className="text-[11px] text-neutral-400 mt-2">{comboText}</p>
    </div>
  );
}

type SourceButtonProps = {
  label: string;
  mode: SourceMode;
  active: SourceMode;
  setMode: (m: SourceMode) => void;
  icon: string;
};

function SourceButton({
  label,
  mode,
  active,
  setMode,
  icon,
}: SourceButtonProps) {
  const isActive = active === mode;

  return (
    <button
      onClick={() => setMode(mode)}
      className={`flex items-center justify-center gap-2 text-xs px-4 py-2 rounded-full font-semibold transition-all border ${
        isActive
          ? "bg-sky-600 hover:bg-sky-500 text-white shadow-[0_0_16px_rgba(56,189,248,0.6)] border-sky-300"
          : "bg-white/10 text-neutral-300 hover:bg-white/20 border-white/10"
      }`}
    >
      <span className="text-base">{icon}</span>
      <span>{label}</span>
    </button>
  );
}

// ─────────────────────────────────────────────
// 🛟 Huber Protocol Footer — Phase 2 Context Wheel + Force Reset
// Base:
//   • DeepwavzUI_Emotions8_FloatingSelectors_Nov20_2025 (LayoutPhase1)
// Additive Changes:
//   • Context wheel + selectors
//   • Intensity sliders
//   • 🆕 Playlist title field (reduced width to 300px)
//   • 🆕 Playlist title wrapper made pointer-transparent, input kept interactive
//   • 🆕 dw_force_reset-aware hydration: Begin / Speak Your Journey can wipe
//       DeepWavz back to a truly neutral state (no emotions/env/activity)
// Behavior:
//   • Journey persists with playlistTitle, intensities, env/activity
//   • Neutral state = no emotion selected, no env/activity chosen
// Tag:
//   • DeepwavzUI_Emotions8_FloatingSelectors_Nov20_2025_PlaylistTitle_ShrinkFix_PointerFix_ForceReset
// ─────────────────────────────────────────────
