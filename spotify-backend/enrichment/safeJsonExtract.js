// ============================================================================
// 🎯 Safe JSON Extractor — REQUIRED for Option A (Cultural AI Mode)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Take ANY raw LLM output (messy allowed)
//   • Extract ONLY the JSON object
//   • Validate JSON
//   • Return stable data object (never throws)
//   • Guarantees backend never receives HTML or malformed JSON
//   • Allows true cultural reasoning (Option A) to operate safely
// ============================================================================

export function safeExtractJSON(rawText = "") {
  try {
    if (!rawText || typeof rawText !== "string") {
      return { ok: false, error: "no_text", data: null };
    }

    // -------------------------------------------------------------
    // 1️⃣ Find first '{' and last '}' — the JSON envelope
    // -------------------------------------------------------------
    const start = rawText.indexOf("{");
    const end = rawText.lastIndexOf("}");

    if (start === -1 || end === -1 || end <= start) {
      return { ok: false, error: "no_json_object_found", data: null };
    }

    const candidate = rawText.substring(start, end + 1).trim();

    // -------------------------------------------------------------
    // 2️⃣ Attempt JSON parse
    // -------------------------------------------------------------
    try {
      const data = JSON.parse(candidate);

      // -----------------------------------------------------------
      // 3️⃣ Validate required fields (Option A keys)
      // -----------------------------------------------------------
      const required = [
        "primaryEmotion",
        "primaryIntensity",
        "secondaryEmotion",
        "secondaryIntensity",
        "excludedEmotions",
        "movementPulse",
        "environmentAffinity",
        "progressionDirection",
        "stageAffinity",
      ];

      for (const key of required) {
        if (!(key in data)) {
          return {
            ok: false,
            error: `missing_required_field_${key}`,
            data: null,
          };
        }
      }

      return { ok: true, error: null, data };
    } catch (jsonErr) {
      return {
        ok: false,
        error: "json_parse_failed",
        data: null,
      };
    }
  } catch (err) {
    return { ok: false, error: "wrapper_failure", data: null };
  }
}
