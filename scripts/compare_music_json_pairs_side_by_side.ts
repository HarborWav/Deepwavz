// 🌊 DeepWavz — compare_music_json_pairs_side_by_side.ts
// 🔐 Huber Protocol — diagnostic visual compare (no writes)
// ✅ Displays 10 sample matches and 10 sample mismatches in two columns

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

function pad(str: string, len: number) {
  str = str ?? "";
  return str.length > len ? str.slice(0, len - 1) + "…" : str.padEnd(len);
}

const oldLib = JSON.parse(fs.readFileSync(OLD_FILE, "utf8"));
const newLib = JSON.parse(fs.readFileSync(NEW_FILE, "utf8"));

console.log(`🧠 Comparing old (${oldLib.length}) vs new (${newLib.length}) tracks...`);

const oldMap = new Map();
for (const t of oldLib) {
  const key = `${normalize(t.title)}|${normalize(t.artist)}`;
  oldMap.set(key, t);
}

const matched: any[] = [];
const unmatched: any[] = [];

for (const t of newLib) {
  const key = `${normalize(t.title)}|${normalize(t.artist)}`;
  const reverseKey = `${normalize(t.artist)}|${normalize(t.title)}`;
  const old = oldMap.get(key) || oldMap.get(reverseKey);
  if (old) {
    matched.push({ old, t });
  } else {
    unmatched.push({ newTrack: t });
  }
}

console.log(`✅ Matched entries: ${matched.length}`);
console.log(`⚠️ Unmatched entries: ${unmatched.length}`);

const divider = "─".repeat(45) + "│" + "─".repeat(45);
console.log("\n🎯 Sample Matched (first 10):\n");
console.log(pad("OLD (Enriched)", 45) + "│" + pad("NEW (Rebuilt)", 45));
console.log(divider);
for (const { old, t } of matched.slice(0, 10)) {
  console.log(
    `Artist: ${pad(old.artist, 35)}│Artist: ${pad(t.artist, 35)}\n` +
      `Title : ${pad(old.title, 35)}│Title : ${pad(t.title, 35)}\n${divider}`
  );
}

console.log("\n❌ Sample Unmatched (first 10):\n");
for (const { newTrack } of unmatched.slice(0, 10)) {
  console.log(`Artist: ${pad(newTrack.artist, 35)}│Title : ${pad(newTrack.title, 35)}\n${divider}`);
}

console.log("\n📊 Done — compare side by side for prefix, punctuation, or flip issues.\n");
