// src/Foundations/validateLibrary.ts
// -----------------------------------------------------------
// 🎧 DeepWavz Library Validator — Public Library Validation
// Confirms all tracks have valid numeric energy/valence values
// Reads directly from: /Users/jha/deepwavz-ui/public/localMusicLibrary.json
// -----------------------------------------------------------
import { createRequire } from "module";
const require = createRequire(import.meta.url);
// ✅ Absolute path to the public library file (live app data)
const library = require("/Users/jha/deepwavz-ui/public/localMusicLibrary.json");
function validateLibrary() {
    let total = 0;
    let validCount = 0;
    const errors = [];
    for (const song of library) {
        total++;
        const { title, energy, valence } = song;
        const e = Number(energy);
        const v = Number(valence);
        // ✅ Check both values are numbers between 0–100
        if (!Number.isFinite(e) || !Number.isFinite(v) || e < 0 || e > 100 || v < 0 || v > 100) {
            errors.push({ title, energy, valence });
        }
        else {
            validCount++;
        }
    }
    console.log("-----------------------------------------------------------");
    console.log(`📀 DeepWavz Library Check: ${validCount} / ${total} valid tracks`);
    console.log("-----------------------------------------------------------");
    if (errors.length > 0) {
        console.warn(`⚠️  Found ${errors.length} malformed entries (showing first 10):`);
        console.table(errors.slice(0, 10));
        console.warn("Please verify or re-run autoTagLibrary.ts to enrich /public/localMusicLibrary.json");
    }
    else {
        console.log("🎉 All songs have proper numeric energy/valence values! Ready for Protocol v2.3.");
    }
}
validateLibrary();
