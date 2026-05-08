// ============================================================================
// DeepWavz — One-Time Frontend Library Sync
// Copies backend Bayside store → new frontend store format (80% fields only)
// Safe, standalone, no server required.
// ============================================================================

import fs from "fs";
import path from "path";

// -----------------------------------------------
// PATHS — Update if your project structure differs
// -----------------------------------------------
const backendPath = path.resolve(
  "/Users/jha/deepwavz-ui/spotify-backend/data/bayside_backend_store.json"
);

const frontendPath = path.resolve(
  "/Users/jha/deepwavz-ui/src/data/bayside_frontend_store.json"
);

// -----------------------------------------------
// Load backend store
// -----------------------------------------------
if (!fs.existsSync(backendPath)) {
  console.error("❌ Backend store not found at:", backendPath);
  process.exit(1);
}

const raw = fs.readFileSync(backendPath, "utf-8");
let backendTracks = [];

try {
  backendTracks = JSON.parse(raw);
} catch (err) {
  console.error("❌ Failed to parse backend JSON:", err);
  process.exit(1);
}

if (!Array.isArray(backendTracks)) {
  console.error("❌ Backend store is not an array.");
  process.exit(1);
}

// -----------------------------------------------
// Transform to NEW 80% front-end schema
// -----------------------------------------------
//
// Final schema to produce:
// {
//   id,
//   title,
//   artist,
//   durationMs,
//   primaryGenre,
//   secondaryGenres,
//   emotionKey,
//   intensity,
//   kidsSafe,
//   seasonalSafe,
//   rhythmicContinuity,
//   energyVolatility,
//   cognitiveLoad,
//   source,
//   spotifyUri
// }
//
// Missing fields become NULL (NOT guessed).
// -----------------------------------------------

const toFrontend = (t) => {
  const p = t.backendProfile || {};

  return {
    id: t.trackId || t.id || null,
    title: t.title || "",
    artist: t.artist || "",
    durationMs: t.duration_ms ?? t.durationMs ?? null,

    primaryGenre: p.primaryGenre || t.dw_primaryGenre || null,
    secondaryGenres: p.secondaryGenres || t.dw_secondaryGenres || [],

    emotionKey: t.emotionKey || p.emotionPrimary || null,
    intensity: t.emotionIntensity || p.emotionPrimaryIntensity || null,

    kidsSafe:
      t.culturalProfile?.contextCompatibility?.kidsSafe ??
      p.kidsSafe ??
      null,

    seasonalSafe:
      t.culturalProfile?.contextCompatibility?.seasonalSafe ??
      null,

    rhythmicContinuity:
      t.culturalProfile?.rhythmicContinuity ??
      p.rhythmicContinuity ??
      null,

    energyVolatility:
      t.culturalProfile?.energyVolatility ??
      p.energyVolatility ??
      null,

    cognitiveLoad:
      t.culturalProfile?.cognitiveLoad ??
      p.cognitiveLoad ??
      null,

    source: t.source || "spotify",
    spotifyUri: t.spotifyUri || (t.trackId ? `spotify:track:${t.trackId}` : null),
  };
};

// -----------------------------------------------
// Transform all tracks
// -----------------------------------------------

const frontendTracks = backendTracks.map(toFrontend);

// -----------------------------------------------
// Write to frontend store
// -----------------------------------------------

fs.writeFileSync(
  frontendPath,
  JSON.stringify(frontendTracks, null, 2),
  "utf-8"
);

console.log("✅ Frontend library successfully generated!");
console.log("📁 Saved to:", frontendPath);
console.log(`📦 Total tracks copied: ${frontendTracks.length}`);