// ============================================================================
// 🧭 DeepWavz — Journey Framing Layer (v0.4 — Editable Channel Frames)
// ----------------------------------------------------------------------------
// PURPOSE:
//   Turn Journey inputs (moods + duration + discovery + activity/env) into a
//   deterministic emotional "flight plan" that the Brain + Builder can execute.
//
// Huber-safe guarantees:
//   • Inputs unchanged (do NOT rename incoming fields)
//   • Existing outputs preserved (do NOT rename existing return keys)
//   • New fields are additive only (safe to ignore downstream for now)
//   • Root compatibility fields preserved for downstream consumers:
//       selectedGenres, selectedArtists, environment, activity
// ============================================================================

export type Journey = {
  currentMood: string;
  desiredMood: string;
  duration?: number;   // minutes
  discovery?: number;  // 0–100

  // Optional context
  environment?: string;
  activity?: string;

  // Optional intent
  selectedGenres?: string[];
  selectedArtists?: string[];

  // Optional toggles (safe: ignored unless used downstream)
  ambientEnabled?: boolean;

  [k: string]: any;
};

// -----------------------------------------------------------------------------
// Canonical Emotion Keys (ARC system)
// -----------------------------------------------------------------------------
export type EmotionKey =
  | "EchoesOfBlue"
  | "LowTide"
  | "StillWaters"
  | "InspirationIsland"
  | "InTheZone"
  | "FullSail"
  | "StormSurge"
  | "ChoppyWaters"
  | "HeartsInStereo"
  | "Unknown";

// IMPORTANT: This order is kept aligned with the existing live resolver’s rank
// semantics. StormSurge is last (highest rank) in the current ladder.
// NOTE: This is NOT used to derive transitions anymore—only compatibility.
const CANONICAL_ORDER: EmotionKey[] = [
  "EchoesOfBlue",
  "LowTide",
  "ChoppyWaters",
  "StillWaters",
  "InspirationIsland",
  "HeartsInStereo",
  "InTheZone",
  "FullSail",
  "StormSurge",
];

const DISPLAY_TO_KEY: Record<string, EmotionKey> = {
  "echoes of blue": "EchoesOfBlue",
  "echoesofblue": "EchoesOfBlue",
  "echoes": "EchoesOfBlue",

  "low tide": "LowTide",
  "lowtide": "LowTide",
  "low": "LowTide",

  "still waters": "StillWaters",
  "stillwaters": "StillWaters",
  "still": "StillWaters",

  "inspiration island": "InspirationIsland",
  "inspirationisland": "InspirationIsland",
  "inspire island": "InspirationIsland",
  "inspireisland": "InspirationIsland",
  "imagine island": "InspirationIsland",
  "imagineisland": "InspirationIsland",
  "inspiration": "InspirationIsland",

  "in the zone": "InTheZone",
  "inthezone": "InTheZone",
  "zone": "InTheZone",

  "full sail": "FullSail",
  "fullsail": "FullSail",
  "full": "FullSail",

  "storm surge": "StormSurge",
  "stormsurge": "StormSurge",
  "storm": "StormSurge",

  "choppy waters": "ChoppyWaters",
  "choppywaters": "ChoppyWaters",
  "choppy": "ChoppyWaters",

  "heart in stereo": "HeartsInStereo",
  "hearts in stereo": "HeartsInStereo",
  "heartinstereo": "HeartsInStereo",
  "heartsinstereo": "HeartsInStereo",
  "romantic": "HeartsInStereo",
};

function normalizeEmotion(input: string | undefined | null): EmotionKey {
  if (!input || input === "") return "StillWaters";
  const raw = String(input).trim();
  const key = raw.toLowerCase();
  return DISPLAY_TO_KEY[key] || (DISPLAY_TO_KEY[key.replace(/\s+/g, "")] || "StillWaters");
}

function moodRankFor(key: EmotionKey): number {
  const idx = CANONICAL_ORDER.indexOf(key);
  return idx >= 0 ? idx : 0;
}

