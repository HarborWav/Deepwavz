/**
 * 🎵 DeepWavz — Title/Artist Flip Diagnostic v2 (Smarter Pattern Matching)
 * -------------------------------------------------------------
 * Detects likely flipped title/artist pairs in localMusicLibrary_v3_merged.json
 * based on capitalization, word count, and common name / song patterns.
 * Does NOT modify anything — just reports stats.
 */

import fs from "fs";
import path from "path";

const PUBLIC_PATH = path.resolve("public");
const INPUT_PATH = path.join(PUBLIC_PATH, "localMusicLibrary_v3_merged.json");

const data = JSON.parse(fs.readFileSync(INPUT_PATH, "utf8"));

let flipped = 0;
let normal = 0;
let uncertain = 0;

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

  // Heuristic 1: artist looks like a title (contains common song words)
  const artistLooksLikeSong = commonSongWords.some((w) =>
    artist.toLowerCase().includes(w)
  );

  // Heuristic 2: title looks like a person or band (contains "The" or 2-word capitalized pattern)
  const titleLooksLikeArtist =
    titleWords.length <= 3 &&
    titleWords.every((w) => /^[A-Z][a-z]+/.test(w)) &&
    !commonSongWords.some((w) => title.toLowerCase().includes(w));

  // Heuristic 3: name vs title word-length imbalance
  const strongLengthMismatch =
    titleWords.length >= 3 && artistWords.length === 1;

  // Combine heuristics
  if (
    (artistLooksLikeSong && titleLooksLikeArtist) ||
    strongLengthMismatch
  ) {
    return true;
  }

  // Flag uncertain cases for manual review
  if (artistLooksLikeSong || titleLooksLikeArtist) uncertain++;
  return false;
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
console.log(`❓ Uncertain: ${uncertain}`);
