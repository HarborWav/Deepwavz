// src/Foundations/autoTagLibrary.ts
// ------------------------------------------------------
// DeepWavz Auto-Tagger — adds estimated energy & valence
// Reads from your Stable Build library and writes an enriched version to /src/Data/localMusicLibrary.json
// ------------------------------------------------------

import { createRequire } from "module";
import fs from "fs";
const require = createRequire(import.meta.url);

// Source and destination
const SOURCE_PATH =
  "../../_foundation_locks/Stable_NavBuild_Oct21_2025_Enhanced/localMusicLibrary.json";
// ✅ Write the enriched version directly into the public folder
const DEST_PATH = "/Users/jha/deepwavz-ui/public/localMusicLibrary.json";

// 1️⃣  Basic genre → numeric mapping
const genreMap: Record<string, { energy: number; valence: number }> = {
  ambient: { energy: 25, valence: 75 },
  "lo-fi": { energy: 35, valence: 65 },
  classical: { energy: 30, valence: 60 },
  jazz: { energy: 50, valence: 80 },
  acoustic: { energy: 40, valence: 70 },
  pop: { energy: 70, valence: 90 },
  rock: { energy: 80, valence: 70 },
  electronic: { energy: 85, valence: 85 },
  dance: { energy: 90, valence: 90 },
  metal: { energy: 95, valence: 50 },
  rap: { energy: 80, valence: 60 },
  hiphop: { energy: 75, valence: 65 },
  default: { energy: 55, valence: 55 },
};

// 2️⃣  Optional mood offsets
const moodOffsets: Record<string, { e: number; v: number }> = {
  calm: { e: -10, v: +10 },
  tired: { e: -20, v: -10 },
  sad: { e: -25, v: -30 },
  happy: { e: +10, v: +20 },
  energized: { e: +20, v: +10 },
  focused: { e: +5, v: 0 },
  neutral: { e: 0, v: 0 },
};

// Load the source library
const library = require(SOURCE_PATH);
const enriched: any[] = [];

for (const song of library) {
  const genreKey =
    (song.genre || "default").toLowerCase().replace(/\s+/g, "-");
  const moodKey = (song.mood || "neutral").toLowerCase();

  const base = genreMap[genreKey] || genreMap["default"];
  const offset = moodOffsets[moodKey] || { e: 0, v: 0 };

  const energy = Math.min(
    100,
    Math.max(0, base.energy + offset.e + (Math.random() * 10 - 5))
  );
  const valence = Math.min(
    100,
    Math.max(0, base.valence + offset.v + (Math.random() * 10 - 5))
  );

  enriched.push({
    ...song,
    energy: Math.round(energy),
    valence: Math.round(valence),
  });
}

// 3️⃣  Ensure destination folder exists
fs.mkdirSync("../Data", { recursive: true });

// 4️⃣  Write the enriched library
fs.writeFileSync(DEST_PATH, JSON.stringify(enriched, null, 2));
console.log(`🎶  Enriched ${enriched.length} tracks → ${DEST_PATH}`);