// -----------------------------------------------------------------------------
// Activity / Environment classification (minimal, stable)
// -----------------------------------------------------------------------------
type ActivityVariant = "still" | "active" | "intense";

function classifyActivityVariant(activity?: string, environment?: string): ActivityVariant {
  const a = (activity || "").toLowerCase();
  const e = (environment || "").toLowerCase();

  // still / calm / therapeutic buckets
  if (
    a.includes("meditat") ||
    a.includes("spa") ||
    a.includes("breath") ||
    a.includes("mindful") ||
    a.includes("sleep") ||
    a.includes("pre-bed") ||
    a.includes("rest") ||
    a.includes("bedtime") ||
    a.includes("anxiety") ||
    a.includes("pain management") ||
    a.includes("trauma") ||
    a.includes("ptsd") ||
    a.includes("emotional processing") ||
    a.includes("depression recovery") ||
    a.includes("autism") ||
    a.includes("dementia") ||
    a.includes("memory recall")
  ) return "still";

  // intense buckets
  if (
    a.includes("weight") ||
    a.includes("lift") ||
    a.includes("sprint") ||
    a.includes("spinning") ||
    a.includes("cardio") ||
    a.includes("aerobic") ||
    a.includes("hiit")
  ) return "intense";

  // active default buckets
  if (
    a.includes("run") ||
    a.includes("hiking") ||
    a.includes("walk") ||
    a.includes("bike") ||
    a.includes("work out") ||
    a.includes("workout") ||
    a.includes("cycling")
  ) return "active";

  // environment hint
  if (e.includes("gym")) return "active";

  return "active";
}

// -----------------------------------------------------------------------------
// Channel Archetypes (emotion-purpose structures)
// -----------------------------------------------------------------------------
export type JourneyChannelType =
  // legacy labels (kept so nothing downstream breaks if referenced)
  | "pure_arc"
  | "workout"
  | "flow"
  | "calm"
  // new channel archetypes
  | "DirectAscent"
  | "RegulatedAscent"
  | "RegulationOnly"
  | "Amplification"
  | "CreativeRise"
  | "ControlledDescent"
  | "Stabilization"
  | "LateralModulation"
  | "RomanticRise"
  | "RomanticDeepening"
  | "RomanticRelease"
  | "RomanticAscent"
  // editable activity / therapy channels
  | "MeditationArc"
  | "WalkingFlow"
  | "RunningArc"
  | "WorkoutArc"
  | "FlowState"
  | "CreativeFlow"
  | "TransitionArc"
  | "BoatingDrift"
  | "PlayfulEnergy"
  | "SleepChannel"
  | "AnxietyRegulation"
  | "DepressionRecovery"
  | "PainManagement"
  | "TraumaRegulation"
  | "AutismSensory"
  | "MemoryRecall"
  | "EmotionalProcessing"
  | "FullEnergySurge";

export type JourneyPhase = {
  name:
    | "warmup"
    | "build"
    | "peak"
    | "cooldown"
    | "stabilize"
    | "integrate"
    | "glide"
    | "sustain"
    | "release"
    | "arrive"
    | "early"
    | "mid"
    | "late"
    | "entry";
  weight: number; // 0–1 (sums to ~1)
  intensityBias: "F1" | "balanced" | "F2";
};

export type BackboneSlot = {
  emotionKey: EmotionKey;
  intensity: "F1" | "F2";
  phase?: JourneyPhase["name"];
};

export type BackboneSlotCompat = BackboneSlot & {
  // compatibility only — NOT to be used as emotional authority
  moodRank: number;
};

