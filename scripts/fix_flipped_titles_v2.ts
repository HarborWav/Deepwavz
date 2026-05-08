/**
 * 🎶 DeepWavz — Title/Artist Auto-Fix v2
 * -------------------------------------------------------------
 * Reads localMusicLibrary_v3_merged.json, uses same logic as
 * check_flipped_ratio_v2.ts to auto-swap probable flipped pairs,
 * and writes a cleaned version to public/localMusicLibrary_fixed.json
 */

import fs from "fs";
import path from "path";

const PUBLIC_PATH = path.resolve("public");
const INPUT_PATH = path.join(PUBLIC_PATH, "localMusicLibrary_v3_merged.json");
const OUTPUT_PATH = path.join(PUBLIC_PATH, "localMusicLibrary_fixed.json");

const data = JSON.parse(fs.readFileSync(INPUT_PATH, "utf8"));

const commonArtistWords = [
  "band",
  "orchestra",
  "ensemble",
  "quartet",
  "choir",
  "singers",
  "trio",
  "feat",
  "featuring",
  "and",
];

const commonSongWords = [
  "love",
  "dance",
  "night",
  "song",
  "dream",
  "baby",
  "heart",
  "rain",
  "time",
  "home",
  "moon",
  "day",
  "road",
  "eyes",
  "you",
  "me",
  "the",
];

function looksFlipped(track: any) {
  if (!track.title || !track.artist) return false;
  const title = track.title.trim();
  const artist = track.artist.trim();
  const titleWords = title.split(/\s+/);
  const artistWords = artist.split(/\s+/);

  const artistLooksLikeSong = commonSongWords.some((w) =>
    artist.toLowerCase().includes(w)
  );

  const titleLooksLikeArtist =
    titleWords.length <= 3 &&
    titleWords.every((w) => /^[A-Z][a-z]+/.test(w)) &&
    !commonSongWords.some((w) => title.toLowerCase().includes(w));

  const strongLengthMismatch =
    titleWords.length >= 3 && artistWords.length === 1;

  return (
    (artistLooksLikeSong && titleLooksLikeArtist) ||
    strongLengthMismatch
  );
}

let flippedCount = 0;

const fixedData = data.map((t: any) => {
  if (looksFlipped(t)) {
    flippedCount++;
    return {
      ...t,
      title: t.artist,
      artist: t.title,
      _note: "auto-swapped",
    };
  }
  return t;
});

fs.writeFileSync(OUTPUT_PATH, JSON.stringify(fixedData, null, 2), "utf8");

console.log(`✅ localMusicLibrary_fixed.json created successfully!`);
console.log(`🔁 Titles/Artists swapped: ${flippedCount}`);
console.log(`📁 Saved to: ${OUTPUT_PATH}`);
