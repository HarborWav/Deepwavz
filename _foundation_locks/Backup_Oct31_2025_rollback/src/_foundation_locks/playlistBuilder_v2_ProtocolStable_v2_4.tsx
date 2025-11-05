// 🎧 playlistBuilder_v2_ProtocolStable_v2_4.tsx
// ✅ Clean logic-only version (Oct 26 2025)
// ✅ Safe for .tsx compilation (even though no JSX remains)
// ✅ Includes relaxed remix filter + discovery-aware scoring

import localLibrary from "@/localMusicLibrary.json";

// Utility to get a random element
const randomPick = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];

// 🎵 BUILD PLAYLIST
export async function buildPlaylist(journey: Record<string, any>) {
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
    discovery = 50,
    selectedGenres = [],
  } = journey;

  console.group("🎧 buildPlaylist()");
  console.log("🧭 Discovery Level:", discovery);
  console.log("🌍 Environment:", environment);
  console.log("🏃 Activity:", activity);
  console.log("🎭 Moods:", currentMood, "→", desiredMood);
  console.log("🎶 Genres:", selectedGenres);

  // Load your local mock library
  const allTracks = localLibrary as any[];

  // Filter by selected genres (if any)
  let filtered = allTracks;
  if (selectedGenres.length > 0) {
    filtered = allTracks.filter((t) =>
      selectedGenres.some((g) =>
        (t.genre || "").toLowerCase().includes(g.toLowerCase())
      )
    );
  }

  console.log(`📊 Filtered library: ${filtered.length} tracks after exclusions`);

  // Apply energy/valence weighting (mock scoring)
  const scored = filtered.map((t) => {
    const base = (t.energy ?? 50) + (t.valence ?? 50);
    const variance = Math.random() * (discovery / 2) - discovery / 4;
    return { ...t, _score: base + variance };
  });

  // Sort and pick ~10 tracks per 30 min
  const count = Math.max(5, Math.round(duration / 3));
  const sorted = scored.sort((a, b) => b._score - a._score);
  const playlist = sorted.slice(0, count);

  console.log(`✅ Final playlist (${playlist.length} tracks) built.`);
  console.groupEnd();
  return playlist;
}

// 🔁 REMIX REJECTED TRACKS
export async function remixRejectedTracks(
  journey: Record<string, any>,
  prevTracks: any[],
  rejectedIndices: number[]
) {
  console.group("🔁 remixRejectedTracks()");
  console.log("🗑️ Rejected indices:", rejectedIndices);

  try {
    const freshPool = await buildPlaylist(journey);
    console.log("🎶 Fresh pool:", freshPool.map((f) => f.title));

    // Relaxed deduping — just avoid identical titles
    const currentTitles = new Set(prevTracks.map((t) => (t.title || "").toLowerCase()));
    const remixPool = freshPool.filter(
      (t) => !currentTitles.has((t.title || "").toLowerCase())
    );

    if (remixPool.length === 0) {
      console.warn("⚠️ No unique replacements found — expanding remix pool...");
      remixPool.push(...freshPool);
    }

    const newPlaylist = [...prevTracks];
    rejectedIndices.forEach((i) => {
      const replacement = randomPick(remixPool);
      if (replacement) newPlaylist[i] = { ...replacement, remixed: true };
    });

    console.log("🪄 Remix complete.");
    console.groupEnd();
    return newPlaylist;
  } catch (err) {
    console.error("❌ Remix failed:", err);
    console.groupEnd();
    return prevTracks;
  }
}
