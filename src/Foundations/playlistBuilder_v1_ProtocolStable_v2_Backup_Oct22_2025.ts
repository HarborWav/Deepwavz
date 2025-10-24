// 🎧 DeepWavz Playlist Builder (Protocol Stable v2.3 Local Memory Edition)
// ✅ Oct 24 2025 — Adds duplicate-prevention for local library remixes
// ✅ Maintains streaming mock compatibility and full local filtering

export async function buildPlaylist(journey: Record<string, any>) {
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
    discovery = 50,
    sourceMode = "streaming",
  } = journey;

  try {
    // 🌐 STREAMING MODE (Mock)
    if (sourceMode === "streaming") {
      const mock = Array.from({ length: 10 }).map((_, i) => ({
        title: `${desiredMood} Unknown Wave ${i + 1}`,
        artist: "Working Out Soundlab",
        album: "Motivated Unknown",
        genre: desiredMood,
        moodFit: Math.round(Math.random() * 100),
        energy: Math.round(Math.random() * 100),
        valence: Math.round(Math.random() * 100),
        rejected: false,
      }));

      console.log("🎧 buildPlaylist(): Using streaming mock data");
      return mock;
    }

    // 💽 LOCAL MODE (from localMusicLibrary.json)
    console.log("📀 buildPlaylist(): Using localMusicLibrary.json");
    const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
    const data = await res.json();

    const selectedGenres = JSON.parse(
      localStorage.getItem("dw_library_selectedGenres") || "[]"
    );

    const filtered = Array.isArray(data)
      ? data.filter((t) => {
          const matchesGenre =
            selectedGenres.length === 0 ||
            selectedGenres.includes((t.genre || "").trim());
          const matchesMood =
            !t.mood ||
            [currentMood, desiredMood].some(
              (m) => String(t.mood).toLowerCase() === m.toLowerCase()
            );
          return matchesGenre && matchesMood;
        })
      : [];

    console.log(`📀 Local results: ${filtered.length} tracks found`);
    return filtered.slice(0, 10);
  } catch (err) {
    console.error("❌ PlaylistBuilder error:", err);
    return [];
  }
}

/**
 * 🔁 remixRejectedTracks (Updated Oct 24 2025)
 * Replaces rejected tracks using a fresh build from current journey context.
 * Prevents re-adding previously used or rejected titles in local mode.
 */
export async function remixRejectedTracks(
  journey: Record<string, any>,
  prevTracks: any[],
  rejectedIndices: number[]
) {
  console.group("🔁 Remix Cycle — DeepWavz v2.3 Local Memory Edition");
  console.log("Rejected indices:", rejectedIndices);

  try {
    const fresh = await buildPlaylist(journey);
    console.log("🎶 Fresh pool:", fresh.map((f) => f.title));

    // 🚫 Avoid repeating any previous or rejected titles (local library mode)
    const previouslyUsed = prevTracks.map((t) => t.title.toLowerCase());
    const filteredFresh = fresh.filter(
      (t) => !previouslyUsed.includes((t.title || "").toLowerCase())
    );

    console.log(
      `🧹 Filtered remix pool: ${filteredFresh.length}/${fresh.length} unique tracks available`
    );

    // Fallback if filtered pool is too small
    const sourcePool = filteredFresh.length > 0 ? filteredFresh : fresh;

    const remixed = [...prevTracks];

    // 🆕 Ensure unique replacements from filtered pool
    const available = [...sourcePool];
    rejectedIndices.forEach((i) => {
      if (available.length === 0) return; // fallback safeguard

      // pick random index from available pool
      const pick = Math.floor(Math.random() * available.length);
      const replacement = available.splice(pick, 1)[0];

      if (replacement) {
        remixed[i] = { ...replacement, replacedAt: new Date().toISOString() };
        console.log(`🎵 Replaced track [${i}] → ${replacement.title}`);
      }
    });

    console.log("✅ Remix complete, returning new list:", remixed);
    console.groupEnd();
    return remixed;
  } catch (err) {
    console.error("❌ Remix error:", err);
    console.groupEnd();
    return prevTracks;
  }
}