export type JourneyFrame = {
  // -------------------------------------------------------------------------
  // EXISTING / STABLE FIELDS (unchanged)
  // -------------------------------------------------------------------------
  slope: "up" | "down" | "flat";
  energyArc: "crescendo" | "decrescendo" | "steady";
  tempoPolicy: "tight" | "relaxed";
  cognitiveLoad: "low" | "medium";
  startMoodRank: number;
  endMoodRank: number;
  steps: number;
  discoveryCap: number;

  // REQUIRED compatibility fields (root-level)
  selectedGenres?: string[];
  selectedArtists?: string[];
  environment?: string;
  activity?: string;

  // Existing optional
  intent?: {
    preferredGenres: string[];
    preferredArtists: string[];
    intentStrength: number;
  };

  context?: {
    environment?: string;
    activity?: string;
    strictness?: "soft" | "hard";
  };

  antiDominance?: {
    enable: boolean;
    artistCap: number;
  };

  tempoStart: number;
  tempoEnd: number;

  // -------------------------------------------------------------------------
  // 🆕 Framing additions (safe / optional)
  // -------------------------------------------------------------------------
  targetTrackCount?: number;
  channel?: {
    type: JourneyChannelType;
    variant: ActivityVariant;
    phases: JourneyPhase[];
    spine: EmotionKey[];
  };

  // Authoritative slot plan (what you want to SEE)
  backboneSlots?: BackboneSlot[];

  // Compatibility adapter (hidden consumers only)
  backboneSlotsCompat?: BackboneSlotCompat[];
};

// -----------------------------------------------------------------------------
// Editable Channel Frames (AUTHORITATIVE)
// Edit these directly to tune channel choreography.
// -----------------------------------------------------------------------------
const CHANNEL_FRAMES: Partial<Record<JourneyChannelType, BackboneSlot[]>> = {
  // legacy aliases
  pure_arc: [
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "InspirationIsland", intensity: "F1" },
  ],
  workout: [
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "InspirationIsland", intensity: "F1" },
    { emotionKey: "InTheZone", intensity: "F2" },
    { emotionKey: "FullSail", intensity: "F2" },
    { emotionKey: "InTheZone", intensity: "F1" },
  ],
  flow: [
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "InspirationIsland", intensity: "F1" },
    { emotionKey: "InTheZone", intensity: "F1" },
  ],
  calm: [
    { emotionKey: "LowTide", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
  ],

  // core emotional channels
  DirectAscent: [
    { emotionKey: "EchoesOfBlue", intensity: "F2" },
    { emotionKey: "LowTide", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "InspirationIsland", intensity: "F1" },
    { emotionKey: "InTheZone", intensity: "F1" },
    { emotionKey: "FullSail", intensity: "F1" },
    { emotionKey: "FullSail", intensity: "F2" },
  ],
  RegulatedAscent: [
    { emotionKey: "StormSurge", intensity: "F2" },
    { emotionKey: "ChoppyWaters", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "InspirationIsland", intensity: "F1" },
    { emotionKey: "InTheZone", intensity: "F1" },
    { emotionKey: "FullSail", intensity: "F1" },
  ],
  RegulationOnly: [
    { emotionKey: "StormSurge", intensity: "F2" },
    { emotionKey: "ChoppyWaters", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "LowTide", intensity: "F1" },
  ],
  Amplification: [
    { emotionKey: "InspirationIsland", intensity: "F1" },
    { emotionKey: "InspirationIsland", intensity: "F2" },
    { emotionKey: "InTheZone", intensity: "F1" },
    { emotionKey: "InTheZone", intensity: "F2" },
    { emotionKey: "FullSail", intensity: "F1" },
    { emotionKey: "FullSail", intensity: "F2" },
  ],
  CreativeRise: [
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "InspirationIsland", intensity: "F1" },
    { emotionKey: "InspirationIsland", intensity: "F2" },
    { emotionKey: "InTheZone", intensity: "F1" },
    { emotionKey: "InTheZone", intensity: "F2" },
  ],
  ControlledDescent: [
    { emotionKey: "FullSail", intensity: "F2" },
    { emotionKey: "InTheZone", intensity: "F1" },
    { emotionKey: "InspirationIsland", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "LowTide", intensity: "F1" },
  ],
  Stabilization: [
    { emotionKey: "EchoesOfBlue", intensity: "F1" },
    { emotionKey: "LowTide", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "InspirationIsland", intensity: "F1" },
  ],
  LateralModulation: [
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
  ],

  // therapy / specialty channels
  SleepChannel: [
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "StillWaters", intensity: "F1" },
    { emotionKey: "LowTide", intensity: "F1" },
    { emotionKey: "LowTide", intensity: "F1" },
    { emotionKey: "LowTide", intensity: "F2" },
    { emotionKey: "LowTide", intensity: "F2" },
  ],
};

