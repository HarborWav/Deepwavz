// generateLocalMusicLibrary.mjs
// DeepWavz Local Library Builder — Metadata Enhanced Edition
// ✅ Safe for Stable_NavBuild_Oct21_2025 foundation

import fs from "fs";
import path from "path";
import { parseFile } from "music-metadata";

const MUSIC_ROOT = "/Users/jha/Music/Music/Media.localized/Music/"; // Adjust if needed
const OUTPUT_PATH = "./public/localMusicLibrary.json";

const SUPPORTED_EXT = [".mp3", ".m4a", ".flac", ".wav"];
const library = [];

async function scanDirectory(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await scanDirectory(fullPath);
    } else if (SUPPORTED_EXT.some((ext) => entry.name.endsWith(ext))) {
      try {
        const metadata = await parseFile(fullPath);
        const common = metadata.common || {};
        const format = metadata.format || {};

        const track = {
          title: common.title || path.basename(entry.name),
          artist: common.artist || "Unknown Artist",
          album: common.album || "Unknown Album",
          genre: (common.genre && common.genre[0]) || "Unknown",
          year: common.year || null,
          duration: format.duration ? Math.round(format.duration) : null,
          filePath: fullPath,
          mood: inferMoodFromGenreOrName(common.genre, common.title),
        };

        library.push(track);
        console.log(`🎵 Added: ${track.title}`);
      } catch (err) {
        console.warn(`⚠️ Could not parse ${fullPath}: ${err.message}`);
      }
    }
  }
}

function inferMoodFromGenreOrName(genre, title) {
  const text = `${genre || ""} ${title || ""}`.toLowerCase();
  if (text.includes("chill") || text.includes("ambient")) return "Relaxed";
  if (text.includes("punk") || text.includes("metal")) return "Energized";
  if (text.includes("love") || text.includes("romance")) return "Romantic";
  if (text.includes("jazz") || text.includes("soul")) return "Calm";
  if (text.includes("classical") || text.includes("piano")) return "Focused";
  return "Neutral";
}

(async () => {
  console.log("🌀 Scanning local music...");
  await scanDirectory(MUSIC_ROOT);
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(library, null, 2));
  console.log(`✅ Library export complete: ${library.length} tracks saved to ${OUTPUT_PATH}`);
})();
