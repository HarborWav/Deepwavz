// 🌊 DeepWavz — HarborWheel_v1.6_CaptainsWheel_Nov09_2025.tsx
// -----------------------------------------------------------------------------
// ✅ Animated Captain’s Wheel layer — sits above StaticBase
// ✅ Rotates left/right to select moods and intensities
// ✅ Highlights current selection, sends back mood via onSelect()
// ✅ Future ready: Anchor logic + Current/Desired split can be layered on
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Safe additive evolution of Harbor Wheel foundation
// -----------------------------------------------------------------------------

import React, { useState } from "react";
import { motion, useAnimation } from "framer-motion";

type Props = {
  currentMood?: string;
  onSelect?: (mood: string, intensity: "inner" | "outer") => void;
};

const moods = [
  { name: "Storm Surge", icon: "🌪️" },
  { name: "Hurricane Warning", icon: "⚡" },
  { name: "Echoes of Blue", icon: "🌧️" },
  { name: "Still Waters", icon: "🪷" },
  { name: "Heart in Stereo", icon: "❤️" },
  { name: "Imagine Island", icon: "🏝️" },
  { name: "In the Zone", icon: "🎯" },
  { name: "Full Sail", icon: "⛵" },
];

export default function HarborWheelCaptainsWheel({
  currentMood,
  onSelect,
}: Props) {
  const [rotation, setRotation] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [intensity, setIntensity] = useState<"inner" | "outer">("outer");
  const controls = useAnimation();

  const segmentAngle = 360 / moods.length;

  const handleSelect = (index: number) => {
    setSelectedIndex(index);
    const mood = moods[index];
    onSelect?.(mood.name, intensity);
    // rotate the wheel so that selected mood faces "top" (centered)
    const targetRotation = -index * segmentAngle;
    setRotation(targetRotation);
    controls.start({ rotate: targetRotation, transition: { duration: 0.8, ease: "easeInOut" } });
  };

  const handleToggleIntensity = () => {
    setIntensity((prev) => (prev === "outer" ? "inner" : "outer"));
  };

  return (
    <div className="relative w-full aspect-square flex items-center justify-center select-none">
      {/* Captain's Wheel (rotating layer) */}
      <motion.div
        animate={controls}
        className="absolute inset-0 flex items-center justify-center"
        style={{ rotate: rotation }}
      >
        {moods.map((mood, i) => {
          const angle = (i * 360) / moods.length;
          const isActive = selectedIndex === i;
          const radiusOuter = "42%";
          const radiusInner = "28%";

          return (
            <div
              key={mood.name}
              className="absolute top-1/2 left-1/2 origin-center"
              style={{
                transform: `rotate(${angle}deg) translateY(-${radiusOuter}) rotate(-${angle}deg)`,
              }}
              onClick={() => handleSelect(i)}
              onDoubleClick={handleToggleIntensity}
            >
              <motion.div
                animate={{
                  scale: isActive ? 1.3 : 1,
                  opacity: isActive ? 1 : 0.75,
                  y: isActive ? -4 : 0,
                }}
                transition={{ type: "spring", stiffness: 250, damping: 15 }}
                className={`text-center cursor-pointer ${
                  isActive ? "text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.7)]" : "text-gray-300"
                }`}
              >
                <div className="text-3xl">{mood.icon}</div>
                <div className="text-[0.65rem] mt-1 font-medium whitespace-nowrap opacity-80">
                  {mood.name}
                </div>
              </motion.div>
            </div>
          );
        })}
      </motion.div>

      {/* Intensity indicator ring */}
      <motion.div
        animate={{
          scale: intensity === "outer" ? 1 : 0.7,
          opacity: 0.15,
        }}
        transition={{ duration: 0.4 }}
        className="absolute inset-0 rounded-full border-[6px] border-white/20"
      />

      {/* Center pulse when both selected (placeholder for anchor logic) */}
      <motion.div
        className="absolute w-[8%] aspect-square rounded-full bg-white/10"
        animate={{
          scale: selectedIndex !== null ? [1, 1.2, 1] : 1,
          opacity: selectedIndex !== null ? [0.5, 0.8, 0.5] : 0.3,
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}