// -----------------------------------------------------------------------------
// Activity override selector
// Activities / therapeutic intents can pick a preferred channel frame first.
// User start/end emotions are still respected later by backbone reconciliation.
// -----------------------------------------------------------------------------
function activityChannelOverride(activity?: string, environment?: string): JourneyChannelType | null {
  const a = (activity || "").toLowerCase();
  const e = (environment || "").toLowerCase();

  if (
    a.includes("sleep management") ||
    a.includes("bedtime") ||
    a.includes("pre-bed") ||
    a.includes("sleep")
  ) return "SleepChannel";

  if (
    a.includes("meditat") ||
    a.includes("spa") ||
    a.includes("breath") ||
    a.includes("mindful")
  ) return "MeditationArc";

  if (a.includes("anxiety")) return "AnxietyRegulation";
  if (a.includes("emotional processing")) return "EmotionalProcessing";
  if (a.includes("depression recovery")) return "DepressionRecovery";
  if (a.includes("pain management")) return "PainManagement";
  if (a.includes("trauma") || a.includes("ptsd")) return "TraumaRegulation";
  if (a.includes("autism")) return "AutismSensory";
  if (a.includes("dementia") || a.includes("memory recall")) return "MemoryRecall";

  if (a.includes("weight") || a.includes("lift") || a.includes("work out") || a.includes("workout")) {
    return "WorkoutArc";
  }

  if (
    a.includes("run") ||
    a.includes("spinning") ||
    a.includes("bike") ||
    a.includes("cycling") ||
    a.includes("cardio") ||
    a.includes("aerobic")
  ) return "RunningArc";

  if (a.includes("walk") || a.includes("hiking") || a.includes("recovery") || a.includes("cool-down")) {
    return "WalkingFlow";
  }

  if (
    a.includes("working") ||
    a.includes("studying") ||
    a.includes("reading") ||
    a.includes("background listening")
  ) return "FlowState";

  if (
    a.includes("writing") ||
    a.includes("drawing") ||
    a.includes("painting") ||
    a.includes("making art") ||
    a.includes("music practice") ||
    a.includes("producing") ||
    a.includes("composing")
  ) return "CreativeFlow";

  if (a.includes("playing") || a.includes("playtime") || a.includes("kids activity")) {
    return "PlayfulEnergy";
  }

  if (
    a.includes("commut") ||
    a.includes("driving") ||
    a.includes("public transit")
  ) return "TransitionArc";

  if (
    a.includes("yacht") ||
    a.includes("speed boat") ||
    a.includes("sail boat") ||
    a.includes("canoe") ||
    a.includes("kayak") ||
    a.includes("cruiser") ||
    a.includes("paddle") ||
    a.includes("boating")
  ) return "BoatingDrift";

  if (e.includes("gym")) return "WorkoutArc";

  return null;
}

