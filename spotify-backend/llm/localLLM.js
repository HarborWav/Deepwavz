
// ============================================================================
// 🌊 DeepWavz — Brightwater LLM (Boathouse Context Injected)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Inject Artist Boathouse soft priors into LLM prompt
//   • Theme selects family
//   • Movement modifies intensity
//   • No hard overrides
//   • Unknown only if truly ambiguous
// ============================================================================

import fetch from "node-fetch";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Resolve path safely
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Adjust path if needed depending on project structure
const BOATHOUSE_PATH = path.resolve(__dirname, "../artist/artist_boathouse.v1.json");


let artistBoathouse = {};
try {
  const raw = fs.readFileSync(BOATHOUSE_PATH, "utf-8");
  artistBoathouse = JSON.parse(raw);
  console.log("🚤 Artist Boathouse loaded.");
} catch (err) {
  console.warn("⚠️ Could not load Artist Boathouse:", err.message);
}

function getArtistContext(artist = "") {
  if (!artist) return null;

  const key = artist.trim().toLowerCase();
  const match = Object.keys(artistBoathouse).find(
    (k) => k.toLowerCase() === key
  );

  if (!match) return null;

  const profile = artistBoathouse[match];

  return {
    canonicalEmotion: profile?.canonicalEmotion || null,
    styleHints: profile?.styleHints || [],
    emotionalBias: profile?.emotionalBias || null
  };
}

export async function runLocalLLM(prompt = "", artist = "") {

  const artistContext = getArtistContext(artist);

  const contextBlock = artistContext
    ? `
ARTIST CONTEXT (soft prior, not override):
- Canonical tendency: ${artistContext.canonicalEmotion || "none"}
- Style hints: ${artistContext.styleHints.join(", ") || "none"}
- Emotional bias: ${artistContext.emotionalBias || "none"}
`
    : "";

  const SYSTEM_PROMPT = `
You are Brightwater, the DeepWavz Cultural Emotion Engine.

RULES:
1. Theme selects emotion family.
2. Movement modifies intensity.
3. Secondary reflects dual placement (not equal dominance).
4. StillWaters must be earned.
5. Artist Context is a soft prior — NOT an override.

${contextBlock}

Return STRICT JSON ONLY:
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

TRACK INPUT:
${prompt}
`;

  try {

    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3:mini",
        prompt: SYSTEM_PROMPT,
        stream: false,
        options: {
          temperature: 0.35,
          num_predict: 600
        }
      })
    });

    const data = await response.json();
    const raw = data.response || "";

    console.log("🧠 LLM RAW OUTPUT:", raw);

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");

    return JSON.parse(jsonMatch[0]);

  } catch (err) {

    console.error("❌ LLM FAILURE:", err);

    return {
      primaryEmotion: "Unknown",
      primaryIntensity: "F1",
      secondaryEmotion: null,
      secondaryIntensity: null,
      excludedEmotions: [],
      movementPulse: "walk",
      environmentAffinity: [],
      progressionDirection: "flat",
      stageAffinity: "mid"
    };
  }
}
