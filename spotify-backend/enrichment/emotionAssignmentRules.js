// ============================================================================
// 🎨 DeepWavz Emotion Assignment Rules
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Map high-level “emotion signals” → canonical emotionKey + intensity
//   • Provide secondaryEmotionKey where helpful
//   • Provide arcDirection + stageAffinity hints for playlist brain
//
// Huber Protocol:
//   • New file only
//   • No rewrites to existing modules
//   • Deterministic, comment-heavy, safe to iterate
// ============================================================================

// Runtime-safe import (no TypeScript)
import {
  EmotionDisplayNames,
  EmotionArcOrder,
} from "../emotions/emotionCanon.js";

// ============================================================================
// MAIN ENTRY
// ============================================================================

export function assignEmotion(signals) {
  const primary = pickPrimaryEmotion(signals);
  const intensity = pickIntensity(primary, signals);
  const { secondaryKey, secondaryIntensity } = pickSecondaryEmotion(
    primary,
    intensity,
    signals
  );
  const arcDirection = inferArcDirection(signals, primary, intensity);
  const stageAffinity = inferStageAffinity(signals, primary, intensity);
  const tags = buildTags(
    primary,
    intensity,
    secondaryKey,
    secondaryIntensity,
    signals
  );

  return {
    emotionKey: primary,
    emotionIntensity: intensity,
    secondaryEmotionKey: secondaryKey,
    secondaryIntensity,
    arcDirection,
    stageAffinity,
    tags,
  };
}

// ============================================================================
// 1️⃣ PRIMARY EMOTION FAMILY
// ============================================================================
function pickPrimaryEmotion(signals) {
  const {
    sadness,
    depression,
    anger,
    frustration,
    romance,
    nostalgia,
    calm,
    awe,
    gratitude,
    joy,
    party,
    focus,
    spiritual,
    hasUpliftArc,
    isBreakup,
    isRomanticContext,
    isNatureThemed,
    isFuneralOrGriefContext,
    isWorkoutOrHypeUse,
    isMetalOrAggressive,
    isDancePop,
    // NOTE: energy / valence exist, but we intentionally do NOT use them
    // as primary drivers anymore. They are only used as a LAST-RESORT
    // fallback when all emotion dimensions are weak.
    energy,
    valence,
  } = signals;

  // --- 0) Hard context overrides ------------------------------------------
  if (isFuneralOrGriefContext) {
    return "EchoesOfBlue";
  }

  // Workout / hype + aggression → StormSurge
  if (isWorkoutOrHypeUse && (anger > 0.4 || frustration > 0.5 || isMetalOrAggressive)) {
    return "StormSurge";
  }

  // --- 1) Primary anger / aggression families -----------------------------
  // StormSurge = clearly angry / aggressive, high anger, metal / hype use
  if (
    anger > 0.6 &&
    (isMetalOrAggressive || isWorkoutOrHypeUse) &&
    !isRomanticContext
  ) {
    return "StormSurge";
  }

  // ChoppyWaters = frustration / churn, but not full volcanic anger
  if (
    frustration > 0.55 &&
    anger < 0.8 &&
    (energy == null || energy <= 0.75)
  ) {
    return "ChoppyWaters";
  }

  // --- 2) Sadness / grief families ---------------------------------------
  if (sadness > 0.5 || depression > 0.4) {
    // Heavy, non-resolving sadness → EchoesOfBlue
    if (depression > 0.4 && !hasUpliftArc && !endsInHope) {
      return "EchoesOfBlue";
    }
    // Softer, low-energy melancholy → LowTide
    if ((energy != null && energy < 0.35) || (calm > 0.4 && valence < 0.4)) {
      return "LowTide";
    }
    return "EchoesOfBlue";
  }

  // --- 3) Romantic / affectional -----------------------------------------
  // LOWERED THRESHOLD: even moderate romance should steer to HeartInStereo
  if (romance > 0.12 || isRomanticContext) {
    return "HeartInStereo";
  }

  // --- 4) Calm / peace families ------------------------------------------
  if (calm > 0.45 && sadness < 0.4 && anger < 0.4) {
    return "StillWaters";
  }

  // --- 5) Inspiration / gratitude / spiritual -----------------------------
  if ((awe > 0.45 || gratitude > 0.45 || spiritual > 0.45) && valence > 0.35) {
    return "InspirationIsland";
  }

  // --- 6) Focus / performance ---------------------------------------------
  if (focus > 0.55 && (energy == null || energy > 0.4) && valence >= 0.35) {
    return "InTheZone";
  }

  // --- 7) Joy / party families -------------------------------------------
  // LOWERED THRESHOLD: don't require huge party/joy to reach FullSail
  if (
    party > 0.25 ||
    (joy > 0.45 && (isDancePop || (energy != null && energy > 0.55)))
  ) {
    return "FullSail";
  }

  // --- 8) Soft fallbacks based on dominant affect ------------------------
  if (joy > sadness && joy > anger && joy > frustration && valence > 0.4) {
    return "FullSail";
  }

  if (sadness > joy && sadness > anger && sadness > frustration) {
    if (energy != null && energy < 0.4) {
      return "LowTide";
    }
    return "EchoesOfBlue";
  }

  if (anger > joy && anger > sadness && anger > frustration) {
    return "StormSurge";
  }

  if (calm > 0.4 && valence > 0.4) {
    return "StillWaters";
  }

  // --- 9) LAST-RESORT EV-BASED FALLBACK ----------------------------------
  // Only used when all the above branches fail and emotion dimensions
  // are weak. This keeps LLM as the PRIMARY driver, but prevents the
  // "everything = ChoppyWaters" failure mode.
  const e = energy ?? 0.5;
  const v = valence ?? 0.5;

  // Very low energy, low valence → LowTide or EchoesOfBlue
  if (e < 0.3 && v < 0.4) {
    return sadness > 0.2 ? "EchoesOfBlue" : "LowTide";
  }

  // Low-mid energy, positive valence → StillWaters
  if (e < 0.45 && v > 0.45) {
    return "StillWaters";
  }

  // High energy, positive valence → FullSail
  if (e > 0.55 && v > 0.5) {
    return "FullSail";
  }

  // Mid-energy, mid-valence, with some frustration → ChoppyWaters
  if (frustration > 0.2 || anger > 0.2) {
    return "ChoppyWaters";
  }

  // True "we don't know" neutral fallback
  return "Unknown";
}


