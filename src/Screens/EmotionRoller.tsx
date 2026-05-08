// 🌊 EmotionRoller.tsx — Brass Mood Selector v1
// -----------------------------------------------------------------------------
// ✅ 8 emotion families × 2 intensity levels = 16 slots (0–15)
// ✅ Two clicks per emotion: Light → Deep → next family
// ✅ Center window shows active emotion; prev/next are dimmed on sides
// ✅ Neon blue (current) or neon purple (desired) variants
// ✅ Huber Protocol — additive only (new file, no existing code touched)
// -----------------------------------------------------------------------------

import React, { useEffect, useState } from "react";

export const EMOTION_FAMILIES = [
  "Still Waters",
  "Blue Echoes",
  "Storm Surge",
  "Sunrise",
  "Rising Tide",
  "Heartwave",
  "Idea Island",
  "Sandprints",
] as const;

type EmotionFamily = (typeof EMOTION_FAMILIES)[number];
type IntensityLevel = "light" | "deep";

export type EmotionRollerChange = {
  family: EmotionFamily;
  intensity: IntensityLevel; // light / deep
  slotIndex: number; // 0–15, 2 slots per family
};

type EmotionRollerProps = {
  label: string; // e.g. "Current" / "Desired"
  color?: "blue" | "purple";
  initialSlot?: number; // 0–15, default 0 = Still Waters (light)
  onChange?: (payload: EmotionRollerChange) => void;
};

const TOTAL_SLOTS = EMOTION_FAMILIES.length * 2; // 16

