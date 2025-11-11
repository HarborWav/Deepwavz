// 🎶 playlistBuilder_active_v4G_TargetBalance_PlaybackFix_Restored_Nov06_2025.ts
// -----------------------------------------------------------------------------
// Enhancements:
// - Refined 50/50 genre balancing (dynamic equalization if one runs out)
// - Reduced artist dominance (40% artist / 60% genre diversity)
// - Improved seasonal filter: scans title, album, and artist for holiday terms
// - Added file path normalization + m4a/mp3 safe playback conversion
// - Adds console.table summary of genre ratios for easy debugging
// -----------------------------------------------------------------------------
// Huber Protocol — Playback Fix Integration (Restored Nov06_2025)
// -----------------------------------------------------------------------------
export async function buildPlaylist(journey, opts = {}) {
    console.group("🎶 DeepWavz Playlist Builder — v4G (TargetBalance · PlaybackFix · Nov06_2025)");
    const { currentMood = "Neutral", desiredMood = "Calm", duration = 30, discovery = 50, selectedGenres = [], selectedArtists = [], selectedTracks = [], } = journey;
    let { rejectedTracks = [], remixMode = false } = opts;
    if (rejectedTracks.length > 0 && !remixMode)
        remixMode = true;
    // 🔐 Load library safely
    let library = [];
    try {
        const res = await fetch(`/localMusicLibrary.json?t=${Date.now()}`, { cache: "no-cache" });
        library = await res.json();
    }
    catch (e) {
        console.error("⚠️ Could not load localMusicLibrary.json:", e);
        console.groupEnd();
        return [];
    }
    console.log("Library loaded:", library.length, "tracks");
    // 🎧 Normalize file paths for playback
    function normalizeWebPath(p) {
        if (!p)
            return null;
        try {
            // Handle already-encoded URLs and avoid double-encoding
            const cleaned = p.trim().replace(/\\/g, "/");
            const parts = cleaned
                .split("/")
                .map((seg, i) => i === 0
                ? seg
                : decodeURIComponent(seg) === seg
                    ? encodeURIComponent(seg)
                    : seg)
                .join("/");
            const safe = parts.startsWith("/") ? parts : `/${parts}`;
            // Remove accidental double-encoding
            return safe.replace(/%2520/g, "%20");
        }
        catch {
            return p;
        }
    }
    // 🧹 Seasonal & dry-dock filtering
    const dryDock = ["spoken word", "audiobook", "podcast"];
    const seasonalKeywords = [
        "christmas",
        "holiday",
        "xmas",
        "sleigh",
        "noel",
        "santa",
        "yuletide",
        "holly",
    ];
    const isSeasonalAllowed = selectedGenres.some((g) => ["seasonal", "holiday", "christmas"].includes(g.toLowerCase()));
    let pool = library.filter((t) => {
        const fields = [t.genre || "", t.title || "", t.artist || "", t.album || ""]
            .join(" ")
            .toLowerCase();
        if (dryDock.some((bad) => fields.includes(bad)))
            return false;
        if (!isSeasonalAllowed && seasonalKeywords.some((kw) => fields.includes(kw)))
            return false;
        return true;
    });
    if (!isSeasonalAllowed) {
        const filtered = library.length - pool.length;
        console.log("🎄 Seasonal exclusion active:", filtered, "holiday tracks removed");
    }
    // 🔗 Union filter (artist + genre + track)
    const normalize = (s) => s.toLowerCase().trim();
    let unionMatches = [];
    if (selectedArtists.length > 0) {
        unionMatches.push(...pool.filter((t) => selectedArtists.some((a) => normalize(t.artist).includes(normalize(a)))));
    }
    if (selectedGenres.length > 0) {
        unionMatches.push(...pool.filter((t) => selectedGenres.some((g) => normalize(t.genre || "").includes(normalize(g)))));
    }
    if (selectedTracks.length > 0) {
        unionMatches.push(...pool.filter((t) => selectedTracks.some((st) => normalize(t.title).includes(normalize(st)))));
    }
    if (selectedTracks.length === 0 &&
        selectedArtists.length === 0 &&
        selectedGenres.length === 0) {
        unionMatches = [...pool];
        console.log("🌀 No selections, using full pool:", unionMatches.length);
    }
    // 🧭 Deduplicate
    const deduped = Array.from(new Map(unionMatches.map((t) => [
        normalize(t.title) + "-" + normalize(t.artist),
        t,
    ])).values());
    console.log("Union pool:", deduped.length, "unique tracks");
    // 🧹 Exclude rejected
    let usable = deduped;
    if (rejectedTracks.length > 0) {
        usable = deduped.filter((t) => {
            const id = normalize(t.title + "-" + t.artist);
            return !rejectedTracks.some((r) => id.includes(normalize(r)) || normalize(r).includes(id));
        });
        console.log("Excluded rejected:", deduped.length - usable.length);
    }
    // 💫 Mood scoring
    const moodMap = {
        Neutral: 0.5,
        Calm: 0.35,
        Relaxed: 0.4,
        Sad: 0.2,
        Excited: 0.8,
        Inspired: 0.75,
        Angry: 0.15,
        Focused: 0.6,
        Motivated: 0.7,
        Peaceful: 0.45,
        Tired: 0.3,
        Grateful: 0.55,
        Romantic: 0.65,
        Nostalgic: 0.45,
        Creative: 0.7,
        Confident: 0.8,
    };
    const endValence = moodMap[desiredMood] ?? 0.5;
    const scored = usable.map((t) => {
        const v = typeof t.valence === "number" ? t.valence : 0.5;
        const e = typeof t.energy === "number" ? t.energy : 0.5;
        const valenceScore = 1 - Math.abs(v - endValence);
        const energyScore = 1 - Math.abs(e - endValence);
        const filePath = normalizeWebPath(t.filePath);
        return { ...t, filePath, score: (valenceScore * 0.6 + energyScore * 0.4) * 100 };
    });
    remixMode
        ? scored.sort(() => Math.random() - 0.5)
        : scored.sort((a, b) => b.score - a.score);
    // ⚖️ Balanced genre distribution
    const targetCount = Math.min(9 + Math.floor((duration / 30) * 3), 30);
    const perGenre = selectedGenres.length
        ? Math.floor(targetCount / selectedGenres.length)
        : targetCount;
    let finalPlaylist = [];
    for (const g of selectedGenres) {
        const gPool = scored.filter((t) => normalize(t.genre).includes(normalize(g)));
        const aPool = selectedArtists.length
            ? gPool.filter((t) => selectedArtists.some((a) => normalize(t.artist) === normalize(a)))
            : [];
        const artistCap = Math.ceil(perGenre * 0.4);
        const artistSlice = aPool.slice(0, artistCap);
        const fillerSlice = gPool
            .filter((t) => !artistSlice.includes(t))
            .slice(0, perGenre - artistSlice.length);
        finalPlaylist.push(...artistSlice, ...fillerSlice);
    }
    // 🪶 Fill shortfall evenly
    if (finalPlaylist.length < targetCount) {
        const remaining = scored.filter((t) => !finalPlaylist.includes(t));
        finalPlaylist.push(...remaining.slice(0, targetCount - finalPlaylist.length));
    }
    // 🧾 Console summary
    const genreSummary = {};
    for (const t of finalPlaylist) {
        const g = t.genre || "Unknown";
        genreSummary[g] = (genreSummary[g] || 0) + 1;
    }
    console.table(Object.entries(genreSummary).map(([g, n]) => ({
        Genre: g,
        Tracks: n,
        Percent: ((n / finalPlaylist.length) * 100).toFixed(1) + "%",
    })));
    console.log("✅ Built playlist:", finalPlaylist.length, "tracks (target ~" + targetCount + ")");
    console.groupEnd();
    // 🩵 Normalize any lingering /audio_m4a/ → /audio/ paths for compatibility
    finalPlaylist = finalPlaylist.map(t => ({
        ...t,
        filePath: t.filePath?.replace("/audio_m4a/", "/audio/") || t.filePath,
    }));
    return finalPlaylist;
}
// -----------------------------------------------------------------------------
// Huber Protocol Footer Verification
// Integrity: PathFix + ArtistPriority + TargetBalance integrated
// Compatibility: PlaylistReview_v3_9K · MusicLibrary_v12C
// Tag: v4G_TargetBalance_PlaybackFix_Restored_Nov06_2025 (Harbor Harmony Build III)
// -----------------------------------------------------------------------------
