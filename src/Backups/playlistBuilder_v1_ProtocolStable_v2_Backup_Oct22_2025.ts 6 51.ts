// 🎧 DeepWavz Playlist Builder (Protocol Stable v2.2 Restore)
// ✅ Oct 23 2025 — Restores local library + streaming remix compatibility
// ✅ Supports remixRejectedTracks() and full local filtering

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
 * 🔁 remixRejectedTracks (Updated Oct 23 2025)
 * Replaces rejected tracks using a fresh build from current journey context.
 */
export async function remixRejectedTracks(
  journey: Record<string, any>,
  prevTracks: any[],
  rejectedIndices: number[]
) {
  console.group("🔁 Remix Cycle — DeepWavz v2.2 Restore");
  console.log("Rejected indices:", rejectedIndices);

  try {
    const fresh = await buildPlaylist(journey);
    console.log("🎶 Fresh pool:", fresh.map((f) => f.title));

    const remixed = [...prevTracks];
    rejectedIndices.forEach((i) => {
      const replacement = fresh[Math.floor(Math.random() * fresh.length)];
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
