import fs from "fs";

// ============================================================================
// DeepWavz Boathouse Canonical Enforcement — FINAL
// Removes ALL non-canonical emotionalHome entries based on EV mapping
// No normalization. No heuristics. Exact matches only.
// ============================================================================

const INPUT_FILE =
  "/Users/jha/deepwavz-ui/src/Foundations/artist/artist_boathouse.v2.json";

const OUTPUT_FILE =
  "/Users/jha/deepwavz-ui/src/Foundations/artist/artist_boathouse.v3.json";

console.log("🔥 Enforcing canonical emotionalHome values (EV-based canonical mapping)");

// ---------------------------------------------------------------------------
// Load File
// ---------------------------------------------------------------------------

const raw = fs.readFileSync(INPUT_FILE, "utf8");
const data = JSON.parse(raw);

if (!Array.isArray(data.artists)) {
  throw new Error("❌ ERROR: Expected data.artists to be an array.");
}

// ---------------------------------------------------------------------------
// Hard canonical replacement (NO normalization, NO heuristics)
// ---------------------------------------------------------------------------

let partyCount = 0;
let nostalgicCount = 0;
let rollCount = 0;

const migratedArtists = data.artists.map((artist) => {
  const e = artist.emotionalHome;

  // Replace exactly these three legacy strings
  if (e === "Excited / Ready to Party") {
    partyCount++;
    return { ...artist, emotionalHome: "FullSail" };
  }

  if (e === "Nostalgic / Throwback Tide") {
    nostalgicCount++;
    return { ...artist, emotionalHome: "HeartInStereo" };
  }

  if (e === "On a Roll") {
    rollCount++;
    return { ...artist, emotionalHome: "InTheZone" };
  }

  // Leave everything else untouched
  return artist;
});

// ---------------------------------------------------------------------------
// Write the new file
// ---------------------------------------------------------------------------

const migrated = { ...data, artists: migratedArtists };

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(migrated, null, 2), "utf8");

console.log("✅ Canonical emotionalHome enforcement complete.");
console.log(`   Excited / Ready to Party → FullSail:       ${partyCount}`);
console.log(`   Nostalgic / Throwback Tide → HeartInStereo: ${nostalgicCount}`);
console.log(`   On a Roll → InTheZone:                     ${rollCount}`);
console.log("💾 Wrote:", OUTPUT_FILE);
console.log("   Original v2 file left untouched.");
