// ============================================================================
// 🌊 DeepWavz Emotion Canon — Single Source of Truth
// ----------------------------------------------------------------------------
// • DO NOT EDIT WITHOUT EXPLICIT PROTOCOL APPROVAL
// • Used by: Cultural Window, Brain, UI, Artist Boathouse
// • Defines: canonical emotion names, order, EV anchors, F1/F2 intensities
// • No logic here — ONLY data.
// ============================================================================

export type EmotionKey =
  | "EchoesOfBlue"
  | "LowTide"
  | "ChoppyWaters"
  | "StillWaters"
  | "InspirationIsland"
  | "HeartInStereo"
  | "InTheZone"
  | "FullSail"
  | "StormSurge";

// ---------------------------------------------------------------------------
// 🌈 Canonical Display Names (UI-facing, all other systems reference keys)
// ---------------------------------------------------------------------------
export const EmotionDisplayNames: Record<EmotionKey, string> = {
  EchoesOfBlue: "Echoes of Blue",
  LowTide: "Low Tide",
  ChoppyWaters: "Choppy Waters",
  StillWaters: "Still Waters",
  InspirationIsland: "Inspiration Island",
  HeartInStereo: "Heart in Stereo",
  InTheZone: "In the Zone",
  FullSail: "Full Sail",
  StormSurge: "Storm Surge",
};

// ---------------------------------------------------------------------------
// 🌉 Canonical Ordering (Brain arcs follow this order)
// ---------------------------------------------------------------------------
export const EmotionArcOrder: EmotionKey[] = [
  "EchoesOfBlue",
  "LowTide",
  "ChoppyWaters",
  "StillWaters",
  "InspirationIsland",
  "HeartInStereo",
  "InTheZone",
  "FullSail",
  "StormSurge",
];

// ---------------------------------------------------------------------------
// 🔋 EV Anchors (F1 + F2 for each emotion)
// • These are NOT interpreted by the Brain directly —
//   they contextualize AI emotion assignments and provide stable arcs.
// ---------------------------------------------------------------------------

export const EVAnchors: Record<
  EmotionKey,
  {
    F1: { energy: number; valence: number };
    F2: { energy: number; valence: number };
  }
> = {
  EchoesOfBlue: {
    F1: { energy: 0.28, valence: 0.22 },
    F2: { energy: 0.22, valence: 0.15 },
  },
  LowTide: {
    F1: { energy: 0.24, valence: 0.18 },
    F2: { energy: 0.18, valence: 0.12 },
  },
  ChoppyWaters: {
    F1: { energy: 0.48, valence: 0.32 },
    F2: { energy: 0.62, valence: 0.26 },
  },
  StillWaters: {
    F1: { energy: 0.28, valence: 0.44 },
    F2: { energy: 0.36, valence: 0.48 },
  },
  InspirationIsland: {
    F1: { energy: 0.48, valence: 0.60 },
    F2: { energy: 0.58, valence: 0.66 },
  },
  HeartInStereo: {
    F1: { energy: 0.36, valence: 0.62 },
    F2: { energy: 0.44, valence: 0.72 },
  },
  InTheZone: {
    F1: { energy: 0.52, valence: 0.64 },
    F2: { energy: 0.66, valence: 0.70 },
  },
  FullSail: {
    F1: { energy: 0.68, valence: 0.74 },
    F2: { energy: 0.78, valence: 0.82 },
  },
  StormSurge: {
    F1: { energy: 0.58, valence: 0.18 },
    F2: { energy: 0.72, valence: 0.12 },
  },
};

// ============================================================================
// 🧩 End Emotion Canon
// ============================================================================
