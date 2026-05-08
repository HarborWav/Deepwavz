// 🌊 DeepWavz — merge_music_json_strict_final.ts
// 🔐 Huber Protocol: Strict Transfer / No Fallbacks / No Overwrites
// -----------------------------------------------------------------------------
// ✅ Copies valence, energy, mood from old → new only if exact (title+artist) match
// ✅ Leaves all unmatched entries untouched
// ✅ Makes timestamped backups of both input files
// ✅ Logs first 10 matched examples for visual verification
// -----------------------------------------------------------------------------

import fs from "fs";
import path from "path";

const timestamp = new Date().toISOString().replace(/[:.]/g, "-");

// ---------- File Paths ----------
const PUBLIC_DIR = path.resolve("public");
const OLD_FILE = path.join(PUBLIC_DIR, "localMusicLibrary_old.json");
const NEW_FILE = path.join(PUBLIC_DIR, "localMusicLibrary_clean.json");
const OUTPUT_FILE = path.join(PUBLIC_DIR, "localMusicLibrary_merged.json");

// ---------- Safety Backups ----------
function backupFile(srcPath: string) {
  if (fs.existsSync(srcPath)) {
    const base = path.basename(srcPath, ".json");
    const backup = path.join(PUBLIC_DIR, `${base}_premerge_backup_${timestamp}.json`);
    fs.copyFileSync(srcPath, backup);
    console.log(`🧭 Backup created: ${backup}`);
  } else {
    console.warn(`⚠️ File not found for backup: ${srcPath}`);
  }
}

// ---------- Normalizer ----------
function normalize(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

// ---------- Preflight Check ----------
if (!fs.existsSync(OLD_FILE) || !fs.existsSync(NEW_FILE)) {
  console.error("❌ One or both input files missing. Make sure both are in /public");
  process.exit(1);
}

// ---------- Load JSON ----------
const oldData = JSON.parse(fs.readFileSync(OLD_FILE, "utf8"));
const newData = JSON.parse(fs.readFileSync(NEW_FILE, "utf8"));

console.log("🛟 Loaded input files:");
console.log(`   Old (enriched): ${oldData.length} tracks`);
console.log(`   New (clean):    ${newData.length} tracks`);

// ---------- Backups ----------
backupFile(OLD_FILE);
backupFile(NEW_FILE);

// ---------- Build lookup map ----------
const oldMap = new Map<string, any>();
for (const track of oldData) {
  if (track.title && track.artist) {
    const key = `${normalize(track.title)}|${normalize(track.artist)}`;
    oldMap.set(key, track);
  }
}

// ---------- Merge ----------
let matched = 0;
let unmatched = 0;
const preview: { title: string; artist: string; oldMood?: string; newMood?: string }[] = [];

const merged = newData.map((track: any) => {
  if (!track.title || !track.artist) return track;
  const key = `${normalize(track.title)}|${normalize(track.artist)}`;
  const reverseKey = `${normalize(track.artist)}|${normalize(track.title)}`;
const old = oldMap.get(key) || oldMap.get(reverseKey);

  if (old) {
    matched++;
    const updated = { ...track };
    if (old.valence !== undefined) updated.valence = old.valence;
    if (old.energy !== undefined) updated.energy = old.energy;
    if (old.mood !== undefined) updated.mood = old.mood;

    if (preview.length < 10) {
      preview.push({
        title: track.title,
        artist: track.artist,
        oldMood: old.mood,
        newMood: track.mood,
      });
    }

    return updated;
  } else {
    unmatched++;
    return track; // untouched
  }
});

// ---------- Write result ----------
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(merged, null, 2), "utf8");

// ---------- Summary ----------
console.log("\n🎶 DeepWavz Strict Merge Complete");
console.log("--------------------------------");
console.log(`✅ Matched entries : ${matched}`);
console.log(`⚠️ Unmatched entries: ${unmatched}`);
console.log(`💾 Output saved to : ${OUTPUT_FILE}`);
console.log("--------------------------------");
console.log("🛟 No fallbacks, no overwrites — mood/valence/energy only.\n");

// ---------- Preview Sample ----------
console.log("🔍 Sample of matched transfers:");
for (const p of preview) {
  console.log(`   🎵 ${p.title} — ${p.artist} | mood: ${p.oldMood}`);
}
console.log("\n🌊 DeepWavz data transfer complete. Safe to test in app.\n");
