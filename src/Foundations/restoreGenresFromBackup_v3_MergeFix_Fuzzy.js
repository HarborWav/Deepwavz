// src/Foundations/restoreGenresFromBackup_v3_MergeFix_Fuzzy.ts
// -----------------------------------------------------------------------------
// DeepWavz — Restore Genres (Fuzzy Merge Fix v3 · Nov07_2025)
// Purpose:
//   • Restore original genre labels from Nov 6 backup even if names changed
//   • Uses fuzzy title+artist match (~90%) instead of strict equality
//   • Ignores leading track numbers, “A/The” prefixes, punctuation
//   • Backs up current library before changes
//   • Leaves moods, energy, valence, file paths untouched
// -----------------------------------------------------------------------------
import fs from "fs";
import path from "path";
// ----------------------
// Config Paths
// ----------------------
const BACKUP_SOURCE = path.resolve("src/_foundation_locks/Harbor Shines FullLock Nov06_2025/Public_Backup/localMusicLibrary.json");
const LIB_PATH = path.resolve("public/localMusicLibrary.json");
const TS = stamp();
const BACKUP_OUT = LIB_PATH.replace(/\.json$/i, `_BackupBeforeGenreRestore_${TS}.json`);
const REPORT_PATH = path.resolve("src/Foundations/_logs/genre_restore_report_" + TS + ".txt");
// ----------------------
// Basic Helpers
// ----------------------
function stamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`;
}
function ensureDir(dir) {
    fs.mkdirSync(dir, { recursive: true });
}
function readJson(p) {
    return JSON.parse(fs.readFileSync(p, "utf-8"));
}
function writeJson(p, data) {
    fs.writeFileSync(p, JSON.stringify(data, null, 2), "utf-8");
}
// ----------------------
// Normalization + Fuzzy
// ----------------------
const norm = (s) => (s || "")
    .toLowerCase()
    .replace(/(^|\s)(the|a)\s+/g, "$1")
    .replace(/^[0-9]{1,2}\s*[-_.]?\s*/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
function similarity(a, b) {
    const s1 = new Set(a.split(" "));
    const s2 = new Set(b.split(" "));
    const inter = [...s1].filter((x) => s2.has(x)).length;
    const union = new Set([...s1, ...s2]).size;
    return union === 0 ? 0 : inter / union;
}
function key(t) {
    return `${norm(t.title)} ${norm(t.artist)}`.trim();
}
// ----------------------
// Main
// ----------------------
(function main() {
    console.log("🎵 DeepWavz — Fuzzy Genre Restore (v3)");
    if (!fs.existsSync(LIB_PATH)) {
        console.error(`❌ Active library not found at ${LIB_PATH}`);
        process.exit(1);
    }
    if (!fs.existsSync(BACKUP_SOURCE)) {
        console.error(`❌ Backup source not found at ${BACKUP_SOURCE}`);
        process.exit(1);
    }
    const active = readJson(LIB_PATH);
    const backup = readJson(BACKUP_SOURCE);
    // Build normalized map of backup entries
    const backupMap = new Map();
    for (const b of backup) {
        const k = key(b);
        if (b.genre)
            backupMap.set(k, b.genre);
    }
    // Backup current file first
    writeJson(BACKUP_OUT, active);
    console.log(`📦 Backup created: ${path.relative(process.cwd(), BACKUP_OUT)}`);
    let restored = 0;
    let skipped = 0;
    let newAdditions = 0;
    // Iterate through active library and find fuzzy matches
    for (const t of active) {
        if (!t.title || !t.artist)
            continue;
        const k = key(t);
        if (backupMap.has(k)) {
            const oldGenre = backupMap.get(k);
            if (t.genre !== oldGenre) {
                t.genre = oldGenre;
                restored++;
            }
            continue;
        }
        // Fuzzy fallback search
        let bestMatch = { score: 0 };
        for (const [bk, genre] of backupMap.entries()) {
            const score = similarity(k, bk);
            if (score > bestMatch.score)
                bestMatch = { score, genre };
            if (score >= 0.92)
                break; // early exit if high confidence
        }
        if (bestMatch.score >= 0.88 && bestMatch.genre) {
            t.genre = bestMatch.genre;
            restored++;
        }
        else if (!t.genre || t.genre.toLowerCase() === "other") {
            skipped++;
        }
        else {
            newAdditions++;
        }
    }
    writeJson(LIB_PATH, active);
    // ----------------------
    // Report
    // ----------------------
    ensureDir(path.dirname(REPORT_PATH));
    const lines = [];
    lines.push("DeepWavz — Fuzzy Genre Restore Report (v3)");
    lines.push(`Timestamp: ${TS}`);
    lines.push("");
    lines.push(`Restored (exact/fuzzy) : ${restored}`);
    lines.push(`Skipped ('Other')      : ${skipped}`);
    lines.push(`New additions untouched: ${newAdditions}`);
    lines.push("");
    const others = active.filter((t) => !t.genre || t.genre.toLowerCase() === "other");
    lines.push(`Remaining 'Other' tracks: ${others.length}`);
    fs.writeFileSync(REPORT_PATH, lines.join("\n"), "utf-8");
    console.log("✅ Genre restore complete (v3 fuzzy).");
    console.log(`   • Restored (exact/fuzzy): ${restored}`);
    console.log(`   • Remaining 'Other'     : ${others.length}`);
    console.log(`   • Report                : ${path.relative(process.cwd(), REPORT_PATH)}`);
})();
