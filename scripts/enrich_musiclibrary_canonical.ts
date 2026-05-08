/**
 * 🌊 DeepWavz — enrich_musiclibrary_canonical.ts
 * -------------------------------------------------------------
 * ✅ Reads Master_MusicLibrary_PreMerge_GoodDNA.json
 * ✅ Preserves valence + energy
 * ✅ Adds mood + segment using canonical DeepWavz ranges
 * ✅ Outputs → public/localMusicLibrary_enriched_v2.json
 * -------------------------------------------------------------
 * 🔐 Huber Protocol — Non-destructive enhancement
 * -------------------------------------------------------------
 */

import fs from "fs";
import path from "path";

// ───────────────────────────────────────────────
// 1. Define paths
// ───────────────────────────────────────────────
const SRC_DIR = path.join(process.cwd(), "src", "_foundation_locks");
const PUBLIC_DIR = path.join(process.cwd(), "public");

const INPUT_FILE = path.join(SRC_DIR, "Master_MusicLibrary_PreMerge_GoodDNA.json");
const OUTPUT_FILE = path.join(PUBLIC_DIR, "localMusicLibrary_enriched_v2.json");

// ───────────────────────────────────────────────
// 2. Canonical Segments Table
// ───────────────────────────────────────────────
type MoodSegment = {
  name: string;
  mood: string;
  valence: [number, number];
  energy: [number, number];
};

const SEGMENTS: MoodSegment[] = [
  { name: "Storm Surge",        mood: "Angry",      valence: [0, 49],  energy: [70, 100] },
  { name: "Hurricane Warning",  mood: "Anxious",    valence: [30, 59], energy: [50, 85] },
  { name: "Echoes of Blue",     mood: "Sad",        valence: [0, 49],  energy: [0, 55] },
  { name: "Still Waters",       mood: "Calm",       valence: [50, 75], energy: [0, 55] },
  { name: "Heart in Stereo",    mood: "Romantic",   valence: [60, 85], energy: [45, 70] },
  { name: "Imagine Island",     mood: "Creative",   valence: [70, 100],energy: [45, 70] },
  { name: "In the Zone",        mood: "Focused",    valence: [50, 75], energy: [65, 90] },
  { name: "Full Sail",          mood: "Happy",      valence: [70, 100],energy: [65, 100] },
];

// ───────────────────────────────────────────────
// 3. Helper — classify by valence/energy
// ───────────────────────────────────────────────
function classifyTrack(valence: number, energy: number) {
  for (const seg of SEGMENTS) {
    const [vMin, vMax] = seg.valence;
    const [eMin, eMax] = seg.energy;
    if (valence >= vMin && valence <= vMax && energy >= eMin && energy <= eMax) {
      return { mood: seg.mood, segment: seg.name };
    }
  }
  // Default fallback if no match
  return { mood: "Neutral", segment: "Unclassified" };
}

// ───────────────────────────────────────────────
// 4. Main Execution
// ───────────────────────────────────────────────
function enrichLibrary() {
  if (!fs.existsSync(INPUT_FILE)) {
    console.error(`❌ Input file not found:\n${INPUT_FILE}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(INPUT_FILE, "utf-8");
  const data = JSON.parse(raw);

  console.log(`\n🎧 DeepWavz Enrichment — Canonical Mapping`);
  console.log(`📦 Source: ${INPUT_FILE}`);
  console.log(`📂 Output: ${OUTPUT_FILE}`);
  console.log(`───────────────────────────────────────────────`);

  const enriched = data.map((track: any) => {
    const val = Number(track.valence ?? 50);
    const eng = Number(track.energy ?? 50);
    const { mood, segment } = classifyTrack(val, eng);
    return { ...track, mood, segment };
  });

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(enriched, null, 2));
  console.log(`✅ Enriched ${enriched.length} tracks successfully.`);
  console.log(`💾 Saved to: ${OUTPUT_FILE}`);

  // Summary counts
  const counts: Record<string, number> = {};
  enriched.forEach((t: any) => {
    counts[t.segment] = (counts[t.segment] || 0) + 1;
  });
  console.log(`───────────────────────────────────────────────`);
  console.log("Segment distribution:");
  for (const [seg, count] of Object.entries(counts)) {
    console.log(`  • ${seg.padEnd(18)} : ${count}`);
  }
  console.log(`───────────────────────────────────────────────\n`);
}

enrichLibrary();
