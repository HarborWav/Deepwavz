// playlistBuilder_active_v4G_TargetBalance_Nov06_2025.ts
// -----------------------------------------------------------------------------
// Enhancements:
// - Refined 50/50 genre balancing (dynamic equalization if one runs out)
// - Reduced artist dominance (40% artist / 60% genre diversity)
// - Improved seasonal filter: scans title, album, and artist for holiday terms
// - Adds console.table summary of genre ratios for easy debugging
// -----------------------------------------------------------------------------
// Huber Protocol — LFEO Integration (Target Balance Build)
// -----------------------------------------------------------------------------

export async function buildPlaylist(
  journey: Record<string, any>,
  opts: { rejectedTracks?: string[]; remixMode?: boolean } = {}
) {
  console.group("DeepWavz Playlist Builder — v4G (TargetBalance · Nov06_2025)");

  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    duration = 30,
    discovery = 50,
    selectedGenres = [],
    selectedArtists = [],
    selectedTracks = [],
  } = journey;

  let { rejectedTracks = [], remixMode = false } = opts;
  if (rejectedTracks.length > 0 && !remixMode) remixMode = true;

  // Load local library
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  const library: any[] = await res.json();
  console.log("Library loaded:", library.length, "tracks");

  // Seasonal & dry-dock filtering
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

  const isSeasonalAllowed = selectedGenres.some((g) =>
    ["seasonal", "holiday", "christmas"].includes(g.toLowerCase())
  );

  let pool = library.filter((t) => {
    const fields = [
      t.genre || "",
      t.title || "",
      t.artist || "",
      t.album || "",
    ].join(" ").toLowerCase();

    if (dryDock.some((bad) => fields.includes(bad))) return false;
    if (!isSeasonalAllowed && seasonalKeywords.some((kw) => fields.includes(kw)))
      return false;
    return true;
  });

  if (!isSeasonalAllowed) {
    const filtered = library.length - pool.length;
    console.log("Seasonal exclusion active:", filtered, "holiday tracks removed");
  }

  // UNION FILTER — artist priority, genre balance, and track adds
  const normalize = (s: string) => s.toLowerCase().trim();
  let unionMatches: any[] = [];

  if (selectedArtists.length > 0) {
    const matches = pool.filter((t) =>
      selectedArtists.some((a) => normalize(t.artist).includes(normalize(a)))
    );
    unionMatches = unionMatches.concat(matches);
  }

  if (selectedGenres.length > 0) {
    const matches = pool.filter((t) =>
      selectedGenres.some((g) =>
        normalize(t.genre || "").includes(normalize(g))
      )
    );
    unionMatches = unionMatches.concat(matches);
  }

  if (selectedTracks.length > 0) {
    const matches = pool.filter((t) =>
      selectedTracks.some((st) =>
        normalize(t.title).includes(normalize(st))
      )
    );
    unionMatches = unionMatches.concat(matches);
  }

  if (
    selectedTracks.length === 0 &&
    selectedArtists.length === 0 &&
    selectedGenres.length === 0
  ) {
    unionMatches = [...pool];
    console.log("No selections, using full pool:", unionMatches.length);
  }

  // Deduplicate
  const deduped = Array.from(
    new Map(
      unionMatches.map((t) => [
        normalize(t.title) + "-" + normalize(t.artist),
        t,
      ])
    ).values()
  );
  console.log("Union pool:", deduped.length, "unique tracks");

  // Exclude rejected
  let usable = deduped;
  if (rejectedTracks.length > 0) {
    usable = deduped.filter((t) => {
      const id = normalize(t.title + "-" + t.artist);
      return !rejectedTracks.some(
        (r) => id.includes(normalize(r)) || normalize(r).includes(id)
      );
    });
    console.log("Excluded rejected:", deduped.length - usable.length);
  }

  // Mood scoring
  function valenceForMood(mood: string) {
    const map: Record<string, number> = {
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
    return map[mood] ?? 0.5;
  }

  const endValence = valenceForMood(desiredMood);
  const scored = usable.map((t) => {
    const v = typeof t.valence === "number" ? t.valence : 0.5;
    const e = typeof t.energy === "number" ? t.energy : 0.5;
    const valenceScore = 1 - Math.abs(v - endValence);
    const energyScore = 1 - Math.abs(e - endValence);
    return { ...t, score: (valenceScore * 0.6 + energyScore * 0.4) * 100 };
  });

  if (remixMode) {
    for (let i = scored.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [scored[i], scored[j]] = [scored[j], scored[i]];
    }
  } else {
    scored.sort((a, b) => b.score - a.score);
  }

  // Balanced genre distribution
  const targetCount = Math.min(9 + Math.floor((duration / 30) * 3), 30);
  const perGenre = selectedGenres.length
    ? Math.floor(targetCount / selectedGenres.length)
    : targetCount;

  let finalPlaylist: any[] = [];

  for (const g of selectedGenres) {
    const gPool = scored.filter((t) =>
      normalize(t.genre).includes(normalize(g))
    );
    const aPool = selectedArtists.length
      ? gPool.filter((t) =>
          selectedArtists.some((a) => normalize(t.artist) === normalize(a))
        )
      : [];

    const artistCap = Math.ceil(perGenre * 0.4);
    const artistSlice = aPool.slice(0, artistCap);
    const fillerSlice = gPool
      .filter((t) => !artistSlice.includes(t))
      .slice(0, perGenre - artistSlice.length);

    finalPlaylist.push(...artistSlice, ...fillerSlice);
  }

  // Fill shortfall evenly from remaining pool
  if (finalPlaylist.length < targetCount) {
    const remaining = scored.filter((t) => !finalPlaylist.includes(t));
    finalPlaylist = finalPlaylist.concat(
      remaining.slice(0, targetCount - finalPlaylist.length)
    );
  }

  // Console summary
  const genreSummary: Record<string, number> = {};
  for (const t of finalPlaylist) {
    const g = t.genre || "Unknown";
    genreSummary[g] = (genreSummary[g] || 0) + 1;
  }
  console.table(
    Object.entries(genreSummary).map(([g, n]) => ({
      Genre: g,
      Tracks: n,
      Percent: ((n / finalPlaylist.length) * 100).toFixed(1) + "%",
    }))
  );

  console.log(
    "Built playlist:",
    finalPlaylist.length,
    "tracks (target ~" + targetCount + ")"
  );
  console.groupEnd();
  return finalPlaylist;
}

// -----------------------------------------------------------------------------
// Huber Protocol Footer Verification
// File Integrity: ArtistPriority + TargetBalance + SeasonalFilter integrated
// Compatibility: PlaylistReview_v3_9K · MusicLibrary_v12C
// Tag: v4G_TargetBalance_Nov06_2025 (Harbor Harmony Build II)
// -----------------------------------------------------------------------------
