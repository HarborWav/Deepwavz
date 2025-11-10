/**
 * DeepWavz — Title/Artist Flip Diagnostic
 * Reads the currently "broken" JSON (v3_merged) and estimates how many
 * entries look reversed based on word count + punctuation heuristics.
 * Does NOT modify anything.
 */

import fs from "fs";
import path from "path";

const PUBLIC_PATH = path.resolve("public");
const INPUT_PATH = path.join(PUBLIC_PATH, "localMusicLibrary_v3_merged.json");

const data = JSON.parse(fs.readFileSync(INPUT_PATH, "utf8"));

let flipped = 0;
let normal = 0;

function looksFlipped(t: any) {
  if (!t.title || !t.artist) return false;
  const title = t.title.trim();
  const artist = t.artist.trim();
  const titleWords = title.split(/\s+/).length;
  const artistWords = artist.split(/\s+/).length;

  // Very conservative: only flag when clearly reversed
  const artistLooksLikeSong =
    artistWords > 4 || /[()!'"]/.test(artist) || artist.toLowerCase().includes("various artists");
  const titleLooksLikeArtist = titleWords <= 3 && /^[A-Z]/.test(title);

  return artistLooksLikeSong && titleLooksLikeArtist;
}

data.forEach((t: any) => {
  if (looksFlipped(t)) flipped++;
  else normal++;
});

const total = flipped + normal;
const ratio = ((flipped / total) * 100).toFixed(2);

console.log(`🎧 Total tracks: ${total}`);
console.log(`✅ Normal-looking entries: ${normal}`);
console.log(`⚠️ Probably flipped: ${flipped} (${ratio}%)`);

