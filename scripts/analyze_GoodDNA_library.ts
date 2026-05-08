/**
 * 🎧 DeepWavz DNA Audit — Master_MusicLibrary_PreMerge_GoodDNA.json
 * ---------------------------------------------------------------
 * ✅ Non-destructive analysis only (read + report)
 * ✅ Checks: formats, missing fields, moods, valence/energy stats
 * ✅ Compatible with Huber Protocol — safe to run anytime
 */

import fs from "fs";
import path from "path";

// ────────────────────────────────────────────────────────────────
// Setup
// ────────────────────────────────────────────────────────────────
const FOUNDATION_DIR = path.join(process.cwd(), "src/_foundation_locks");
const INPUT_FILE = path.join(FOUNDATION_DIR, "Master_MusicLibrary_PreMerge_GoodDNA.json");


if (!fs.existsSync(INPUT_FILE)) {
  console.error(`❌ Cannot find file: ${INPUT_FILE}`);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(INPUT_FILE, "utf-8"));
if (!Array.isArray(data)) {
  console.error("❌ Invalid file format — expected an array of track objects.");
  process.exit(1);
}

// ────────────────────────────────────────────────────────────────
// Counters
// ────────────────────────────────────────────────────────────────
const formatCounts: Record<string, number> = {};
const missingFields = {
  title: 0,
  artist: 0,
  album: 0,
  genre: 0,
  filePath: 0,
  mood: 0,
  energy: 0,
  valence: 0,
};
const moodCounts: Record<string, number> = {};
const valences: number[] = [];
const energies: number[] = [];
let totalTracks = 0;
let usersPaths = 0;
let audioPaths = 0;
let playableExtensions = 0;
let protectedFiles = 0;

// ────────────────────────────────────────────────────────────────
// Analysis
// ────────────────────────────────────────────────────────────────
for (const t of data) {
  totalTracks++;

  // Field checks
  for (const key of Object.keys(missingFields)) {
    if (t[key] === undefined || t[key] === null || t[key] === "") {
      missingFields[key as keyof typeof missingFields]++;
    }
  }

  // Mood counts
  const mood = t.mood || "Unknown";
  moodCounts[mood] = (moodCounts[mood] || 0) + 1;

  // Valence/Energy
  if (typeof t.valence === "number") valences.push(t.valence);
  if (typeof t.energy === "number") energies.push(t.energy);

  // File path
  if (typeof t.filePath === "string") {
    const fp = t.filePath.toLowerCase();
    if (fp.startsWith("/users/")) usersPaths++;
    if (fp.startsWith("/audio/")) audioPaths++;

    // Extension detection
    const extMatch = fp.match(/\.(m4a|mp3|mp4|m4p)$/);
    const ext = extMatch ? extMatch[1] : "none";
    formatCounts[ext] = (formatCounts[ext] || 0) + 1;

    if (ext === "m4p") protectedFiles++;
    if (["m4a", "mp3", "mp4"].includes(ext)) playableExtensions++;
  }
}

// ────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────
const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
const pct = (n: number) => ((n / totalTracks) * 100).toFixed(1) + "%";

// ────────────────────────────────────────────────────────────────
// Results
// ────────────────────────────────────────────────────────────────
console.log("\n🎧 DeepWavz DNA Audit — Master_MusicLibrary_PreMerge_GoodDNA.json");
console.log("──────────────────────────────────────────────");
console.log(`Total tracks: ${totalTracks}`);
console.log("Format distribution:");
for (const [ext, count] of Object.entries(formatCounts)) {
  console.log(`  • ${ext.padEnd(4)} : ${count} (${pct(count)})`);
}

console.log("\nPath type distribution:");
console.log(`  • Apple absolute (/Users/…): ${usersPaths}`);
console.log(`  • Web-ready (/audio/…): ${audioPaths}`);
console.log(`  → Playable extensions (.m4a/.mp3/.mp4): ${playableExtensions}`);
if (protectedFiles > 0)
  console.log(`  ⚠️  Protected AAC (.m4p): ${protectedFiles} — not playable in browser`);

console.log("\nMissing fields:");
for (const [key, val] of Object.entries(missingFields)) {
  if (val > 0) console.log(`  • ${key}: ${val}`);
}
if (Object.values(missingFields).every(v => v === 0)) console.log("  ✅ None missing");

console.log("\nMood distribution:");
for (const [m, c] of Object.entries(moodCounts)) {
  console.log(`  • ${m.padEnd(10)} : ${c} (${pct(c)})`);
}

console.log("\nValence:");
console.log(`  avg=${avg(valences).toFixed(1)}  min=${Math.min(...valences)}  max=${Math.max(...valences)}`);
const valFlat = valences.filter(v => v === 50).length;
console.log(`  ${valFlat} entries are exactly 50 (${pct(valFlat)})`);

console.log("\nEnergy:");
console.log(`  avg=${avg(energies).toFixed(1)}  min=${Math.min(...energies)}  max=${Math.max(...energies)}`);
const energyFlat = energies.filter(v => v === 50).length;
console.log(`  ${energyFlat} entries are exactly 50 (${pct(energyFlat)})`);

console.log("──────────────────────────────────────────────");
console.log("✅ Audit complete — no data modified.\n");
