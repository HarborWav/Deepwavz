// src/Foundations/repairArtistGenre_v1.ts
// -----------------------------------------------------------------------------
// DeepWavz — Repair Artist Genre Mappings + Untitled Track Cleanup (v1) · Nov07_2025
// Purpose:
//   • Correct genres for known artists that were misclassified as "Other"
//   • Optionally fix tracks with missing or placeholder titles ("Track 01", etc.)
//   • Backup before modification, non-destructive to all other fields
// Usage:
//   npx ts-node src/Foundations/repairArtistGenre_v1.ts
// -----------------------------------------------------------------------------
import fs from "fs";
import path from "path";
const LIB_PATH = path.resolve("public/localMusicLibrary.json");
const TS = new Date().toISOString().replace(/[:.]/g, "-");
const BACKUP = LIB_PATH.replace(/\.json$/i, `_BackupBeforeArtistRepair_${TS}.json`);
const REPORT = path.resolve(`src/Foundations/_logs/artist_genre_repair_report_${TS}.txt`);
const FIX_UNTITLED = true; // toggle this if you want to rename "Track ##" → "Untitled ##"
// -----------------------------------------------------------------------------
// Canonical artist → genre map
// -----------------------------------------------------------------------------
const ARTIST_GENRE_MAP = {
    "Foreigner": "Rock",
    "George Harrison": "Rock",
    "Green Day": "Rock",
    "John Mayer": "Rock",
    "Journey": "Rock",
    "Kansas": "Rock",
    "Led Zeppelin": "Rock",
    "Steve Miller": "Rock",
    "David Cook": "Rock",
    "All-American Rejects": "Rock",
    "The Police": "Rock",
    "Rocky Horror": "Rock",
    "Archies": "Pop / Electronic",
    "Bee Gees": "Pop / Electronic",
    "Kool and the Gang": "Funk / Soul",
    "Sarah Brightman": "Classical / Score",
    "UB40": "World / Reggae",
};
// -----------------------------------------------------------------------------
// Helper functions
// -----------------------------------------------------------------------------
function readJson(p) {
    return JSON.parse(fs.readFileSync(p, "utf-8"));
}
function writeJson(p, data) {
    fs.writeFileSync(p, JSON.stringify(data, null, 2), "utf-8");
}
function ensureDir(d) {
    fs.mkdirSync(d, { recursive: true });
}
function normalizeArtist(a) {
    return (a || "").toLowerCase().trim();
}
// -----------------------------------------------------------------------------
// Main
// -----------------------------------------------------------------------------
(function main() {
    if (!fs.existsSync(LIB_PATH)) {
        console.error(`❌ Cannot find ${LIB_PATH}`);
        process.exit(1);
    }
    const data = readJson(LIB_PATH);
    writeJson(BACKUP, data);
    console.log(`📦 Backup created → ${BACKUP}`);
    let fixedGenres = 0;
    let fixedTitles = 0;
    const lowerMap = {};
    Object.entries(ARTIST_GENRE_MAP).forEach(([k, v]) => (lowerMap[k.toLowerCase()] = v));
    for (const t of data) {
        const a = normalizeArtist(t.artist);
        if (a && lowerMap[a]) {
            const newGenre = lowerMap[a];
            if (t.genre !== newGenre) {
                t.genre = newGenre;
                fixedGenres++;
            }
        }
        if (FIX_UNTITLED &&
            (!t.title ||
                /^track\s*\d*$/i.test(t.title.trim()) ||
                /^untitled\s*\d*$/i.test(t.title.trim()))) {
            const albumHint = t.album ? ` (${t.album})` : "";
            const idx = String(fixedTitles + 1).padStart(2, "0");
            t.title = `Untitled ${idx}${albumHint}`;
            if (!t.genre || t.genre.toLowerCase() === "other")
                t.genre = "Other";
            fixedTitles++;
        }
    }
    writeJson(LIB_PATH, data);
    // Report
    const lines = [];
    lines.push("DeepWavz — Artist Genre Repair Report");
    lines.push(`Timestamp: ${TS}`);
    lines.push("");
    lines.push(`Updated genre entries : ${fixedGenres}`);
    lines.push(`Renamed untitled tracks: ${fixedTitles}`);
    lines.push("");
    ensureDir(path.dirname(REPORT));
    fs.writeFileSync(REPORT, lines.join("\n"), "utf-8");
    console.log("✅ Artist/Genre repair complete.");
    console.log(`   • Updated genre entries : ${fixedGenres}`);
    console.log(`   • Renamed untitled tracks: ${fixedTitles}`);
    console.log(`   • Report written → ${REPORT}`);
})();
