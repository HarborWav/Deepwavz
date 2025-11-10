// 🌊 DeepWavz — HarborWheel_vFinal_MergeVisual_v3_Nov09_2025.tsx
// -----------------------------------------------------------------------------
// ⚓ Captain’s Helm — Dual Ring & 8-Spoke Visual Build
// • 8 full-length spokes reaching the hub center
// • Inner ring (CURRENT) / outer ring (DESIRED) click flow
// • Glow + brass aesthetic retained
// • Perfect snap-to-45° inertia physics preserved
// • Drop-in replacement — compatible with playlistBuilder_active
// -----------------------------------------------------------------------------

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, animate, useTransform } from "framer-motion";

type Emotion = { name: string; color: string };

export default function HarborWheel_vFinal_MergeVisual_v3() {
  const SIZE = 460;
  const SPOKES = 8;
  const INNER_R = 100;
  const HANDLE_LEN = 50;
  const HANDLE_THICK = 16;

  // ──────────── Motion Physics ──────────────
  const rot = useMotionValue(0);
  const dragging = useRef(false);
  const v = useRef(0);
  const friction = 0.94;
  const vmax = 6;

  // ──────────── Emotion List ──────────────
  const emotions: Emotion[] = [
    { name: "Hurricane Warning", color: "#f9d648" },
    { name: "Echoes of Blue", color: "#3ec7f4" },
    { name: "Still Waters", color: "#22d3a8" },
    { name: "Heart in Stereo", color: "#f66ca6" },
    { name: "Imagine Island", color: "#b9a4e6" },
    { name: "In the Zone", color: "#9c80f8" },
    { name: "Full Sail", color: "#48f2c2" },
    { name: "Storm Surge", color: "#f85c5c" },
  ];

  // Align moods evenly around wheel (start top)
  const baseAngles = emotions.map((_, i) => i * 45 - 90);

  // ──────────── Selection State ──────────────
  const [currentSel, setCurrentSel] = useState<Emotion | null>(null);
  const [desiredSel, setDesiredSel] = useState<Emotion | null>(null);
  const [phase, setPhase] = useState<"current" | "desired">("current");

  // ──────────── Anchor Pulse ──────────────
  const [anchored, setAnchored] = useState(false);
  const idleTimer = useRef<number | null>(null);
  const lcdPulse = useTransform(rot, [0, 180], [1, 1.06]);

  // Glow reactivity
  const [, setTick] = useState(0);
  useEffect(() => {
    const unsub = rot.on("change", () => {
      setAnchored(false);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => setAnchored(true), 2000);
      setTick((t) => t + 1);
    });
    return () => unsub();
  }, []);

  // Inertia
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (!dragging.current && Math.abs(v.current) > 0.01) {
        v.current *= friction;
        rot.set(rot.get() + v.current);
        raf = requestAnimationFrame(loop);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // ──────────── Handlers ──────────────
  const onDown = () => (dragging.current = true);
  const onUp = () => {
    dragging.current = false;
    const val = rot.get();
    const snapped = Math.round(val / 45) * 45;
    animate(rot, snapped, { type: "spring", stiffness: 260, damping: 24 });
  };
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging.current) return;
    const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    v.current = Math.max(-vmax, Math.min(vmax, angle - rot.get()));
    rot.set(angle);
  };

  const pickEmotion = (e: Emotion, ring: "current" | "desired") => {
    if (ring === "current") setCurrentSel(e);
    else setDesiredSel(e);
  };

  const labelForCenter = () => {
    if (!currentSel && !desiredSel) return "Select CURRENT";
    if (currentSel && !desiredSel) return `Current: ${currentSel.name}\nSelect DESIRED`;
    return `${currentSel?.name}  →  ${desiredSel?.name}`;
  };

  const verticalGlow = (angleDeg: number) => {
    const total = angleDeg + rot.get();
    const a = ((((total + 180) % 360) + 360) % 360) - 180;
    const dist = Math.min(Math.abs(a), 45);
    const w = 1 - dist / 45;
    return Math.max(0, Math.min(1, w));
  };

  // ──────────── SVG ──────────────
  return (
    <div className="w-[460px] h-[460px] flex items-center justify-center">
      <svg
        width={SIZE}
        height={SIZE}
        viewBox="-230 -230 460 460"
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerMove={onMove}
        role="application"
        aria-label="Captain’s Helm"
      >
        <defs>
          <radialGradient id="woodLight" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#c68645" />
            <stop offset="40%" stopColor="#8b5528" />
            <stop offset="100%" stopColor="#4a2a13" />
          </radialGradient>
          <radialGradient id="brassGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#f3e2a2" />
            <stop offset="55%" stopColor="#c79a3a" />
            <stop offset="100%" stopColor="#825f22" />
          </radialGradient>
          <radialGradient id="lcd" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="rgba(0,255,255,0.35)" />
            <stop offset="70%" stopColor="rgba(30,130,150,0.15)" />
            <stop offset="100%" stopColor="rgba(10,80,100,0.08)" />
          </radialGradient>
        </defs>

        {/* Drop shadow */}
        <ellipse cx="0" cy="100" rx="120" ry="34" fill="rgba(0,0,0,0.45)" opacity="0.35" />

        {/* Helm */}
        <motion.g style={{ rotate: rot }}>
          {/* Handles */}
          {Array.from({ length: SPOKES }).map((_, i) => {
            const angle = i * 45;
            const rad = (Math.PI * angle) / 180;
            const x = Math.cos(rad) * (INNER_R + 38);
            const y = Math.sin(rad) * (INNER_R + 38);
            return (
              <g key={`h-${i}`} transform={`translate(${x} ${y}) rotate(${angle})`}>
                <rect
                  x={-HANDLE_THICK / 2}
                  y={-HANDLE_LEN}
                  width={HANDLE_THICK}
                  height={HANDLE_LEN}
                  rx={HANDLE_THICK / 2}
                  fill="url(#woodLight)"
                />
                <circle
                  cx={0}
                  cy={-HANDLE_LEN}
                  r={HANDLE_THICK / 2}
                  fill="url(#woodLight)"
                  stroke="#d3b57a"
                  strokeWidth="0.8"
                />
              </g>
            );
          })}

          {/* Outer Rim */}
          <circle
            r={INNER_R + 22}
            fill="url(#woodLight)"
            stroke="url(#brassGlow)"
            strokeWidth="14"
            style={{ filter: "drop-shadow(0 3px 12px rgba(0,0,0,0.6))" }}
          />

          {/* Bolts */}
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * 360) / 12;
            const rad = (Math.PI * a) / 180;
            const rx = Math.cos(rad) * (INNER_R + 6);
            const ry = Math.sin(rad) * (INNER_R + 6);
            return <circle key={`b-${i}`} cx={rx} cy={ry} r={2.2} fill="#d8c07e" />;
          })}

          {/* Spokes */}
          {Array.from({ length: SPOKES }).map((_, i) => {
            const a = (i * 45) * (Math.PI / 180);
            const x = Math.cos(a) * (INNER_R - 6);
            const y = Math.sin(a) * (INNER_R - 6);
            return (
              <line
                key={`s-${i}`}
                x1="0"
                y1="0"
                x2={x}
                y2={y}
                stroke="url(#brassGlow)"
                strokeWidth="6"
                strokeLinecap="round"
              />
            );
          })}
        </motion.g>

        {/* LCD Hub */}
        <motion.circle
          r={42}
          fill="url(#lcd)"
          stroke="rgba(200,255,255,0.3)"
          strokeWidth="2"
          style={{
            filter:
              "drop-shadow(0 0 18px rgba(0,255,255,0.25)) drop-shadow(0 0 4px rgba(255,255,255,0.3))",
            scale: lcdPulse,
          }}
        />
        <text
          x="0"
          y="-2"
          textAnchor="middle"
          fontSize="11"
          fill="#c9fbff"
          fontWeight={700}
        >
          ⚓ Harbor Helm
        </text>
        <text
          x="0"
          y="18"
          textAnchor="middle"
          fontSize="9"
          fill="#bfefff"
          style={{ whiteSpace: "pre" }}
        >
          {labelForCenter()}
        </text>

        {/* Emotion Rings */}
        {emotions.map((e, i) => {
          const angle = baseAngles[i];
          const rad = (Math.PI * angle) / 180;
          const R_inner = INNER_R + 80;
          const R_outer = INNER_R + 110;

          const xInner = Math.cos(rad) * R_inner;
          const yInner = Math.sin(rad) * R_inner;
          const xOuter = Math.cos(rad) * R_outer;
          const yOuter = Math.sin(rad) * R_outer;

          const isCurrent = currentSel?.name === e.name;
          const isDesired = desiredSel?.name === e.name;
          const glow = verticalGlow(angle);

          const labelDY = yOuter > 0 ? 30 : 28;

          return (
            <g key={e.name}>
              {/* Inner (CURRENT) */}
              <g
                transform={`translate(${xInner},${yInner})`}
                onClick={() => pickEmotion(e, "current")}
                style={{ cursor: "pointer" }}
              >
                {glow > 0 && <circle r="20" fill="white" opacity={0.08 * glow} />}
                <circle
                  r="12"
                  fill={e.color}
                  stroke={isCurrent ? "#bfffff" : "white"}
                  strokeWidth={isCurrent ? 2.8 : 1.4}
                />
              </g>

              {/* Outer (DESIRED) */}
              <g
                transform={`translate(${xOuter},${yOuter})`}
                onClick={() => pickEmotion(e, "desired")}
                style={{ cursor: "pointer" }}
              >
                <circle
                  r="12"
                  fill={e.color}
                  stroke={isDesired ? "#ffe18a" : "white"}
                  strokeWidth={isDesired ? 2.8 : 1.4}
                />
                <text
                  x="0"
                  y={labelDY}
                  textAnchor="middle"
                  fontSize="9"
                  fill="white"
                  style={{ fontWeight: 600, pointerEvents: "none" }}
                >
                  {e.name}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
