// ============================================================================
// 🎧 DeepWavz LLM Enrichment Batch Worker (Standalone)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Take raw Spotify-style track data (id, title, artist, genres)
//   • Call OpenAI once per track to classify:
//       - emotionKey  (DeepWavz canon key)
//       - intensity   ("F1" | "F2")
//       - stageAffinity ("early" | "mid" | "late")
//       - energy / valence (0–1 floats)
//       - tags (string[])
//       - confidence (0–1)
//   • Return a map from trackId -> backendProfile
//   • This file does NOT touch your existing pipelines. It is a separate
//     proof-of-concept program you can run and inspect.
//
// USAGE:
//   1) Set OPENAI_API_KEY in your environment
//   2) Prepare an input JSON file: [{ trackId, title, artist, genres? }, ...]
//   3) Run:
//      node deepwavzLLMEnrichmentBatch.js input.json output.json
// ============================================================================

import fs from "fs";
import path from "path";
import fetch from "node-fetch";

// ---------------------------------------------------------------------------
// CONFIG
// ---------------------------------------------------------------------------
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_API_KEY) {
  console.error("❌ Set OPENAI_API_KEY in your environment before running.");
  process.exit(1);
}

// Use a small but capable model – adjust if needed.
const OPENAI_MODEL = "gpt-4.1-mini";

// DeepWavz canonical emotion keys (adjust to your final canon)
const EMOTION_KEYS = [
  "EchoesOfBlue",
  "LowTide",
  "StillWaters",
  "HeartInStereo",
  "InTheZone",
  "FullSail",
  "StormSurge",
  "ChoppyWaters",
  "GratefulGlow" // example extra – trim/add as needed
];

// ---------------------------------------------------------------------------
// TYPES (for your mental model; JS will just use objects)
// ---------------------------------------------------------------------------
// TrackInput = {
//   trackId: string;
//   title: string;
//   artist: string;
//   genres?: string[];
// }
//
// DeepwavzProfile = {
//   emotionKey: string;
//   intensity: "F1" | "F2";
//   stageAffinity: "early" | "mid" | "late";
//   energy: number;   // 0–1
//   valence: number;  // 0–1
//   tags: string[];
//   confidence: number; // 0–1
// };

// ---------------------------------------------------------------------------
// LLM CALL – classify a single track
// ---------------------------------------------------------------------------
async function classifyTrackWithLLM(track) {
  const { trackId, title, artist, genres = [] } = track;

  const systemPrompt = `
You are the DeepWavz cultural classifier.

Your job: given a song (title, artist, optional genres), assign:

1) emotionKey: ONE of these DeepWavz canonical emotions:
   ${EMOTION_KEYS.join(", ")}

2) intensity:
   - "F1"  → lower intensity within that emotion
   - "F2"  → higher intensity within that emotion

3) stageAffinity:
   - "early" → good for the beginning of an emotional journey (settling in)
   - "mid"   → good for the middle (in motion, processing)
   - "late"  → good for the end (peak, resolution, or cool-down)

4) energy and valence:
   - energy:   0.0 (very calm) → 1.0 (very intense)
   - valence:  0.0 (very dark/sad) → 1.0 (very bright/joyful)

5) tags: short descriptors like ["romantic", "nostalgic", "calm", "party", "driving"].

6) confidence: 0.0 → 1.0 for how confident you are in this mapping.

Focus on:
- real-world musical feel
- cultural reputation of the song/artist
- typical playlists it appears in
- acoustic mood and emotional arc
`;

  const userPrompt = `
Classify this track for DeepWavz:

Title: ${title}
Artist: ${artist}
Genres: ${genres.join(", ") || "unknown"}

Return ONLY a JSON object with this exact shape:

{
  "emotionKey": "...",
  "intensity": "F1" or "F2",
  "stageAffinity": "early" | "mid" | "late",
  "energy": 0-1 number,
  "valence": 0-1 number,
  "tags": ["...", "..."],
  "confidence": 0-1 number
}
`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      temperature: 0.2,
      messages: [
        { role: "system", content: systemPrompt.trim() },
        { role: "user", content: userPrompt.trim() },
      ],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${text}`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content || "{}";

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Failed to parse LLM JSON for track ${trackId}: ${raw}`);
  }

  // Minimal validation / clamping
  const emotionKey = EMOTION_KEYS.includes(parsed.emotionKey)
    ? parsed.emotionKey
    : "InTheZone";

  const intensity = parsed.intensity === "F2" ? "F2" : "F1";
  const stageAffinity =
    parsed.stageAffinity === "early" ||
    parsed.stageAffinity === "late" ||
    parsed.stageAffinity === "mid"
      ? parsed.stageAffinity
      : "mid";

  const clamp01 = (x, fallback) => {
    const n = typeof x === "number" ? x : fallback;
    return Math.max(0, Math.min(1, n));
  };

  const energy = clamp01(parsed.energy, 0.5);
  const valence = clamp01(parsed.valence, 0.5);
  const confidence = clamp01(parsed.confidence, 0.6);
  const tags = Array.isArray(parsed.tags) ? parsed.tags.map(String) : [];

  return {
    emotionKey,
    intensity,
    stageAffinity,
    energy,
    valence,
    tags,
    confidence,
  };
}

// ---------------------------------------------------------------------------
// Batch classify
// ---------------------------------------------------------------------------
export async function classifyTracksBatch(tracks) {
  const results = {};
  let processed = 0;

  for (const track of tracks) {
    try {
      console.log(
        `🎧 [LLM ENRICH] Classifying ${track.title} — ${track.artist} (${track.trackId})`
      );
      const profile = await classifyTrackWithLLM(track);
      results[track.trackId] = profile;
      processed++;
    } catch (err) {
      console.error(
        `❌ [LLM ENRICH] Failed for track ${track.trackId}:`,
        err.message
      );
    }
  }

  console.log(`✅ [LLM ENRICH] Completed batch for ${processed}/${tracks.length} tracks.`);
  return results;
}

// ---------------------------------------------------------------------------
// CLI ENTRYPOINT
// ---------------------------------------------------------------------------
if (process.argv[1] === new URL(import.meta.url).pathname) {
  // node deepwavzLLMEnrichmentBatch.js input.json output.json
  const [, , inputPath, outputPath] = process.argv;

  if (!inputPath || !outputPath) {
    console.error(
      "Usage: node deepwavzLLMEnrichmentBatch.js <input.json> <output.json>"
    );
    process.exit(1);
  }

  const absIn = path.resolve(process.cwd(), inputPath);
  const absOut = path.resolve(process.cwd(), outputPath);

  if (!fs.existsSync(absIn)) {
    console.error(`❌ Input file not found: ${absIn}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(absIn, "utf-8");
  let tracks;
  try {
    tracks = JSON.parse(raw);
  } catch (err) {
    console.error("❌ Failed to parse input JSON:", err.message);
    process.exit(1);
  }

  (async () => {
    const results = await classifyTracksBatch(tracks);
    fs.writeFileSync(absOut, JSON.stringify(results, null, 2), "utf-8");
    console.log(`💾 Wrote enriched profiles to: ${absOut}`);
  })().catch((err) => {
    console.error("❌ Unhandled error in batch:", err);
    process.exit(1);
  });
}