// ============================================================================
// 2️⃣ INTENSITY: F1 vs F2
// ============================================================================
function pickIntensity(key, s) {
  const {
    energy,
    valence,
    depression,
    anger,
    party,
    calm,
    joy,
    hasUpliftArc,
    endsInHope,
  } = s;

  switch (key) {
    case "EchoesOfBlue": {
      const heavy = depression > 0.6 && !hasUpliftArc && !endsInHope;
      return heavy ? "F2" : "F1";
    }
    case "LowTide": {
      const veryLow = energy < 0.22 && valence < 0.18;
      return veryLow ? "F2" : "F1";
    }
    case "ChoppyWaters": {
      const moreAgitated = energy > 0.55 || anger > 0.4;
      return moreAgitated ? "F2" : "F1";
    }
    case "StillWaters": {
      const deepStill = calm > 0.7 && energy < 0.32;
      return deepStill ? "F2" : "F1";
    }
    case "InspirationIsland": {
      const bigLift =
        joy > 0.6 || energy > 0.55 || s.gratitude > 0.6;
      return bigLift ? "F2" : "F1";
    }
    case "HeartInStereo": {
      const sweeping =
        romance > 0.7 || (joy > 0.5 && nostalgia > 0.5);
      return sweeping ? "F2" : "F1";
    }
    case "InTheZone": {
      const maxFocus = s.focus > 0.7 && energy > 0.6;
      return maxFocus ? "F2" : "F1";
    }
    case "FullSail": {
      const fullParty =
        party > 0.7 || (joy > 0.7 && energy > 0.7);
      return fullParty ? "F2" : "F1";
    }
    case "StormSurge": {
      const volcanic =
        anger > 0.75 || (energy > 0.68 && valence < 0.15);
      return volcanic ? "F2" : "F1";
    }
    default:
      return "F1";
  }
}

