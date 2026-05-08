// 🌊 DeepWavz — musicDNA_fuzzy_finalize.ts
// -------------------------------------------------------------
// ✅ Applies fuzzy smoothing to mood distributions
// ✅ Works directly on localMusicLibrary_enriched_v2.json
// ✅ Saves result safely under src/_foundation_locks/MusicDNA/
// -------------------------------------------------------------

import fs from "fs";
import path from "path";

// ─────────────────────────────────────────────
// 1. Paths
// ─────────────────────────────────────────────
const ROOT = process.cwd();
const INPUT = path.join(ROOT, "public", "localMusicLibrary_enriched_v2.json");
const OUT_DIR = path.join(ROOT, "src", "_foundation_locks", "MusicDNA");
const OUTPUT = path.join(
  OUT_DIR,
  `MusicDNA_FuzzySmooth_Final_${new Date().toISOString().replace(/[:.]/g, "-")}.json`
);

// ─────────────────────────────────────────────
// 2. Fuzzy parameters
// ─────────────────────────────────────────────
type Track = {
  title: string;
  artist: string;
  energy: number;
  valence: number;
  mood?: string;
  segment?: string;
};

const moodZones = [
  { name: "Storm Surge", energy: [80, 100], valence: [20, 55] },
  { name: "Hurricane Warning", energy: [65, 85], valence: [35, 60] },
  { name: "Echoes of Blue", energy: [40, 70], valence: [20, 50] },
  { name: "Still Waters", energy: [30, 60], valence: [45, 70] },
  { name: "Heart in Stereo", energy: [40, 70], valence: [60, 85] },
  { name: "Imagine Island", energy: [50, 80], valence: [55, 80] },
  { name: "In the Zone", energy: [60, 85], valence: [50, 75] },
  { name: "Full Sail", energy: [65, 95], valence: [70, 100] },
];

function getMood(e: number, v: number): string {
  let bestMatch = "Neutral";
  let bestScore = -1;

  for (const m of moodZones) {
    const eMid = (m.energy[0] + m.energy[1]) / 2;
    const vMid = (m.valence[0] + m.valence[1]) / 2;
    const eScore = 1 - Math.abs(e - eMid) / 50;
    const vScore = 1 - Math.abs(v - vMid) / 50;
    const score = (eScore + vScore) / 2;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = m.name;
    }
  }

  return bestMatch;
}

// ─────────────────────────────────────────────
// 3. Load, enrich, and output
// ─────────────────────────────────────────────
if (!fs.existsSync(INPUT)) {
  console.error("❌ Input file not found:", INPUT);
  process.exit(1);
}
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const data: Track[] = JSON.parse(fs.readFileSync(INPUT, "utf8"));
let updated = 0;

for (const t of data) {
  if (!t.energy || !t.valence) continue;
  const newMood = getMood(t.energy, t.valence);
  if (t.segment !== newMood) {
    t.segment = newMood;
    updated++;
  }
}

fs.writeFileSync(OUTPUT, JSON.stringify(data, null, 2), "utf8");

// ─────────────────────────────────────────────
// 4. Summary
// ─────────────────────────────────────────────
const countByMood: Record<string, number> = {};
for (const t of data) countByMood[t.segment ?? "Neutral"] = (countByMood[t.segment ?? "Neutral"] || 0) + 1;

console.log("\n🌊 DeepWavz MusicDNA Fuzzy Smoothing Complete");
console.log("──────────────────────────────────────────────");
console.log("Source :", INPUT);
console.log("Output :", OUTPUT);
console.log("Tracks :", data.length);
console.log("──────────────────────────────────────────────");

for (const [m, n] of Object.entries(countByMood)) {
  const pct = ((n / data.length) * 100).toFixed(1);
  console.log(`  • ${m.padEnd(17)}: ${n} tracks (${pct}%)`);
}
console.log("──────────────────────────────────────────────\n");
