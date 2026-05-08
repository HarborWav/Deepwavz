// ============================================================================
// 🪝 DeepWavz Backend Cultural Enrichment Engine (Phase 1 — Metadata-Driven)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Perform SLOW, DEEP cultural enrichment (backend only)
//   • Uses METADATA ONLY (Apple/YouTube/Web/title/artist/genres)
//   • Produces backendProfile + confidence for Bayside backend store
//   • NEVER called directly by Playlist Builder or UI
//   • Activated only via:
//         - POST /api/debug/enrich-track
//         - runBaysideEnrichmentBatch (baysideEnrichmentWorker)
// ----------------------------------------------------------------------------
// Huber Protocol (Backend):
//   • Backend-only file (not yet foundational)
//   • Full-file delivery OK
//   • Safe for student debugging & future AI integration
//   • No frontend imports, no React, no TS types
// ============================================================================

// ---------------------------------------------------------------------------
// 0️⃣ Helper: EV Anchors (Energy/Valence targets per Emotion + F1/F2)
//    NOTE: Duplicated from frontend for now to avoid fragile imports.
//    When stable, you can DRY this by importing from a shared module.
// ---------------------------------------------------------------------------

import { assignEmotion } from "./emotionAssignmentRules.js";

import { resolveExternalMetadataV2 as resolveExternalMetadata } from "./externalMetadataResolver_v2.js";


import { getEmotionSignalsFromLLM } from "./getEmotionSignalsFromLLM.js";



const EVAnchors =
  /** @type {Record<string, {F1: {energy:number,valence:number}, F2:{energy:number,valence:number}}>} */ ({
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
  });

// Utility: clamp
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// Utility: EV distance
function distanceEV(a, b) {
  const de = (a.energy ?? 0) - (b.energy ?? 0);
  const dv = (a.valence ?? 0) - (b.valence ?? 0);
  return Math.sqrt(de * de + dv * dv);
}

// ---------------------------------------------------------------------------
// 1️⃣ AI Integration Stubs (Phase 1 — NO real audio used yet)
// ---------------------------------------------------------------------------

async function analyzePreviewAudioWithAI(previewUrl) {
  // NOTE:
  //   For now we DO NOT actually fetch or analyze audio.
  //   We just provide a weak, low-confidence audio stub so
  //   metadata (Apple/YouTube/Web) + title/artist/genres dominate.
  if (!previewUrl) {
    return {
      audioSignal: {
        emotionalEnergy: null,
        emotionalValence: null,
        brightness: null,
        smoothness: null,
        dynamicRange: null,
        rhythmStability: null,
      },
      audioReviewStatus: "none",
      audioScore: 0.05,
      voiceProfile: {
        childVocalLikelihood: 0,
        groupChildrenLikelihood: 0,
        brightVocalSignature: 0,
        noveltyVocalSignature: 0,
      },
    };
  }

  // If we have a preview_url at all, treat it as a hint that
  // the track is "produced enough" and can get a small bump.
  return {
    audioSignal: {
      emotionalEnergy: null, // let metadata drive EV
      emotionalValence: null,
      brightness: 0.5,
      smoothness: 0.5,
      dynamicRange: 0.5,
      rhythmStability: 0.5,
    },
    audioReviewStatus: "stub",
    audioScore: 0.15,
    voiceProfile: {
      childVocalLikelihood: 0,
      groupChildrenLikelihood: 0,
      brightVocalSignature: 0,
      noveltyVocalSignature: 0,
    },
  };
}

async function analyzeLyricsWithAI(track) {
  // Stub for now — we do not have lyrics integration yet.
  // Keep a low lyricScore so metadata + external signals dominate.
  return {
    lyricSignal: {
      sentiment: "neutral",
      warmth: 0.5,
      anxiety: 0.5,
      narrativeArc: "unknown",
      thematicTags: [],
    },
    lyricScore: 0.1,
  };
}

// ---------------------------------------------------------------------------
// 2️⃣ Baseline Signals (Artist / Genre / Spotify metadata)
// ---------------------------------------------------------------------------

