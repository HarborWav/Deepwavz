// 🌊 DeepWavz — Fuzzy Mood Distribution Analyzer
// ------------------------------------------------------
// ✅ Input  : public/localMusicLibrary_enriched_fuzzy.json
// ✅ Purpose: Prints percentage distribution & averages
// ------------------------------------------------------

import fs from "fs";
import path from "path";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const INPUT_FILE = path.join(PUBLIC_DIR, "localMusicLibrary_enriched_fuzzy.json");

const data = JSON.parse(fs.readFileSync(INPUT_FILE, "utf-8"));

type Stat = { count: number; energySum: number; valenceSum: number };
const stats: Record<string, Stat> = {};

for (const track of data) {
  const mood = track.fuzzyMood || "Unclassified";
  if (!stats[mood]) stats[mood] = { count: 0, energySum: 0, valenceSum: 0 };
  stats[mood].count++;
  stats[mood].energySum += Number(track.energy) || 0;
  stats[mood].valenceSum += Number(track.valence) || 0;
}

const total = data.length;
console.log("\n🌊 DeepWavz Fuzzy Mood Distribution");
console.log("──────────────────────────────────────────────");
Object.entries(stats)
  .sort((a, b) => b[1].count - a[1].count)
  .forEach(([mood, s]) => {
    const pct = ((s.count / total) * 100).toFixed(1);
    const avgE = (s.energySum / s.count).toFixed(1);
    const avgV = (s.valenceSum / s.count).toFixed(1);
    console.log(
      `  • ${mood.padEnd(18)} : ${s.count
        .toString()
        .padStart(5)} tracks (${pct}%)  [E:${avgE}  V:${avgV}]`
    );
  });
console.log("──────────────────────────────────────────────");
console.log(`Total tracks: ${total}`);
