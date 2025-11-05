// 🎶 playlistBuilder_active.ts — HarborDawn_HandoffFix_v3_10_Nov04_2025
// -----------------------------------------------------------------------------
// ✅ Based on Canonical10+Seasonal_AliasPatch_Nov2_2025
// ✅ Adds Artist + Track filtering logic for unified handoff
// ✅ Honors Direct Track Priority (Huber Protocol)
// ✅ Maintains canonical genre normalization + seasonal compatibility
// ✅ Fully backward compatible — no import name changes
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol: Single-change edit (functional merge), safe to drop in app
// -----------------------------------------------------------------------------

export const CANONICAL_GENRES = [
  "Classic Rock",
  "Classical / Score",
  "Easy Listening",
  "Folk / Country",
  "Hip-Hop / R&B",
  "Jazz / Blues",
  "New Age",
  "Pop / Electronic",
  "Rock",
  "World / Reggae",
  "Seasonal", // optional add-on toggle
];

// 🎯 Map raw genre to canonical version
export function mapToCanonical(g: string): string {
  const normalized = normalizeGenre(g);

  const map: Record<string, string> = {
    reggae: "World / Reggae",
    "nhac anh": "World / Reggae",
    "adult alternative pop": "Pop / Electronic",
    "alternative rock": "Rock",
    soundtrack: "Classical / Score",
    spoken: "Other",
  };

  const key = normalized.toLowerCase();
  const mapped = map[key] || normalized;

  // Clamp to known canonical list
  return CANONICAL_GENRES.includes(mapped) ? mapped : "Other";
}

console.log("🌊 DeepWavz Canonical Genre Bridge active →", CANONICAL_GENRES);

// 🔹 Core normalizeGenre() from existing system
export function normalizeGenre(g: string): string {
  if (!g) return "Other";
  return g
    .toString()
    .trim()
    .replace(/[()]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\b(\w)/g, (c) => c.toUpperCase());
}

// 🎵 Main playlist builder
export async function buildPlaylist(journey: Record<string, any>) {
  console.group("🎶 DeepWavz Playlist Builder — HarborDawn_HandoffFix_v3_10_Nov04_2025");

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

  console.log("🌊 Inputs →", {
    currentMood,
    desiredMood,
    environment,
    activity,
    duration,
    discovery,
    selectedGenres,
    selectedArtists,
    selectedTracks,
  });

  // ✅ Runtime fetch (replaces invalid import)
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  const library: any[] = await res.json();
  console.log("📚 Library loaded:", library.length, "tracks");

  // 🎛 Normalize genres
  const normalizedGenres = selectedGenres.map((g: string) => mapToCanonical(g));
  const validGenres = normalizedGenres.filter((g) =>
    CANONICAL_GENRES.includes(g)
  );

  console.log("📀 Normalized genre categories (", validGenres.length, "):", validGenres);

  // ---------------------------------------------------------------------------
  // 🥇 Direct Track Priority — Always include selectedTracks first
  // ---------------------------------------------------------------------------
  let playlist: any[] = [];
  if (selectedTracks.length > 0) {
    const directMatches = library.filter((t) =>
      selectedTracks.includes(t.title)
    );
    if (directMatches.length > 0) {
      console.log(`🏁 Added ${directMatches.length} direct-picked tracks`);
      playlist.push(...directMatches);
    }
  }

  // ---------------------------------------------------------------------------
  // 🥈 Apply Genre + Artist filters
  // ---------------------------------------------------------------------------
  const filtered = library.filter((t) => {
    const g = mapToCanonical(t.genre || "");
    const genreMatch =
      validGenres.length === 0 || validGenres.includes(g);
    const artistMatch =
      selectedArtists.length === 0 || selectedArtists.includes(t.artist);
    const trackMatch =
      selectedTracks.length === 0 || selectedTracks.includes(t.title);
    // Include track if it fits genre or artist, and not already in direct picks
    return genreMatch && (artistMatch || trackMatch);
  });

  console.log(
    `🌊 Filtered Library → ${filtered.length} tracks (genre/artist/track logic)`
  );

  // ---------------------------------------------------------------------------
  // ⚓ Merge & De-Dupe (preserve direct-pick priority)
  // ---------------------------------------------------------------------------
  const uniqueTitles = new Set(playlist.map((t) => t.title));
  filtered.forEach((t) => {
    if (!uniqueTitles.has(t.title)) {
      playlist.push(t);
      uniqueTitles.add(t.title);
    }
  });

  // ---------------------------------------------------------------------------
  // 🧭 Duration trimming (approx. by track count)
  // ---------------------------------------------------------------------------
  const avgTrackMinutes = 4;
  const targetCount = Math.max(1, Math.floor(duration / avgTrackMinutes));
  const finalList = playlist.slice(0, targetCount);

  console.log(`🎧 Final playlist → ${finalList.length} tracks (${targetCount} target)`);
  console.groupEnd();
  return finalList;
}

// 🔄 Optional remix handler (kept simple for compatibility)
export async function remixRejectedTracks(rejected: any[], journey: Record<string, any>) {
  console.log("🔄 Remixing rejected tracks:", rejected.length);
  const newPlaylist = await buildPlaylist(journey);
  return newPlaylist.filter((t) => !rejected.some((r) => r.title === t.title));
}

// -----------------------------------------------------------------------------
// 🔏 Huber Protocol Footer Verification
// File Integrity: ✅ Artist + Track merge logic added safely
// Compatibility: PlaylistScreen_v3_9_AutoSync_Nov03_2025
// Tag: HarborDawn_HandoffFix_v3_10_Nov04_2025
// -----------------------------------------------------------------------------