function deriveArtistBaselineSignal(artist, genres) {
  const g = (genres || []).map((x) => (x || "").toLowerCase());
  const isChristian = g.some(
    (tag) => tag.includes("worship") || tag.includes("christian")
  );
  const isChildren = g.some(
    (tag) => tag.includes("children") || tag.includes("kids")
  );
  const isHoliday = g.some(
    (tag) => tag.includes("christmas") || tag.includes("holiday")
  );

  return {
    canonicalEmotion: null,
    canonicalIntensity: null,
    isChildren,
    isHoliday,
    isReligious: isChristian,
  };
}

function deriveGenreBaselineSignal(genres, externalMetadata) {
  const g = (genres || []).map((x) => (x || "").toLowerCase());
  const appleGenres = (externalMetadata?.apple?.appleGenres || []).map((x) =>
    (x || "").toLowerCase()
  );

  const allGenres = [...g, ...appleGenres];

  let canonicalEmotion = null;
  let canonicalIntensity = null;

  if (
    allGenres.some(
      (tag) =>
        tag.includes("ambient") ||
        tag.includes("neoclassical") ||
        tag.includes("new age") ||
        tag.includes("instrumental")
    )
  ) {
    canonicalEmotion = "EchoesOfBlue";
    canonicalIntensity = "F1";
  } else if (
    allGenres.some(
      (tag) =>
        tag.includes("acoustic") ||
        tag.includes("folk") ||
        tag.includes("singer-songwriter")
    )
  ) {
    canonicalEmotion = "StillWaters";
    canonicalIntensity = "F1";
  } else if (
    allGenres.some(
      (tag) =>
        tag.includes("edm") ||
        tag.includes("dance") ||
        tag.includes("house") ||
        tag.includes("trance")
    )
  ) {
    canonicalEmotion = "FullSail";
    canonicalIntensity = "F1";
  } else if (
    allGenres.some(
      (tag) =>
        tag.includes("rock") ||
        tag.includes("alt") ||
        tag.includes("indie rock")
    )
  ) {
    canonicalEmotion = "InTheZone";
    canonicalIntensity = "F1";
  } else if (
    allGenres.some(
      (tag) =>
        tag.includes("metal") ||
        tag.includes("hardcore") ||
        tag.includes("screamo")
    )
  ) {
    canonicalEmotion = "StormSurge";
    canonicalIntensity = "F2";
  }

  return { canonicalEmotion, canonicalIntensity };
}

function deriveSpotifySignal(_frontendProfile) {
  // Placeholder: if later we have Spotify audio-features, we can wire them here.
  return { energy: null, valence: null, tempo: null, loudness: null };
}


// ---------------------------------------------------------------------------
// 5️⃣ Fusion: Combine Signals into a Cultural Decision (LLM-FIRST)
// ---------------------------------------------------------------------------

function fuseSignals({
  audioSignal,
  audioScore,
  lyricSignal,
  lyricScore,
  artistBaseline,
  genreBaseline,
  spotifySignal,
  externalMetadata = null,
  llmSignals = {},     // ⭐ NEW — actually receive the LLM signals
  title,
  artist,
}) {
  // -------------------------------
  // 1) Bring forward LLM emotional dimensions
  // -------------------------------
  const sadness     = llmSignals.sadness     ?? 0;
  const romance     = llmSignals.romance     ?? 0;
  const nostalgia   = llmSignals.nostalgia   ?? 0;
  const calm        = llmSignals.calm        ?? 0;
  const anger       = llmSignals.anger       ?? 0;
  const party       = llmSignals.party       ?? 0;
  const focus       = llmSignals.focus       ?? 0;

  const hasUpliftArc = llmSignals.hasUpliftArc ?? false;
  const endsInHope   = llmSignals.endsInHope   ?? false;

  // -------------------------------
  // 2) Compute EV (secondary only)
  // -------------------------------
  let emotionalEnergy = spotifySignal?.energy ?? 0.5;
  let emotionalValence = spotifySignal?.valence ?? 0.5;

  // Genre fallback if no EV at all
  if ((emotionalEnergy == null || emotionalValence == null) &&
      genreBaseline?.canonicalEmotion &&
      EVAnchors?.[genreBaseline.canonicalEmotion])
  {
    const anchor =
      EVAnchors[genreBaseline.canonicalEmotion][
        genreBaseline.canonicalIntensity || "F1"
      ];

    emotionalEnergy = anchor.energy;
    emotionalValence = anchor.valence;
  }

  if (emotionalEnergy == null) emotionalEnergy = 0.5;
  if (emotionalValence == null) emotionalValence = 0.5;

  emotionalEnergy = clamp(emotionalEnergy, 0, 1);
  emotionalValence = clamp(emotionalValence, 0, 1);

  // -------------------------------
  // 3) Cultural Tags
  // -------------------------------
  const culturalTags = [];
  if (romance   > 0.3) culturalTags.push("romantic");
  if (nostalgia > 0.3) culturalTags.push("nostalgic");
  if (calm      > 0.3) culturalTags.push("calm");
  if (party     > 0.3) culturalTags.push("party");

  // -------------------------------
  // 4) Return full LLM-first payload
  // -------------------------------
  return {
    // LLM emotional inputs
    sadness,
    romance,
    nostalgia,
    calm,
    anger,
    party,
    focus,

    hasUpliftArc,
    endsInHope,

    // EV secondary inputs
    emotionalEnergy,
    emotionalValence,

    // pass-through (canonical engine reads these)
    isBreakup: llmSignals.isBreakup ?? false,
    isRomanticContext: llmSignals.isRomanticContext ?? false,
    isNatureThemed: llmSignals.isNatureThemed ?? false,
    isFuneralOrGriefContext: llmSignals.isFuneralOrGriefContext ?? false,
    isWorkoutOrHypeUse: llmSignals.isWorkoutOrHypeUse ?? false,
    isMetalOrAggressive: llmSignals.isMetalOrAggressive ?? false,
    isAcousticBallad: llmSignals.isAcousticBallad ?? false,
    isDancePop: llmSignals.isDancePop ?? false,

    culturalTags,
  };
}


