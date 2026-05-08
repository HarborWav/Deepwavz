// 🌊 DeepWavz — fix_audio_paths.ts
// -----------------------------------------------------------------------------
// ✅ Purpose: Convert absolute macOS file paths → /audio/... web paths
// ✅ Non-destructive: modifies ONLY the "filePath" field
// ✅ Outputs new file in _foundation_locks/MusicDNA for archival safety
// -----------------------------------------------------------------------------
// 🧭 Usage: npx ts-node scripts/fix_audio_paths.ts
// -----------------------------------------------------------------------------

import fs from "fs";
import path from "path";

const INPUT_FILE = path.join(
  "src",
  "_foundation_locks",
  "MusicDNA",
  "localMusicLibrary_enriched_v2.json"
);

const OUTPUT_DIR = path.join("src", "_foundation_locks", "MusicDNA");
const TIMESTAMP = new Date().toISOString().replace(/[:.]/g, "-");
const OUTPUT_FILE = path.join(
  OUTPUT_DIR,
  `MusicDNA_PathFixed_${TIMESTAMP}.json`
);

// Ensure target directory exists
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// Load source JSON
const data = JSON.parse(fs.readFileSync(INPUT_FILE, "utf8"));

// Transform paths
let changed = 0;
data.forEach((track: any) => {
  if (
    track.filePath &&
    track.filePath.startsWith("/Users/jha/Music/Music/Media.localized/Music/")
  ) {
    track.filePath = track.filePath.replace(
      "/Users/jha/Music/Music/Media.localized/Music/",
      "/audio/"
    );
    changed++;
  }
});

// Write updated JSON
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(data, null, 2), "utf8");

console.log(`
🌊 DeepWavz Path Fix Complete
──────────────────────────────────────────────
Source : ${INPUT_FILE}
Output : ${OUTPUT_FILE}
Changed: ${changed} file paths
──────────────────────────────────────────────
`);
