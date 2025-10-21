// scripts/buildLibrary_v2_ProtocolStable.ts
// 🌊 DeepWavz Library Builder — Protocol Stable v2
// Scans a local music folder, extracts metadata, classifies mood/activity,
// and saves results into public/localMusicLibrary.json
// (Safe update — extends scan depth, supports m4a/wav/aac, adds better logs)

import { parseFile } from "music-metadata";
import fg from "fast-glob";
import { promises as fs } from "fs";
import path from "path";
import { classifyTrack } from "../src/utils/moodClassifier_v2_ProtocolStable.ts";

async function buildLibrary(folder: string) {
  console.log("🌊 DeepWavz Library Builder — Protocol Stable v2");
  console.log("📂 Scanning folder:", folder);

  // 🎵 Deep scan for all common formats
  const files = await fg(
    ["**/*.m4a", "**/*.mp3", "**/*.flac", "**/*.wav", "**/*.aac", "**/*.aiff"],
    {
      cwd: folder,
      absolute: true,
      deep: 5,
      caseSensitiveMatch: false,
    }
  );

  console.log(`🎶 Found ${files.length} candidate tracks`);

  if (files.length === 0) {
    console.warn("⚠️ No tracks found. Verify folder path and extensions.");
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

      library.push({
        title:
          metadata.common.title ||
          path.basename(file, path.extname(file)),
        artist: metadata.common.artist || "Unknown Artist",
        album: metadata.common.album || "Unknown Album",
        genre: metadata.common.genre?.[0] || "Unknown",
        duration: metadata.format.duration || 0,
        mood,
        modified: stats.mtime,
        path: file,
      });
    } catch (err) {
      console.warn(`⚠️ Skipped ${file}:`, (err as Error).message);
    }
  }

  const outputPath = path.resolve("public/localMusicLibrary.json");

  try {
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, JSON.stringify(library, null, 2));
    console.log(`✅ Library written to: ${outputPath}`);
    console.log(`📀 Total tracks saved: ${library.length}`);
  } catch (err) {
    console.error("❌ Failed to write library file:", err);
  }
}

// 🏁 Entry point
const folderArg = process.argv[2];
if (!folderArg) {
  console.error("❌ Please provide a folder path argument.");
  process.exit(1);
}

buildLibrary(folderArg).catch((err) => console.error("💥 Fatal:", err));