// ---------------------------------------------------------------------------
// 6️⃣ Confidence Computation
// ---------------------------------------------------------------------------


function computeOverallConfidence({
  audioScore,
  lyricScore,
  contentConfidence,
  externalMetadata,
}) {
  // ⚓ FIX: Ensure contentConfidence is always safe (STEP 2 was removed)
  contentConfidence = contentConfidence || {
    childrenConfidence: 0,
    holidayConfidence: 0,
  };

  const base = 0.25;
  const extBoost =
    (externalMetadata?.signals?.romanceLikelihood || 0) * 0.1 +
    (externalMetadata?.signals?.nostalgiaLikelihood || 0) * 0.1 +
    (externalMetadata?.signals?.calmLikelihood || 0) * 0.1 +
    (externalMetadata?.signals?.energyLikelihood || 0) * 0.1;

  const value =
    base +
    0.3 * audioScore +
    0.2 * lyricScore +
    0.05 * (contentConfidence.childrenConfidence || 0) +
    0.05 * (contentConfidence.holidayConfidence || 0) +
    extBoost;

  return clamp(value, 0, 1);
}

// ---------------------------------------------------------------------------
// 7️⃣ MAIN ENTRYPOINT — Called by Debug Route & Batch Worker
// ---------------------------------------------------------------------------

