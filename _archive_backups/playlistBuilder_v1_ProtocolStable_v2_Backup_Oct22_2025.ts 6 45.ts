// 🎧 DeepWavz Playlist Builder (Protocol Stable v2.1)
// ✅ Restored Oct 23 2025 — feeds remixRejectedTracks()
// ✅ Mock data only for safe testing, same shape as your current playlist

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

    // 💽 LOCAL MODE (Future use)
    console.log("📀 buildPlaylist(): Local mode not yet implemented");
    return [];
  } catch (err) {
    console.error("❌ PlaylistBuilder error:", err);
    return [];
  }
}

/**
 * 🔁 remixRejectedTracks (Updated Oct 23 2025)
 * Replaces rejected tracks using a fresh build from current journey context.
 * Keeps all console logging & mock behavior consistent.
 */
export async function remixRejectedTracks(
  journey: Record<string, any>,
  prevTracks: any[],
  rejectedIndices: number[]
) {
  console.group("🔁 Remix Cycle — DeepWavz v2.1 Restore");
  console.log("Rejected indices:", rejectedIndices);

  try {
    // 🆕 Get a fresh randomized pool
    const fresh = await buildPlaylist(journey);
    console.log("🎶 Fresh pool:", fresh.map((f) => f.title));

    const remixed = [...prevTracks];

    // Replace each rejected index with a random fresh track
    rejectedIndices.forEach((i) => {
      const replacement = fresh[Math.floor(Math.random() * fresh.length)];
      if (replacement) {
        remixed[i] = {
          ...replacement,
          replacedAt: new Date().toISOString(),
        };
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
