// 🌊 DeepWavz — HarborWheel_v1.6.1_CircularLayout_Nov08_2025.tsx
// -----------------------------------------------------------------------------
// ✅ Circular static layout (no rotation)
// ✅ Mood labels locked upright
// ✅ Prepares for animated Captain’s Helm overlay (v1.7)
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Non-destructive foundation refinement
// -----------------------------------------------------------------------------

import React from "react";
import { motion } from "framer-motion";

const moods = [
  { name: "Echoes of Blue", color: "#29b6f6" },       // left of start
  { name: "Still Waters", color: "#1abc9c" },         // right of start
  { name: "Heart in Stereo", color: "#ff5da2" },
  { name: "Imagine Island", color: "#b495d6" },
  { name: "In the Zone", color: "#9c6cfc" },
  { name: "Full Sail", color: "#00d6a3" },
  { name: "Storm Surge", color: "#e74c3c" },
  { name: "Hurricane Warning", color: "#f1c40f" },
];

export default function HarborWheel_CircularLayout() {
  const radius = 150; // distance from center
  const center = 200; // container center position

  return (
    <div className="relative w-[400px] h-[400px] flex items-center justify-center">
      {/* Outer glow / base aura */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-800/20 to-cyan-700/10 blur-3xl" />

      {/* Mood dots */}
      {moods.map((mood, i) => {
        const angle = (i / moods.length) * 2 * Math.PI - Math.PI / 2.75;
        const x = center + radius * Math.cos(angle) - 40;
        const y = center + radius * Math.sin(angle) - 40;

        return (
          <motion.div
            key={mood.name}
            className="absolute w-20 h-20 flex flex-col items-center justify-center text-center"
            style={{ left: x, top: y }}
          >
            {/* Color dot */}
            <div
              className="w-16 h-16 rounded-full shadow-lg"
              style={{ backgroundColor: mood.color }}
            />
            {/* Label stays upright */}
            <div className="mt-1 text-white text-sm font-semibold whitespace-nowrap">
              {mood.name}
            </div>
          </motion.div>
        );
      })}

      {/* Debug label */}
      <p className="absolute bottom-4 text-white/60 text-sm tracking-wide">
        ⚓ Harbor Wheel Base Render — v1.6.1 (Locked Text)
      </p>
    </div>
  );
}
