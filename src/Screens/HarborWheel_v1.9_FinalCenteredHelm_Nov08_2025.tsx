// 🌊 DeepWavz — HarborWheel_v1.9_FinalCenteredHelm_Nov08_2025.tsx
// -----------------------------------------------------------------------------
// ⚓️ FINAL TRUE-CENTERED HELM (No offsets, no drift, pure symmetry)
// • Perfect alignment to parent center
// • Weighted spin inertia + frictional decay
// • Classic wood/brass look with glowing LCD hub
// -----------------------------------------------------------------------------

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, animate, useTransform } from "framer-motion";

const SPOKES = 8;
const SIZE = 400;
const CENTER = SIZE / 2;
const RIM_OUTER = 180;
const RIM = RIM_OUTER - 22;
const HANDLE_LEN = 56;
const HANDLE_THICK = 12;

export default function HarborWheel_v1_9_FinalCenteredHelm() {
  const rot = useMotionValue(0);
  const [dragging, setDragging] = useState(false);
  const [anchored, setAnchored] = useState(false);
  const idleTimer = useRef<NodeJS.Timeout | null>(null);
  const velocity = useRef(0);

  const resistance = 0.92;
  const maxVelocity = 6;

  // Weighted inertia spin
  useEffect(() => {
    const tick = () => {
      if (!dragging && Math.abs(velocity.current) > 0.01) {
        velocity.current *= resistance;
        rot.set(rot.get() + velocity.current);
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  }, [dragging]);

  // Idle anchor detection
  useEffect(() => {
    const unsub = rot.on("change", () => {
      setAnchored(false);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => setAnchored(true), 2000);
    });
    return () => unsub();
  }, []);

  // Smooth snap to 45° spokes
  const snapToNearest = () => {
    const current = rot.get();
    const snapped = Math.round(current / 45) * 45;
    animate(rot, snapped, {
      type: "spring",
      stiffness: 70,
      damping: 16,
    });
  };

  const onDown = () => setDragging(true);
  const onUp = () => {
    setDragging(false);
    snapToNearest();
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    const newRotation = angle + 90;
    velocity.current = Math.max(-maxVelocity, Math.min(maxVelocity, newRotation - rot.get()));
    rot.set(newRotation);
  };

  const lcdScale = useTransform(rot, [0, 360], [0.96, 1.04]);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center select-none"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      role="application"
      aria-label="Captain’s Helm"
    >
      {/* Subtle ground shadow */}
      <div
        className="absolute w-[340px] h-[340px] rounded-full"
        style={{
          boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
          filter: "blur(3px)",
        }}
      />

      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        style={{
          display: "block",
        }}
      >
        <defs>
          <linearGradient id="woodTone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a46b3c" />
            <stop offset="45%" stopColor="#70411e" />
            <stop offset="100%" stopColor="#3c220f" />
          </linearGradient>

          <radialGradient id="brassGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#f7e7b0" stopOpacity="0.4" />
            <stop offset="70%" stopColor="#b68a3a" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#7a541e" stopOpacity="0.2" />
          </radialGradient>

          <radialGradient id="lcdGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="rgba(0,255,255,0.35)" />
            <stop offset="70%" stopColor="rgba(30,130,150,0.15)" />
            <stop offset="100%" stopColor="rgba(10,80,100,0.08)" />
          </radialGradient>

          <radialGradient id="anchorPulse" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="rgba(140,255,240,0.65)" />
            <stop offset="70%" stopColor="rgba(140,255,240,0.18)" />
            <stop offset="100%" stopColor="rgba(140,255,240,0)" />
          </radialGradient>
        </defs>

        {/* ✅ Single true-center rotation group */}
        <motion.g
          style={{ rotate: rot }}
          transform={`translate(${CENTER} ${CENTER})`}
        >
          {[...Array(SPOKES)].map((_, i) => {
            const angle = (i * 360) / SPOKES;
            const rad = (Math.PI * angle) / 180;
            const x = Math.cos(rad) * (RIM_OUTER / 2 + 6);
            const y = Math.sin(rad) * (RIM_OUTER / 2 + 6);
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
                <rect
                  x={-HANDLE_THICK / 2}
                  y={-HANDLE_LEN}
                  width={HANDLE_THICK}
                  height={HANDLE_LEN}
                  rx={HANDLE_THICK / 2}
                  fill="url(#woodTone)"
                />
                <circle
                  cx={0}
                  cy={-HANDLE_LEN}
                  r={HANDLE_THICK / 1.6}
                  fill="url(#woodTone)"
                  stroke="#caa06b"
                  strokeWidth="0.6"
                />
              </g>
            );
          })}

          {/* Wooden Rim */}
          <circle
            r={RIM / 2}
            fill="url(#woodTone)"
            stroke="url(#brassGlow)"
            strokeWidth="14"
            style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.55))" }}
          />
          <circle
            r={RIM / 2 - 8}
            fill="none"
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="2"
          />
        </motion.g>

        {/* LCD center hub */}
        <g transform={`translate(${CENTER} ${CENTER})`}>
          <motion.circle
            r={anchored ? 62 : 48}
            fill="url(#anchorPulse)"
            initial={false}
            animate={{ opacity: anchored ? 0.8 : 0 }}
            transition={{ duration: 0.9 }}
          />
          <circle
            r={60}
            fill="url(#lcdGlow)"
            stroke="rgba(200,255,255,0.25)"
            strokeWidth="2"
          />
          <text
            x="0"
            y="6"
            textAnchor="middle"
            fontSize="12"
            fill="#c9fbff"
            style={{ textShadow: "0 0 10px rgba(0,255,255,0.4)" }}
          >
            ⚓ Harbor Helm
          </text>
        </g>
      </svg>
    </div>
  );
}
