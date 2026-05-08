// 🌊 DeepWavz Emotion Options — Nine-Emotion System (v1.0)
// -----------------------------------------------------------------------------
// Single source of truth for:
//  • Emotion IDs
//  • Labels
//  • Icons
//  • F1/F2 Anchors (valence + energy)
//  • Organic Emotional Geometry + 10–15% overlap
//  • Hybrid intensity model (0–100% slider interpolation)
// -----------------------------------------------------------------------------
// Huber Protocol: Full-file return, no external rewrites.

// 🎨 Emotion Icons — Import paths relative to src/assets/emotions
// NOTE: Add missing icon for Choppy Waters: choppy_waters.png

import sandprintsIcon from "@/assets/emotions/Lowtide2.png";
import imagineIslandIcon from "@/assets/emotions/Fairwinds2.png";
import echoesIcon from "@/assets/emotions/Echoesofblue2.png";
import stillWatersIcon from "@/assets/emotions/Stillwaters2.png";
import heartInStereoIcon from "@/assets/emotions/Romance2.png";
import inTheZoneIcon from "@/assets/emotions/Inthezone2.png";
import fullSailIcon from "@/assets/emotions/Fullsail2.png";
import stormSurgeIcon from "@/assets/emotions/Stormsurge2.png";
import choppyWatersIcon from "@/assets/emotions/Choppywaters2.png"; // ← Add this PNG to assets!


// -----------------------------------------------------------------------------
// 📌 Emotion Structure
// -----------------------------------------------------------------------------

export type EmotionAnchor = {
  valence: number; // 0.00 – 1.00
  energy: number;  // 0.00 – 1.00
};

export type EmotionOption = {
  id: string;                       // canonical name
  label: string;                    // UI label
  icon: string;                     // icon path
  anchors: { F1: EmotionAnchor; F2: EmotionAnchor }; // intensity anchors
};

// -----------------------------------------------------------------------------
// 🌊 DeepWavz Emotional Map v1.0 — Anchors (F1 & F2)
// -----------------------------------------------------------------------------

export const EMOTION_OPTIONS: EmotionOption[] = [

  // 1. Choppy Waters — Anxiety / Overwhelmed / Overthinking
  {
    id: "Choppy Waters",
    label: "Choppy Waters",
    descriptor: "Release",
    icon: choppyWatersIcon,
    anchors: {
      F1: { valence: 0.30, energy: 0.45 },
      F2: { valence: 0.20, energy: 0.60 },
    },
  },

  // 2. Echoes of Blue — Sadness / Heavy Emotional Pain
  {
    id: "Echoes of Blue",
    label: "Echoes of Blue",
    descriptor: "Float",
    icon: echoesIcon,
    anchors: {
      F1: { valence: 0.30, energy: 0.30 },
      F2: { valence: 0.15, energy: 0.25 },
    },
  },

  // 3. Low Tide — Low Energy / Unmotivated
  {
    id: "low_tide",
    label: "Low Tide",
    descriptor: "Breathe",
    icon: sandprintsIcon,
    anchors: {
      F1: { valence: 0.40, energy: 0.30 },
      F2: { valence: 0.35, energy: 0.35 },
    },
  },

  // 4. Still Waters — Peaceful / Calm / Rested
  {
  id: "Still Waters",
  label: "Still Waters",
  descriptor: "Calm",
  icon: stillWatersIcon,
  aliases: ["still water", "still waters", "calm", "peaceful", "quiet"],
  anchors: {
    F1: { valence: 0.55, energy: 0.25 },
    F2: { valence: 0.60, energy: 0.20 },
  },
},

  // 5. Heart in Stereo — Warm / Intimate / Romantic
  {
    id: "Heart in Stereo",
    label: "Romance",
    descriptor: "Connect",
    icon: heartInStereoIcon,
    anchors: {
      F1: { valence: 0.65, energy: 0.35 },
      F2: { valence: 0.75, energy: 0.45 },
    },
  },

  // 6. Inspiration Island — Dreamy / Creative / Ethereal
  {
    id: "Inspiration Island",
    label: "Fair Winds",
    descriptor: "Lift",
    icon: imagineIslandIcon,
    anchors: {
      F1: { valence: 0.60, energy: 0.35 },
      F2: { valence: 0.75, energy: 0.45 },
    },
  },

  // 7. In the Zone — Focused / Locked In / Flow State
 {
  id: "In the Zone",
  label: "Streamlined",
  descriptor: "Groove",
  icon: inTheZoneIcon,
  aliases: ["streamlined", "stream line", "streamlined", "focus", "focused"],
  anchors: {
    F1: { valence: 0.55, energy: 0.50 },
    F2: { valence: 0.60, energy: 0.65 },
  },
},

  // 8. Full Sail — Upbeat / Confident / Energized
  {
    id: "Full Sail",
    label: "Full Sail",
    descriptor: "Soar",
    icon: fullSailIcon,
    anchors: {
      F1: { valence: 0.70, energy: 0.65 },
      F2: { valence: 0.80, energy: 0.75 },
    },
  },

  // 9. Storm Surge — Anger / Frustration / Emotional Intensity
  {
    id: "Storm Surge",
    label: "Storm Surge",
    descriptor: "Rage",
    icon: stormSurgeIcon,
    anchors: {
      F1: { valence: 0.25, energy: 0.65 },
      F2: { valence: 0.15, energy: 0.80 },
    },
  },
];

// -----------------------------------------------------------------------------
// 🔎 Quick Lookup Map (id → emotion)
// -----------------------------------------------------------------------------

export const EMOTION_MAP: Record<string, EmotionOption> = EMOTION_OPTIONS.reduce(
  (acc, e) => {
    // original ID mapping (keep)
    acc[e.id] = e;

    // ✅ NEW — label-based mapping (what voice uses)
    acc[e.label.toLowerCase()] = e;

    return acc;
  },
  {} as Record<string, EmotionOption>
);

// -----------------------------------------------------------------------------
// 🔏 File Integrity — DeepWavz Emotional Engine v1.0
//  • Nine-emotion organic model
//  • F1/F2 anchors + slider interpolation ready
//  • Loved by PlaylistBuilder_SlopeEngine v2
//  • Fully Huber Protocol compliant
// -----------------------------------------------------------------------------
