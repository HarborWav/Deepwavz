```ts
//  playlistBuilder_active_v4E_ArtistPriority_Nov06_2025.ts
// -----------------------------------------------------------------------------
//  Extends v4D with artist-first logic + balanced genre backfill
//  Restores seasonal exclusion (no holiday tracks unless selected)
//  Preserves remix diversity + tolerant rejection filter + mood scoring
//  Full compatibility: PlaylistReview_v3_9K  MusicLibrary_v12C
// -----------------------------------------------------------------------------
//  Huber Protocol  LFEO Integration (artist-priority & seasonal filter)
// -----------------------------------------------------------------------------

export async function buildPlaylist(
  journey: Record<string, any>,
  opts: { rejectedTracks?: string[]; remixMode?: boolean } = {}
) {
  console.group(
    " DeepWavz Playlist Builder  Unified Engine v4E (ArtistPriority  Nov06_2025)"
  );

  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
    discovery = 50,
    selectedGenres = [],
    selectedArtists = [],
    selectedTracks = [],
  } = journey;

  let { rejectedTracks = [], remixMode = false } = opts;

  if (rejectedTracks.length > 0 && !remixMode) remixMode = true;

  console.log(" Inputs ", {
    currentMood,
    desiredMood,
    duration,
    discovery,
    selectedGenres,
    selectedArtists,
    selectedTracks,
    rejectedTracks,
    remixMode,
  });

  //  Load local library
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  const library: any[] = await res.json();
  console.log(" Library:", library.length, "tracks loaded");

  //  Exclude dry-docked / invalid entries + seasonal filter
  const dryDock = ["spoken word", "audiobook", "podcast"];
  const seasonalKeywords = ["christmas", "holiday", "xmas", "sleigh", "noel"];
  const isSeasonalAllowed = selectedGenres.some((g) =>
    ["seasonal", "holiday", "christmas"].includes(g.toLowerCase())
  );

  let pool = library.filter((t) => {
    const g = (t.genre || "").toLowerCase();
    const title = (t.title || "").toLowerCase();
    const artist = (t.artist || "").toLowerCase();

    if (dryDock.some((bad) => g.includes(bad))) return false;
    if (
      !isSeasonalAllowed &&
      seasonalKeywords.some(
        (kw) => g.includes(kw) || title.includes(kw) || artist.includes(kw)
      )
    )
      return false;

    return true;
  });

  if (!isSeasonalAllowed) {
    const seasonalCount = library.length - pool.length;
    console.log("Seasonal exclusion active - " + seasonalCount + " holiday tracks filtered");
  }

  console.log(" Pool after exclusions ", pool.length, "tracks");

  // ---------------------------------------------------------------------------
  //  UNION FILTER (artist-priority first)
  // ---------------------------------------------------------------------------

  const normalize = (s: string) => s.toLowerCase().trim();
  let unionMatches: any[] = [];

  //  Artist priority first
  if (selectedArtists?.length > 0) {
    const matches = pool.filter((t) =>
      selectedArtists.some((a: string) =>
        normalize(t.artist).includes(normalize(a))
      )
    );
    console.log(" Artist priority ", matches.length, "matches");
    unionMatches = unionMatches.concat(matches);
  }

  //  Then genre fill
  if (selectedGenres?.length > 0) {
    const matches = pool.filter((t) => {
      const g = normalize(t.genre || "");
      return selectedGenres.some((sel: string) => g.includes(normalize(sel)));
    });
    console.log(" Genre balance fill ", matches.length, "matches");
    unionMatches = unionMatches.concat(matches);
  }

  //  Track-specific additions
  if (selectedTracks?.length > 0) {
    const matches = pool.filter((t) =>
      selectedTracks.some((st: string) =>
        normalize(t.title).includes(normalize(st))
      )
    );
    console.log(" Direct track adds ", matches.length, "matches");
    unionMatches = unionMatches.concat(matches);
  }

  if (
    selectedTracks.length === 0 &&
    selectedArtists.length === 0 &&
    selectedGenres.length === 0
  ) {
    unionMatches = [...pool];
    console.log(" No selections  using full pool:", unionMatches.length);
  }

    //  Deduplicate merged list by title+artist
  const deduped = Array.from(
    new Map(
      unionMatches.map((t) => [
        normalize(t.title) + "-" + normalize(t.artist),
        t,
      ])
    ).values()
  );

  console.log(" Combined union pool ", deduped.length, "unique matches");

  // ---------------------------------------------------------------------------
  //  Exclude rejected tracks
  // ---------------------------------------------------------------------------
  let usable = deduped;
          if (rejectedTracks.length > 0) {
      usable = deduped.filter((t) => {
        const id = normalize(t.title + "-" + t.artist);
        return !rejectedTracks.some(
          (r) => id.includes(normalize(r)) || normalize(r).includes(id)
        );
      });
      console.log(" Excluded rejected tracks ", deduped.length - usable.length);
    }

  // ---------------------------------------------------------------------------
  //  MOOD SCORING
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  //  Remix shuffle & balanced selection
  // ---------------------------------------------------------------------------
  if (remixMode) {
    console.log(" RemixMode active  shuffling scored pool");
    for (let i = scored.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [scored[i], scored[j]] = [scored[j], scored[i]];
    }
  } else scored.sort((a, b) => b.score - a.score);

  const targetCount = Math.min(9 + Math.floor((duration / 30) * 3), 30);
  const perGenreCount =
    selectedGenres.length > 0
      ? Math.ceil(targetCount / selectedGenres.length)
      : targetCount;

  let finalPlaylist: any[] = [];

  for (const g of selectedGenres) {
    const gPool = scored.filter(
      (t) => normalize(t.genre) === normalize(g)
    );
    const aPool = selectedArtists.length
      ? gPool.filter((t) =>
          selectedArtists.some((a) => normalize(t.artist) === normalize(a))
        )
      : [];
    const artistSlice = aPool.slice(0, Math.ceil(perGenreCount * 0.6));
    const fillerSlice = gPool
      .filter((t) => !artistSlice.includes(t))
      .slice(0, perGenreCount - artistSlice.length);
    finalPlaylist.push(...artistSlice, ...fillerSlice);
  }

  if (finalPlaylist.length === 0)
    finalPlaylist = scored.slice(0, targetCount);

      console.log(
      "Built playlist: " +
        finalPlaylist.length +
        " tracks (target ~" +
        targetCount +
        ")  remixMode=" +
        remixMode
    );
    console.groupEnd();

  return finalPlaylist;
}

/// -----------------------------------------------------------------------------
// Huber Protocol Footer Verification
// File Integrity: ArtistPriority + Seasonal Exclusion integrated
// Compatibility: PlaylistReview_v3_9K  MusicLibrary_v12C
// Tag: v4E_ArtistPriority_Nov06_2025 (Harbor Balance Build)
// -----------------------------------------------------------------------------