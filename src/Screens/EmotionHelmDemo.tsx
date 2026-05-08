// 🌊 EmotionHelmDemo.tsx — Brass Roller Prototype (Nov 17 2025)
// -----------------------------------------------------------------------------
// ✅ Two brass rollers: Current (left, purple) & Desired (right, cyan)
// ✅ 8 emotions, each with 2 intensity levels (0 = gentle, 1 = deep)
// ✅ Two clicks per emotion: first click brightens (deep), second advances to next emotion
// ✅ Captain’s wheel center button cycles wheel mode:
//      neutral → control CURRENT → control DESIRED → locked → neutral
// ✅ Clicking left/right halves of the wheel spins the active roller(s)
// 🔐 Huber Protocol — full-file delivery, self-contained prototype
// -----------------------------------------------------------------------------

import React, { useState } from "react";

const EMOTIONS = [
  "Still Waters",
  "Blue Echoes",
  "Storm Surge",
  "Sunrise",
  "Rising Tide",
  "Heartwave",
  "Idea Island",
  "Sandprints",
] as const;

type EmotionName = (typeof EMOTIONS)[number];
type Intensity = 0 | 1;
type WheelMode = "neutral" | "current" | "desired" | "locked";

type RollerState = {
  index: number; // 0–7 index into EMOTIONS
  intensity: Intensity; // 0 gentle, 1 deep
};

