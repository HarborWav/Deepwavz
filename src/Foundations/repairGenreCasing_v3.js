// src/Foundations/repairGenreCasing_v3.ts
// -----------------------------------------------------------------------------
// DeepWavz — Repair Genre Casing & Normalize Variants (v3) · Nov07_2025
// Purpose:
//   • Merge lowercase & variant genres (rock/alt rock/etc.)
//   • Separate Seasonal / Holiday content from "Other"
//   • Preserve all other track metadata (artist, title, valence, etc.)
// Usage:
//   npx ts-node src/Foundations/repairGenreCasing_v3.ts
// -----------------------------------------------------------------------------
import fs from "fs";
import path from "path";
const LIB_PATH = path.resolve("public/localMusicLibrary.json");
const TS = new Date().toISOString().replace(/[:T]/g, "-").split(".")[0];
const BACKUP = LIB_PATH.replace(/\.json$/i, `_BackupBeforeGenreFix_${TS}.json`);
if (!fs.existsSync(LIB_PATH)) {
    console.error("❌ File not found:", LIB_PATH);
    process.exit(1);
}
const data = JSON.parse(fs.readFileSync(LIB_PATH, "utf-8"));
fs.writeFileSync(BACKUP, JSON.stringify(data, null, 2), "utf-8");
console.log("📦 Backup created →", BACKUP);
// -----------------------------------------------------------------------------
// Canonical genre normalization map
// -----------------------------------------------------------------------------
const MAP = {
    // 🎸 Rock family
    "alt. rock": "Rock",
    "alternative & punk": "Rock",
    "alternative": "Rock",
    "boogie rock": "Rock",
    grunge: "Rock",
    "hard rock": "Rock",
    "southern rock": "Rock",
    rock: "Rock",
    "classic rock": "Classic Rock",
    // 🎧 Pop / Electronic
    pop: "Pop / Electronic",
    "pop / electronic": "Pop / Electronic",
    synthpop: "Pop / Electronic",
    edm: "Pop / Electronic",
    electronic: "Pop / Electronic",
    dance: "Pop / Electronic",
    // 🎤 Hip Hop / R&B
    "r&b": "Hip Hop / R&B",
    "hip hop": "Hip Hop / R&B",
    "hip-hop": "Hip Hop / R&B",
    hiphop: "Hip Hop / R&B",
    rap: "Hip Hop / R&B",
    // 🌾 Folk / Country
    folk: "Folk / Country",
    country: "Folk / Country",
    acoustic: "Folk / Country",
    // 🎹 Relaxed & Atmospheric
    "easy listening": "Easy Listening",
    "new age": "New Age",
    // 🎻 Classical & Score
    classical: "Classical / Score",
    soundtrack: "Classical / Score",
    score: "Classical / Score",
    // 🎷 Jazz / Blues
    jazz: "Jazz / Blues",
    blues: "Jazz / Blues",
    // ⚡ Heavy & World
    metal: "Metal",
    reggae: "World / Reggae",
    "nhac anh": "World / Reggae",
    // 🕯️ Spoken / Misc
    "books & spoken": "Other",
    spoken: "Other",
    audiobook: "Other",
    podcast: "Other",
    news: "Other",
    genre: "Other",
    unknown: "Other",
    other: "Other",
    // 🎄 Seasonal / Holiday
    holiday: "Seasonal / Holiday",
    christmas: "Seasonal / Holiday",
    xmas: "Seasonal / Holiday",
    winter: "Seasonal / Holiday",
    snow: "Seasonal / Holiday",
    easter: "Seasonal / Holiday",
    valentine: "Seasonal / Holiday",
};
// -----------------------------------------------------------------------------
// Normalization helper
// -----------------------------------------------------------------------------
function normalize(raw) {
    if (!raw)
        return "Other";
    const key = raw.trim().toLowerCase();
    if (MAP[key])
        return MAP[key];
    for (const k in MAP) {
        if (key.includes(k))
            return MAP[k];
    }
    return "Other";
}
// -----------------------------------------------------------------------------
// Apply transformation
// -----------------------------------------------------------------------------
let fixed = 0;
for (const t of data) {
    const before = t.genre;
    const after = normalize(before);
    if (before !== after)
        fixed++;
    t.genre = after;
}
// -----------------------------------------------------------------------------
// Write + report
// -----------------------------------------------------------------------------
fs.writeFileSync(LIB_PATH, JSON.stringify(data, null, 2), "utf-8");
console.log("✅ Genre normalization complete (v3 — Seasonal Split).");
console.log(`   • Updated entries: ${fixed}`);
console.log(`   • Output file: ${LIB_PATH}`);
console.log(`   • Backup: ${BACKUP}`);
