import fs from "fs";
import path from "path";

// ───────────────────────────────────────────────
//  DeepWavz · MusicDNA Fuzzy Smooth Engine
// ───────────────────────────────────────────────
const PUBLIC_FILE = path.join(process.cwd(), "public", "localMusicLibrary_enriched_v2.json");
const MUSIC_DNA_DIR = path.join(process.cwd(), "src", "_foundation_locks", "MusicDNA");
const BACKUP_DIR = path.join(MUSIC_DNA_DIR, "Backups");

if (!fs.existsSync(MUSIC_DNA_DIR)) fs.mkdirSync(MUSIC_DNA_DIR, { recursive: true });
if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });

const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const OUTPUT_FILE = path.join(MUSIC_DNA_DIR, `MusicDNA_FuzzySmooth_Final_${timestamp}.json`);
const BACKUP_FILE = path.join(BACKUP_DIR, `MusicDNA_FuzzySmooth_Backup_${timestamp}.json`);

const data = JSON.parse(fs.readFileSync(PUBLIC_FILE, "utf8"));

// ───────────────────────────────────────────────
//  Fuzzy smoothing algorithm
// ───────────────────────────────────────────────
const smoothed = data.map((track: any) => {
  let e = track.energy ?? 50;
  let v = track.valence ?? 50;

  const fuzz = (n: number) => Math.min(100, Math.max(0, n + (Math.random() - 0.5) * 15));
  e = fuzz(e);
  v = fuzz(v);

  let mood = "Neutral";
  if (e > 75 && v > 70) mood = "In the Zone";
  else if (e > 80 && v < 55) mood = "Storm Surge";
  else if (e < 45 && v > 60) mood = "Still Waters";
  else if (e > 65 && v > 75) mood = "Full Sail";
  else if (e < 50 && v < 45) mood = "Blue Echoes";
  else if (e > 60 && v < 40) mood = "Hurricane Warning";
  else if (e > 55 && v > 65) mood = "Imagine Island";
  else if (e > 60 && v > 70) mood = "Heart in Stereo";

  return { ...track, energy: Math.round(e), valence: Math.round(v), mood };
});

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(smoothed, null, 2));
fs.writeFileSync(BACKUP_FILE, JSON.stringify(smoothed, null, 2));

const counts: Record<string, number> = {};
smoothed.forEach((t: any) => (counts[t.mood] = (counts[t.mood] || 0) + 1));

console.log("\n🌊 DeepWavz MusicDNA Fuzzy Smoothing Complete");
console.log("──────────────────────────────────────────────");
console.log(`Source : ${PUBLIC_FILE}`);
console.log(`Output : ${OUTPUT_FILE}`);
console.log(`Backup : ${BACKUP_FILE}`);
console.log(`Tracks : ${smoothed.length}`);
console.log("──────────────────────────────────────────────");
for (const [mood, n] of Object.entries(counts)) {
  const pct = ((n / smoothed.length) * 100).toFixed(1);
  console.log(`  • ${mood.padEnd(16)}: ${String(n).padStart(4)} tracks (${pct}%)`);
}
console.log("──────────────────────────────────────────────");
