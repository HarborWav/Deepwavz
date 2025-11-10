// src/Foundations/restoreGenresFromBackup_v1.ts
// -----------------------------------------------------------------------------
// DeepWavz — Restore Genres from Backup + Manual Overrides (v1) · Nov07_2025
// Purpose:
//   1) Restore original genre labels from Nov 6 backup where (title+artist) match
//   2) Apply manual overrides for newly-added albums that show as "Other"
//   3) Leave paths, moods, energy, valence UNTOUCHED
//   4) Auto-backup and emit a report of remaining "Other"/missing genres
// Usage:
//   npx ts-node src/Foundations/restoreGenresFromBackup_v1.ts
// -----------------------------------------------------------------------------

import fs from "fs";
import path from "path";

type Track = {
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  filePath?: string;
  [k: string]: any;
};

// ✅ Corrected — use the rebuilt local file as the backup source
const BACKUP_SOURCE = path.resolve("public/localMusicLibrary_rebuilt.json");

// ✅ Target — the active flattened file to fix
const LIB_PATH = path.resolve("public/localMusicLibrary.json");

const TS = stamp();
const BACKUP_OUT = LIB_PATH.replace(/\.json$/i, `_BackupBeforeGenreRestore_${TS}.json`);
const REPORT_PATH = path.resolve("src/Foundations/_logs/genre_restore_report_" + TS + ".txt");

ensureDir(path.dirname(REPORT_PATH));

// ----------------------
// Manual overrides table
// ----------------------
const MANUAL_OVERRIDES: Array<{
  title?: string;
  album?: string;
  artist?: string;
  genre: string;
}> = [
  { album: "Millennium", artist: "Backstreet Boys", genre: "Pop" },
  { album: "Dangerous", artist: "Michael Jackson", genre: "Pop" },
  { album: "Out of Time", artist: "R.E.M.", genre: "Alternative Rock" },
  { album: "Sailing to Philadelphia", artist: "Mark Knopfler", genre: "Alternative Rock" },
  { album: "Oops", artist: "Britney", genre: "Pop" },
  { album: "Grammy Nominees 2000", artist: "Various", genre: "Pop" },
  { album: "Finding Forrester", artist: "Various", genre: "Soundtrack" },
  { album: "Yesterday, Today, Tomorrow", artist: "Kenny Loggins", genre: "Pop" },
];

// ----------------------
// Helpers
// ----------------------
function stamp() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`;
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

const norm = (s?: string) =>
  (s || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^a-zA-Z0-9\s\-\&\!\.\,]/g, "")
    .trim();

function keyByTitleArtist(t: Track) {
  return `${norm(t.title)}—${norm(t.artist)}`;
}

function matchesOverride(t: Track, o: (typeof MANUAL_OVERRIDES)[number]): boolean {
  const tTitle = norm(t.title);
  const tArtist = norm(t.artist);
  const tAlbum = norm(t.album);

  const oTitle = norm(o.title);
  const oArtist = norm(o.artist);
  const oAlbum = norm(o.album);

  if (o.title && o.artist) return tTitle === oTitle && tArtist.includes(oArtist);
  if (o.album && o.artist && o.artist !== "various") return tAlbum.includes(oAlbum) && tArtist.includes(oArtist);
  if (o.album && (!o.artist || o.artist === "various")) return tAlbum.includes(oAlbum);
  if (o.artist && !o.album && !o.title) return tArtist.includes(oArtist);
  return false;
}

// ----------------------
// Main
// ----------------------
(function main() {
  console.log("🧭 Using backup source:", BACKUP_SOURCE, fs.existsSync(BACKUP_SOURCE) ? "✅ Found" : "❌ Missing");
  console.log("🧭 Using target library:", LIB_PATH, fs.existsSync(LIB_PATH) ? "✅ Found" : "❌ Missing");

  if (!fs.existsSync(LIB_PATH)) {
    console.error(`❌ Active library not found at ${LIB_PATH}`);
    process.exit(1);
  }
  if (!fs.existsSync(BACKUP_SOURCE)) {
    console.error(`❌ Backup source not found at ${BACKUP_SOURCE}`);
    process.exit(1);
  }

  const active: Track[] = readJson(LIB_PATH);
  const backup: Track[] = readJson(BACKUP_SOURCE);

  const backupIndex = new Map<string, Track>();
  for (const b of backup) {
    backupIndex.set(keyByTitleArtist(b), b);
  }

  writeJson(BACKUP_OUT, active);
  console.log(`📦 Backup created: ${path.relative(process.cwd(), BACKUP_OUT)}`);

  let restoredFromBackup = 0;
  let manualOverridden = 0;

  for (const t of active) {
    const k = keyByTitleArtist(t);
    const b = backupIndex.get(k);
    if (b && b.genre && norm(b.genre) && norm(t.genre) !== norm(b.genre)) {
      t.genre = b.genre;
      restoredFromBackup++;
    }
  }

  for (const ov of MANUAL_OVERRIDES) {
    for (const t of active) {
      if (matchesOverride(t, ov)) {
        if (norm(t.genre) !== norm(ov.genre)) {
          t.genre = ov.genre;
          manualOverridden++;
        }
      }
    }
  }

  writeJson(LIB_PATH, active);

  const others = active.filter((t) => !t.genre || norm(t.genre) === "other").slice(0, 200);

  const lines: string[] = [];
  lines.push("DeepWavz — Genre Restore Report");
  lines.push(`Timestamp: ${TS}`);
  lines.push("");
  lines.push(`Restored from backup : ${restoredFromBackup}`);
  lines.push(`Manual overrides     : ${manualOverridden}`);
  lines.push(`Remaining 'Other'    : ${others.length} (first 200 shown)`);
  lines.push("");
  for (const t of others) {
    lines.push(`OTHER | ${t.title} — ${t.artist} | album="${t.album || ""}"`);
  }
  fs.writeFileSync(REPORT_PATH, lines.join("\n"), "utf-8");

  console.log("✅ Genre restore complete.");
  console.log(`   • Restored from backup : ${restoredFromBackup}`);
  console.log(`   • Manual overrides     : ${manualOverridden}`);
  console.log(`   • Report               : ${path.relative(process.cwd(), REPORT_PATH)}`);
})();
