// rebuildLocalLibrary.ts
// -----------------------------------------------------------------------------
// 🪶 DeepWavz Harbor Rebuild — Local Music Library Scanner
// Scans /public/audio recursively and rebuilds localMusicLibrary.json safely.
// Creates: public/localMusicLibrary_rebuilt.json (non-destructive preview)
// -----------------------------------------------------------------------------
// ✅ Extracts artist / album / title from folder structure
// ✅ Keeps file paths valid for playback
// ✅ Handles .m4a, .mp3, .aac
// ✅ Ready for re-enrichment via autoTagLibrary_v3.ts
// -----------------------------------------------------------------------------

import fs from "fs";
import path from "path";

type Track = {
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  year?: number;
  duration?: number;
  filePath: string;
};

const ROOT = process.cwd();
const AUDIO_ROOT = path.join(ROOT, "public", "audio");
const OUTPUT_PATH = path.join(ROOT, "public", "localMusicLibrary_rebuilt.json");

const SUPPORTED = [".m4a", ".mp3", ".aac"];

function listAudioFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let results: string[] = [];
  for (const entry of entries) {
    const res = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(listAudioFiles(res));
    } else if (SUPPORTED.some((ext) => entry.name.toLowerCase().endsWith(ext))) {
      results.push(res);
    }
  }
  return results;
}

function parseMetaFromPath(p: string): Track {
  const rel = path.relative(path.join(ROOT, "public"), p);
  const parts = rel.split(path.sep);
  const fileName = path.basename(p);
  const title = fileName.replace(/\.[^.]+$/, "").trim();

  let artist = "";
  let album = "";

  // Typical structure: /audio/Artist/Album/Track.ext
  const idx = parts.indexOf("audio");
  if (idx >= 0) {
    artist = parts[idx + 1] || "";
    album = parts[idx + 2] || "";
  }

  return {
    title,
    artist,
    album,
    filePath: "/" + rel.replace(/\\/g, "/")
  };
}

function main() {
  console.log("🧭 DeepWavz Harbor Rebuild — scanning /public/audio …");

  if (!fs.existsSync(AUDIO_ROOT)) {
    console.error("❌ audio directory not found:", AUDIO_ROOT);
    process.exit(1);
  }

  const files = listAudioFiles(AUDIO_ROOT);
  console.log(`🎵 Found ${files.length} total audio files.`);

  const tracks: Track[] = files.map(parseMetaFromPath);

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(tracks, null, 2));
  console.log(`✅ Rebuild complete → ${OUTPUT_PATH}`);
  console.log("   Inspect file before replacing localMusicLibrary.json");
  console.log("   When ready, rename it to replace your live library:");
  console.log("   mv public/localMusicLibrary_rebuilt.json public/localMusicLibrary.json");
}

main();
