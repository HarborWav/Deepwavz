// 🌊 DeepWavz — compare_music_json_pairs.ts
// 🔐 Huber Protocol — diagnostic tool, never writes files
// ✅ Shows which tracks match title|artist between old (enriched) and new (rebuilt)

import fs from "fs";
import path from "path";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const OLD_FILE = path.join(PUBLIC_DIR, "localMusicLibrary_enriched.json");
const NEW_FILE = path.join(PUBLIC_DIR, "localMusicLibrary_rebuilt.json");

function normalize(text?: string) {
  return text
    ? text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "")
        .trim()
    : "";
}

const oldLib = JSON.parse(fs.readFileSync(OLD_FILE, "utf8"));
const newLib = JSON.parse(fs.readFileSync(NEW_FILE, "utf8"));

console.log(`🧠 Comparing old (${oldLib.length}) vs new (${newLib.length}) tracks...`);

const oldMap = new Map();
for (const t of oldLib) {
  const key = `${normalize(t.title)}|${normalize(t.artist)}`;
  oldMap.set(key, t);
}

let matchCount = 0;
const matched: any[] = [];
const unmatched: any[] = [];

for (const t of newLib) {
  const key = `${normalize(t.title)}|${normalize(t.artist)}`;
  const reverseKey = `${normalize(t.artist)}|${normalize(t.title)}`;
  const old = oldMap.get(key) || oldMap.get(reverseKey);
  if (old) {
    matchCount++;
    matched.push({ newTitle: t.title, newArtist: t.artist, oldTitle: old.title, oldArtist: old.artist });
  } else {
    unmatched.push({ newTitle: t.title, newArtist: t.artist });
  }
}

console.log(`✅ Matched entries: ${matchCount}`);
console.log(`⚠️ Unmatched entries: ${newLib.length - matchCount}`);

const sampleSize = 10;
console.log("\n🎯 Sample Matched Pairs:");
for (const m of matched.slice(0, sampleSize)) {
  console.log(`  ✔️ ${m.newArtist} - ${m.newTitle}  ↔  ${m.oldArtist} - ${m.oldTitle}`);
}

console.log("\n❌ Sample Unmatched (from new file):");
for (const u of unmatched.slice(0, sampleSize)) {
  console.log(`  ❌ ${u.newArtist} - ${u.newTitle}`);
}

console.log("\n📊 Done — review the samples above to see why matches fail (prefixes, punctuation, or flips).");
