// ============================================================================
// 🏷️ DeepWavz Emotion Tags — Machine Vocabulary (v1.0)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Provide a stable, machine-facing emotion vocabulary for:
//       - Cultural Window (AI enrichment)
//       - BrainTrack.moodTags
//       - Validation & debugging
//
//   • Derived directly from EMOTION_OPTIONS (UI / Journey model)
//   • Prevents casing, spacing, and naming drift
//   • NO UI imports here
//   • NO logic or behavior changes
//
// Huber Protocol:
//   • New file
//   • Full-file return
//   • Block-replace safe
// ============================================================================

import { EMOTION_OPTIONS, EmotionOption } from "./emotionOptions";

// -----------------------------------------------------------------------------
// 🔒 Canonical Emotion Tag Type (18 total)
// -----------------------------------------------------------------------------

export type EmotionTag =
  | "echoes-blue-f1"
  | "echoes-blue-f2"
  | "choppy-waters-f1"
  | "choppy-waters-f2"
  | "still-waters-f1"
  | "still-waters-f2"
  | "sandprints-f1"
  | "sandprints-f2"
  | "heart-in-stereo-f1"
  | "heart-in-stereo-f2"
  | "inspire-island-f1"
  | "inspire-island-f2"
  | "in-the-zone-f1"
  | "in-the-zone-f2"
  | "full-sail-f1"
  | "full-sail-f2"
  | "storm-surge-f1"
  | "storm-surge-f2";

// -----------------------------------------------------------------------------
// 🔎 Internal helpers
// -----------------------------------------------------------------------------

function normalizeEmotionId(id: string): string {
  return id
    .toLowerCase()
    .replace(/inspiration island/g, "inspire-island")
    .replace(/imagine island/g, "inspire-island")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// -----------------------------------------------------------------------------
// 🗺️ Emotion Tag Map (derived, deterministic)
// -----------------------------------------------------------------------------

export type EmotionTagEntry = {
  tag: EmotionTag;
  emotionId: string;        // UI / Journey emotion id
  intensity: "F1" | "F2";
  valence: number;
  energy: number;
};

export const EMOTION_TAG_MAP: Record<EmotionTag, EmotionTagEntry> = (() => {
  const map: Partial<Record<EmotionTag, EmotionTagEntry>> = {};

  EMOTION_OPTIONS.forEach((emotion: EmotionOption) => {
    const base = normalizeEmotionId(emotion.id);

    (["F1", "F2"] as const).forEach(level => {
      const tag = `${base}-${level.toLowerCase()}` as EmotionTag;

      map[tag] = {
        tag,
        emotionId: emotion.id,
        intensity: level,
        valence: emotion.anchors[level].valence,
        energy: emotion.anchors[level].energy,
      };
    });
  });

  return map as Record<EmotionTag, EmotionTagEntry>;
})();

// -----------------------------------------------------------------------------
// ✅ Validation Helpers
// -----------------------------------------------------------------------------

export function isValidEmotionTag(tag: string): tag is EmotionTag {
  return tag in EMOTION_TAG_MAP;
}

export function assertValidEmotionTags(
  tags: string[],
  contextLabel = "EmotionTagValidation"
): EmotionTag[] {
  const valid: EmotionTag[] = [];

  tags.forEach(tag => {
    if (isValidEmotionTag(tag)) {
      valid.push(tag);
    } else {
      console.warn(`⚠️ ${contextLabel}: Invalid emotion tag rejected`, tag);
    }
  });

  return valid;
}

// -----------------------------------------------------------------------------
// 🧪 DEV Debug Helpers (non-production)
// -----------------------------------------------------------------------------

export function debugEmotionTags(tags: EmotionTag[]) {
  console.group("🎭 Emotion Tag Debug");
  tags.forEach(tag => {
    const e = EMOTION_TAG_MAP[tag];
    console.log(tag, {
      emotionId: e.emotionId,
      intensity: e.intensity,
      valence: e.valence,
      energy: e.energy,
    });
  });
  console.groupEnd();
}

// -----------------------------------------------------------------------------
// 🔏 File Integrity
// ----------------------------------------------------------------------------
// • Derived exclusively from EMOTION_OPTIONS
// • Single machine-facing emotion vocabulary
// • Safe for Cultural Window AI output
// • Safe for BrainTrack.moodTags
// • Prevents historical JSON drift issues
// ============================================================================

