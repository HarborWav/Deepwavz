// fixAudioLibrary.ts — DeepWavz Browser-Safe Audio Encoder (v2.1 Oct30)
// ---------------------------------------------------------
// ✅ Converts all .m4a files to AAC (browser-safe) format
// ✅ Infers genre + year from folder names and filenames
// ✅ Preserves artist / album / track folder structure under /public/audio
// ✅ Writes refreshed localMusicLibrary.json for DeepWavz
// ---------------------------------------------------------
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
// ---- PATH CONFIG ----
const SOURCE_DIR = "/Users/jha/Music/Music/Media.localized/Music";
const PUBLIC_AUDIO = "public/audio";
const OUT_JSON = "public/localMusicLibrary.json";
// ---- HELPERS ----
function ensureDir(p) {
    if (!fs.existsSync(p))
        fs.mkdirSync(p, { recursive: true });
}
// ---- MAIN BUILDER ----
async function buildLibrary() {
    const files = [];
    // Recursively collect .m4a files
    function scan(dir) {
        for (const f of fs.readdirSync(dir)) {
            const full = path.join(dir, f);
            const stat = fs.statSync(full);
            if (stat.isDirectory()) {
                scan(full);
            }
            else if (f.toLowerCase().endsWith(".m4a")) {
                files.push(full);
            }
        }
    }
    console.log("🎧 Scanning:", SOURCE_DIR);
    scan(SOURCE_DIR);
    const tracks = [];
    for (const file of files) {
        const relPath = file.replace(SOURCE_DIR, "");
        const parts = relPath.split(path.sep).filter(Boolean);
        // Build target path under /public/audio
        const out = path.join(PUBLIC_AUDIO, relPath);
        ensureDir(path.dirname(out));
        // ⚡ Always re-encode to AAC for browser safety
        console.log("🎵 Converting:", file);
        spawnSync("ffmpeg", [
            "-y",
            "-i", file,
            "-c:a", "aac",
            "-b:a", "192k",
            "-movflags", "+faststart",
            out
        ], { stdio: "inherit" });
        // ---- Enhanced Metadata Detection ----
        const baseName = path.basename(parts[parts.length - 1], ".m4a");
        const artist = parts.length > 2 ? parts[parts.length - 3] : "Unknown Artist";
        const album = parts.length > 2 ? parts[parts.length - 2] : "Unknown Album";
        // 🎼 Genre inference from path
        const genreHints = [
            "rock", "pop", "country", "folk", "jazz", "blues", "metal",
            "classical", "electronic", "reggae", "hiphop", "r&b"
        ];
        const genreMatch = genreHints.find(g => relPath.toLowerCase().includes(g)) || "Other";
        const genre = genreMatch.charAt(0).toUpperCase() + genreMatch.slice(1);
        // 📅 Year detection
        const yearMatch = relPath.match(/(19|20)\d{2}/);
        const year = yearMatch ? parseInt(yearMatch[0]) : null;
        // 🎵 Build final metadata record
        const track = {
            title: baseName,
            artist,
            album,
            genre,
            year,
            duration: null,
            filePath: `/audio${relPath}`,
            mood: "Unknown",
            energy: 50,
            valence: 50,
        };
        tracks.push(track);
    }
    // ---- Write Library JSON ----
    ensureDir(path.dirname(OUT_JSON));
    fs.writeFileSync(OUT_JSON, JSON.stringify(tracks, null, 2));
    console.log(`✅ Updated library written to: ${OUT_JSON}`);
    console.log(`🎶 Total tracks processed: ${tracks.length}`);
}
buildLibrary();
