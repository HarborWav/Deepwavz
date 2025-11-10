/**
 * 🌊 DeepWavz — Merge Script (Huber Protocol Verified)
 * Purpose: Restore energy + valence from GOOD JSON (Nov06) into current flattened JSON
 * Safe: Non-destructive — keeps moods, genres, etc.
 * Output → localMusicLibrary_v3_merged.json (for demo build)
 */

import fs from "fs";
import path from "path";

type Track = {
  title?: string;
  artist?: string;
  energy?: number;
  valence?: number;
  [key: string]: any;
};

// ─────────────────────────────────────────────
// 1️⃣ Define file paths (full paths in public)
// ─────────────────────────────────────────────
const PUBLIC_PATH = path.resolve("public");

const GOOD_PATH = path.join(PUBLIC_PATH, "localMusicLibrary_BeforeRepair_Nov06.json");
const FLAT_PATH = path.join(PUBLIC_PATH, "localMusicLibrary.json");
const OUT_PATH = path.join(PUBLIC_PATH, "localMusicLibrary_v3_merged.json");

// ─────────────────────────────────────────────
// 2️⃣ Load JSON data
// ─────────────────────────────────────────────
const GOOD = JSON.parse(fs.readFileSync(GOOD_PATH, "utf8"));
const FLAT = JSON.parse(fs.readFileSync(FLAT_PATH, "utf8"));

console.log("📂 GOOD JSON:", GOOD_PATH);
console.log("📂 FLATTENED JSON:", FLAT_PATH);

// ─────────────────────────────────────────────
// 3️⃣ Build quick lookup from GOOD JSON
// ─────────────────────────────────────────────
const goodIndex = new Map(
  GOOD.map((t: any) => [
    `${(t.title || "").trim()}::${(t.artist || "").trim()}`.toLowerCase(),
    t,
  ])
);

// ─────────────────────────────────────────────
// 4️⃣ Merge loop
// ─────────────────────────────────────────────
let mergedCount = 0;
const merged = FLAT.map((t: any) => {
  const key = `${(t.title || "").trim()}::${(t.artist || "").trim()}`.toLowerCase();
  const g = goodIndex.get(key);
  if (!g) return t; // unmatched — keep original

  mergedCount++;
  return {
    ...t,
    energy: g.energy ?? t.energy,
    valence: g.valence ?? t.valence,
  };
});

// ─────────────────────────────────────────────
// 5️⃣ Save result
// ─────────────────────────────────────────────
fs.writeFileSync(OUT_PATH, JSON.stringify(merged, null, 2), "utf8");

console.log("✅ Merge complete!");
console.log(`🔹 Updated tracks: ${mergedCount} of ${FLAT.length}`);
console.log(`📁 Output → ${OUT_PATH}`);
console.log("🪄 Ready to load into playlistBuilder_active.ts");

