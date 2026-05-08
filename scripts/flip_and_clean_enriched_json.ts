// 🌊 DeepWavz — flip_and_clean_enriched_json.ts
// 🔐 Huber Protocol — Safe reversible data repair
// ✅ Swaps title↔artist if artist ends in .m4a
// ✅ Removes numeric prefixes (01, 02, etc.) and .m4a extensions
// ✅ Preserves mood, energy, valence
// ✅ Outputs public/localMusicLibrary_enriched_flipped.json with before/after preview

import fs from "fs";
import path from "path";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const INPUT_FILE = path.join(PUBLIC_DIR, "localMusicLibrary_enriched.json");
const OUTPUT_FILE = path.join(PUBLIC_DIR, "localMusicLibrary_enriched_flipped.json");

function cleanTitle(str: string): string {
  if (!str) return str;
  return str
    .replace(/^(\d{1,2})[\s._-]+/, "") // remove 01 / 02 / 03 prefixes
    .replace(/\.m4a$/i, "") // remove .m4a extension
    .replace(/\s+/g, " ") // normalize spacing
    .trim();
}

function flipIfNeeded(track: any) {
  if (typeof track.artist === "string" && /\.m4a$/i.test(track.artist)) {
    const oldTitle = track.title;
    const oldArtist = track.artist;

    const newTitle = cleanTitle(oldArtist);
    const newArtist = cleanTitle(oldTitle);

    return {
      ...track,
      title: newTitle,
      artist: newArtist,
      _note: "auto-swapped and cleaned"
    };
  }
  return track;
}

function main() {
  const raw = fs.readFileSync(INPUT_FILE, "utf-8");
  const data = JSON.parse(raw);

  let swappedCount = 0;
  const updated = data.map((t: any) => {
    const newTrack = flipIfNeeded(t);
    if (newTrack._note === "auto-swapped and cleaned") swappedCount++;
    return newTrack;
  });

  // Show before/after samples
  console.log("\n🎧 DeepWavz Flip & Clean Preview (first 10 swapped):\n");
  updated
    .filter((t: any) => t._note === "auto-swapped and cleaned")
    .slice(0, 10)
    .forEach((t: any, i: number) => {
      console.log(
        `${i + 1}. ${t.artist} — ${t.title} | mood: ${t.mood ?? "N/A"}`
      );
    });

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(updated, null, 2));
  console.log("\n----------------------------------------------");
  console.log(`✅ Swapped entries: ${swappedCount}`);
  console.log(`💾 Output written → ${OUTPUT_FILE}`);
  console.log("----------------------------------------------\n");
}

main();
