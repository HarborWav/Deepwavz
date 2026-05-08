// ============================================================================
// 🎧 DeepWavz — LLM Cultural Emotion Engine (BRIGHTWATER PROMPT BRIDGE)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Build a consistent Brightwater prompt for the local /llm endpoint.
//   • IMPORTANT: TRACK INPUT is bullet-form so the local proxy can extract.
//   • LyricsSnippet is optional (lyrics = confirmation, not the driver).
// ----------------------------------------------------------------------------
// Huber Protocol:
//   • Full-file substitute OK (non-foundational).
//   • Pure LLM reasoning only.
// ============================================================================

import { safeExtractJSON } from "./safeJsonExtract.js";

// ============================================================================
// 1️⃣ LLM BRIDGE — sends prompt to your local DeepWavz LLM service
//    (http://localhost:8888/llm)
// ----------------------------------------------------------------------------
// RETURNS: raw string (LLM response)
// ============================================================================
async function callLLM(prompt, artist = "") {
  try {
    const response = await fetch("http://localhost:8888/llm", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ prompt, artist }),
});

    const raw = await response.text();
    return raw;
  } catch (err) {
    console.error("❌ [LLM ERROR] Local LLM call failed:", err);
    return "";
  }
}

// ============================================================================
// 2️⃣ PUBLIC API — getEmotionSignalsFromLLM
// ----------------------------------------------------------------------------
// Output fields (expected by assignment engine):
// {
//   primaryEmotion,
//   primaryIntensity,
//   secondaryEmotion,
//   secondaryIntensity,
//   excludedEmotions,
//   movementPulse,
//   environmentAffinity,
//   progressionDirection,
//   stageAffinity
// }
// ============================================================================
export async function getEmotionSignalsFromLLM({
  title = "",
  artist = "",
  genres = [],
  externalDescription = "",
  lyricsSnippet = "", // NEW (optional)
} = {}) {
  const prompt = `
You are **Brightwater**, the DeepWavz Cultural Emotion Engine.

RULES:
- Driver = cultural + sonic projection (what humans *feel* the track is).
- LyricsSnippet (if present) is CONFIRMATION, not the driver.
- Do NOT default to StillWaters. Use StillWaters only if calm/ambient/meditative is truly dominant.
- If you cannot classify, return primaryEmotion = "Unknown".

-------------------------------------------------------------------------------
🎵 TRACK INPUT
• Title: "${title}"
• Artist: "${artist}"
• Genres: ${genres.length ? genres.join(", ") : "none"}
• Description: "${externalDescription || "none"}"
• LyricsSnippet: "${lyricsSnippet || "none"}"
-------------------------------------------------------------------------------

Choose ONLY from the DeepWavz Canon emotion families:
EchoesOfBlue, LowTide, ChoppyWaters, StillWaters, HeartInStereo,
InspirationIsland, InTheZone, FullSail, StormSurge

Return STRICT JSON ONLY with EXACT KEYS:

{
  "primaryEmotion": "...",
  "primaryIntensity": "F1" | "F2",
  "secondaryEmotion": "..." | null,
  "secondaryIntensity": "F1" | "F2" | null,
  "excludedEmotions": [...],
  "movementPulse": "...",
  "environmentAffinity": [...],
  "progressionDirection": "upward" | "downward" | "flat" | "resolving",
  "stageAffinity": "early" | "mid" | "late" | "peak"
}
  `.trim();

  const raw = await callLLM(prompt, artist);
  const { ok, data, error } = safeExtractJSON(raw);

  if (!ok) {
    console.warn("⚠️ [LLM] JSON extraction failed:", error);
    return {
      unusable: true,
      primaryEmotion: "Unknown",
      primaryIntensity: "F1",
      secondaryEmotion: null,
      secondaryIntensity: null,
      excludedEmotions: [],
      movementPulse: "walk",
      environmentAffinity: ["general"],
      progressionDirection: "flat",
      stageAffinity: "mid",
    };
  }

  return data;
}

// ============================================================================
// END OF FILE
// ============================================================================
