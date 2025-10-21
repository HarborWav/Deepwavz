// scripts/buildLibrary.ts
// ------------------------------------------------------
// Scans a local music folder, extracts metadata,
// classifies each track with activity/environment/journey,
// and writes to public/localMusicLibrary.json
// ------------------------------------------------------

import { parseFile } from "music-metadata";
import fg from "fast-glob";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { classifyTrack } from "../src/utils/moodClassifier.js";

// Fix __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function buildLibrary(baseDir: string) {
  console.log("🧭 Starting DeepWavz music library build...");
  console.log("📂 Scanning:", baseDir);

  const pattern = path.join(baseDir, "**/*.{mp3,m4a,flac,wav,ogg}");
  const files = await fg(pattern, { dot: false });
  console.log(`🗂️ Found ${files.length} music files`);

  if (files.length === 0) {
    console.warn("⚠️ No valid music files found.");
    return;
  }

  const library: any[] = [];

  for (const file of files) {
    try {
      const metadata = await parseFile(file);

      const mood = classifyTrack({
        title: metadata.common.title || path.basename(file, path.extname(file)),
        artist: metadata.common.artist || "Unknown Artist",
        genre: metadata.common.genre?.[0] || "Unknown",
        bpm: metadata.format.bpm || 0,
        duration: metadata.format.duration || 0,
      });

      const stats = await fs.stat(file);

      const track = {
        title: metadata.common.title || path.basename(file, path.extname(file)),
        artist: metadata.common.artist || "Unknown Artist",
        album: metadata.common.album || "Unknown Album",
        genre: metadata.common.genre?.[0] || "Unknown",
        duration: metadata.format.duration || 0,
        classification: mood, // includes activity, environment, journey
        modified: stats.mtime,
        path: file,
      };

      library.push(track);
    } catch (err: any) {
      console.error("❌ Error processing file:", file, err.message);
    }
  }

  const outputDir = path.join(__dirname, "../public");
  const outputPath = path.join(outputDir, "localMusicLibrary.json");
  await fs.mkdir(outputDir, { recursive: true });
  await fs.writeFile(outputPath, JSON.stringify(library, null, 2));

  console.log(`✅ Library successfully written to ${outputPath}`);
  console.log(`🎵 Total tracks processed: ${library.length}`);
}

// CLI entry point
const inputDir = process.argv[2];
if (!inputDir) {
  console.error("❌ Usage: npx ts-node --esm scripts/buildLibrary.ts <music-folder>");
  process.exit(1);
}

buildLibrary(inputDir).catch((err) => {
  console.error("💥 Fatal error:", err);
});
