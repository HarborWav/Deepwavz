// -----------------------------------------------------------------------------
// DeepWavz — Restore Genres from Artist Intelligence (v6 · Nov07_2025)
// Purpose:
//   • Build artist→genre map from existing non-"Other" entries
//   • Apply inferred genres to remaining "Other"/missing entries
//   • Preserve all other fields (mood, valence, energy, path, etc.)
//   • Auto-backup + log summary
// Usage:
//   npx ts-node src/Foundations/restoreGenresFromBackup_v6_ArtistMap_Intel.ts
// -----------------------------------------------------------------------------

import fs from "fs";
import path from "path";

type Track = {
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  [k: string]: any;
};

const LIB_PATH = path.resolve("public/localMusicLibrary.json");
const TS = stamp();
const BACKUP_OUT = LIB_PATH.replace(/\.json$/i, `_BackupBeforeArtistMap_${TS}.json`);
const REPORT_PATH = path.resolve(`src/Foundations/_logs/genre_restore_report_${TS}.txt`);

ensureDir(path.dirname(REPORT_PATH));

// --------------------
// Utility Functions
// --------------------
function stamp() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`;
}

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

function readJson<T = any>(p: string): T {
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}

function writeJson(p: string, data: any) {
  fs.writeFileSync(p, JSON.stringify(data, null, 2), "utf-8");
}

function norm(s?: string) {
  return (s || "").toLowerCase().trim();
}

// --------------------
// Build Artist → Genre Map
// --------------------
(function main() {
  if (!fs.existsSync(LIB_PATH)) {
    console.error(`❌ Active library not found at ${LIB_PATH}`);
    process.exit(1);
  }

  const library: Track[] = readJson(LIB_PATH);

  // Backup before editing
  writeJson(BACKUP_OUT, library);
  console.log(`📦 Backup created: ${path.relative(process.cwd(), BACKUP_OUT)}`);

  const genreMap: Record<string, Record<string, number>> = {};

  for (const t of library) {
    const artist = norm(t.artist);
    const genre = norm(t.genre);
    if (!artist || !genre || genre === "other") continue;
    if (!genreMap[artist]) genreMap[artist] = {};
    genreMap[artist][genre] = (genreMap[artist][genre] || 0) + 1;
  }

  // Collapse to most common genre per artist
  const canonicalGenre: Record<string, string> = {};
  for (const [artist, counts] of Object.entries(genreMap)) {
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    canonicalGenre[artist] = sorted[0][0];
  }

  let updated = 0;
  const unresolvedArtists = new Set<string>();

  for (const t of library) {
    const artist = norm(t.artist);
    if (!artist) continue;
    const g = norm(t.genre);
    if (!g || g === "other") {
      const inferred = canonicalGenre[artist];
      if (inferred) {
        t.genre = inferred;
        updated++;
      } else {
        unresolvedArtists.add(artist);
      }
    }
  }

  writeJson(LIB_PATH, library);

  // Report
  const lines: string[] = [];
  lines.push("DeepWavz — ArtistMap Genre Restore Report");
  lines.push(`Timestamp: ${TS}`);
  lines.push("");
  lines.push(`Updated tracks     : ${updated}`);
  lines.push(`Artists unresolved : ${unresolvedArtists.size}`);
  lines.push("");

  if (unresolvedArtists.size > 0) {
    lines.push("Unresolved artists (first 200):");
    Array.from(unresolvedArtists).slice(0, 200).forEach(a => lines.push("  - " + a));
  }

  fs.writeFileSync(REPORT_PATH, lines.join("\n"), "utf-8");

  console.log("✅ Genre restore complete (v6 ArtistMap_Intel).");
  console.log(`   • Updated tracks     : ${updated}`);
  console.log(`   • Unresolved artists : ${unresolvedArtists.size}`);
  console.log(`   • Report             : ${path.relative(process.cwd(), REPORT_PATH)}`);
})();

