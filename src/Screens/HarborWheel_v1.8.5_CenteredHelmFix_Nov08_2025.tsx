// 🌊 DeepWavz — HarborWheel_v1.8.5_CenteredHelmFix_Nov08_2025.tsx
// -----------------------------------------------------------------------------
// ⚓️ Perfectly Centered Captain’s Helm
// • Fully centered alignment within parent container
// • Weighted spin inertia + natural stop resistance
// • Rich teak/mahogany wood tones + brass accents
// • Anchor pulse center (LCD simulation)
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

export default function HarborWheel_v1_8_5_CenteredHelmFix() {
  const rot = useMotionValue(0);
  const [dragging, setDragging] = useState(false);
  const [anchored, setAnchored] = useState(false);
  const idleTimer = useRef<NodeJS.Timeout | null>(null);

  // Weighted spin inertia: adds natural lag and decay
  const velocity = useRef(0);
  const resistance = 0.92; // friction factor per frame
  const maxVelocity = 6;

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

  // Idle (anchor) detector
  useEffect(() => {
    const unsub = rot.on("change", () => {
      setAnchored(false);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => setAnchored(true), 2000);
    });
    return () => unsub();
  }, []);

  const snapToNearest = () => {
    const current = rot.get();
    const snapped = Math.round(current / 45) * 45;
    animate(rot, snapped, {
      type: "spring",
      stiffness: 70,
      damping: 16,
      duration: 0.6,
    });
  };

  const onDown = () => setDragging(true);
  const onUp = () => {
    setDragging(false);
    snapToNearest();
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    const newRotation = (angle + 90) * 0.45;
    velocity.current = Math.max(-maxVelocity, Math.min(maxVelocity, newRotation - rot.get()));
    rot.set(newRotation);
  };

  // Subtle LCD pulse for realism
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
      {/* Soft shadow for depth */}
      <div
        className="absolute w-[340px] h-[340px] rounded-full"
        style={{
          boxShadow: "0px 18px 36px rgba(0,0,0,0.55)",
          filter: "blur(4px)",
        }}
      ></div>

      {/* Centered SVG */}
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%) scale(1)",
          overflow: "visible",
        }}
        className="pointer-events-none"
      >
        <defs>
          {/* Rich teak to mahogany gradient */}
          <linearGradient id="teakDeep" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5528" />
            <stop offset="45%" stopColor="#6a3f20" />
            <stop offset="100%" stopColor="#4a2a13" />
          </linearGradient>

          {/* Brass sheen */}
          <radialGradient id="brassGlow" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#f7e7b0" stopOpacity="0.45" />
            <stop offset="70%" stopColor="#b68a3a" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#7a541e" stopOpacity="0.25" />
          </radialGradient>

          {/* Handle wood */}
          <linearGradient id="handleWood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9a6a39" />
            <stop offset="100%" stopColor="#5d3a1f" />
          </linearGradient>

          {/* LCD glass */}
          <radialGradient id="lcd" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="rgba(0,255,255,0.35)" />
            <stop offset="70%" stopColor="rgba(30,130,150,0.15)" />
            <stop offset="100%" stopColor="rgba(10,80,100,0.08)" />
          </radialGradient>

          {/* Anchor pulse glow */}
          <radialGradient id="anchorPulse" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="rgba(140,255,240,0.65)" />
            <stop offset="70%" stopColor="rgba(140,255,240,0.18)" />
            <stop offset="100%" stopColor="rgba(140,255,240,0.0)" />
          </radialGradient>
        </defs>

        <motion.g
          style={{ rotate: rot, originX: "50%", originY: "50%" }}
          transform={`translate(${CENTER} ${CENTER})`}
        >
          {/* Handles */}
          {[...Array(SPOKES)].map((_, i) => {
            const a = (i * 360) / SPOKES;
            const rad = (Math.PI * a) / 180;
            const hx = Math.cos(rad) * (RIM_OUTER / 2 + 6);
            const hy = Math.sin(rad) * (RIM_OUTER / 2 + 6);

            return (
              <g
                key={i}
                transform={`translate(${hx} ${hy}) rotate(${a})`}
                style={{ filter: "drop-shadow(0px 1px 1px rgba(0,0,0,0.35))" }}
              >
                <rect
                  x={-HANDLE_THICK / 2}
                  y={-HANDLE_LEN}
                  width={HANDLE_THICK}
                  height={HANDLE_LEN}
                  rx={HANDLE_THICK / 2}
                  fill="url(#handleWood)"
                />
                <circle
                  cx={0}
                  cy={-HANDLE_LEN}
                  r={HANDLE_THICK / 1.6}
                  fill="url(#handleWood)"
                  stroke="#caa06b"
                  strokeWidth="0.6"
                />
                <ellipse
                  cx={-2}
                  cy={-HANDLE_LEN - 2}
                  rx={HANDLE_THICK / 3.4}
                  ry={HANDLE_THICK / 5}
                  fill="rgba(255,255,255,0.35)"
                />
              </g>
            );
          })}

          {/* Wooden Rim */}
          <circle
            r={RIM / 2}
            fill="url(#teakDeep)"
            stroke="url(#brassGlow)"
            strokeWidth="14"
            style={{ filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.55))" }}
          />

          {/* Brass highlight ring */}
          <circle
            r={RIM / 2 - 8}
            fill="none"
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="2"
          />
        </motion.g>

        {/* LCD Hub */}
        <g transform={`translate(${CENTER} ${CENTER})`}>
          <circle
            r={60}
            fill="url(#lcd)"
            stroke="rgba(200,255,255,0.25)"
            strokeWidth="2"
            style={{
              filter:
                "drop-shadow(0 0 22px rgba(0,255,255,0.25)) drop-shadow(0 0 6px rgba(255,255,255,0.3))",
            }}
          />
          <motion.circle
            r={anchored ? 62 : 48}
            fill="url(#anchorPulse)"
            initial={false}
            animate={{ opacity: anchored ? 0.8 : 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
          <motion.text
            x="0"
            y="6"
            textAnchor="middle"
            fontSize="12"
            fill="#c9fbff"
            style={{
              textShadow: "0 0 10px rgba(0,255,255,0.4)",
            }}
          >
            ⚓ Harbor Helm
          </motion.text>
        </g>
      </svg>
    </div>
  );
}
