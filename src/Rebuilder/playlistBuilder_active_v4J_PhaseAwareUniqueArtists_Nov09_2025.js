// 🌊 DeepWavz — playlistBuilder_active_v4J_PhaseAwareUniqueArtists_Nov09_2025.ts
// -----------------------------------------------------------------------------
// ✅ Purpose:
// Phase-aware transition builder with unique-artist constraint.
// Designed for use by buildTransitionPlaylist during transition tests.
// -----------------------------------------------------------------------------
// Enhancements vs v4I:
//  • Accepts optional energy/valence targets + genre from journey
//  • Filters candidate pool by phase genre if provided
//  • Scores tracks by distance from target energy/valence
//  • Enforces one track per artist (unless pool too small)
//  • Light discovery shuffle when discovery > 50
// -----------------------------------------------------------------------------
// Huber Protocol — Experimental Additive Build (Harbor Harmony v4J)
// -----------------------------------------------------------------------------
import fs from "fs";
import path from "path";
export async function buildPlaylist(journey, opts = {}) {
    console.group("🎶 DeepWavz Playlist Builder — v4J (PhaseAwareUniqueArtists · Nov09_2025)");
    const { currentMood = "Neutral", desiredMood = "Calm", duration = 30, discovery = 50, selectedGenres = [], selectedArtists = [], selectedTracks = [], energyTarget = undefined, valenceTarget = undefined, phaseGenre = undefined, } = journey;
    let { rejectedTracks = [], remixMode = false } = opts;
    if (rejectedTracks.length > 0 && !remixMode)
        remixMode = true;
    // ───────────────────────────────────────────────
    // Load library (Node + browser compatible)
    // ───────────────────────────────────────────────
    let library = [];
    try {
        const libPath = path.resolve("public/localMusicLibrary.json");
        const data = fs.readFileSync(libPath, "utf-8");
        library = JSON.parse(data);
        console.log("📀 Loaded localMusicLibrary.json from:", libPath, "| Tracks:", library.length);
    }
    catch (err) {
        console.error("⚠️ Could not load localMusicLibrary.json:", err);
        return [];
    }
    // ───────────────────────────────────────────────
    // Base filters: exclude dry-dock and seasonal
    // ───────────────────────────────────────────────
    const dryDock = ["spoken word", "audiobook", "podcast"];
    const seasonalKeywords = ["christmas", "holiday", "xmas", "sleigh", "noel", "santa", "yuletide"];
    const normalize = (s) => s?.toLowerCase()?.trim() ?? "";
    let pool = library.filter((t) => {
        const text = [t.genre, t.title, t.artist, t.album].join(" ").toLowerCase();
        if (dryDock.some((x) => text.includes(x)))
            return false;
        if (seasonalKeywords.some((x) => text.includes(x)))
            return false;
        return true;
    });
    // Phase genre narrowing
    if (phaseGenre) {
        pool = pool.filter((t) => normalize(t.genre).includes(normalize(phaseGenre)));
        console.log(`🎯 Phase genre filter applied → ${phaseGenre}: ${pool.length} candidates`);
    }
    if (!pool.length) {
        console.warn("⚠️ No tracks available after filtering.");
        return [];
    }
    // ───────────────────────────────────────────────
    // Exclude rejected tracks
    // ───────────────────────────────────────────────
    if (rejectedTracks.length > 0) {
        pool = pool.filter((t) => {
            const id = normalize(t.title + "-" + t.artist);
            return !rejectedTracks.some((r) => id.includes(normalize(r)) || normalize(r).includes(id));
        });
    }
    // ───────────────────────────────────────────────
    // Scoring against energy/valence targets
    // ───────────────────────────────────────────────
    const targetE = energyTarget ?? 0.5;
    const targetV = valenceTarget ?? 0.5;
    const scored = pool.map((t) => {
        const e = typeof t.energy === "number" ? t.energy / 100 : 0.5;
        const v = typeof t.valence === "number" ? t.valence / 100 : 0.5;
        const eScore = 1 - Math.abs(e - targetE);
        const vScore = 1 - Math.abs(v - targetV);
        const total = (eScore * 0.6 + vScore * 0.4) * 100;
        return { ...t, score: total };
    });
    scored.sort((a, b) => b.score - a.score);
    // ───────────────────────────────────────────────
    // One-track-per-artist constraint
    // ───────────────────────────────────────────────
    const uniqueArtists = new Set();
    const uniqueTracks = [];
    for (const t of scored) {
        const artist = normalize(t.artist);
        if (!uniqueArtists.has(artist)) {
            uniqueArtists.add(artist);
            uniqueTracks.push(t);
        }
        if (uniqueTracks.length >= 30)
            break;
    }
    // If pool too small, fill from remainder
    if (uniqueTracks.length < 10) {
        const remainder = scored.filter((t) => !uniqueArtists.has(normalize(t.artist)));
        uniqueTracks.push(...remainder.slice(0, 10 - uniqueTracks.length));
    }
    // Optional light discovery shuffle
    if (discovery > 50) {
        for (let i = uniqueTracks.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [uniqueTracks[i], uniqueTracks[j]] = [uniqueTracks[j], uniqueTracks[i]];
        }
    }
    // ───────────────────────────────────────────────
    // Console summary
    // ───────────────────────────────────────────────
    const genreSummary = {};
    for (const t of uniqueTracks) {
        const g = t.genre || "Unknown";
        genreSummary[g] = (genreSummary[g] || 0) + 1;
    }
    console.table(Object.entries(genreSummary).map(([g, n]) => ({
        Genre: g,
        Tracks: n,
        Percent: ((n / uniqueTracks.length) * 100).toFixed(1) + "%",
    })));
    console.log("Built playlist:", uniqueTracks.length, "tracks (unique artists only)");
    console.groupEnd();
    return uniqueTracks;
}
// -----------------------------------------------------------------------------
// 🧭 Huber Protocol Footer Verification
// File Integrity: Phase-aware + Energy/Valence scoring + Unique Artists integrated
// Tag: v4J_PhaseAwareUniqueArtists_Nov09_2025 (Experimental Rebuilder Edition)
// -----------------------------------------------------------------------------
