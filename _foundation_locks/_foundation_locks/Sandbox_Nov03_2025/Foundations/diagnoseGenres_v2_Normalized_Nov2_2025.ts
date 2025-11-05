// 🎧 DeepWavz Genre Diagnostic — Normalized Map (Nov 2 2025)
// -------------------------------------------------------------
// ✅ Loads localMusicLibrary.json
// ✅ Uses the same normalizeGenreTag() map as playlistBuilder_active
// ✅ Prints per-genre counts, percentages, and avg valence/energy
// ✅ Safe standalone diagnostic (non-destructive)
// -------------------------------------------------------------

import fs from "fs";
import path from "path";

// ─────────────────────────────────────────────────────────────
// Consolidated genre normalization (same as builder)
// ─────────────────────────────────────────────────────────────
const CONSOLIDATE_GENRE: Record<string, string> = {
  "rock": "Rock",
  "hard rock": "Rock",
  "hardrock": "Rock",
  "punk": "Rock",
  "metal": "Rock",
  "grunge": "Rock",
  "southern rock": "Rock",
  "boogie rock": "Rock",
  "classic rock": "Classic Rock",
  "alt": "Alternative",
  "alt. rock": "Alternative",
  "alt rock": "Alternative",
  "alternative": "Alternative",
  "alternative & punk": "Alternative",
  "indie": "Alternative",
  "pop": "Pop / Electronic",
  "easy listening": "Easy Listening",
  "adult contemporary": "Easy Listening",
  "dance": "Pop / Electronic",
  "edm": "Pop / Electronic",
  "electronic": "Pop / Electronic",
  "synthpop": "Pop / Electronic",
  "jazz": "Jazz / Blues",
  "blues": "Jazz / Blues",
  "jazz / blues": "Jazz / Blues",
  "country": "Folk / Country",
  "folk": "Folk / Country",
  "acoustic": "Folk / Country",
  "hip hop": "Hip-Hop",
  "hip-hop": "Hip-Hop",
  "hiphop": "Hip-Hop",
  "rap": "Hip-Hop",
  "r&b": "R&B",
  "rnb": "R&B",
  "classical": "Classical",
  "soundtrack": "Soundtrack",
  "ambient": "Ambient",
  "chill": "Ambient",
  "new age": "New Age",
  "reggae": "Reggae",
  "holiday": "Holiday",
  "books & spoken": "Spoken",
  "audiobook": "Spoken",
  "spoken": "Spoken",
  "podcast": "Spoken",
  "news": "Spoken",
  "genre": "Other",
  "unknown": "Other",
  "other": "Other",
  "nhac anh": "Other",
};

function normalizeGenreTag(raw: string = ""): string {
  const key = raw.trim().toLowerCase();
  return CONSOLIDATE_GENRE[key] || capitalizeFirst(raw || "Other");
}

function capitalizeFirst(s: string) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ─────────────────────────────────────────────────────────────
// Main diagnostic
// ─────────────────────────────────────────────────────────────
const filePath = path.resolve("public/localMusicLibrary.json");
if (!fs.existsSync(filePath)) {
  console.error("❌ Could not find localMusicLibrary.json at", filePath);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
console.log(`\n🎧 DeepWavz Genre Diagnostic — Normalized Map (Nov 2 2025)`);
console.log("----------------------------------------------------------");
console.log(`Total tracks loaded: ${data.length}\n`);

const genreStats: Record<
  string,
  { count: number; valenceSum: number; energySum: number }
> = {};

for (const track of data) {
  const rawGenre = String(track.genre || "Other");
  const normalized = normalizeGenreTag(rawGenre);
  if (!genreStats[normalized]) {
    genreStats[normalized] = { count: 0, valenceSum: 0, energySum: 0 };
  }
  genreStats[normalized].count++;
  genreStats[normalized].valenceSum += track.valence || 0;
  genreStats[normalized].energySum += track.energy || 0;
}

const totalTracks = data.length;
const results = Object.entries(genreStats)
  .map(([genre, stats]) => {
    const avgV = Math.round(stats.valenceSum / stats.count);
    const avgE = Math.round(stats.energySum / stats.count);
    const pct = ((stats.count / totalTracks) * 100).toFixed(1);
    return { genre, count: stats.count, pct, avgV, avgE };
  })
  .sort((a, b) => b.count - a.count);

for (const g of results) {
  console.log(
    `${g.genre.padEnd(20, ".")} ${String(g.count).padStart(5)} tracks (${g.pct}%) | avg V=${g.avgV} | avg E=${g.avgE}`
  );
}

console.log("----------------------------------------------------------");
console.log(`Total: ${totalTracks} tracks analyzed\n`);
