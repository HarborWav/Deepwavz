// 🎶 playlistBuilder_active_v4A_FilterUnion_Nov04_2025.ts
// -----------------------------------------------------------------------------
// ✅ Union-based filtering for selectedGenres / selectedArtists / selectedTracks
// ✅ Preserves valence + energy alignment logic (AI mood curve prototype)
// ✅ Compatible with MusicLibrary_v12C + PlaylistReview_v3_9C
// ✅ Spotify Prototype Core — Local JSON engine mirrors API behavior
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Stable non-destructive build (no App rewrites)
// -----------------------------------------------------------------------------

export async function buildPlaylist(journey: Record<string, any>) {
  console.group("🎶 DeepWavz Playlist Builder — Unified Engine v4A (Nov04_2025)");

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
    duration,
    discovery,
    selectedGenres,
    selectedArtists,
    selectedTracks,
  });

  // 📂 Load local library
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  const library: any[] = await res.json();
  console.log("📚 Library:", library.length, "tracks loaded");

  // ⚓ Exclude dry-docked / invalid entries
  const dryDock = ["spoken word", "audiobook", "podcast"];
  let pool = library.filter(
    (t) =>
      t.title &&
      !dryDock.some((bad) =>
        (t.genre || "").toLowerCase().includes(bad.toLowerCase())
      )
  );
  console.log("⚓ Dry-docked excluded:", dryDock.length, "keys → pool =", pool.length);

  // ---------------------------------------------------------------------------
  // 🧠 UNION-BASED FILTERING LOGIC
  // ---------------------------------------------------------------------------
  // Instead of chaining filters (AND), gather matches from each category, merge.
  // This ensures broader, Spotify-style personalization biasing.
  // ---------------------------------------------------------------------------

  const normalize = (s: string) => s.toLowerCase().trim();

  let unionMatches: any[] = [];

  // 🎯 Track selection bias
  if (selectedTracks?.length > 0) {
    const matches = pool.filter((t) =>
      selectedTracks.some((st: string) =>
        normalize(t.title).includes(normalize(st))
      )
    );
    console.log("🎯 Track selection filter →", matches.length, "matches");
    unionMatches = unionMatches.concat(matches);
  }

  // 👤 Artist bias
  if (selectedArtists?.length > 0) {
    const matches = pool.filter((t) =>
      selectedArtists.some((a: string) =>
        normalize(t.artist).includes(normalize(a))
      )
    );
    console.log("👤 Artist filter →", matches.length, "matches");
    unionMatches = unionMatches.concat(matches);
  }

  // 🏷️ Genre bias
  if (selectedGenres?.length > 0) {
    const matches = pool.filter((t) => {
      const g = normalize(t.genre || "");
      return selectedGenres.some((sel: string) =>
        g.includes(normalize(sel))
      );
    });
    console.log("🏷️ Genre filter →", matches.length, "matches");
    unionMatches = unionMatches.concat(matches);
  }

  // If no filters at all → use entire pool
  if (
    selectedTracks.length === 0 &&
    selectedArtists.length === 0 &&
    selectedGenres.length === 0
  ) {
    unionMatches = [...pool];
    console.log("🌐 No selections → using full pool:", unionMatches.length);
  }

  // 🔁 Deduplicate merged list by title+artist
  const deduped = Array.from(
    new Map(
      unionMatches.map((t) => [
        `${normalize(t.title)}-${normalize(t.artist)}`,
        t,
      ])
    ).values()
  );

  console.log("🧩 Combined union pool →", deduped.length, "unique matches");

  // ---------------------------------------------------------------------------
  // 🎚️ MOOD ALIGNMENT LOGIC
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

  const startValence = valenceForMood(currentMood);
  const endValence = valenceForMood(desiredMood);

  function scoreToTarget(track: any) {
    const v = typeof track.valence === "number" ? track.valence : 0.5;
    const e = typeof track.energy === "number" ? track.energy : 0.5;
    const valenceScore = 1 - Math.abs(v - endValence);
    const energyScore = 1 - Math.abs(e - endValence);
    return (valenceScore * 0.6 + energyScore * 0.4) * 100;
  }

  // Sort by proximity to target mood
  const scored = deduped
    .map((t) => ({ ...t, score: scoreToTarget(t) }))
    .sort((a, b) => b.score - a.score);

  // 🕹️ Adjust list size dynamically
  const targetCount = Math.min(
    9 + Math.floor((duration / 30) * 3),
    30
  );
  const playlist = scored.slice(0, targetCount);

  console.log(`✅ Built playlist: ${playlist.length} tracks (target ~${targetCount})`);
  console.groupEnd();

  return playlist;
}