export async function enrichTrackCulturally_backend(input, opts = {}) {

  // -----------------------------------------------------------------------
  // SAFETY: Ensure input object always exists (prevents destructuring crash)
  // -----------------------------------------------------------------------
  const safeInput = input || {};

  // SAFETY: Always extract these fields — required by STEP 3 LLM + fusion
  const {
    trackId = "",
    title = "",
    artist = "",
    genres = [],
    year = null,
    frontendProfile = null,
  } = safeInput;

  const previewUrl = opts.preview_url || "";

  console.log("🎧 [ENRICH] Starting backend enrichment for track:", {
    trackId,
    title,
    artist,
  });

   // ------------------------------------------------------------------------
  // STEP 0 — External Metadata (Apple / YouTube / Web)
  // ------------------------------------------------------------------------

  // SAFE DISABLE:
  // External metadata (Apple/YouTube/Web) is removed in in-house mode.
  // Keeping the variable and logging for stability + future debugging.
  let externalMetadata = null;

  console.log("🌐 [ENRICH] External metadata skipped (in-house mode):", {
    trackId,
    title,
    artist,
    externalMetadata: null,
  });

    // ------------------------------------------------------------------------
  // STEP 1 — Collect Signals (stubs + metadata-driven)
  // ------------------------------------------------------------------------

  // SAFE DISABLE: Audio + lyric analysis stubs are removed.
  // DeepWavz in-house mode relies ONLY on metadata + AI #2 cultural reasoning.
  const audioSignal = null;
  const audioReviewStatus = "none";
  const audioScore = 0;
  const voiceProfile = null;

  const lyricSignal = null;
  const lyricScore = 0;

  // Artist baseline is SAFE — only provides simple metadata flags.
  const artistBaseline = deriveArtistBaselineSignal(artist, genres);

  // SAFE DISABLE: genreBaseline canonicalEmotion assignment is removed.
  // Only pass raw genres (no externalMetadata).
  const genreBaseline = {
    canonicalEmotion: null,
    canonicalIntensity: null,
    genres: (genres || []).map((g) => (g || "").toLowerCase()),
  };

  // SAFE DISABLE: Spotify signal placeholder.
  const spotifySignal = { energy: null, valence: null, tempo: null, loudness: null };

  console.log("🧩 [ENRICH] Baseline signals (in-house mode):", {
    trackId,
    artistBaseline,
    genreBaseline,
  });

// ------------------------------------------------------------------------
// STEP 3 — Emotional Fusion & EV Classification (metadata-driven + LLM)
// ------------------------------------------------------------------------

// 3A — Ask Brightwater LLM for cultural-memory-based EmotionSignals
const llmSignals = await getEmotionSignalsFromLLM({
  title: title || "",
  artist: artist || "",
  genres: genres || [],
  externalDescription: ""   // SAFE: disable external metadata here
});

console.log("🧠 [LLM] Brightwater Signals:", llmSignals);

// 3B — Fuse signals (audio/lyric/spotify fully disabled; LLM-first)
const fused = fuseSignals({
  audioSignal: null,
  audioScore: 0,
  lyricSignal: null,
  lyricScore: 0,
  artistBaseline,
  genreBaseline,
  spotifySignal,
  externalMetadata: null,
  llmSignals,
  title,
  artist
});

console.log("💠 [ENRICH] Fused emotional decision (PRE-CANON):", {
  trackId,
  sadness: fused.sadness,
  romance: fused.romance,
  nostalgia: fused.nostalgia,
  calm: fused.calm,
  anger: fused.anger,
  party: fused.party,
  focus: fused.focus,
  energy: fused.emotionalEnergy,
  valence: fused.emotionalValence
});

// 3C — Canonical DeepWavz emotion assignment
// PRIORITY: Trust Brightwater LLM categorical identity first.
// Fallback: Legacy numeric rule engine only if LLM fails.

let canonical;

const validLLMPrimary =
  llmSignals &&
  typeof llmSignals.primaryEmotion === "string" &&
  llmSignals.primaryEmotion.length > 0;

if (validLLMPrimary) {
  canonical = {
    emotionKey: llmSignals.primaryEmotion,
    emotionIntensity: llmSignals.primaryIntensity,
    secondaryEmotionKey: llmSignals.secondaryEmotion || null,
    secondaryIntensity: llmSignals.secondaryIntensity || null,
    stageAffinity: llmSignals.stageAffinity || null,
    arcDirection: llmSignals.progressionDirection || null
  };

  console.log("🎛️ [CANON] Using Brightwater LLM identity (authoritative):", {
    primary: canonical.emotionKey,
    intensity: canonical.emotionIntensity,
    secondary: canonical.secondaryEmotionKey,
    secondaryIntensity: canonical.secondaryIntensity,
    stage: canonical.stageAffinity,
    arc: canonical.arcDirection
  });

} else {

  canonical = assignEmotion({
    ...fused,
    energy: fused.emotionalEnergy ?? 0.5,
    valence: fused.emotionalValence ?? 0.5
  });

  console.log("🎛️ [CANON] Fallback to numeric rule engine:", {
    primary: canonical.emotionKey,
    intensity: canonical.emotionIntensity,
    secondary: canonical.secondaryEmotionKey,
    secondaryIntensity: canonical.secondaryIntensity,
    stage: canonical.stageAffinity,
    arc: canonical.arcDirection
  });
}


// ------------------------------------------------------------------------
// STEP 4 — Build backendProfile (WITH NARRATIVE)
// ------------------------------------------------------------------------


// Derive a simple movementPulse (body-first entrainment) based on canonical emotion
let movementPulse = "walk"; // fallback

switch (canonical.emotionKey) {
  case "EchoesOfBlue":
    movementPulse =
      canonical.emotionIntensity === "F2" ? "still" : "sway";
    break;

  case "StillWaters":
    movementPulse =
      canonical.emotionIntensity === "F2" ? "sway" : "slow-walk";
    break;

  case "LowTide":
    movementPulse =
      canonical.emotionIntensity === "F2" ? "slow-walk" : "walk";
    break;

  case "HeartInStereo":
    movementPulse =
      canonical.emotionIntensity === "F2" ? "walk" : "sway";
    break;

  case "InspirationIsland":
    movementPulse =
      canonical.emotionIntensity === "F2" ? "stride" : "walk";
    break;

  case "InTheZone":
    movementPulse =
      canonical.emotionIntensity === "F2" ? "stride" : "walk";
    break;

  case "FullSail":
    movementPulse =
      canonical.emotionIntensity === "F2" ? "run" : "stride";
    break;

  case "StormSurge":
    movementPulse =
      canonical.emotionIntensity === "F2" ? "lift" : "run";
    break;

  case "ChoppyWaters":
    movementPulse = "walk";
    break;

  default:
    movementPulse = "walk";
}

// Derive environment affinity from canonical emotion family
const environmentAffinity = {
  nature:
    ["EchoesOfBlue", "StillWaters", "LowTide"].includes(canonical.emotionKey),
  forest:
    ["EchoesOfBlue", "StillWaters"].includes(canonical.emotionKey),
  mountain:
    ["StillWaters", "LowTide", "InspirationIsland"].includes(canonical.emotionKey),
  ocean:
    ["EchoesOfBlue", "LowTide", "FullSail"].includes(canonical.emotionKey),
  urban:
    ["InTheZone", "FullSail", "StormSurge"].includes(canonical.emotionKey),
};

// Debug marker for development
console.log("🔥 NEW STEP4 BUILD RUNNING", {
  trackId,
  hasMovementPulse: movementPulse,
  hasEnvironmentAffinity: environmentAffinity,
});

// Build final backendProfile
const backendProfile = {
  trackId,
  title,
  artist,

  // Canonical deepwavz emotion
  emotionKey: canonical.emotionKey,
  emotionIntensity: canonical.emotionIntensity,
  emotionDisplayName: canonical.emotionKey,
  secondaryEmotionKey: canonical.secondaryEmotionKey || null,
  secondaryEmotionIntensity: canonical.secondaryIntensity || null,

  // Journey placement signals
  stageAffinity: canonical.stageAffinity,
  progressionDirection: canonical.arcDirection,

  // EV anchors (fallback only)
  emotionalEnergy: fused.emotionalEnergy,
  emotionalValence: fused.emotionalValence,

  // Tags
  moodTags: [canonical.emotionKey, canonical.emotionIntensity],
  culturalTags: canonical.tags || [],

  // Movement + Environment (NEW)
  movementPulse,
  environmentAffinity,

  // Cognitive + narrative signals
  energyVolatility: fused.energyVolatility,
  cognitiveLoad: fused.cognitiveLoad,
  emotionalOrigin: fused.emotionalOrigin,
  primaryEmotionNarrative: fused.primaryEmotionNarrative,
  secondaryEmotionNarrative: fused.secondaryEmotionNarrative,
  canonReasoningPrimary: fused.canonReasoningPrimary,
  canonReasoningSecondary: fused.canonReasoningSecondary,

  // Context safety defaults
  contextCompatibility: fused.contextCompatibility || {
    walkingSafe: true,
    meditationSafe: true,
    kidsSafe: true,
    eventSafe: true,
  },

  entrainmentSafe: fused.entrainmentSafe ?? true,
  rhythmicContinuity: fused.rhythmicContinuity ?? true,
  abruptEnergyChanges: fused.abruptEnergyChanges ?? false,

  // Audio/content flags
  contentType: fused.contentType || {},
  contentConfidence: fused.contentConfidence || {},
  audioReviewStatus: fused.audioReviewStatus || "none",

  // External metadata summary if present
  externalSignalsSummary: externalMetadata?.signals || null,
};

  const confidence = computeOverallConfidence({
    audioScore: 0,
    lyricScore: 0,
    contentConfidence: null,
    externalMetadata: null,     // SAFE DISABLE
  });

  return {
    frontendProfile: null,
    backendProfile,
    diff: {},
    confidence,
  };
}
