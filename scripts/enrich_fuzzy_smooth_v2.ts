// 🌊 DeepWavz — Fuzzy Smoothing + Artist Overrides v2 (Nov12_2025)
// -----------------------------------------------------------------------------
// ✅ Source: public/localMusicLibrary_enriched_v2.json
// ✅ Applies fuzzy valence–energy smoothing (Option A blending model)
// ✅ Adds targeted artist overrides (Ozzy, Ted Nugent → Storm Surge; Enya, Ah Nee Mah → Still Waters)
// ✅ Output safely stored under src/foundation_locks/MusicDNA/
// -----------------------------------------------------------------------------

import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const SRC_FILE = path.join(ROOT, "public", "localMusicLibrary_enriched_v2.json");
const OUT_DIR = path.join(ROOT, "src", "foundation_locks", "MusicDNA");
const OUT_FILE = path.join(
  OUT_DIR,
  "MusicLibrary_Enriched_FuzzySmooth_Final_Nov12_2025.json"
);

fs.mkdirSync(OUT_DIR, { recursive: true });

// ─────────────────────────────────────────────────────────────────────────────
// 1. Load Source
// ─────────────────────────────────────────────────────────────────────────────
const raw = fs.readFileSync(SRC_FILE, "utf-8");
const data = JSON.parse(raw);

// ─────────────────────────────────────────────────────────────────────────────
// 2. Fuzzy Mapping
// ─────────────────────────────────────────────────────────────────────────────
function fuzzyMood(energy: number, valence: number): string {
  if (energy >= 80 && valence >= 70) return "Full Sail";
  if (energy >= 70 && valence >= 60) return "In the Zone";
  if (energy >= 60 && valence < 50) return "Hurricane Warning";
  if (energy < 50 && valence < 50) return "Blue Echoes";
  if (energy < 50 && valence >= 60) return "Still Waters";
  if (energy < 60 && valence >= 65) return "Imagine Island";
  if (energy >= 75 && valence < 45) return "Storm Surge";
  if (energy >= 55 && valence < 45) return "Frustrated";
  return "Neutral";
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Artist Overrides
// ─────────────────────────────────────────────────────────────────────────────
const stormSurgeArtists = ["Ozzy Osbourne", "Ted Nugent", "Metallica"];
const stillWatersArtists = ["Enya", "Ah Nee Mah"];

function applyOverrides(track: any): string {
  const artist = track.artist || "";
  if (stormSurgeArtists.some(a => artist.includes(a))) return "Storm Surge";
  if (stillWatersArtists.some(a => artist.includes(a))) return "Still Waters";
  return fuzzyMood(track.energy, track.valence);
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Transform & Smooth
// ─────────────────────────────────────────────────────────────────────────────
const smoothed = data.map((t: any) => {
  const mood = applyOverrides(t);
  return { ...t, mood, segment: mood };
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. Save Output + Summary
// ─────────────────────────────────────────────────────────────────────────────
fs.writeFileSync(OUT_FILE, JSON.stringify(smoothed, null, 2), "utf-8");

const moodCounts: Record<string, number> = {};
smoothed.forEach(t => {
  moodCounts[t.mood] = (moodCounts[t.mood] || 0) + 1;
});

console.log("\n🌊 DeepWavz Fuzzy Smoothing Complete");
console.log("──────────────────────────────────────────");
console.log(`Source : ${SRC_FILE}`);
console.log(`Output : ${OUT_FILE}`);
console.log(`Tracks : ${smoothed.length}`);
console.log("──────────────────────────────────────────");
Object.entries(moodCounts).forEach(([m, c]) => {
  const pct = ((c / smoothed.length) * 100).toFixed(1);
  console.log(`  • ${m.padEnd(18)}: ${c} tracks (${pct}%)`);
});
console.log("──────────────────────────────────────────");
