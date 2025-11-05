// 🎧 DeepWavz Playlist Builder (Protocol Stable v2.1)
// ✅ Safe for Stable_NavBuild_Oct21_2025 foundation
// ✅ Reads from localMusicLibrary.json when sourceMode = "local"
// ✅ Filters by both Mood + Genre selections
// ✅ Supports remix replacements for rejected tracks
// ✅ Includes detailed console logs

export async function buildPlaylist(journey: Record<string, any>) {
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
    discovery = 50, // can be number or mode string
    sourceMode = "streaming", // 🩵 Force default to streaming to ensure visible test results
  } = journey;

  // normalize discovery into a numeric 0–100 scale
  let discoveryValue = 50;
  if (typeof discovery === "number") discoveryValue = discovery;
  else if (typeof discovery === "string") {
    if (discovery.toLowerCase().includes("surprise")) discoveryValue = 80;
    else discoveryValue = 20;
  }

  try {
    // 🌐 STREAMING MODE (Mock)
    if (sourceMode === "streaming") {
      const mock = Array.from({ length: 12 }).map((_, i) => ({
        title: `${desiredMood} Unknown Wave ${i + 1}`,
        artist: "Working Out Soundlab",
        album: "Motivated Unknown",
        genre: desiredMood,
        moodFit: Math.round(Math.random() * 100),
        energy: Math.round(Math.random() * 100),
        valence: Math.round(Math.random() * 100),
      }));

      console.log("🎧 buildPlaylist(): Using streaming mock data"); // 🩵 New debug marker
      return shuffle(mock).slice(0, 10);
    }

    // 💽 LOCAL MODE (Read from JSON)
    const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
    const data = await res.json();

    // 🎚 Pull user-selected genres from Music Library
    const selectedGenres = JSON.parse(
      localStorage.getItem("dw_library_selectedGenres") || "[]"
    );

    // 🧘 Mood-based filtering
    const moodKey = (currentMood || "Relaxed").toLowerCase();
    const desiredKey = (desiredMood || "Calm").toLowerCase();

    const list = Array.isArray(data)
      ? data
          .filter((t: any) => {
            const matchesMood =
              !t.mood ||
              String(t.mood).toLowerCase() === moodKey ||
              String(t.mood).toLowerCase() === desiredKey;
            const matchesGenre =
              selectedGenres.length === 0 ||
              selectedGenres.includes((t.genre || "Unknown").trim());
            return matchesMood && matchesGenre;
          })
          .slice(0, 15)
      : [];

    console.groupCollapsed("🎧 DeepWavz Playlist Builder Debug");
    console.log("Current Mood:", currentMood);
    console.log("Desired Mood:", desiredMood);
    console.log("Selected Genres:", selectedGenres);
    console.log("Filtered Results:", list.length);
    console.groupEnd();

    // Shuffle to get a more natural mix
    return shuffle(list).slice(0, 10);
  } catch (err) {
    console.error("PlaylistBuilder_v1_ProtocolStable_v2 error:", err);
    return [];
  }
}

/**
 * 🔁 remixRejectedTracks
 * Swaps out all rejected tracks with random new ones from a fresh build.
 */
export async function remixRejectedTracks(
  journey: Record<string, any>,
  prevTracks: any[],
  rejectedIndices: number[]
) {
  console.group("🔁 Remix Cycle — DeepWavz");
  console.log("Rejected indices:", rejectedIndices);
  const fresh = await buildPlaylist(journey);
  console.log("Fresh pool size:", fresh.length);

  const remixed = [...prevTracks];
  rejectedIndices.forEach((i) => {
    const replacement = fresh[Math.floor(Math.random() * fresh.length)];
    if (replacement) {
      remixed[i] = replacement;
      console.log(`🎵 Replaced track ${i}:`, replacement.title);
    }
  });

  console.groupEnd();
  return remixed;
}

/**
 * 🔀 Utility: Fisher-Yates Shuffle
 */
function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