// -----------------------------------------------------------------------------
// Channel selector (emotion-purpose authority)
// -----------------------------------------------------------------------------
function selectChannel(
  start: EmotionKey,
  end: EmotionKey,
  activity?: string,
  environment?: string
): JourneyChannelType {
  const activityOverride = activityChannelOverride(activity, environment);
  if (activityOverride && start === end) return activityOverride;

  if (start === "Unknown" || end === "Unknown") return "pure_arc";

  // Same-state refinement
  if (start === end) return "LateralModulation";

  // Special emotional journeys
  if (start === "ChoppyWaters" && end === "StormSurge") return "FullEnergySurge";
  if ((start === "ChoppyWaters" || start === "StormSurge") && end === "HeartsInStereo") return "RomanticRise";

  // Romance domain
  if (start === "HeartsInStereo" && end === "HeartsInStereo") return "RomanticDeepening";
  if (start === "HeartsInStereo" && (end === "StillWaters" || end === "LowTide")) return "RomanticRelease";
  if (start === "HeartsInStereo" && end === "FullSail") return "RomanticAscent";
  if (end === "HeartsInStereo") return "RomanticRise";

  // Dysregulated starts
  if ((start === "StormSurge" || start === "ChoppyWaters") && (end === "StillWaters" || end === "LowTide")) {
    return "RegulationOnly";
  }
  if (start === "StormSurge" || start === "ChoppyWaters") return "RegulatedAscent";

  // Stabilization (heavy → calm)
  if (start === "EchoesOfBlue" && end === "StillWaters") return "Stabilization";

  // Amplification (activated → peak)
  if ((start === "InTheZone" || start === "InspirationIsland") && end === "FullSail") {
    return "Amplification";
  }

  // Controlled descent (high → grounded)
  if (
    (start === "FullSail" || start === "InTheZone" || start === "InspirationIsland") &&
    (end === "StillWaters" || end === "LowTide" || end === "EchoesOfBlue")
  ) return "ControlledDescent";

  // Creative Rise (neutral/low → inspiration/zone, not necessarily peak)
  if (
    (start === "StillWaters" || start === "EchoesOfBlue" || start === "LowTide") &&
    (end === "InspirationIsland" || end === "InTheZone")
  ) return "CreativeRise";

  // Default ascent
  if (
    (start === "EchoesOfBlue" || start === "LowTide" || start === "StillWaters") &&
    (end === "InspirationIsland" || end === "InTheZone" || end === "FullSail")
  ) return "DirectAscent";

  // Fallback
  return "pure_arc";
}

// -----------------------------------------------------------------------------
// Backbone helpers
// -----------------------------------------------------------------------------
function defaultEndpointIntensity(
  key: EmotionKey,
  position: "start" | "end"
): "F1" | "F2" {
  if (position === "start") {
    if (
      key === "EchoesOfBlue" ||
      key === "LowTide" ||
      key === "StormSurge" ||
      key === "ChoppyWaters"
    ) return "F2";
    return "F1";
  }

  if (
    key === "FullSail" ||
    key === "InTheZone" ||
    key === "InspirationIsland" ||
    key === "HeartsInStereo" ||
    key === "StormSurge"
  ) return "F2";

  return "F1";
}

// -----------------------------------------------------------------------------
// Channel backbone builder (editable-channel authority)
// User start/end emotions are preserved by reconciling the selected frame.
// -----------------------------------------------------------------------------
function buildChannelBackbone(
  channel: JourneyChannelType,
  start: EmotionKey,
  end: EmotionKey
): BackboneSlot[] {
  const base = CHANNEL_FRAMES[channel] || [
    { emotionKey: start, intensity: defaultEndpointIntensity(start, "start") },
    { emotionKey: end, intensity: defaultEndpointIntensity(end, "end") },
  ];

  let working = base.slice();

  // Respect user start emotion
  const startIdx = working.findIndex(s => s.emotionKey === start);
  if (startIdx >= 0) {
    working = working.slice(startIdx);
  } else {
    working = [
      { emotionKey: start, intensity: defaultEndpointIntensity(start, "start") },
      ...working,
    ];
  }

  // Respect user end emotion
  const endIdx = working.findIndex(s => s.emotionKey === end);
  if (endIdx >= 0) {
    working = working.slice(0, endIdx + 1);
  } else {
    working = [
      ...working,
      { emotionKey: end, intensity: defaultEndpointIntensity(end, "end") },
    ];
  }

  // If same start/end and trimming collapsed everything strangely, keep one slot
  if (working.length === 0) {
    return [{ emotionKey: start, intensity: defaultEndpointIntensity(start, "start") }];
  }

  // If start !== end and frame collapsed to one slot, append end
  if (working.length === 1 && start !== end) {
    working.push({ emotionKey: end, intensity: defaultEndpointIntensity(end, "end") });
  }

  return working;
}

