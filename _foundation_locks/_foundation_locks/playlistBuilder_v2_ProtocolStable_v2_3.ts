// 🎧 DeepWavz Playlist Builder — Protocol Stable v2.3 (EV Scoring Edition)
// ✅ Oct 25 2025 — Adds numeric Energy + Valence mood scoring
// ✅ Maintains full Local Memory Edition logic and duplicate prevention
// ✅ Compatible with Genre Bridge + Remix functions

export async function buildPlaylist(journey: Record<string, any>) {
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
    discovery = 50,
    sourceMode = "streaming",
    selectedGenres = [],
  } = journey;

  // 🎯 Mood EV anchors
  const moodTargets: Record<string, { energy: number; valence: number }> = {
    Calm: { energy: 30, valence: 70 },
    Happy: { energy: 70, valence: 80 },
    Neutral: { energy: 50, valence: 50 },
    Tired: { energy: 20, valence: 40 },
    Anxious: { energy: 80, valence: 30 },
    Relaxed: { energy: 40, valence: 65 },
    Focused: { energy: 60, valence: 60 },
    Energetic: { energy: 90, valence: 75 },
  };

  const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, v));

  // 🧮 Calculate EV fit score (100 = best)
  function scoreEV(
    track: any,
    current: { energy: number; valence: number },
    desired: { energy: number; valence: number }
  ) {
    const e = clamp(track.energy ?? 50);
    const v = clamp(track.valence ?? 50);
    const midpointE = (current.energy + desired.energy) / 2;
    const midpointV = (current.valence + desired.valence) / 2;
    const dist = Math.hypot(e - midpointE, v - midpointV);
    return 100 - clamp(dist, 0, 100);
  }

  try {
    // 🌐 STREAMING MODE (Mock)
    if (sourceMode === "streaming") {
      const mock = Array.from({ length: 10 }).map((_, i) => ({
        title: `${desiredMood} Stream Wave ${i + 1}`,
        artist: "AI Stream",
        album: "Virtual Journey",
        genre: desiredMood,
        moodFit: Math.round(Math.random() * 100),
        energy: Math.round(Math.random() * 100),
        valence: Math.round(Math.random() * 100),
        rejected: false,
      }));
      console.log("🎧 buildPlaylist(): Using streaming mock data");
      return mock;
    }

    // 💽 LOCAL MODE
    console.log("📀 buildPlaylist(): Using localMusicLibrary.json");
    const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
    const data = await res.json();

    // 🎵 Resolve genre set (priority: journey > localStorage)
    const genreList =
      Array.isArray(selectedGenres) && selectedGenres.length > 0
        ? selectedGenres
        : JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");

    const currentT = moodTargets[currentMood] || moodTargets["Neutral"];
    const desiredT = moodTargets[desiredMood] || moodTargets["Neutral"];

    // 🎚️ Filter + EV score
    const filtered = Array.isArray(data)
      ? data
          .filter((t) => {
            const matchesGenre =
              genreList.length === 0 ||
              genreList.includes((t.genre || "").trim());
            const matchesMood =
              !t.mood ||
              [currentMood, desiredMood].some(
                (m) => String(t.mood).toLowerCase() === m.toLowerCase()
              );
            return matchesGenre && matchesMood;
          })
          .map((t) => ({
            ...t,
            evScore: scoreEV(t, currentT, desiredT),
          }))
          .sort((a, b) => b.evScore - a.evScore)
      : [];

    console.log(
      `🎚️ EV Scoring active: ${filtered.length} tracks found`,
      filtered.slice(0, 3).map((s) => ({
        title: s.title,
        e: s.energy,
        v: s.valence,
        ev: s.evScore,
      }))
    );

    // ⏱ Duration ≈ track count placeholder
    const count = Math.max(5, Math.min(15, Math.round(duration / 3)));
    return filtered.slice(0, count);
  } catch (err) {
    console.error("❌ PlaylistBuilder error:", err);
    return [];
  }
}

/**
 * 🔁 remixRejectedTracks — v2.3 EV Edition
 * Prevents duplicates and respects genre context
 */
export async function remixRejectedTracks(
  journey: Record<string, any>,
  prevTracks: any[],
  rejectedIndices: number[]
) {
  console.group("🔁 Remix Cycle — DeepWavz v2.3 EV Edition");
  console.log("Rejected indices:", rejectedIndices);

  try {
    const fresh = await buildPlaylist(journey);
    console.log("🎶 Fresh pool:", fresh.map((f) => f.title));

    const previouslyUsed = prevTracks.map((t) => t.title.toLowerCase());
    const filteredFresh = fresh.filter(
      (t) => !previouslyUsed.includes((t.title || "").toLowerCase())
    );

    console.log(
      `🧹 Filtered remix pool: ${filteredFresh.length}/${fresh.length} unique tracks`
    );

    const sourcePool = filteredFresh.length > 0 ? filteredFresh : fresh;
    const remixed = [...prevTracks];
    const available = [...sourcePool];

    rejectedIndices.forEach((i) => {
      if (available.length === 0) return;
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