// ============================================================================
// 3️⃣ SECONDARY EMOTION FAMILY
// ============================================================================
function pickSecondaryEmotion(primary, intensity, s) {
  const {
    sadness,
    romance,
    nostalgia,
    calm,
    anger,
    frustration,
    awe,
    gratitude,
    isBreakup,
  } = s;

  if (primary === "FullSail" || primary === "InTheZone") {
    return {};
  }

  if (primary === "HeartInStereo" && sadness > 0.35) {
    return { secondaryKey: "EchoesOfBlue", secondaryIntensity: "F1" };
  }

  if (primary === "EchoesOfBlue" && calm > 0.45) {
    return { secondaryKey: "StillWaters", secondaryIntensity: "F1" };
  }

  if (primary === "InspirationIsland" && calm > 0.4) {
    return { secondaryKey: "StillWaters", secondaryIntensity: "F1" };
  }

  if (primary === "StormSurge" && isBreakup && romance > 0.3) {
    return { secondaryKey: "HeartInStereo", secondaryIntensity: "F1" };
  }

  if (
    primary === "StormSurge" &&
    frustration > 0.5 &&
    !isBreakup
  ) {
    return { secondaryKey: "ChoppyWaters", secondaryIntensity: "F2" };
  }

  if (primary === "StillWaters" && romance > 0.4) {
    return { secondaryKey: "HeartInStereo", secondaryIntensity: "F1" };
  }

  if (
    primary === "InspirationIsland" &&
    nostalgia > 0.4 &&
    romance > 0.3
  ) {
    return { secondaryKey: "HeartInStereo", secondaryIntensity: "F1" };
  }

  if (nostalgia > 0.5 && s.valence > 0.4) {
    return { secondaryKey: "StillWaters", secondaryIntensity: "F1" };
  }

  return {};
}

// ============================================================================
// 4️⃣ ARC DIRECTION & STAGE AFFINITY
// ============================================================================
function inferArcDirection(s, primary, intensity) {
  const { hasUpliftArc, endsInHope, sadness, joy, calm, anger } = s;

  if (hasUpliftArc || endsInHope) return "upward";

  if (primary === "StormSurge" && intensity === "F2") return "flat";
  if (primary === "FullSail" && intensity === "F2") return "flat";

  if (sadness > joy && !endsInHope) {
    return sadness > 0.6 ? "downward" : "flat";
  }

  if (calm > 0.6 && anger < 0.3 && sadness < 0.4) {
    return "resolving";
  }

  return "flat";
}

function inferStageAffinity(s, primary, intensity) {
  const { energy, sadness, joy, calm, anger, party } = s;

  if (sadness > 0.5 && energy < 0.4) return "early-mid";

  if (primary === "FullSail" && intensity === "F2")
    return "late-peak";

  if (primary === "StormSurge") {
    if (intensity === "F2" || energy > 0.65) return "late-peak";
    return "mid-late";
  }

  if (calm > 0.6 && sadness < 0.4 && anger < 0.3) return "late";

  if (joy > 0.5 || party > 0.5) return "mid-late";

  if (energy < 0.35) return "early";
  if (energy < 0.55) return "mid";

  return "mid-late";
}

// ============================================================================
// 5️⃣ TAGS
// ============================================================================
function buildTags(
  primary,
  intensity,
  secondary,
  secondaryIntensity,
  s
) {
  const tags = [];

  tags.push(`primary:${primary}.${intensity}`);
  if (secondary && secondaryIntensity) {
    tags.push(`secondary:${secondary}.${secondaryIntensity}`);
  }

  if (!s) return tags;

  if (s.isBreakup) tags.push("breakup");
  if (s.isNatureThemed) tags.push("nature");
  if (s.isWorkoutOrHypeUse) tags.push("workout/hype");
  if (s.isFuneralOrGriefContext) tags.push("grief-context");
  if (s.romance > 0.5) tags.push("romantic");
  if (s.nostalgia > 0.5) tags.push("nostalgic");
  if (s.party > 0.5) tags.push("party");
  if (s.focus > 0.5) tags.push("focus-flow");

  return tags;
}

// ============================================================================
// END OF FILE — emotionAssignmentRules.js (JavaScript Conversion)
// ============================================================================