// -----------------------------------------------------------------------------
// Phase templates (activity variant / channel feel)
// -----------------------------------------------------------------------------
function phaseTemplate(variant: ActivityVariant, channel: JourneyChannelType): JourneyPhase[] {
  // Therapeutic / calm channels
  if (
    channel === "SleepChannel" ||
    channel === "MeditationArc" ||
    channel === "AnxietyRegulation" ||
    channel === "TraumaRegulation" ||
    channel === "AutismSensory" ||
    channel === "MemoryRecall" ||
    channel === "PainManagement" ||
    channel === "RegulationOnly" ||
    channel === "Stabilization" ||
    channel === "RomanticRelease"
  ) {
    return [
      { name: "warmup", weight: 0.40, intensityBias: "F1" },
      { name: "build", weight: 0.35, intensityBias: "F1" },
      { name: "cooldown", weight: 0.25, intensityBias: "F1" },
    ];
  }

  if (
    channel === "WorkoutArc" ||
    channel === "RunningArc" ||
    channel === "FullEnergySurge" ||
    channel === "Amplification"
  ) {
    return [
      { name: "warmup", weight: 0.15, intensityBias: "F1" },
      { name: "build", weight: 0.40, intensityBias: "balanced" },
      { name: "peak", weight: 0.30, intensityBias: "F2" },
      { name: "cooldown", weight: 0.15, intensityBias: "F1" },
    ];
  }

  if (variant === "still") {
    return [
      { name: "warmup", weight: 0.35, intensityBias: "F1" },
      { name: "build", weight: 0.40, intensityBias: "balanced" },
      { name: "peak", weight: 0.10, intensityBias: "balanced" },
      { name: "cooldown", weight: 0.15, intensityBias: "F1" },
    ];
  }

  if (variant === "intense") {
    return [
      { name: "warmup", weight: 0.15, intensityBias: "F1" },
      { name: "build", weight: 0.45, intensityBias: "balanced" },
      { name: "peak", weight: 0.30, intensityBias: "F2" },
      { name: "cooldown", weight: 0.10, intensityBias: "F1" },
    ];
  }

  return [
    { name: "warmup", weight: 0.22, intensityBias: "F1" },
    { name: "build", weight: 0.48, intensityBias: "balanced" },
    { name: "peak", weight: 0.20, intensityBias: "F2" },
    { name: "cooldown", weight: 0.10, intensityBias: "F1" },
  ];
}