export default function EmotionRoller({
  label,
  color = "blue",
  initialSlot = 0,
  onChange,
}: EmotionRollerProps) {
  const [slot, setSlot] = useState(initialSlot);
  const [animDir, setAnimDir] = useState<1 | -1 | 0>(0);
  const [animating, setAnimating] = useState(false);

  // Derived state
  const familyIndex = ((slot % TOTAL_SLOTS) + TOTAL_SLOTS) % TOTAL_SLOTS >> 1; // floor(slot/2)
  const family = EMOTION_FAMILIES[familyIndex];
  const intensity: IntensityLevel = slot % 2 === 0 ? "light" : "deep";

  const prevSlot = (slot - 1 + TOTAL_SLOTS) % TOTAL_SLOTS;
  const nextSlot = (slot + 1) % TOTAL_SLOTS;
  const prevFamily = EMOTION_FAMILIES[(prevSlot >> 1) % EMOTION_FAMILIES.length];
  const nextFamily = EMOTION_FAMILIES[(nextSlot >> 1) % EMOTION_FAMILIES.length];

  const isBlue = color === "blue";

  // Notify parent on changes
  useEffect(() => {
    if (!onChange) return;
    onChange({ family, intensity, slotIndex: slot });
  }, [family, intensity, slot, onChange]);

  // Step function: +/-1 slot per click
  const step = (dir: 1 | -1) => {
    if (animating) return;
    setAnimDir(dir);
    setAnimating(true);
    // simple 180ms slide, then commit slot & reset transform
    setTimeout(() => {
      setSlot((prev) => {
        const next = (prev + dir + TOTAL_SLOTS) % TOTAL_SLOTS;
        return next;
      });
      setAnimating(false);
      setAnimDir(0);
    }, 180);
  };

  const windowBorder =
    "border border-white/10 rounded-full bg-gradient-to-b from-black/40 to-black/70 shadow-[0_0_18px_rgba(0,0,0,0.55)]";

  const centerTextClass = isBlue
    ? intensity === "light"
      ? "text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.75)]"
      : "text-cyan-100 font-semibold drop-shadow-[0_0_18px_rgba(34,211,238,1)]"
    : intensity === "light"
    ? "text-purple-300 drop-shadow-[0_0_12px_rgba(168,85,247,0.75)]"
    : "text-purple-100 font-semibold drop-shadow-[0_0_18px_rgba(168,85,247,1)]";

  const sideTextClass = isBlue ? "text-cyan-700" : "text-purple-700";

  const glowRingClass = isBlue
    ? "bg-cyan-500/20 shadow-[0_0_20px_rgba(34,211,238,0.7)]"
    : "bg-purple-500/20 shadow-[0_0_20px_rgba(168,85,247,0.7)]";

  const labelColorClass = isBlue ? "text-cyan-200" : "text-purple-200";

  const offset =
    animDir === 0
      ? "translate-x-0"
      : animDir === 1
      ? "-translate-x-1/3"
      : "translate-x-1/3";

  return (
    <div className="flex flex-col items-center gap-1">
      <p className={`text-[11px] uppercase tracking-wide ${labelColorClass}`}>
        {label}
      </p>

      {/* Brass housing */}
      <div className="relative w-full max-w-[420px]">
        {/* Outer brass pill */}
        <div className="relative mx-auto h-14 w-full max-w-[420px] rounded-full bg-gradient-to-b from-[#c18b2f] via-[#9b6c1f] to-[#6b4a16] border border-amber-700 shadow-[0_0_24px_rgba(0,0,0,0.9)] overflow-hidden">
          {/* Inner dark channel */}
          <div className="absolute inset-[3px] rounded-full bg-gradient-to-b from-black/75 to-black/90 border border-black/70 overflow-hidden">
            {/* Sliding content */}
            <div
              className={`flex items-center justify-center h-full w-full transition-transform duration-200 ease-out ${offset}`}
            >
              {/* Previous */}
              <div className="flex-1 flex items-center justify-center opacity-40 scale-90">
                <span
                  className={`text-[11px] font-medium truncate ${sideTextClass}`}
                >
                  {prevFamily}
                </span>
              </div>

              {/* Current (window) */}
              <div className="flex-[1.4] flex items-center justify-center px-3">
                <div
                  className={`relative w-full h-9 ${windowBorder} flex items-center justify-center overflow-hidden`}
                >
                  {/* Subtle inner glow */}
                  <div
                    className={`absolute inset-0 blur-md opacity-60 ${glowRingClass}`}
                  />
                  <span
                    className={`relative text-sm text-center whitespace-nowrap ${centerTextClass}`}
                  >
                    {family}
                  </span>
                </div>
              </div>

              {/* Next */}
              <div className="flex-1 flex items-center justify-center opacity-40 scale-90">
                <span
                  className={`text-[11px] font-medium truncate ${sideTextClass}`}
                >
                  {nextFamily}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Left / Right brass knobs */}
        <div className="absolute -left-6 top-1/2 -translate-y-1/2">
          <button
            type="button"
            onClick={() => step(-1)}
            className="w-8 h-8 rounded-full bg-gradient-to-b from-[#c18b2f] to-[#6b4a16] border border-amber-800 flex items-center justify-center text-xs text-white/80 hover:scale-105 hover:brightness-110 transition"
            aria-label="Previous emotion"
          >
            ◀
          </button>
        </div>
        <div className="absolute -right-6 top-1/2 -translate-y-1/2">
          <button
            type="button"
            onClick={() => step(1)}
            className="w-8 h-8 rounded-full bg-gradient-to-b from-[#c18b2f] to-[#6b4a16] border border-amber-800 flex items-center justify-center text-xs text-white/80 hover:scale-105 hover:brightness-110 transition"
            aria-label="Next emotion"
          >
            ▶
          </button>
        </div>
      </div>

      {/* Tiny intensity hint */}
      <p className="text-[10px] text-neutral-400 mt-0.5">
        {intensity === "light" ? "Gentle level" : "Deep level"}
      </p>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 🔐 Huber Protocol Footer
// File: EmotionRoller.tsx
// Scope:
//   • New, standalone component — no existing files modified.
//   • Provides 16-slot mood index (slotIndex) for playlist builder integration.
//   • Visual: brass cylinder + center window + faded prev/next emotions.
// -----------------------------------------------------------------------------
