// 🌊 DeepWavz — Fuzzy Mood Enrichment Script (Option A)
// ------------------------------------------------------
// ✅ Input  : public/localMusicLibrary_clean.json
// ✅ Output : public/localMusicLibrary_enriched_fuzzy.json
// ✅ Backup : src/_foundation_locks/Backup_MusicLibrary_EnrichedFuzzy_<timestamp>.json
// ------------------------------------------------------

import fs from "fs";
import path from "path";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const LOCK_DIR   = path.join(process.cwd(), "src/_foundation_locks");
const INPUT_FILE  = path.join(PUBLIC_DIR, "localMusicLibrary_clean.json");
const OUTPUT_FILE = path.join(PUBLIC_DIR, "localMusicLibrary_enriched_fuzzy.json");
const BACKUP_FILE = path.join(
  LOCK_DIR,
  `Backup_MusicLibrary_EnrichedFuzzy_${new Date()
    .toISOString()
    .replace(/[:.]/g, "-")}.json`
);

// ─────────────────────────────────────────────────────────────
// Fuzzy overlapping mood model (smooth transitions Option A)
// ─────────────────────────────────────────────────────────────
type MoodDef = { name: string; energy: [number, number]; valence: [number, number] };

const moods: MoodDef[] = [
  { name: "Storm Surge",        energy: [85, 100], valence: [0, 45] },
  { name: "Hurricane Warning",  energy: [75, 95],  valence: [40, 60] },
  { name: "Echoes of Blue",     energy: [45, 70],  valence: [20, 55] },
  { name: "Still Waters",       energy: [30, 60],  valence: [45, 70] },
  { name: "Heart in Stereo",    energy: [40, 70],  valence: [65, 90] },
  { name: "Imagine Island",     energy: [55, 80],  valence: [70, 90] },
  { name: "In the Zone",        energy: [70, 90],  valence: [55, 80] },
  { name: "Full Sail",          energy: [65, 85],  valence: [70, 100] },
  { name: "Focused",            energy: [60, 80],  valence: [40, 70] },
  { name: "Driven",             energy: [75, 95],  valence: [55, 85] },
  { name: "Relaxed",            energy: [35, 60],  valence: [60, 85] },
  { name: "Calm",               energy: [30, 55],  valence: [55, 80] },
];

// ─────────────────────────────────────────────────────────────
// Fuzzy classifier — choose best mood by proximity weighting
// ─────────────────────────────────────────────────────────────
function fuzzyMood(energy: number, valence: number): string {
  let bestMood = "Unclassified";
  let bestScore = Infinity;
  for (const mood of moods) {
    const eMid = (mood.energy[0] + mood.energy[1]) / 2;
    const vMid = (mood.valence[0] + mood.valence[1]) / 2;
    const eWeight = Math.pow((energy - eMid) / (mood.energy[1] - mood.energy[0] + 1), 2);
    const vWeight = Math.pow((valence - vMid) / (mood.valence[1] - mood.valence[0] + 1), 2);
    const score = eWeight + vWeight;
    if (score < bestScore) {
      bestScore = score;
      bestMood = mood.name;
    }
  }
  return bestMood;
}

// ─────────────────────────────────────────────────────────────
// Load + process
// ─────────────────────────────────────────────────────────────
const raw = JSON.parse(fs.readFileSync(INPUT_FILE, "utf-8"));

const enriched = raw.map((track: any) => {
  const artist = track.artist?.toLowerCase() || "";
  const title = track.title?.toLowerCase() || "";
  const energy = Number(track.energy) || 50;
  const valence = Number(track.valence) || 50;

  let mood = fuzzyMood(energy, valence);

  // Manual overrides for known artists
  if (
    /(ozzy|osbourne|ted nugent|metallica|megadeth|pantera)/.test(artist) &&
    energy > 80
  ) {
    mood = "Storm Surge";
  }

  if (/(enya|ah nee mah|yanni|george winston)/.test(artist)) {
    mood = "Still Waters";
  }

  return { ...track, fuzzyMood: mood };
});

// ─────────────────────────────────────────────────────────────
// Save outputs
// ─────────────────────────────────────────────────────────────
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(enriched, null, 2), "utf-8");
fs.writeFileSync(BACKUP_FILE, JSON.stringify(enriched, null, 2), "utf-8");

console.log(`
🎧 DeepWavz Fuzzy Enrichment Complete
───────────────────────────────────────────
Input file   : ${INPUT_FILE}
Output file  : ${OUTPUT_FILE}
Backup file  : ${BACKUP_FILE}
Total tracks : ${enriched.length}
───────────────────────────────────────────
Sample moods:
${enriched
  .slice(0, 8)
  .map((t: any) => `  • ${t.artist} — ${t.title} → ${t.fuzzyMood}`)
  .join("\n")}
`);
