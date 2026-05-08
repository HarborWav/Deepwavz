// ============================================================================
// 🧠 DeepWavz Emotion Tags — CORE (Headless)
// ----------------------------------------------------------------------------
// Purpose:
//   • Canonical emotion tag definitions
//   • Validation logic for Brain + Cultural Window
//   • NO UI
//   • NO assets
//   • Node / server / test safe
// ============================================================================

export type EmotionTag = string;

// -----------------------------------------------------------------------------
// Canonical Emotion Tags  — UPDATED TO 9 MOODS × 2 INTENSITIES (F1/F2)
// NO other formats accepted. Cultural Window must normalize before validation.
// -----------------------------------------------------------------------------

export const CANONICAL_EMOTION_TAGS: EmotionTag[] = [
  // Echoes of Blue
  "Echoes of Blue - F1",
  "Echoes of Blue - F2",

  // Choppy Waters
  "Choppy Waters - F1",
  "Choppy Waters - F2",

  // Still Waters
  "Still Waters - F1",
  "Still Waters - F2",

  // Inspire Island
  "Inspire Island - F1",
  "Inspire Island - F2",

  // Heart in Stereo
  "Heart in Stereo - F1",
  "Heart in Stereo - F2",

  // In the Zone
  "In the Zone - F1",
  "In the Zone - F2",

  // Full Sail
  "Full Sail - F1",
  "Full Sail - F2",

  // Storm Surge
  "Storm Surge - F1",
  "Storm Surge - F2",
];

// -----------------------------------------------------------------------------
// Validation — ONLY these tags permitted system-wide
// -----------------------------------------------------------------------------

export function assertValidEmotionTags(
  tags: string[],
  source: string
): EmotionTag[] {
  if (!Array.isArray(tags)) {
    console.warn(`⚠️ [${source}] moodTags not array`, tags);
    return [];
  }

  const valid = tags.filter(t => CANONICAL_EMOTION_TAGS.includes(t));

  if (valid.length !== tags.length) {
    console.warn(`⚠️ [${source}] invalid emotion tags dropped`, {
      input: tags,
      valid,
    });
  }

  return valid;
}
