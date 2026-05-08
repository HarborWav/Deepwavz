/**
 * DeepWavz — Artist Boat House Migration Script (Safe Version)
 * ---------------------------------------------------------------
 * This script:
 *   - Reads artist_boathouse.v1.json from your actual Mac path
 *   - Maps legacy emotionalHome → canonical EVAnchor key
 *   - Writes artist_boathouse.v2.json in the SAME folder
 *
 * SAFETY:
 *   - Only updates ONE FIELD: emotionalHome
 *   - Never overwrites the v1 file
 *   - Never deletes or changes any other fields
 *   - No side effects
 */

import * as fs from "fs";
import * as path from "path";

// ---------------------------------------------------------------
// 1. Legacy → Canonical Emotion Mapping Table
// ---------------------------------------------------------------

const EMOTION_MAP: Record<string, string> = {
  "Sad / Blue Echoes": "EchoesOfBlue",
  "Blue Echoes": "EchoesOfBlue",

  "Low Tide": "LowTide",

  "Peaceful / Still Waters": "StillWaters",
  "Still Waters": "StillWaters",

  "Relaxed / Coasting Mode": "StillWaters",

  "Choppy Waters": "ChoppyWaters",

  "Inspired / In the Zone": "InTheZone",
  "In the Zone": "InTheZone",
  "On a Roll": "InTheZone", // corrected per John

  "Confident / Full Send": "FullSail",
  "Full Send": "FullSail",

  "Heart in Stereo": "HeartInStereo",
  "Romantic / Heart in Stereo": "HeartInStereo",

  "Storm / Angry / Heavy": "StormSurge",
  "Storm Surge": "StormSurge"
};

// ---------------------------------------------------------------
// 2. REAL FILE PATHS — EXACTLY AS YOU SPECIFIED
// ---------------------------------------------------------------

const INPUT_FILE = "/Users/jha/deepwavz-ui/src/Foundations/artist/artist_boathouse.v1.json";
const OUTPUT_FILE = "/Users/jha/deepwavz-ui/src/Foundations/artist/artist_boathouse.v2.json";

// ---------------------------------------------------------------
// 3. Migration Logic
// ---------------------------------------------------------------

function runMigration() {
  console.log("🔍 Reading:", INPUT_FILE);

  const raw = fs.readFileSync(INPUT_FILE, "utf8");
  const data = JSON.parse(raw);

  if (typeof data !== "object" || data === null) {
  console.error("❌ ERROR: Expected an object at root of artist_boathouse.v1.json");
  process.exit(1);
}

const migrated: Record<string, any> = {};

for (const [artistKey, artist] of Object.entries<any>(data)) {
  const legacy = artist.emotionalHome;

  if (!legacy) {
    console.warn("⚠️ Missing emotionalHome for:", artistKey);
    migrated[artistKey] = artist;
    continue;
  }

  const normalized = legacy.replace(/\s+/g, " ").trim();
const mapped = EMOTION_MAP[normalized];

  if (!mapped) {
    console.warn(`⚠️ No canonical mapping for "${legacy}" — leaving unchanged.`);
    migrated[artistKey] = artist;
    continue;
  }

  migrated[artistKey] = {
    ...artist,
    emotionalHome: mapped
  };
}

  console.log("💾 Writing:", OUTPUT_FILE);
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(migrated, null, 2), "utf8");

  console.log("✅ Migration complete.");
  console.log("   Original file left untouched.");
}

runMigration();
