// src/Foundations/restoreGenresFromBackup_v4_DeepMatch.ts
// -----------------------------------------------------------------------------
// DeepWavz — Restore Genres (DeepMatch v4 · Nov07_2025)
// Purpose:
//   • Finish recovery for remaining “Other” tracks using multi-field fuzzy logic
//   • Adds reverse title/artist match + album fallback
//   • Backs up current JSON before writing
//   • Leaves moods, valence, energy, and paths untouched
// -----------------------------------------------------------------------------
import fs from "fs";
import path from "path";
const BACKUP_SOURCE = path.resolve("src/_foundation_locks/Harbor Shines FullLock Nov06_2025/Public_Backup/localMusicLibrary.json");
const LIB_PATH = path.resolve("public/localMusicLibrary.json");
const TS = stamp();
const BACKUP_OUT = LIB_PATH.replace(/\.json$/i, `_BackupBeforeGenreRestore_${TS}.json`);
const REPORT_PATH = path.resolve("src/Foundations/_logs/genre_restore_report_" + TS + ".txt");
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
const norm = (s) => (s || "")
    .toLowerCase()
    .replace(/(^|\s)(the|a)\s+/g, "$1")
    .replace(/^[0-9]{1,2}\s*[-_.]?\s*/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
function tokenSimilarity(a, b) {
    const s1 = new Set(a.split(" "));
    const s2 = new Set(b.split(" "));
    const inter = [...s1].filter((x) => s2.has(x)).length;
    const union = new Set([...s1, ...s2]).size;
    return union === 0 ? 0 : inter / union;
}
function buildKeys(t) {
    const title = norm(t.title);
    const artist = norm(t.artist);
    const album = norm(t.album);
    const keys = [];
    if (title && artist)
        keys.push(`${title} ${artist}`);
    if (artist && title)
        keys.push(`${artist} ${title}`);
    if (album && artist)
        keys.push(`${album} ${artist}`);
    return keys;
}
(function main() {
    console.log("🎵 DeepWavz — DeepMatch Genre Restore (v4)");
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
    const backupMap = new Map();
    for (const b of backup) {
        for (const k of buildKeys(b))
            if (b.genre)
                backupMap.set(k, b.genre);
    }
    writeJson(BACKUP_OUT, active);
    console.log(`📦 Backup created: ${path.relative(process.cwd(), BACKUP_OUT)}`);
    let restored = 0;
    let skipped = 0;
    let newAdditions = 0;
    for (const t of active) {
        const keys = buildKeys(t);
        let found = false;
        for (const k of keys) {
            if (backupMap.has(k)) {
                t.genre = backupMap.get(k);
                restored++;
                found = true;
                break;
            }
        }
        if (found)
            continue;
        // Deep fuzzy match: check every backup key for >0.85 token similarity
        let best = { score: 0 };
        for (const [bk, genre] of backupMap.entries()) {
            const score = tokenSimilarity(keys[0] || "", bk);
            if (score > best.score)
                best = { score, genre };
            if (score >= 0.93)
                break;
        }
        if (best.score >= 0.86 && best.genre) {
            t.genre = best.genre;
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
    // Report
    ensureDir(path.dirname(REPORT_PATH));
    const others = active.filter((t) => !t.genre || t.genre.toLowerCase() === "other");
    const lines = [];
    lines.push("DeepWavz — DeepMatch Genre Restore Report (v4)");
    lines.push(`Timestamp: ${TS}`);
    lines.push(`Restored (exact/fuzzy): ${restored}`);
    lines.push(`Remaining 'Other'    : ${others.length}`);
    lines.push(`Skipped               : ${skipped}`);
    lines.push(`New additions         : ${newAdditions}`);
    fs.writeFileSync(REPORT_PATH, lines.join("\n"), "utf-8");
    console.log("✅ Genre restore complete (v4 DeepMatch).");
    console.log(`   • Restored total       : ${restored}`);
    console.log(`   • Remaining 'Other'    : ${others.length}`);
    console.log(`   • Report               : ${path.relative(process.cwd(), REPORT_PATH)}`);
})();
