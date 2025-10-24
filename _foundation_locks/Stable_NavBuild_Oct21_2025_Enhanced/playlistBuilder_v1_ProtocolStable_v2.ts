// playlistBuilder_v1_ProtocolStable_v2.ts
// 🎧 DeepWavz Playlist Builder (Protocol Stable v2)
// ✅ Safe for Stable_NavBuild_Oct21_2025 foundation
// ✅ Reads from localMusicLibrary.json when sourceMode = "local"
// ✅ Now filters by both Mood + Genre selections
// ✅ Includes optional debug logging for quick testing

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
    // 🧩 STREAMING MODE (Mock)
    if (sourceMode === "streaming") {
      const mock = Array.from({ length: 10 }).map((_, i) => ({
        title: `${desiredMood} Unknown Wave ${i + 1}`,
        artist: "Working Out Soundlab",
        album: "Motivated Unknown",
        genre: desiredMood,
        moodFit: Math.round(Math.random() * 100),
        energy: Math.round(Math.random() * 100),
        valence: Math.round(Math.random() * 100),
      }));
      return mock;
    }

    // 💽 LOCAL MODE (Real Library)
    const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
    const data = await res.json();

    // 🧠 Pull user-selected genres from Music Library
    const selectedGenres = JSON.parse(
      localStorage.getItem("dw_library_selectedGenres") || "[]"
    );

    // 🧘 Mood and filtering logic
    const moodKey = (currentMood || "Relaxed").toLowerCase();

    const list = Array.isArray(data)
      ? data
          .filter((t: any) => {
            const matchesMood =
              !t.mood || String(t.mood).toLowerCase() === moodKey;
            const matchesGenre =
              selectedGenres.length === 0 ||
              selectedGenres.includes((t.genre || "Unknown").trim());
            return matchesMood && matchesGenre;
          })
          .slice(0, 10)
      : [];

    // 🪄 Debug log for verification
    console.groupCollapsed("🎧 DeepWavz Playlist Builder Debug");
    console.log("Current Mood:", currentMood);
    console.log("Selected Genres:", selectedGenres);
    console.log("Filtered Results:", list.length);
    console.groupEnd();

    return list;
  } catch (err) {
    console.error("PlaylistBuilder_v1_ProtocolStable_v2 error:", err);
    return [];
  }
}