export default function EmotionHelmDemo() {
  // Left = CURRENT (purple), Right = DESIRED (cyan)
  const [current, setCurrent] = useState<RollerState>({
    index: 0,
    intensity: 0,
  });
  const [desired, setDesired] = useState<RollerState>({
    index: 3, // e.g., Sunrise
    intensity: 0,
  });

  const [mode, setMode] = useState<WheelMode>("neutral");

  // Helper: spin one roller by +1 / -1 "click"
  const spinOne = (state: RollerState, dir: 1 | -1): RollerState => {
    let { index, intensity } = state;

    if (dir === 1) {
      // Forward
      if (intensity === 0) {
        // gentle -> deep, same emotion
        intensity = 1;
      } else {
        // deep -> gentle of NEXT emotion
        intensity = 0;
        index = (index + 1) % EMOTIONS.length;
      }
    } else {
      // Backward
      if (intensity === 1) {
        // deep -> gentle, same emotion
        intensity = 0;
      } else {
        // gentle -> deep of PREVIOUS emotion
        intensity = 1;
        index = (index - 1 + EMOTIONS.length) % EMOTIONS.length;
      }
    }

    return { index, intensity };
  };

  const activeTarget: "current" | "desired" | "both" | "none" =
    mode === "current"
      ? "current"
      : mode === "desired"
      ? "desired"
      : mode === "neutral"
      ? "both"
      : "none"; // locked

  const spin = (dir: 1 | -1) => {
    if (mode === "locked") return;

    if (activeTarget === "current" || activeTarget === "both") {
      setCurrent((prev) => spinOne(prev, dir));
    }
    if (activeTarget === "desired" || activeTarget === "both") {
      setDesired((prev) => spinOne(prev, dir));
    }
  };

  const cycleMode = () => {
    setMode((prev) =>
      prev === "neutral"
        ? "current"
        : prev === "current"
        ? "desired"
        : prev === "desired"
        ? "locked"
        : "neutral"
    );
  };

  const emotionFor = (state: RollerState): EmotionName =>
    EMOTIONS[state.index];

  const prevEmotion = (index: number): EmotionName =>
    EMOTIONS[(index - 1 + EMOTIONS.length) % EMOTIONS.length];
  const nextEmotion = (index: number): EmotionName =>
    EMOTIONS[(index + 1) % EMOTIONS.length];

  // Visual helpers
  const rollerGlowClass = (
    role: "current" | "desired",
    intensity: Intensity
  ) => {
    const isCurrent = role === "current";
    const base =
      role === "current"
        ? "from-purple-500 to-fuchsia-400 ring-purple-400"
        : "from-cyan-400 to-sky-300 ring-cyan-300";

    const depth =
      intensity === 0
        ? "opacity-80 shadow-[0_0_12px_rgba(0,0,0,0.6)]"
        : "opacity-100 shadow-[0_0_20px_rgba(255,255,255,0.55)]";

    return `${base} ${depth}`;
  };

  const hubColorClass = () => {
    switch (mode) {
      case "neutral":
        return "bg-amber-500/80 border-amber-300";
      case "current":
        return "bg-gradient-to-br from-purple-500 to-fuchsia-500 border-purple-300 shadow-[0_0_18px_rgba(216,180,254,0.9)]";
      case "desired":
        return "bg-gradient-to-br from-cyan-400 to-sky-500 border-cyan-300 shadow-[0_0_18px_rgba(56,189,248,0.9)]";
      case "locked":
        return "bg-gradient-to-br from-amber-400 to-yellow-500 border-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.9)]";
      default:
        return "";
    }
  };

  const hubLabel = () => {
    switch (mode) {
      case "neutral":
        return "Wheel: Both";
      case "current":
        return "Wheel: Current";
      case "desired":
        return "Wheel: Desired";
      case "locked":
        return "Locked";
      default:
        return "";
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#050815] text-white flex items-center justify-center">
      <div className="w-full max-w-[480px] aspect-[9/16] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 rounded-[32px] border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.8)] overflow-hidden relative">
        {/* Horizon Window */}
        <div className="h-[34%] w-full px-4 pt-4">
          <div className="w-full h-full rounded-[24px] border border-white/15 bg-gradient-to-b from-sky-500/70 via-sky-400/70 to-sky-700/80 overflow-hidden relative">
            {/* Sky + sun + water (simple gradients) */}
            <div className="absolute inset-0 bg-gradient-to-b from-sky-300 via-sky-400 to-sky-900" />
            <div className="absolute inset-x-0 top-1/2 h-1/2 bg-gradient-to-b from-sky-700 via-sky-900 to-slate-950" />
            {/* Sun */}
            <div className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-gradient-to-br from-amber-300 via-amber-200 to-yellow-400 shadow-[0_0_40px_rgba(252,211,77,0.9)]" />
            {/* Reflection */}
            <div className="absolute left-1/2 top-[56%] -translate-x-1/2 w-32 h-32 bg-gradient-radial from-amber-300/70 via-amber-200/10 to-transparent opacity-70 blur-md" />
          </div>
        </div>

        {/* Brass Console + Rollers + Wheel */}
        <div className="absolute inset-x-0 bottom-0 h-[66%] flex flex-col">
          {/* Console top wood */}
          <div className="h-3 bg-gradient-to-b from-amber-900 via-amber-800 to-amber-900 shadow-[0_-4px_8px_rgba(0,0,0,0.8)]" />

          {/* Rollers row */}
          <div className="flex-1 px-4 pt-4 pb-1 flex flex-col items-center">
            <div className="flex items-center justify-between w-full max-w-[420px] mb-3 gap-3">
              <Roller
                role="current"
                title="Current"
                state={current}
                emotion={emotionFor(current)}
                rollerGlowClass={rollerGlowClass}
                prev={prevEmotion(current.index)}
                next={nextEmotion(current.index)}
              />
              <Roller
                role="desired"
                title="Desired"
                state={desired}
                emotion={emotionFor(desired)}
                rollerGlowClass={rollerGlowClass}
                prev={prevEmotion(desired.index)}
                next={nextEmotion(desired.index)}
              />
            </div>

            {/* Wheel + controls */}
            <div className="w-full max-w-[420px] flex flex-col items-center gap-2 mt-1">
              {/* Wheel */}
              <div
                className="relative w-44 h-44 rounded-full bg-gradient-to-b from-amber-900 to-amber-800 border-4 border-amber-600 shadow-[0_0_20px_rgba(0,0,0,0.8)] cursor-pointer select-none"
                onClick={(e) => {
                  const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                  const centerX = rect.left + rect.width / 2;
                  const clickX = e.clientX;
                  const dir: 1 | -1 = clickX >= centerX ? 1 : -1;
                  spin(dir);
                }}
              >
                {/* Spokes */}
                {Array.from({ length: 8 }).map((_, i) => {
                  const angle = (i * 45 * Math.PI) / 180;
                  const x = 50 + 40 * Math.cos(angle);
                  const y = 50 + 40 * Math.sin(angle);
                  return (
                    <div
                      key={i}
                      className="absolute w-2 h-10 bg-gradient-to-b from-amber-700 to-amber-900 rounded-full origin-bottom"
                      style={{
                        left: "50%",
                        top: "50%",
                        transform: `translate(-50%, -100%) rotate(${i * 45}deg)`,
                      }}
                    >
                      <div
                        className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-500 to-amber-300 border border-amber-200 shadow-[0_0_6px_rgba(251,191,36,0.8)] absolute -top-3 left-1/2 -translate-x-1/2"
                        style={{
                          transform: "translate(-50%, -50%)",
                        }}
                      />
                    </div>
                  );
                })}

                {/* Inner rim */}
                <div className="absolute inset-4 rounded-full border-2 border-amber-700/80" />

                {/* Center Hub Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    cycleMode();
                  }}
                  className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border-2 flex items-center justify-center text-[10px] font-semibold text-black/90 ${hubColorClass()}`}
                >
                  {hubLabel()}
                </button>
              </div>

              {/* Hint text */}
              <p className="text-[10px] text-neutral-300 mt-1 text-center max-w-[340px] leading-tight">
                Tap left/right side of the wheel to spin. Tap the hub to switch:
                <span className="text-amber-200">
                  {" "}
                  Both → Current → Desired → Locked.
                </span>
                <br />
                Each “click” brightens the emotion first, then moves to the
                next.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═════════════════ Roller Subcomponent ═════════════════

type RollerProps = {
  role: "current" | "desired";
  title: string;
  state: RollerState;
  emotion: EmotionName;
  prev: EmotionName;
  next: EmotionName;
  rollerGlowClass: (
    role: "current" | "desired",
    intensity: Intensity
  ) => string;
};

function Roller({
  role,
  title,
  state,
  emotion,
  prev,
  next,
  rollerGlowClass,
}: RollerProps) {
  const isCurrent = role === "current";

  return (
    <div className="flex flex-col items-center">
      <p className="text-[11px] uppercase tracking-[0.15em] text-amber-200/70 mb-1">
        {title}
      </p>
      <div className="relative w-40 h-16">
        {/* Brass body */}
        <div className="absolute inset-0 rounded-[999px] bg-gradient-to-b from-amber-700 via-amber-800 to-amber-900 shadow-[0_6px_16px_rgba(0,0,0,0.8)] border border-amber-600/80" />
        {/* Subtle end caps */}
        <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-4 h-10 rounded-full bg-gradient-to-b from-amber-600 to-amber-900 border border-amber-700" />
        <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-4 h-10 rounded-full bg-gradient-to-b from-amber-600 to-amber-900 border border-amber-700" />

        {/* Emotion window */}
        <div className="absolute inset-y-2 left-4 right-4 rounded-[999px] bg-black/70 border border-cyan-100/10 overflow-hidden flex items-center justify-center px-2">
          {/* Inner glow bar */}
          <div
            className={`w-full h-[70%] rounded-[999px] bg-gradient-to-r ${rollerGlowClass(
              role,
              state.intensity
            )} flex items-center justify-center px-3`}
          >
            <p className="text-[13px] font-semibold text-white whitespace-nowrap">
              {emotion}
            </p>
          </div>
        </div>

        {/* Upcoming / previous labels (subtle) */}
        <div className="absolute inset-y-1 left-3 right-3 flex items-center justify-between pointer-events-none">
          <span className="text-[9px] text-white/25 truncate max-w-[40%] text-left">
            {prev}
          </span>
          <span className="text-[9px] text-white/25 truncate max-w-[40%] text-right">
            {next}
          </span>
        </div>
      </div>
      <p className="mt-1 text-[10px] text-neutral-400">
        Level:{" "}
        <span className="text-amber-200">
          {state.intensity === 0 ? "Gentle" : "Deep"}
        </span>
      </p>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 🔚 Huber Protocol Footer
// File: EmotionHelmDemo.tsx
// Usage: import into App.tsx and route with something like
//   import EmotionHelmDemo from "@/Screens/EmotionHelmDemo";
//   <Route path="/emotion-helm" element={<EmotionHelmDemo />} />
// No external dependencies beyond React + Tailwind styles.
// ----------------------------------------------------------------------------- 