// -----------------------------------------------------------------------------
// Slot allocation across editable backbone slots
// -----------------------------------------------------------------------------
function allocateCounts(
  templateSlots: BackboneSlot[],
  totalSlots: number,
  channel: JourneyChannelType,
  variant: ActivityVariant
): number[] {
  const n = templateSlots.length;
  if (n <= 0) return [];

  if (totalSlots <= n) {
    const counts = new Array(n).fill(0);

    if (totalSlots === 1) {
      counts[0] = 1;
      return counts;
    }

    counts[0] = 1;
    counts[n - 1] = 1;

    let remaining = totalSlots - 2;
    let idx = 1;
    while (remaining > 0 && idx < n - 1) {
      counts[idx] = 1;
      idx += 1;
      remaining -= 1;
    }

    return counts;
  }

  const weights = templateSlots.map((slot, i) => {
    const k = slot.emotionKey;

    const endBias = i === n - 1 ? 2.2 : i === n - 2 ? 1.4 : 1.0;

    const regulationBias =
      channel === "RegulationOnly" ||
      channel === "Stabilization" ||
      channel === "AnxietyRegulation" ||
      channel === "TraumaRegulation" ||
      channel === "PainManagement" ||
      channel === "AutismSensory" ||
      channel === "SleepChannel"
        ? (k === "StillWaters" || k === "LowTide" ? 1.8 : 1.0)
        : 1.0;

    const romanceBias = k === "HeartsInStereo" ? 1.5 : 1.0;
    const dysBias = (k === "StormSurge" || k === "ChoppyWaters") ? 1.3 : 1.0;

    const activityBias =
      variant === "intense"
        ? (i === 0 || i === n - 1
            ? 0.7
            : 1.4)
        : 1.0;

    return endBias * regulationBias * romanceBias * dysBias * activityBias;
  });

  const wsum = weights.reduce((a, b) => a + b, 0) || 1;
  let counts = weights.map(w => Math.max(1, Math.floor((w / wsum) * totalSlots)));
  let allocated = counts.reduce((a, b) => a + b, 0);

  while (allocated < totalSlots) {
    let bestIdx = 0;
    let bestScore = -Infinity;
    for (let i = 0; i < n; i++) {
      const desired = (weights[i] / wsum) * totalSlots;
      const score = desired - counts[i];
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    counts[bestIdx] += 1;
    allocated += 1;
  }

  while (allocated > totalSlots) {
    let worstIdx = -1;
    let worstScore = -Infinity;
    for (let i = 0; i < n; i++) {
      if (counts[i] <= 1) continue;
      const desired = (weights[i] / wsum) * totalSlots;
      const score = counts[i] - desired;
      if (score > worstScore) {
        worstScore = score;
        worstIdx = i;
      }
    }
    if (worstIdx < 0) break;
    counts[worstIdx] -= 1;
    allocated -= 1;
  }

  return counts;
}

function phaseForIndex(i: number, total: number, phases: JourneyPhase[]): JourneyPhase["name"] {
  if (total <= 1) return phases[0]?.name || "warmup";
  const t = i / (total - 1);
  let acc = 0;
  for (const p of phases) {
    acc += p.weight;
    if (t <= acc + 1e-9) return p.name;
  }
  return phases[phases.length - 1]?.name || "cooldown";
}

function expandSlots(
  templateSlots: BackboneSlot[],
  totalSlots: number,
  channel: JourneyChannelType,
  variant: ActivityVariant,
  phases: JourneyPhase[]
): { slots: BackboneSlot[]; compat: BackboneSlotCompat[] } {
  const counts = allocateCounts(templateSlots, totalSlots, channel, variant);
  const slots: BackboneSlot[] = [];
  const compat: BackboneSlotCompat[] = [];

  for (let idx = 0; idx < templateSlots.length; idx++) {
    const template = templateSlots[idx];
    const c = counts[idx] || 0;

    for (let j = 0; j < c; j++) {
      const pos = slots.length;
      const phase = template.phase ?? phaseForIndex(pos, totalSlots, phases);

      const slot: BackboneSlot = {
        emotionKey: template.emotionKey,
        intensity: template.intensity,
        phase,
      };

      slots.push(slot);
      compat.push({ ...slot, moodRank: moodRankFor(template.emotionKey) });
    }
  }

  if (slots.length > totalSlots) {
    slots.length = totalSlots;
    compat.length = totalSlots;
  } else if (slots.length < totalSlots && templateSlots.length) {
    const lastTemplate = templateSlots[templateSlots.length - 1];
    while (slots.length < totalSlots) {
      const pos = slots.length;
      const phase = lastTemplate.phase ?? phaseForIndex(pos, totalSlots, phases);
      const slot: BackboneSlot = {
        emotionKey: lastTemplate.emotionKey,
        intensity: lastTemplate.intensity,
        phase,
      };
      slots.push(slot);
      compat.push({ ...slot, moodRank: moodRankFor(lastTemplate.emotionKey) });
    }
  }

  return { slots, compat };
}

// -----------------------------------------------------------------------------
// Resolve Journey Frame (stable IO; channel logic additive)
// -----------------------------------------------------------------------------
export function resolveJourneyFrame(journey: Journey): JourneyFrame {
  const {
    currentMood,
    desiredMood,
    duration = 30,
    discovery = 50,
    environment,
    activity,
    selectedGenres = [],
    selectedArtists = [],
    ambientEnabled = false,
  } = journey;

  // Normalize emotions to canonical keys
  const startKey = normalizeEmotion(currentMood);
  const endKey = normalizeEmotion(desiredMood);

  // Existing numeric ranks preserved (compat)
  const startMoodRank = moodRankFor(startKey);
  const endMoodRank = moodRankFor(endKey);

  // Existing slope/arc semantics unchanged
  const slope =
    endMoodRank > startMoodRank ? "up" : endMoodRank < startMoodRank ? "down" : "flat";

  const energyArc =
    slope === "up" ? "crescendo" : slope === "down" ? "decrescendo" : "steady";

  const tempoPolicy = duration <= 30 ? "tight" : "relaxed";

  const cognitiveLoad =
    activity === "Meditating" || activity === "Bedtime / Sleep"
      ? "low"
      : discovery > 70
      ? "medium"
      : "low";

  // Existing steps preserved
  const steps = Math.max(8, Math.min(24, Math.round(duration / 6)));
  const discoveryCap = Math.min(0.6, Math.max(0.1, discovery / 100));

  // Intent strength preserved (soft bias)
  const intentStrength =
    selectedGenres.length > 0 || selectedArtists.length > 0 ? 1 : 0;

  const contextStrictness: "soft" | "hard" =
    selectedGenres.length > 0 || selectedArtists.length > 0 ? "hard" : "soft";

  const antiDominance = {
    enable: true,
    artistCap: selectedArtists.length > 0 ? 3 : 2,
  };

  // Tempo arc preserved (simple; can be refined later)
  const tempoStart = tempoPolicy === "tight" ? 92 : 80;
  const tempoEnd = tempoPolicy === "tight" ? 124 : 112;

  // ---------------------------------------------------------------------------
  // 🆕 Channel + editable backbone selection
  // ---------------------------------------------------------------------------
  const variant = classifyActivityVariant(activity, environment);
  const channelType = selectChannel(startKey, endKey, activity, environment);
  const phases = phaseTemplate(variant, channelType);
  const channelBackbone = buildChannelBackbone(channelType, startKey, endKey);

  // Track count for slot plan (what user expects to see)
  const targetTrackCount = Math.max(8, Math.min(24, Math.round(duration / 4.25)));

  const { slots: backboneSlots, compat: backboneSlotsCompat } = expandSlots(
    channelBackbone,
    targetTrackCount,
    channelType,
    variant,
    phases
  );

  return {
    // Existing
    slope,
    energyArc,
    tempoPolicy,
    cognitiveLoad,
    startMoodRank,
    endMoodRank,
    steps,
    discoveryCap,

    // REQUIRED compatibility fields at root
    selectedGenres,
    selectedArtists,
    environment,
    activity,

    // Existing optional
    intent: {
      preferredGenres: selectedGenres,
      preferredArtists: selectedArtists,
      intentStrength,
    },

    context: {
      environment,
      activity,
      strictness: contextStrictness,
    },

    antiDominance,

    // Tempo arc
    tempoStart,
    tempoEnd,

    // Framing additions
    targetTrackCount,
    channel: {
      type: channelType,
      variant,
      phases,
      spine: channelBackbone.map(s => s.emotionKey),
    },

    // What you want to see (emotionKey + intensity driven)
    backboneSlots,

    // Hidden compatibility adapter (builder can use until migrated)
    backboneSlotsCompat,
  };
}